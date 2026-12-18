// Snapshots are immutable after publication. Only edit a structured clone.
export function createHistory(limit = 100) {
  const past = [],
    future = []
  return {
    get canUndo() {
      return past.length > 0
    },
    get canRedo() {
      return future.length > 0
    },
    record(snapshot) {
      past.push(snapshot)
      if (past.length > limit) past.shift()
      future.length = 0
    },
    step(direction, current) {
      const [from, to] = direction < 0 ? [past, future] : [future, past]
      if (!from.length) return null
      to.push(current)
      return from.pop()
    },
  }
}
