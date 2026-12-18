import { $, icon, esc, colors, inks } from './shared.js'
export function render(
  draft,
  preview,
  { board, viewport, laneWidth, unitWidth, drag, schedule, selectedId, critical, lines },
) {
  let rulerHeight, rowHeight
  const end = Math.max(preview.total, drag?.extent || 0),
    width = Math.max(viewport.clientWidth, laneWidth + unitWidth * end + 32)
  board.style.width = width + 'px'
  const step = Math.max(1, Math.ceil(37 / unitWidth)),
    u = draft.unit
  board.style.setProperty('--step', step * unitWidth + 'px')
  let ticks = ''
  for (let x = 0; x <= (width - laneWidth - 16) / unitWidth && x < step * 3000; x += step)
    ticks += '<span class="tick" style="left:' + x * unitWidth + 'px">' + x + '</span>'
  $('total').innerHTML =
    '总耗时 <b>' +
    (drag && preview.total !== schedule.total ? schedule.total + ' → ' : '') +
    preview.total +
    '</b> ' +
    u +
    (preview.T !== preview.total ? ' · 最早 ' + preview.T : '')
  board.innerHTML =
    '<div class="ruler"><div class="lane">时间（' +
    u +
    '）</div><div class="grid">' +
    ticks +
    '</div></div>' +
    draft.rows
      .map((r, i) => {
        let body = '',
          prev = 0
        for (const task of r.tasks) {
          const node = preview.by.get(task.id),
            w = task.d * unitWidth
          if (task.s > prev)
            body +=
              '<div style="position:absolute;height:100%;left:' +
              prev * unitWidth +
              'px;width:' +
              (task.s - prev) * unitWidth +
              'px" title="' +
              esc(reason(node, preview, draft.unit)) +
              '"></div>'
          prev = node.end
          if (
            critical &&
            !node.slack &&
            task.min > 0 &&
            node.es === task.min &&
            task.min > prevTime(node, preview)
          )
            body +=
              '<div style="position:absolute;top:48%;left:' +
              prevTime(node, preview) * unitWidth +
              'px;width:' +
              (task.min - prevTime(node, preview)) * unitWidth +
              'px;border-top:3px dotted #db761a" title="手动等待"></div>'
          if (critical && node.es !== task.s)
            body +=
              '<div class="ghost" style="left:' +
              node.es * unitWidth +
              'px;width:' +
              w +
              'px"></div>'
          body +=
            '<div data-id="' +
            task.id +
            '" title="' +
            esc(
              task.name +
                ' · ' +
                task.s +
                '–' +
                node.end +
                ' ' +
                u +
                ' · ' +
                reason(node, preview, draft.unit),
            ) +
            '" class="task ' +
            (selectedId === task.id ? 'selected ' : '') +
            (critical && !node.slack ? 'key' : '') +
            '" style="left:' +
            task.s * unitWidth +
            'px;width:' +
            w +
            'px;--bg:' +
            colors[task.c] +
            ';--ink:' +
            inks[task.c] +
            ';' +
            (w < 52 ? 'padding:0 3px;' : '') +
            '"><strong>' +
            esc(task.name) +
            '</strong><span>' +
            task.d +
            ' ' +
            u +
            '</span><em data-action="left"></em><em data-action="right"></em><u data-action="wire" title="拖至后续任务创建依赖"></u></div>'
        }
        return (
          '<div class="line" data-i="' +
          i +
          '"><div class="lane"><span class="grip" draggable="true" title="拖动轨道">⠿</span><b title="' +
          esc(r.name) +
          '">' +
          esc(r.name) +
          '</b><button data-cmd="rowMenu" data-value="' +
          i +
          '">' +
          icon('more') +
          '</button></div><div class="grid">' +
          (body ||
            '<button class="empty" style="width:' +
              Math.max(60, viewport.clientWidth - laneWidth - 30) +
              'px" data-cmd="add" data-value="' +
              i +
              '">' +
              icon('plus') +
              '添加任务</button>') +
          '</div></div>'
        )
      })
      .join('') +
    '<button class="newrow" data-cmd="newRow" style="width:' +
    viewport.clientWidth +
    'px">' +
    icon('plus') +
    '添加轨道</button><svg class="wires" id="wires"></svg><div id="needle"><i></i></div>'
  rulerHeight = board.firstChild.getBoundingClientRect().height
  rowHeight = board.children[1].getBoundingClientRect().height
  let paths = ''
  if (lines || critical)
    for (const [a, b] of draft.edges) {
      const x = preview.by.get(a),
        y = preview.by.get(b),
        k = critical && !x.slack && !y.slack && x.ef === y.es
      if (!lines && !k) continue
      const ax = laneWidth + x.end * unitWidth,
        ay = rulerHeight + (x.i + 0.5) * rowHeight,
        bx = laneWidth + y.task.s * unitWidth,
        by = rulerHeight + (y.i + 0.5) * rowHeight,
        mid = ay + (y.i >= x.i ? 0.5 : -0.5) * rowHeight
      const color = k ? '#dc681d' : a === selectedId || b === selectedId ? '#2459ec' : '#65799d'
      paths +=
        '<path d="M' +
        (ax - 10) +
        ' ' +
        ay +
        'V' +
        mid +
        'H' +
        (bx + 10) +
        'V' +
        by +
        '" fill="none" stroke="' +
        color +
        '" stroke-width="2" marker-end="url(#arr)"/>'
    }
  $('wires').innerHTML =
    '<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#465ba0"/></marker></defs>' +
    paths +
    '<path id="guide" stroke="#285bfa" fill="none" stroke-dasharray="5 3" stroke-width="2"/>'
  return { rulerHeight, rowHeight }
}
export function reason(node, preview, unit) {
  const a = [...node.predecessors].map((id) => preview.by.get(id)),
    last = a.filter((v) => v.end === node.task.s)
  return last.length
    ? '等待 ' +
        last.map((v) => v.task.name).join('、') +
        ' 完成' +
        (a.length > 1
          ? ' · 相差 ' + (node.task.s - Math.min(...a.map((v) => v.end))) + ' ' + unit
          : '')
    : node.task.s
      ? '手动开始时间 ' + node.task.s
      : '可立即开始'
}
export function renderInspector(project, schedule, selectedId) {
  const unit = project.unit
  const node = schedule.by.get(selectedId),
    box = $('props')
  if (!node) {
    box.innerHTML = '<button class="primary" data-cmd="add">＋ 添加第一个任务</button>'
    return
  }
  const task = node.task
  box.innerHTML =
    '<div class="flex"><div class="dot" style="background:' +
    colors[task.c] +
    '"></div><input id="name" maxlength="80" title="任务名称" value="' +
    esc(task.name) +
    '" data-field="name"><label class="item">轨道<select class="rowselect" data-field="row">' +
    project.rows
      .map(
        (r, i) =>
          '<option value="' +
          i +
          '" ' +
          (i === node.i ? 'selected' : '') +
          '>' +
          esc(r.name) +
          '</option>',
      )
      .join('') +
    '</select></label><label class="item">最早开始<input type="number" min="0" value="' +
    task.min +
    '" data-field="min"></label><label class="item">时长<input type="number" min="1" value="' +
    task.d +
    '" data-field="duration">' +
    unit +
    '</label><div class="space"></div><div class="palette">' +
    colors
      .map(
        (c, i) =>
          '<button title="颜色 ' +
          (i + 1) +
          '" class="' +
          (task.c === i ? 'active' : '') +
          '" style="background:' +
          c +
          '" data-cmd="color" data-value="' +
          i +
          '"></button>',
      )
      .join('') +
    '</div><span class="div"></span><button title="复制" data-cmd="duplicate">' +
    icon('copy') +
    '</button><button title="删除" class="danger" data-cmd="removeTask">' +
    icon('trash') +
    '</button></div><div class="meta"><b>实际 ' +
    task.s +
    ' – ' +
    node.end +
    ' ' +
    unit +
    '</b><span>' +
    esc(reason(node, schedule, unit)) +
    '</span><span>' +
    (node.slack ? '可延迟 ' + node.slack + ' ' + unit : '关键任务 · 时差 0') +
    '</span><button data-cmd="deps">前置任务 (' +
    node.predecessors.size +
    ')</button><button data-cmd="earlier">前移</button><button data-cmd="later">后移</button><button data-cmd="follow">紧跟前项</button></div>'
}
function prevTime(node, preview) {
  return Math.max(0, ...[...node.predecessors].map((id) => preview.by.get(id).ef))
}
