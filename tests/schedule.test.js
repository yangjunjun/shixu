import test from 'node:test'
import assert from 'node:assert/strict'
import { demo, plan } from '../src/domain/schedule.js'
test('release workflow and cycle detection', () => {
  let project = demo(),
    preview = plan(project)
  assert.equal(preview.total, 12)
  assert.deepEqual(
    preview.list.filter((task) => task.s <= 6 && task.s + task.d > 6).map((task) => task.name),
    ['部署环境', '单元测试', '接口测试'],
  )
  project.edges.push(['t3', 't8'])
  preview = plan(project)
  assert.deepEqual(
    [preview.total, preview.by.get('t8').task.s, preview.by.get('t4').slack],
    [14, 9, 2],
  )
  preview.by.get('t3').task.d = 1
  preview = plan(project)
  assert.deepEqual(
    [preview.total, preview.by.get('t8').task.s, preview.by.get('t4').task.s],
    [12, 7, 7],
  )
  assert.equal(plan(JSON.parse(JSON.stringify(project)), true).total, 12)
  project.edges.push(['t8', 't1'])
  assert.throws(() => plan(project), /循环/)
})
test('manual constraints, conflicts and equal critical paths', () => {
  let project, preview
  project = demo()
  let [a, b, c] = project.rows[0].tasks
  project.rows[0].tasks = [a, b, c]
  project.rows.length = 1
  a.d = 7
  b.d = c.d = 2
  c.min = 8
  assert.equal(plan(project).total, 11)
  a.d = 3
  assert.equal(plan(project).total, 10)
  assert.equal(c.s, 8)
  project.auto = false
  a.d = 4
  assert.throws(() => plan(project), /冲突/)
  a.d = 2
  plan(project)
  assert.equal(b.s, 3)
  project.auto = true
  project.rows[0].tasks = [a]
  project.rows.push({ name: 'B', tasks: [b] })
  a.d = b.d = 5
  preview = plan(project)
  assert.ok([...preview.by.values()].every((node) => !node.slack))
  a.d = 4
  preview = plan(project)
  assert.equal(preview.total, 5)
  assert.equal(preview.by.get(a.id).slack, 1)
  a.min = 4
  a.d = 3
  assert.equal(plan(project).total, 7)
})
test('cross-track JSON roundtrip', () => {
  let project, b
  project = demo()
  plan(project)
  b = project.rows[1].tasks.pop()
  b.min = 1
  project.rows[3].tasks.push(b)
  plan(project)
  assert.equal(plan(JSON.parse(JSON.stringify(project)), true).by.get(b.id).end, 6)
})
test('500 reproducible schedules respect all dependencies and slack', () => {
  let project,
    preview,
    seed = 20261218
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 500; i++) {
    project = demo()
    for (let r of project.rows)
      for (let task of r.tasks) {
        task.d = Math.ceil(random() * 20) || 1
        task.min = Math.floor(random() * 8)
      }
    for (let j = 1; j <= 6; j++) if (random() < 0.5) project.edges.push(['t' + j, 't' + (j + 2)])
    preview = plan(project)
    for (let node of preview.by.values()) {
      assert.ok(node.slack >= 0 && node.task.s >= node.task.min)
      for (let id of node.predecessors) assert.ok(preview.by.get(id).end <= node.task.s)
      const draft = structuredClone(project)
      let task = plan(draft).by.get(node.task.id).task
      task.d += node.slack + 1
      assert.equal(plan(draft).total, preview.total + 1)
    }
  }
})
