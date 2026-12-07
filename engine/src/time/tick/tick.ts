export function getNextTick(completedTick: number): number | undefined {
  if (
    !Number.isSafeInteger(completedTick) ||
    completedTick < 0 ||
    completedTick === Number.MAX_SAFE_INTEGER
  ) {
    return undefined;
  }
  return completedTick + 1;
}
