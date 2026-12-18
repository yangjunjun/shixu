/**
 * Validate and schedule a writable draft. Only task.s is normalized in place.
 * Strict mode rejects inconsistent persisted start times instead of repairing them.
 * Same-track order and explicit dependencies share the same graph.
 */
export function plan(project, strict = false) {
  const fail = (message) => {
    throw Error(message)
  }
  const check = (b, message = '项目数据不完整') => {
    if (!b) fail(message)
  }
  const num = (node) => Number.isSafeInteger(node) && node >= 0
  const valid = (s) => typeof s == 'string' && s.trim() && s.length <= 100
  check(
    project.v === 1 &&
      valid(project.name) &&
      ['分钟', '秒', '小时'].includes(project.unit) &&
      typeof project.auto === 'boolean' &&
      Array.isArray(project.rows) &&
      project.rows.length &&
      Array.isArray(project.edges),
  )
  const list = project.rows.flatMap((r) => r.tasks),
    by = new Map(),
    order = []
  for (const [i, r] of project.rows.entries()) {
    check(valid(r.name) && Array.isArray(r.tasks))
    for (const task of r.tasks) {
      check(
        /^[a-zA-Z0-9_-]+$/.test(task.id) &&
          typeof task.id === 'string' &&
          !by.has(task.id) &&
          valid(task.name) &&
          num(task.d) &&
          task.d > 0 &&
          num(task.min) &&
          num(task.c) &&
          task.c < 6 &&
          (num(task.s) || (task.s == null && !strict)),
        '任务参数或 ID 无效',
      )
      by.set(task.id, { task, i, predecessors: new Set(), successors: new Set() })
    }
  }
  function link(a, b) {
    check(by.has(a) && by.has(b) && a !== b, '依赖无效，不能连接自身或不存在的任务')
    by.get(a).successors.add(b)
    by.get(b).predecessors.add(a)
  }
  for (const r of project.rows) r.tasks.slice(1).forEach((task, j) => link(r.tasks[j].id, task.id))
  const seen = new Set()
  for (const pair of project.edges) {
    check(Array.isArray(pair) && pair.length === 2)
    check(!seen.has(pair.join(':')), '该依赖已存在')
    seen.add(pair.join(':'))
    link(...pair)
  }
  let total = 0,
    T = 0
  // Forward pass computes both earliest and actual completion.
  function visit(node, path) {
    if (node.done) return
    if (node.busy)
      fail(
        '循环依赖 · ' +
          [...path.slice(path.indexOf(node)), node]
            .reverse()
            .map((k) => k.task.name)
            .join(' → '),
      )
    node.busy = true
    const task = node.task
    let es = task.min,
      required = task.min
    for (const id of node.predecessors) {
      const a = by.get(id)
      visit(a, [...path, node])
      es = Math.max(es, a.ef)
      required = Math.max(required, a.end)
    }
    if (!project.auto && task.s != null && task.s < required)
      fail('「' + task.name + '」时间冲突，请开启联动或调整位置')
    if (strict && project.auto) check(task.s === required, '排程与依赖不一致')
    if (project.auto || task.s == null) task.s = required
    Object.assign(node, { es, ef: es + task.d, end: task.s + task.d, done: true })
    check(num(node.end), '时间超出范围')
    T = Math.max(T, node.ef)
    total = Math.max(total, node.end)
    order.push(node)
  }
  for (const node of by.values()) visit(node, [])
  // Reverse pass computes slack against the earliest project finish.
  for (const node of order.reverse()) {
    node.slack = Math.min(T, ...[...node.successors].map((id) => by.get(id).ls)) - node.ef
    node.ls = node.es + node.slack
  }
  return { by, total, T, list }
}
export function demo() {
  let k = 0
  const task = (name, d, c, min = 0) => ({ name, d, c, min, id: 't' + ++k })
  return {
    v: 1,
    name: '发布流程',
    unit: '分钟',
    auto: true,
    edges: [],
    rows: [
      [
        task('安装依赖', 2, 0),
        task('构建项目', 4, 1),
        task('部署环境', 3, 2),
        task('冒烟测试', 3, 3),
      ],
      [task('代码检查', 3, 3), task('单元测试', 5, 4)],
      [task('准备数据', 4, 5, 2), task('接口测试', 5, 1)],
      [],
    ].map((tasks, i) => ({ name: '轨道 ' + (i + 1), tasks })),
  }
}
