import type {
  iPendingRoot,
  tScopedAdmissionResult,
} from '../commands/admission/admission.types';
import { normalizeAdmission } from '../commands/admission/normalizeAdmission';
import { appendPending, createPendingRoot } from '../commands/admission/pendingQueue';
import type { tCommandContextToken } from '../commands/commandContext.types';
import { createCommandContext } from '../commands/createCommandContext';
import type {
  iDeliveryDiagnostics,
  tSubscriptionResult,
} from '../events/candidateEvent.types';
import { createScopedSubscriptions } from '../events/scopedSubscriptions';
import { matchesCurrentBinding } from '../participants/control/controlRegistry';
import { validateHeldLevel } from '../participants/control/validateHeldLevel';
import type { iParticipantRegistry } from '../participants/participant/participant.types';
import type {
  iCandidateExecution,
  iCandidateInspection,
  iCandidateOwnerPorts,
  iCandidateOwnerState,
  tCandidateStatus,
  tCandidateStepResult,
} from './candidateExecution.types';
import { assertCandidateOwnerState, executeCandidateBatch } from './executeCandidateBatch';

type tGuard = 'idle' | 'admitting' | 'executing' | 'publishing';

interface iCandidateRoot<S> {
  readonly pending: iPendingRoot;
  readonly owner: iCandidateOwnerState<S>;
}

type tCompletedReceipt = Extract<tCandidateStepResult, { kind: 'completed' }>;

