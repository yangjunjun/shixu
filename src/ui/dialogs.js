import { $, icon, esc } from './shared.js'
import { demo } from '../domain/schedule.js'
import { parseProject } from '../editor/storage.js'
export function createDialogs({
  dialog,
  pausePlayback,
  edit,
  commit,
  notify,
  resetView,
  showLines,
  read,
}) {
  function modal(title, html) {
    pausePlayback()
    dialog.innerHTML =
      '<div class="flex"><h2>' +
      title +
      '</h2><div class="space"></div><button data-cmd="close">' +
      icon('close') +
      '</button></div><hr>' +
      html
    if (!dialog.open) dialog.showModal()
  }
  function rowMenu(i) {
    const { project, schedule } = read()
    const r = project.rows[i]
    modal(
      '轨道设置',
      '<label>名称<input id="rn" maxlength="60" value="' +
        esc(r.name) +
        '"></label><p>' +
        r.tasks.length +
        ' 个任务 · ' +
        project.edges.filter((e) => r.tasks.some((task) => e.includes(task.id))).length +
        ' 条关联依赖</p><div class="flex"><button class="danger" id="delrow">删除轨道</button><div class="space"></div><button id="savern" class="primary">保存</button></div>',
    )
    $('savern').onclick = () => {
      if (edit((draft) => (draft.rows[i].name = $('rn').value.trim()))) dialog.close()
    }
    $('delrow').onclick = () => {
      const links = project.edges.filter((e) => r.tasks.some((task) => e.includes(task.id)))
      if (
        r.tasks.length &&
        !confirm(
          '删除 ' +
            r.tasks.map((task) => task.name).join('、') +
            '？\n' +
            links.map((e) => e.map((id) => schedule.by.get(id).task.name).join(' → ')).join('\n'),
        )
      )
        return
      edit((draft) => {
        draft.rows.splice(i, 1)
        if (!draft.rows.length) draft.rows = [{ name: '轨道 1', tasks: [] }]
        draft.edges = draft.edges.filter((e) => !r.tasks.some((task) => e.includes(task.id)))
      })
      dialog.close()
    }
  }
  function deps() {
    const { project, schedule, selectedId } = read()
    let node = schedule.by.get(selectedId),
      a = project.rows[node.i].tasks,
      prev = a[a.indexOf(node.task) - 1]
    modal(
      '前置任务 · ' + esc(node.task.name),
      '<p>同轨前项　' +
        esc(prev?.name || '无') +
        '</p>' +
        project.edges
          .filter((e) => e[1] === selectedId)
          .map(
            ([id]) =>
              '<div class="flex">' +
              esc(schedule.by.get(id).task.name) +
              '<div class="space"></div><button class="danger" data-cmd="unlink" data-value="' +
              id +
              '">移除依赖</button></div>',
          )
          .join('') +
        '<label>新增依赖<select id="pred"><option value="">选择前置任务</option>' +
        schedule.list
          .filter((task) => task.id !== selectedId && !node.predecessors.has(task.id))
          .map(
            (task) =>
              '<option value="' +
              task.id +
              '">' +
              esc(project.rows[schedule.by.get(task.id).i].name + ' / ' + task.name) +
              '</option>',
          )
          .join('') +
        '</select></label><button class="primary" id="connect">添加依赖</button>',
    )
    $('connect').onclick = () => {
      let id = $('pred').value
      if (id) {
        dialog.close()
        showLines()
        edit((draft) => draft.edges.push([id, selectedId]))
      }
    }
  }
  function unlinkTask(id) {
    const { selectedId } = read()
    dialog.close()
    edit((draft) => (draft.edges = draft.edges.filter((e) => e[0] !== id || e[1] !== selectedId)))
  }
  function projects() {
    const { project } = read()
    modal(
      '项目管理',
      '<div class="flex"><input id="pn" maxlength="60" style="flex:1" value="' +
        esc(project.name) +
        '"><button class="primary" id="rename">重命名</button></div><hr><button data-cmd="exportPlan">导出项目 JSON</button><button data-cmd="import">从 JSON 导入</button><button data-cmd="example">加载发布流程示例</button><hr><div class="flex"><select id="unit"><option>分钟</option><option>秒</option><option>小时</option></select><button class="primary" data-cmd="blank">新建空白项目</button></div><p>当前项目自动保存在此浏览器。切换前可导出 JSON 留存。</p>',
    )
    $('rename').onclick = () => {
      if ($('pn').value.trim()) {
        edit((draft) => (draft.name = $('pn').value.trim()))
        dialog.close()
      }
    }
  }
  function blank() {
    let draft = demo()
    draft.name = '未命名项目'
    draft.unit = $('unit').value
    draft.rows.forEach((r) => (r.tasks = []))
    replacePlan(draft)
  }
  function replacePlan(draft) {
    if (confirm('打开新项目？当前项目可通过撤销恢复，刷新后仅保留新项目。')) {
      dialog.close()
      resetView()
      commit(draft, null)
    }
  }
  function exportPlan() {
    const { project } = read()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }),
    )
    a.download = project.name + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    dialog.close()
  }
  $('file').onchange = async (e) => {
    const f = e.target.files[0]
    if (!f) return
    try {
      let draft = parseProject(await f.text())
      replacePlan(draft)
    } catch (err) {
      dialog.close()
      notify('导入失败 · ' + err.message)
    }
    e.target.value = ''
  }
  function help() {
    modal(
      '操作指南',
      '<p><b>编排</b>　双击空白新增，拖动中央换位或换轨，拖两端调时长。按 Alt 暂停吸附，Esc 取消拖动。拖动轨道左侧点阵可调整行序。</p><p><b>联动</b>　同一轨道依次执行。手动留白会设置最早开始时间，点击「紧跟前项」清除。关闭联动时不挤动其他任务。</p><p><b>依赖</b>　拖动右上蓝点到后续任务。选中后续任务，在下方「前置任务」中移除连线。</p><p><b>关键路径</b>　橙色描边表示按最早排程计算的零时差任务。虚线框表示最早可行位置。</p><p><b>模拟</b>　1× 时每秒走一格，拖动刻度定位。Delete 删除，Ctrl / ⌘ + Z 撤销，加入 Shift 重做。</p>',
    )
  }

  return {
    rowMenu,
    deps,
    unlinkTask,
    projects,
    help,
    exportPlan,
    blank,
    example: () => replacePlan(demo()),
  }
}
