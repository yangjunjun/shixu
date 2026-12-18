import { $ } from './shared.js'
export function createTaskActions({ read, edit, viewport }) {
  function createId() {
    return 'i' + Math.random().toString(36).slice(2)
  }
  function add(i, x = null) {
    const { schedule, selectedId } = read()
    i ??= schedule.by.get(selectedId)?.i ?? 0
    const id = createId()
    edit((draft) => {
      const tasks = draft.rows[i].tasks,
        task = { id, name: '新任务', d: 1, c: schedule.list.length % 6, min: x ?? 0, s: x ?? null }
      let j = x == null ? -1 : tasks.findIndex((v) => v.s >= x)
      tasks.splice(j < 0 ? tasks.length : j, 0, task)
    }, id)
    if (read().selectedId === id) {
      document
        .querySelector('[data-id="' + id + '"]')
        .scrollIntoView({ block: 'nearest', inline: 'nearest' })
      $('name').select()
    }
  }
  function newRow() {
    edit((draft) => draft.rows.push({ name: '轨道 ' + (draft.rows.length + 1), tasks: [] }))
    viewport.scrollTop = viewport.scrollHeight
  }
  function removeTask() {
    const { project, selectedId } = read()
    if (
      !selectedId ||
      (project.edges.some((e) => e.includes(selectedId)) && !confirm('删除该任务及关联依赖线？'))
    )
      return
    edit((draft) => {
      draft.rows.forEach((r) => (r.tasks = r.tasks.filter((task) => task.id !== selectedId)))
      draft.edges = draft.edges.filter((e) => !e.includes(selectedId))
    })
  }
  function duplicate() {
    const { schedule, selectedId } = read()
    let id = createId()
    edit((draft, task) => {
      let a = draft.rows[schedule.by.get(selectedId).i].tasks
      a.splice(a.indexOf(task) + 1, 0, {
        ...task,
        id,
        name: task.name.slice(0, 75) + ' 副本',
        s: null,
        min: 0,
      })
    }, id)
  }
  function transfer(i) {
    const { schedule, selectedId } = read()
    edit((draft, task) => {
      let a = draft.rows[schedule.by.get(selectedId).i].tasks
      a.splice(a.indexOf(task), 1)
      task.min = task.s
      draft.rows[i].tasks.push(task)
    })
  }
  function moveWithinRow(k) {
    const { schedule, selectedId } = read()
    edit((draft, task) => {
      let a = draft.rows[schedule.by.get(selectedId).i].tasks,
        j = a.indexOf(task)
      if (a[j + k]) {
        a.splice(j, 1)
        a.splice(j + k, 0, task)
        task.min = 0
        task.s = null
      }
    })
  }
  function follow() {
    edit((draft, task) => {
      task.min = 0
      task.s = null
    })
  }
  return { add, newRow, removeTask, duplicate, transfer, moveWithinRow, follow }
}
