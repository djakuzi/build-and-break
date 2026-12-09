import {
  pinScopedCompatibilitySources,
  prepareLimitedDocument,
} from './prepareLimitedDocument';
import type {
  iLimitedCandidate,
  iScopedCompatibilitySources,
  iScopedDocument,
  tLimitedApplyResult,
  tLimitedCreationResult,
  tLimitedExecutionResult,
  tLimitedStatus,
  tLimitedViewToken,
} from './scopedState.types';

interface iLimitedRoot {
  readonly document: iScopedDocument;
  readonly view: tLimitedViewToken;
}

function freshRoot(document: iScopedDocument): iLimitedRoot {
  // Local allocation identity only. No command authority or serializable ID.
  const view = Object.freeze({}) as tLimitedViewToken;
  return Object.freeze({ document, view });
}

function notPermitted(): { readonly kind: 'rejected'; readonly reason: 'notPermitted' } {
  return Object.freeze({ kind: 'rejected', reason: 'notPermitted' });
}

function faulted(): { readonly kind: 'faulted' } {
  return Object.freeze({ kind: 'faulted' });
}

// The closure owns only the current root and pinned capability. Separate
// factory scope avoids keeping the original document or input as history.
function createHandle(
  current: iLimitedRoot | undefined,
  sources: iScopedCompatibilitySources | undefined,
): iLimitedCandidate {
  let status: tLimitedStatus = 'ready';
  let preparing = false;

  function getStatus(): tLimitedStatus {
    return status;
  }

  function readable(): boolean {
    return !preparing && (status === 'ready' || status === 'paused');
  }

  function getState(): iScopedDocument | undefined {
    return readable() ? current?.document : undefined;
  }

  function getParticipantState(): iScopedDocument | undefined {
    return getState();
  }

  function issueView(): tLimitedViewToken | undefined {
    return readable() ? current?.view : undefined;
  }

  function applyParticipantState(token: unknown, input: unknown): tLimitedApplyResult {
    // A: Guard before input reflection or any trusted capability invocation.
    if (preparing || status === 'disposed') return notPermitted();
    if (status === 'faulted') return faulted();
    const previous = current;
    if (!previous || token !== previous.view) return notPermitted();

    preparing = true;
    try {
      // B: Build an independent complete candidate under the pinned policy.
      // No old-state merge, command execution or mutation of the old root.
      if (!sources) {
        status = 'faulted';
        return faulted();
      }
      const result = prepareLimitedDocument(sources, input);
      if (result.kind === 'rejected') return result;

      const next = freshRoot(result.value);
      const receipt: tLimitedApplyResult = Object.freeze({
        kind: 'applied',
        completedTick: next.document.completedTick,
      });

      // C: All fallible preparation is finished. One assignment replaces
      // both the document and its local incarnation, preserving lifecycle.
      current = next;
      return receipt;
    } catch {
      // D: The old root is retained privately until disposal. Previously
      // returned immutable data stays unchanged; normal reads are disabled.
      status = 'faulted';
      return faulted();
    } finally {
      preparing = false;
    }
  }

  // E: Maintenance lifecycle cannot interrupt preparation.
  function pause(): boolean {
    if (preparing || status !== 'ready') return false;
    status = 'paused';
    return true;
  }

  function resume(): boolean {
    if (preparing || status !== 'paused') return false;
    status = 'ready';
    return true;
  }

  function dispose(): boolean {
    if (preparing || status === 'disposed') return false;
    current = undefined;
    sources = undefined;
    status = 'disposed';
    return true;
  }

  function executionResult(): tLimitedExecutionResult {
    if (preparing || status === 'disposed') return notPermitted();
    if (status === 'faulted') return faulted();
    return Object.freeze({ kind: 'rejected', reason: 'unsupportedScope' });
  }

  // Neither execution method consumes input or has access to command owners.
  // This frozen internal handle exposes no full snapshot or event API.
  return Object.freeze({
    getStatus,
    getState,
    getParticipantState,
    issueView,
    applyParticipantState,
    pause,
    resume,
    dispose,
    step: executionResult,
    submitCommand: executionResult,
  });
}

export function createLimitedCandidate(
  sources: iScopedCompatibilitySources,
  input: unknown,
): tLimitedCreationResult {
  try {
    const pinned = pinScopedCompatibilitySources(sources);
    const prepared = prepareLimitedDocument(pinned, input);
    if (prepared.kind === 'rejected') return prepared;
    const value = createHandle(freshRoot(prepared.value), pinned);
    return Object.freeze({ kind: 'ok', value });
  } catch {
    // No incomplete instance, trusted exception or private data escapes.
    return faulted();
  }
}
