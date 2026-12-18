import { createTaskActions } from './ui/task-actions.js'
import { $, icon, copy, esc } from './ui/shared.js'
import { plan, demo } from './domain/schedule.js'
import { createHistory } from './editor/history.js'
import { loadProject, saveProject } from './editor/storage.js'
import { dragDraft } from './editor/drag.js'
import { createPlayer } from './ui/playback.js'
import { createDialogs } from './ui/dialogs.js'
import { render as renderTimeline, renderInspector as renderProps, reason } from './ui/timeline.js'
const history = createHistory()
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
const viewport = $('scroll'),
  board = $('board'),
  dialog = $('dlg')
let project = demo(),
  selectedId = 't6',
  schedule,
  snap = true,
  critical = false,
  lines = true,
  zoom = 1,
  laneWidth,
  unitWidth,
  rulerHeight,
  rowHeight,
  drag = null,
  timer

const read = () => ({
  project,
  schedule,
  selectedId,
  laneWidth,
  unitWidth,
  rulerHeight,
  rowHeight,
  board,
})
const player = createPlayer(viewport, read, notify)
const { pausePlayback, seek, togglePlay } = player
const dialogs = createDialogs({
  dialog,
  pausePlayback,
  edit,
  commit,
  notify,
  read,
  resetView() {
    seek(0)
    zoom = 1
    viewport.scrollTo(0, 0)
  },
  showLines() {
    lines = true
  },
})
function render(draft, preview) {
  const size = renderTimeline(draft, preview, {
    board,
    viewport,
    laneWidth,
    unitWidth,
    drag,
    schedule,
    selectedId,
    critical,
    lines,
  })
  rulerHeight = size.rulerHeight
  rowHeight = size.rowHeight
  player.paint(draft, preview)
}
function renderInspector() {
  renderProps(project, schedule, selectedId)
}
try {
  project = loadProject(localStorage) ?? project
} catch {
  notify('本地项目读取失败，已载入示例')
}
function notify(s) {
  $('toast').textContent = s
  $('toast').hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => ($('toast').hidden = true), 3300)
}
function save() {
  try {
    saveProject(localStorage, project)
    $('saved').textContent = '已保存至本地'
  } catch {
    $('saved').textContent = '保存失败，请导出'
  }
}
function finish(result) {
  pausePlayback()
  save()
  draw(result)
}
function commit(draft, id = selectedId) {
  let result
  try {
    result = plan(draft)
  } catch (e) {
    notify(e.message)
    draw()
    return false
  }
  history.record([project, selectedId])
  project = draft
  selectedId = id
  finish(result)
  return true
}
function edit(fn, id = selectedId) {
  let draft = copy(project)
  fn(
    draft,
    draft.rows[schedule.by.get(selectedId)?.i]?.tasks.find((task) => task.id === selectedId),
  )
  return commit(draft, id)
}

function historyStep(d) {
  const snapshot = history.step(d, [project, selectedId])
  if (snapshot) {
    ;[project, selectedId] = snapshot
    finish()
  }
}
function autoChange() {
  let draft = copy(project)
  draft.auto = !draft.auto
  if (draft.auto) {
    const preview = plan(draft),
      diff = preview.list.filter((task) => schedule.by.get(task.id).task.s !== task.s)
    if (
      diff.length &&
      !confirm(
        '开启联动后将调整以下任务（' +
          draft.unit +
          '）\n' +
          diff
            .map((task) => task.name + '  ' + schedule.by.get(task.id).task.s + ' → ' + task.s)
            .join('\n'),
      )
    )
      return
  }
  commit(draft)
}
function scale(f) {
  zoom = Math.max(0.05, Math.min(6, zoom * f))
  draw()
}
function fit() {
  zoom = 12 / Math.max(1, schedule.total)
  viewport.scrollLeft = 0
  draw()
}
function draw(result = plan(project)) {
  schedule = result
  if (!schedule.by.has(selectedId)) selectedId = schedule.list[0]?.id
  $('project').innerHTML = '<b>' + esc(project.name) + '</b>' + icon('down')
  $('undo').disabled = !history.canUndo
  $('redo').disabled = !history.canRedo
  for (const [k, v] of Object.entries({ auto: project.auto, snap, critical, lines })) {
    $(k).classList.toggle('on', v)
    $(k).setAttribute('aria-pressed', v)
  }
  $('percent').textContent = Math.round(zoom * 100) + '%'
  laneWidth = parseFloat(getComputedStyle(document.body).getPropertyValue('--left'))
  unitWidth = Math.max(0.001, ((viewport.clientWidth - laneWidth - 32) / 12) * zoom)
  render(project, schedule)
  renderInspector()
  seek(Math.min(player.position, schedule.total))
}
const { add, newRow, removeTask, duplicate, transfer, moveWithinRow, follow } = createTaskActions({
  read,
  edit,
  viewport,
})
const coord = (e) => (e.clientX - board.getBoundingClientRect().left - laneWidth) / unitWidth
const rowAt = (e) =>
  Math.min(
    project.rows.length - 1,
    Math.max(
      0,
      Math.floor((e.clientY - board.getBoundingClientRect().top - rulerHeight) / rowHeight),
    ),
  )