function admissionDenied(): tScopedAdmissionResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function subscriptionDenied(): tSubscriptionResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function stepDenied(): tCandidateStepResult {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function stepFaulted(): tCandidateStepResult {
  return Object.freeze({ kind: 'faulted' });
}

function invalidLifecycle(): never {
  throw new Error('Invalid candidate execution lifecycle');
}

// Internal qualification composition only. No public Game mutation, native tick,
// transport, restore or source-dependent authorization is introduced here.
export function createCandidateExecution<S>(
  roster: iParticipantRegistry,
  initialOwner: iCandidateOwnerState<S>,
  ports: iCandidateOwnerPorts<S>,
): iCandidateExecution<S> {
  const initialPending = createPendingRoot(roster);
  assertCandidateOwnerState(roster, initialOwner, ports);
  const context = createCommandContext(roster);
  let current: iCandidateRoot<S> | undefined = Object.freeze({
    pending: initialPending,
    owner: initialOwner,
  });
  let status: tCandidateStatus = 'ready';
  let guard: tGuard = 'idle';
  let delivery: iDeliveryDiagnostics | undefined;

  const subscriptions = createScopedSubscriptions(
    roster,
    () => guard === 'idle' || guard === 'publishing',
  );

  function fault(): void {
    // Fault is terminal for mutation. Keep the last published root for trusted
    // diagnostics until explicit disposal; never synthesize pending outcomes.
    status = 'faulted';
    context.retire();
    subscriptions.clear();
  }

  function readyIdle(): boolean {
    return status === 'ready' && guard === 'idle';
  }

  function root(): iCandidateRoot<S> {
    if (!current) return invalidLifecycle();
    return current;
  }

  function getStatus(): tCandidateStatus {
    return status;
  }

  function inspect(): iCandidateInspection<S> {
    // Only the published root is visible, including during a protected callback.
    return Object.freeze({
      status,
      root: current?.pending,
      owner: current?.owner,
      delivery,
    });
  }

  function issueContext(participantId: unknown): tCommandContextToken | undefined {
    if (!readyIdle()) return undefined;
    guard = 'admitting';
    try {
      return context.issue(participantId);
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  function advanceView(): boolean {
    if (!readyIdle()) return false;
    guard = 'admitting';
    try {
      if (!context.advanceView()) return invalidLifecycle();
      return true;
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  function admitCommand(token: unknown, input: unknown): tScopedAdmissionResult {
    if (!readyIdle()) return admissionDenied();
    guard = 'admitting';
    try {
      const previous = root();
      // Real context is resolved before any command reflection or owner reads.
      // Factories bind only the selected precheck to the same immutable owner.
      const normalized = normalizeAdmission(
        context,
        roster,
        () => ports.readConstruction(previous.owner.construction),
        () => ({
          validateLevel: validateHeldLevel,
          matchesBinding: (ref) =>
            matchesCurrentBinding(
              roster,
              previous.owner.control,
              (participantId, targetId, interfaceKey) =>
                ports.readEligibility(previous.owner, participantId, targetId, interfaceKey),
              ref,
            ),
        }),
        token,
        input,
      );
      if (normalized.kind === 'rejected') return normalized;
      const appended = appendPending(roster, previous.pending, normalized.value);
      if (appended.kind === 'rejected') return appended;

      const next = Object.freeze({ pending: appended.root, owner: previous.owner });
      const receipt = appended.receipt;
      // One admission publication. No callback or tick advance follows the swap.
      current = next;
      return receipt;
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  function step(): tCandidateStepResult {
    if (guard !== 'idle') return stepDenied();
    if (status === 'faulted') return stepFaulted();
    if (status !== 'ready') return stepDenied();

    guard = 'executing';
    let committed: tCompletedReceipt | undefined;
    try {
      const previous = root();
      if (!context.setPhase('protected')) return invalidLifecycle();
      const prepared = executeCandidateBatch(roster, previous.pending, previous.owner, ports);
      if (prepared.kind === 'rejected') {
        if (!context.setPhase('ready')) return invalidLifecycle();
        return prepared;
      }

      const next = Object.freeze({ pending: prepared.root, owner: prepared.owner });
      const receipt: tCompletedReceipt = Object.freeze({
        kind: 'completed',
        completedTick: prepared.root.completedTick,
      });
      const snapshot = subscriptions.snapshot();

      // Candidate commit boundary: all required artifacts and the receipt already
      // exist. The immutable pending and owner states become visible together.
      current = next;
      committed = receipt;
      guard = 'publishing';
      delivery = undefined;
      delivery = subscriptions.publish(snapshot, prepared.artifacts.scoped);

      // Rotate the view only after publication. This does not reauthorize or
      // invalidate previously admitted work by rewriting its originating token.
      if (!context.setPhase('ready') || !context.advanceView()) return invalidLifecycle();
      return receipt;
    } catch {
      fault();
      // A failure after the swap cannot undo or downgrade the completed tick.
      return committed ?? stepFaulted();
    } finally {
      guard = 'idle';
    }
  }

  function pause(): boolean {
    if (!readyIdle()) return false;
    guard = 'admitting';
    try {
      if (!context.setPhase('paused')) return invalidLifecycle();
      status = 'paused';
      return true;
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  function resume(): boolean {
    if (guard !== 'idle' || status !== 'paused') return false;
    guard = 'admitting';
    try {
      if (!context.setPhase('ready')) return invalidLifecycle();
      status = 'ready';
      return true;
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  function dispose(): boolean {
    if (guard !== 'idle' || status === 'disposed') return false;
    guard = 'admitting';
    try {
      context.retire();
      subscriptions.clear();
      current = undefined;
      delivery = undefined;
      status = 'disposed';
      return true;
    } finally {
      guard = 'idle';
    }
  }

  function subscribeParticipantEvents(token: unknown, listener: unknown): tSubscriptionResult {
    if (!readyIdle()) return subscriptionDenied();
    guard = 'admitting';
    try {
      const participantId = context.currentParticipant(token);
      if (participantId === undefined) return subscriptionDenied();
      return subscriptions.add(participantId, listener);
    } catch (error) {
      fault();
      throw error;
    } finally {
      guard = 'idle';
    }
  }

  return Object.freeze({
    getStatus,
    issueContext,
    advanceView,
    admitCommand,
    step,
    pause,
    resume,
    dispose,
    subscribeParticipantEvents,
    inspect,
  });
}
