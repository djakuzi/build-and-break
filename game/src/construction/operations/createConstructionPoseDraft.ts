import type { iConstructionPose } from '../../commands/intents/constructionCommand.types';
import {
  createRigidConstructionDraft,
  type iRigidConstructionDraftConfig,
  type iRigidConstructionDraftState,
} from './createRigidConstructionDraft';

export interface iConstructionPoseEntry {
  readonly partId: number;
  readonly pose: iConstructionPose;
}

export interface iConstructionPoseDraft {
  readonly semantic: iRigidConstructionDraftState;
  readonly poses: readonly iConstructionPoseEntry[];
}

// Internal qualification composition. Retains authored poses, not live physics poses.
export function createConstructionPoseDraft(config: iRigidConstructionDraftConfig) {
  const draft = createRigidConstructionDraft(config);
  const issued = new WeakSet<iConstructionPoseDraft>();
  function retain(
    semantic: iRigidConstructionDraftState,
    poses: readonly iConstructionPoseEntry[],
  ): iConstructionPoseDraft {
    draft.assertState(semantic);
    if (
      semantic.parts.length !== poses.length ||
      semantic.parts.some((part, i) => part.partId !== poses[i]?.partId)
    ) {
      throw new Error('Incoherent construction pose draft');
    }
    const state = Object.freeze({ semantic, poses: Object.freeze(poses) });
    issued.add(state);
    return state;
  }

  const initial = retain(draft.initial, []);
  function assertState(state: iConstructionPoseDraft): void {
    if (!issued.has(state)) throw new Error('Invalid construction pose draft provenance');
  }

  function prepare(state: iConstructionPoseDraft, input: unknown) {
    assertState(state);
    const result = draft.prepare(state.semantic, input);
    if (result.kind === 'rejected') return result;
    const command = result.plan.command;
    let poses = state.poses;
    if (command.kind === 'create') {
      const pose = command.payload.worldFromPart;
      poses = [
        ...poses,
        Object.freeze({
          partId: result.state.entityHighWater,
          pose: Object.freeze({
            positionMeters: Object.freeze({ ...pose.positionMeters }),
            rotation: Object.freeze({ ...pose.rotation }),
          }),
        }),
      ];
    } else if (command.kind === 'remove') {
      const partId = command.payload.partId;
      poses = poses.filter((entry) => entry.partId !== partId);
    }
    return Object.freeze({
      kind: 'prepared' as const,
      state: retain(result.state, poses),
      plan: result.plan,
    });
  }

  function readConstruction(state: iConstructionPoseDraft) {
    assertState(state);
    return draft.readConstruction(state.semantic);
  }

  return Object.freeze({ initial, assertState, readConstruction, prepare });
}
