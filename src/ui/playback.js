import { $, icon } from './shared.js'
export function createPlayer(viewport, read, notify) {
  let pos = 0,
    clock = 0,
    running = false
  function paint(draft, preview) {
    const { laneWidth, unitWidth, rulerHeight, rowHeight, board } = read()
    const bar = $('needle')
    bar.style.cssText =
      'left:' +
      (laneWidth + unitWidth * pos) +
      'px;top:' +
      rulerHeight +
      'px;height:' +
      rowHeight * draft.rows.length +
      'px;display:' +
      (pos || running ? 'block' : 'none')
    for (let el of board.querySelectorAll('.task')) {
      let node = preview.by.get(el.dataset.id),
        active = running || pos > 0
      el.classList.toggle('running', active && pos >= node.task.s && pos < node.end)
      el.classList.toggle('done', active && pos >= node.end)
      const wait = [...node.predecessors].some((id) => preview.by.get(id).end > pos)
      el.querySelector('span').textContent =
        node.task.d +
        ' ' +
        draft.unit +
        (active
          ? ' · ' +
            (pos >= node.end
              ? '已完成'
              : pos >= node.task.s
                ? '执行中'
                : wait
                  ? '等待前置'
                  : '未开始')
          : '')
      let pct = active ? Math.max(0, Math.min(100, ((pos - node.task.s) / node.task.d) * 100)) : 0
      el.style.backgroundImage =
        'linear-gradient(to right,#ffffff50 ' + pct + '%,transparent ' + pct + '%)'
    }
  }
  function seek(x) {
    const { schedule, project } = read()
    pos = Math.max(0, Math.min(schedule.total, x))
    paint(project, schedule)
  }
  function pausePlayback() {
    running = false
    cancelAnimationFrame(clock)
    $('play').innerHTML = icon('play') + '模拟执行'
  }
  function togglePlay() {
    const { schedule } = read()
    if (running) return pausePlayback()
    if (!schedule.total) return notify('请先添加任务')
    if (pos >= schedule.total) pos = 0
    running = true
    $('play').innerHTML = icon('pause') + '暂停执行'
    let last = performance.now()
    function frame(now) {
      const { laneWidth, unitWidth } = read()
      seek(pos + ((now - last) / 1000) * +$('speed').value)
      last = now
      if (
        pos * unitWidth > viewport.scrollLeft + viewport.clientWidth - laneWidth - 15 ||
        pos * unitWidth < viewport.scrollLeft
      )
        viewport.scrollLeft = pos * unitWidth - 40
      if (pos >= schedule.total) pausePlayback()
      else clock = requestAnimationFrame(frame)
    }
    clock = requestAnimationFrame(frame)
  }
  return {
    seek,
    paint,
    pausePlayback,
    togglePlay,
    get position() {
      return pos
    },
  }
}
