import { createFixedStep } from '@engine';
import type { tHeadlessHistoryPolicy } from '../state/headlessHistory';
import type { iHeadlessGameConfig } from './gameConfig.types';

function boundedInteger(value: number, max: number): boolean {
  return Number.isSafeInteger(value) && value > 0 && value <= max;
}

function validateHistory(policy: tHeadlessHistoryPolicy): tHeadlessHistoryPolicy | undefined {
  if (typeof policy !== 'object' || policy === null) return undefined;
  if (policy.kind === 'disabled') return Object.freeze({ kind: 'disabled' });
  if (
    policy.kind !== 'enabled' ||
    !boundedInteger(policy.intervalTicks, Number.MAX_SAFE_INTEGER) ||
    !boundedInteger(policy.maxSnapshots, 20) ||
    !boundedInteger(policy.maxRetainedBytes, 32 * 1024 * 1024)
  ) {
    return undefined;
  }
  return Object.freeze({
    kind: 'enabled',
    intervalTicks: policy.intervalTicks,
    maxSnapshots: policy.maxSnapshots,
    maxRetainedBytes: policy.maxRetainedBytes,
  });
}

export function validateGameConfig(config: iHeadlessGameConfig): iHeadlessGameConfig | undefined {
  if (
    typeof config !== 'object' ||
    config === null ||
    config.profile !== 'headlessQualification' ||
    !createFixedStep(config.tickRateHz) ||
    !Array.isArray(config.participantIds) ||
    config.participantIds.length < 1 ||
    config.participantIds.length > 2
  ) {
    return undefined;
  }

  const participantIds: number[] = [];
  for (const id of config.participantIds as readonly unknown[]) {
    if (
      typeof id !== 'number' ||
      !boundedInteger(id, Number.MAX_SAFE_INTEGER) ||
      participantIds.includes(id)
    ) {
      return undefined;
    }
    participantIds.push(id);
  }

  const history = validateHistory(config.history);
  if (!history) return undefined;
  return Object.freeze({
    profile: 'headlessQualification',
    tickRateHz: config.tickRateHz,
    participantIds: Object.freeze(participantIds),
    history,
  });
}
