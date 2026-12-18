// Resolve snapping and ordering on a draft, without reading DOM geometry.
export function dragDraft(
  project,
  schedule,
  selectedId,
  mode,
  delta,
  targetRow,
  pixelsPerUnit,
  snap,
) {
  const { task, i, end, predecessors } = schedule.by.get(selectedId)
  const draft = structuredClone(project),
    sourceTasks = draft.rows[i].tasks,
    movedTask = sourceTasks.find((o) => o.id === selectedId)
  let raw = (mode === 'right' ? end : task.s) + delta,
    near = null,
    dist = 6 / pixelsPerUnit
  if (snap)
    for (let k of schedule.list)
      if (k.id !== selectedId)
        for (let edge of [k.s, k.s + k.d])
          for (let position of mode === 'move' ? [edge, edge - task.d] : [edge]) {
            if (Math.abs(position - raw) <= dist) {
              near = position
              dist = Math.abs(position - raw)
            }
          }
  let start = Math.max(0, Math.round(near ?? raw)),
    index = i
  if (mode === 'right') movedTask.d = Math.max(1, start - task.s)
  if (mode === 'left') {
    let low = Math.max(0, ...[...predecessors].map((id) => schedule.by.get(id).end))
    movedTask.s = movedTask.min = Math.max(low, Math.min(start, end - 1))
    movedTask.d = end - movedTask.s
  }
  if (mode === 'move') {
    index = targetRow
    sourceTasks.splice(sourceTasks.indexOf(movedTask), 1)
    let targetTasks = draft.rows[index].tasks,
      position = targetTasks.findIndex((k) => raw < k.s + k.d / 2)
    if (position < 0) position = targetTasks.length
    const prev = targetTasks[position - 1]
    movedTask.s = start
    movedTask.min = prev && near === prev.s + prev.d ? 0 : start
    targetTasks.splice(position, 0, movedTask)
  }

  return { draft, movedTask, index, start }
}
