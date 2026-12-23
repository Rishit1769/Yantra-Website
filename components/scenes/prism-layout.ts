export function prismLane(index: number, count: number, compact = false) {
  const inset = compact ? 0.205 : 0.17
  return inset + (index / Math.max(1, count - 1)) * (1 - inset * 2)
}
