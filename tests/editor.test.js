import test from 'node:test'
import assert from 'node:assert/strict'
import { demo, plan } from '../src/domain/schedule.js'
import { parseProject, saveProject, loadProject } from '../src/editor/storage.js'
import { dragDraft } from '../src/editor/drag.js'
import { createHistory } from '../src/editor/history.js'

test('undo limit and redo invalidation', () => {
  const history = createHistory(2)
  for (const state of [1, 2, 3]) history.record(state)
  assert.equal(history.step(-1, 4), 3)
  assert.equal(history.step(-1, 3), 2)
  assert.equal(history.canUndo, false)
  assert.equal(history.step(1, 2), 3)
  history.record(3)
  assert.equal(history.canRedo, false)
})
test('shixu-v1 project retains manual gaps after reload', () => {
  const project = demo()
  plan(project)
  project.auto = false
  project.rows[1].tasks[1].s = 6
  const storage = {
    setItem(key, value) {
      this[key] = value
    },
    getItem(key) {
      return this[key]
    },
  }
  saveProject(storage, project)
  assert.ok(storage['shixu-v1'])
  assert.deepEqual(loadProject(storage), project)
})
test('reject invalid references, duplicate IDs, invalid dates and inconsistent starts', () => {
  for (const mutate of [
    (project) => project.edges.push(['t1', 'unknown']),
    (project) => (project.rows[0].tasks[1].id = 't1'),
    (project) => (project.rows[0].tasks[0].d = -1),
    (project) => (project.rows[0].tasks[0].s = 42),
  ]) {
    const project = demo()
    plan(project)
    mutate(project)
    assert.throws(() => parseProject(JSON.stringify(project)))
  }
})
test('drag preview never mutates current project and snaps to predecessor', () => {
  const project = demo(),
    schedule = plan(project),
    snapshot = structuredClone(project)
  const draft = dragDraft(project, schedule, 't6', 'move', -1.04, 0, 50, true)
  assert.deepEqual(project, snapshot)
  const resized = dragDraft(project, schedule, 't2', 'left', -4, 0, 30, true)
  assert.equal(resized.movedTask.s, 2)
  assert.equal(draft.movedTask.min, 0)
})