function tip(e, s) {
  let b = $('tip')
  b.hidden = false
  b.textContent = s
  b.style.left = Math.max(4, Math.min(innerWidth - b.offsetWidth - 6, e.clientX + 14)) + 'px'
  b.style.top = Math.max(0, e.clientY - 49) + 'px'
}
board.onpointerdown = (e) => {
  if (e.button || e.target.closest('button,.lane')) return
  if (e.target.closest('.ruler')) {
    pausePlayback()
    drag = { mode: 'seek' }
    seek(coord(e))
    return
  }
  let el = e.target.closest('.task')
  if (!el) return
  pausePlayback()
  selectedId = el.dataset.id
  board.querySelector('.selected')?.classList.remove('selected')
  el.classList.add('selected')
  renderInspector()
  drag = {
    mode: e.target.dataset.action || 'move',
    extent: schedule.total,
    x: e.clientX,
    y: e.clientY,
    orig: coord(e),
    node: schedule.by.get(selectedId),
  }
  e.preventDefault()
}
board.ondblclick = (e) => {
  if (e.target.closest('button,.ruler')) return
  if (e.target.closest('.task')) $('name').select()
  else if (e.target.closest('.lane')) dialogs.rowMenu(+e.target.closest('.line').dataset.i)
  else if (e.target.closest('.grid')) add(rowAt(e), Math.max(0, Math.round(coord(e))))
}
let scrollFrame
function movement(e) {
  if (!drag) return
  if (drag.mode === 'seek') {
    seek(coord(e))
    return
  }
  const d = drag,
    { i, end } = d.node
  if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return
  d.moved = true
  const rect = viewport.getBoundingClientRect()
  cancelAnimationFrame(scrollFrame)
  let dx = e.clientX > rect.right - 24 ? 12 : e.clientX < rect.left + laneWidth + 12 ? -12 : 0,
    dy = e.clientY > rect.bottom - 16 ? 10 : e.clientY < rect.top + rulerHeight ? -10 : 0
  if (dx || dy)
    scrollFrame = requestAnimationFrame(() => {
      if (!drag) return
      if (dx > 0 && viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2) {
        d.extent += Math.max(1, 30 / unitWidth)
        board.style.width = viewport.scrollWidth + 32 + 'px'
      }
      let before = viewport.scrollLeft + viewport.scrollTop
      viewport.scrollBy(dx, dy)
      if (viewport.scrollLeft + viewport.scrollTop !== before) movement(e)
    })
  const x = coord(e),
    delta = x - d.orig
  if (d.mode === 'wire') {
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.task')
    d.to = target?.dataset.id
    $('guide').setAttribute(
      'd',
      'M' +
        (laneWidth + end * unitWidth) +
        ' ' +
        (rulerHeight + (i + 0.15) * rowHeight) +
        'L' +
        (laneWidth + x * unitWidth) +
        ' ' +
        (e.clientY - board.getBoundingClientRect().top),
    )
    tip(e, d.to ? '连接至 ' + schedule.by.get(d.to).task.name : '拖到后续任务上')
    return
  }

  const { draft, movedTask, index, start } = dragDraft(
    project,
    schedule,
    selectedId,
    d.mode,
    delta,
    rowAt(e),
    unitWidth,
    snap && !e.altKey,
  )
  try {
    const preview = plan(draft)
    d.result = draft
    render(draft, preview)
    board.children[index + 1].classList.add('highlight')
    const ref =
      laneWidth + unitWidth * (d.mode === 'right' ? movedTask.s + movedTask.d : movedTask.s)
    $('guide').setAttribute(
      'd',
      'M' + ref + ' ' + rulerHeight + 'v' + rowHeight * draft.rows.length,
    )
    tip(
      e,
      movedTask.s +
        ' – ' +
        (movedTask.s + movedTask.d) +
        ' · ' +
        movedTask.d +
        ' ' +
        draft.unit +
        (d.mode === 'move' && start < movedTask.s
          ? ' · ' + reason(preview.by.get(selectedId), preview, draft.unit)
          : ''),
    )
  } catch (err) {
    d.result = null
    render(project, schedule)
    board.children[index + 1].classList.add('bad')
    tip(e, err.message)
  }
}
window.addEventListener('pointermove', movement)
function release(cancel = false) {
  if (!drag) return
  const d = drag
  drag = null
  cancelAnimationFrame(scrollFrame)
  $('tip').hidden = true
  if (d.mode === 'seek') return
  if (!cancel && d.to) {
    lines = true
    edit((draft) => draft.edges.push([selectedId, d.to]))
  } else if (!cancel && d.result) commit(d.result)
  else draw()
}
window.onpointerup = () => release()
window.onpointercancel = window.onblur = () => release(true)
let source = null
board.ondragstart = (e) => {
  if (!e.target.closest('.grip')) return
  source = +e.target.closest('.line').dataset.i
  e.dataTransfer.setData('text/plain', source)
}
board.ondragover = (e) => {
  if (source != null) e.preventDefault()
}
board.ondrop = (e) => {
  if (source == null) return
  e.preventDefault()
  const target = rowAt(e)
  edit((draft) => draft.rows.splice(target, 0, draft.rows.splice(source, 1)[0]))
  source = null
}
window.ondragend = () => (source = null)

