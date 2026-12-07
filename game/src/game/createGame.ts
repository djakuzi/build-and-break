import { createFixedStep, getNextTick } from '@engine';
import { createHeadlessHistory } from '../state/headlessHistory';
import type { iHeadlessState } from '../state/headlessHistory';
import type { iHeadlessGameConfig } from './gameConfig.types';
import type {
  iHeadlessGame,
  tHeadlessCreationResult,
  tHeadlessStatus,
  tHeadlessStepResult,
} from './game.types';
import { validateGameConfig } from './validateGameConfig';

// Only the explicitly selected qualification profile exists at this revision.
export async function createGame(config: iHeadlessGameConfig): Promise<tHeadlessCreationResult> {
  try {
    const normalized = validateGameConfig(config);
    if (!normalized) return { status: 'rejected', reason: 'invalidConfig' };

    const time = createFixedStep(normalized.tickRateHz);
    if (!time) return { status: 'rejected', reason: 'invalidConfig' };
    const { tickRateHz } = time;
    const { participantIds } = normalized;

    function readState(completedTick: number): iHeadlessState {
      return Object.freeze({
        completedTick,
        continuationRevision: completedTick,
        tickRateHz,
        elapsedSeconds: completedTick / tickRateHz,
        participantIds,
      });
    }

    let status: tHeadlessStatus = 'ready';
    let state: iHeadlessState | undefined = readState(0);
    const history = createHeadlessHistory(normalized.history);
    history.capture(state);

    function step(): tHeadlessStepResult {
      if (status === 'paused' || status === 'disposed') {
        return { status: 'rejected', reason: status };
      }
      if (status === 'faulted' || !state) return { status: 'faulted' };

      const next = getNextTick(state.completedTick);
      if (next === undefined) return { status: 'rejected', reason: 'tickOverflow' };

      // This empty-world fixture has no active domain or physics systems.
      // Prepare coherent next state first, then commit exactly one logical tick.
      try {
        state = readState(next);
      } catch {
        status = 'faulted';
        return { status: 'faulted' };
      }

      history.capture(state);
      return { status: 'completed', completedTick: next };
    }

    const game: iHeadlessGame = Object.freeze({
      profile: 'headlessQualification',
      getStatus: () => status,
      getState: () => (status === 'ready' || status === 'paused' ? state : undefined),
      step,
      pause: () => {
        if (status !== 'ready') return false;
        status = 'paused';
        return true;
      },
      resume: () => {
        if (status !== 'paused') return false;
        status = 'ready';
        return true;
      },
      getHistoryInfo: () => (status === 'disposed' ? undefined : history.getInfo()),
      dispose: () => {
        if (status === 'disposed') return;
        status = 'disposed';
        state = undefined;
        history.dispose();
      },
    });

    return { status: 'ready', game };
  } catch {
    return { status: 'faulted' };
  }
}
