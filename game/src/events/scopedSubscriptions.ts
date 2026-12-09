import type { iParticipantRegistry } from '../participants/participant/participant.types';
import type {
  iDeliveryDiagnostics,
  iScopedParticipantBatch,
  tScopedListener,
  tSubscriptionResult,
} from './candidateEvent.types';

const MAX_PER_PARTICIPANT = 4;

// Handles are meaningful only by private object identity within this registry.
interface iSubscriptionHandle {
  readonly kind: 'subscription';
}

interface iActiveSubscription {
  readonly handle: iSubscriptionHandle;
  readonly participantId: number;
  readonly listener: tScopedListener;
}

type tPublicationSnapshot = readonly iSubscriptionHandle[];

export interface iScopedSubscriptions {
  add(participantId: number, listener: unknown): tSubscriptionResult;
  snapshot(): tPublicationSnapshot;
  publish(
    snapshot: tPublicationSnapshot,
    scoped: readonly iScopedParticipantBatch[],
  ): iDeliveryDiagnostics;
  clear(): void;
}

function reject(
  reason: 'notPermitted' | 'invalidValue' | 'capacity',
): tSubscriptionResult {
  return Object.freeze({ kind: 'rejected', reason });
}

// Internal instance-local registry. The coordinator authorizes registration with
// a genuine current token and supplies only already prepared scoped batches.
// A registry snapshot is a single-use delivery capability, not a result ledger.
export function createScopedSubscriptions(
  roster: iParticipantRegistry,
  canUnsubscribe: () => boolean,
): iScopedSubscriptions {
  const size = roster.participantIds.length;
  if (size !== 1 && size !== 2) throw new Error('Invalid subscription roster');
  const active: iActiveSubscription[] = [];
  let preparedSnapshot: tPublicationSnapshot | undefined;
  let publishing = false;

  function unsubscribeHandle(handle: iSubscriptionHandle): boolean {
    const index = active.findIndex((entry) => entry.handle === handle);
    if (index < 0 || !canUnsubscribe()) return false;
    active.splice(index, 1);
    return true;
  }

  // Capture only the identity handle, not the listener or its scoped batch.
  function makeUnsubscribe(handle: iSubscriptionHandle): () => boolean {
    return () => unsubscribeHandle(handle);
  }

  function add(participantId: number, listener: unknown): tSubscriptionResult {
    if (
      publishing ||
      preparedSnapshot !== undefined ||
      !roster.hasParticipant(participantId)
    )
      return reject('notPermitted');
    if (typeof listener !== 'function') return reject('invalidValue');

    const ownCount = active.filter((entry) => entry.participantId === participantId).length;
    if (
      ownCount >= MAX_PER_PARTICIPANT ||
      active.length >= size * MAX_PER_PARTICIPANT
    )
      return reject('capacity');

    const handle: iSubscriptionHandle = Object.freeze({ kind: 'subscription' });
    const result: tSubscriptionResult = Object.freeze({
      kind: 'subscribed',
      unsubscribe: makeUnsubscribe(handle),
    });
    active.push(
      Object.freeze({ handle, participantId, listener: listener as tScopedListener }),
    );
    return result;
  }

  function snapshot(): tPublicationSnapshot {
    if (publishing || preparedSnapshot !== undefined)
      throw new Error('Invalid subscription snapshot lifecycle');
    const captured = Object.freeze(active.map((entry) => entry.handle));
    preparedSnapshot = captured;
    return captured;
  }

  function publish(
    captured: tPublicationSnapshot,
    scoped: readonly iScopedParticipantBatch[],
  ): iDeliveryDiagnostics {
    if (publishing || preparedSnapshot === undefined || captured !== preparedSnapshot)
      throw new Error('Invalid subscription publication');
    // Consume before callbacks: no reentrant delivery or reuse of this snapshot.
    preparedSnapshot = undefined;
    publishing = true;
    let attempted = 0;
    let delivered = 0;
    let failed = 0;
    let skipped = 0;
    try {
      for (const handle of captured) {
        const entry = active.find((candidate) => candidate.handle === handle);
        if (!entry) {
          skipped++;
          continue;
        }
        const batch = scoped.find(
          (candidate) => candidate.participantId === entry.participantId,
        )?.batch;
        if (!batch || batch.items.length === 0) {
          skipped++;
          continue;
        }

        // Do not call as entry.listener(...): a listener must not receive the
        // private registry record as its receiver.
        const listener = entry.listener;
        attempted++;
        try {
          listener(batch);
          delivered++;
        } catch {
          failed++;
        }
      }
      return Object.freeze({ attempted, delivered, failed, skipped });
    } finally {
      publishing = false;
    }
  }

  function clear(): void {
    // Drop listener references and invalidate any not-yet-consumed snapshot.
    // Previously returned unsubscribe closures now find no active record.
    active.length = 0;
    preparedSnapshot = undefined;
  }

  return Object.freeze({ add, snapshot, publish, clear });
}