const commands = {
  ...dialogs,
  add: (i) => add(i === undefined ? undefined : +i),
  rowMenu: (i) => dialogs.rowMenu(+i),
  unlink: dialogs.unlinkTask,
  newRow,
  duplicate,
  removeTask,
  follow,
  autoChange,
  togglePlay,
  fit,
  earlier: () => moveWithinRow(-1),
  later: () => moveWithinRow(1),
  color: (i) => edit((draft, task) => (task.c = +i)),
  undo: () => historyStep(-1),
  redo: () => historyStep(1),
  reset() {
    pausePlayback()
    seek(0)
  },
  zoomIn: () => scale(1.25),
  zoomOut: () => scale(0.8),
  zoomReset() {
    zoom = 1
    draw()
  },
  snap() {
    snap = !snap
    draw()
  },
  critical() {
    critical = !critical
    draw()
  },
  lines() {
    lines = !lines
    draw()
  },
  close: () => dialog.close(),
  import: () => $('file').click(),
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-cmd]')
  if (button) commands[button.dataset.cmd](button.dataset.value)
})
$('props').addEventListener('change', ({ target }) => {
  const value = target.value
  switch (target.dataset.field) {
    case 'name':
      edit((draft, task) => (task.name = value.trim()))
      break
    case 'row':
      transfer(+value)
      break
    case 'min':
      edit((draft, task) => (task.min = task.s = +value))
      break
    case 'duration':
      edit((draft, task) => (task.d = +value))
      break
  }
})
window.onkeydown = (e) => {
  if (dialog.open) return
  if (e.key === 'Escape') return release(true)
  if (drag || e.target.matches('input,select,textarea')) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    historyStep(e.shiftKey ? 1 : -1)
  }
  if (e.key === 'Delete') removeTask()
}
window.onresize = () => {
  if (!drag) draw()
}
draw()
