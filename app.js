(() => {
  // src/ui/shared.js
  var $ = (s) => document.getElementById(s);
  var copy = structuredClone;
  var esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  var icons = {
    plus: "M12 5v14M5 12h14",
    minus: "M4 12h16",
    undo: "M9 5L3 11l6 6M3 11h11q7 0 7 8",
    redo: "M15 5l6 6-6 6m6-6H10q-7 0-7 8",
    folder: "M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20",
    down: "M6 9l6 6 6-6",
    play: "M6 4l14 8-14 8z",
    pause: "M8 5v14M16 5v14",
    reset: "M5 5v14M20 5L9 12l11 7z",
    link: "M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3",
    snap: "M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0zM4 9h5m6 0h5",
    edge: "M2 4h7v5H2zM15 15h7v5h-7zM9 6h3v11h3",
    path: "M3 5h5v5H3zM16 14h5v5h-5zM8 7h10v7M5 10v7h5",
    fit: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
    move: "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
    size: "M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1",
    copy: "M9 9h12v12H9zM15 6V3H3v12h3",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
    close: "M6 6l12 12M6 18L18 6",
    more: "M4 12h.2m7.8 0h.2m7.8 0h.2"
  };
  var icon = (k) => '<svg viewBox="0 0 24 24" fill="' + (k === "play" ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="' + (k === "more" ? 3 : 1.8) + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[k] + '"/></svg>';
  var colors = ["#aaddff", "#c5bcff", "#ffcaab", "#a5edcd", "#92bdff", "#ffdf91"];
  var inks = ["#123f67", "#362e75", "#773820", "#15553e", "#123d83", "#714a13"];

  // src/ui/task-actions.js
  function createTaskActions({ read: read2, edit: edit2, viewport: viewport2 }) {
    function createId() {
      return "i" + Math.random().toString(36).slice(2);
    }
    function add2(i, x = null) {
      const { schedule: schedule2, selectedId: selectedId2 } = read2();
      i ??= schedule2.by.get(selectedId2)?.i ?? 0;
      const id = createId();
      edit2((draft) => {
        const tasks = draft.rows[i].tasks, task = { id, name: "\u65B0\u4EFB\u52A1", d: 1, c: schedule2.list.length % 6, min: x ?? 0, s: x ?? null };
        let j = x == null ? -1 : tasks.findIndex((v) => v.s >= x);
        tasks.splice(j < 0 ? tasks.length : j, 0, task);
      }, id);
      if (read2().selectedId === id) {
        document.querySelector('[data-id="' + id + '"]').scrollIntoView({ block: "nearest", inline: "nearest" });
        $("name").select();
      }
    }
    function newRow2() {
      edit2((draft) => draft.rows.push({ name: "\u8F68\u9053 " + (draft.rows.length + 1), tasks: [] }));
      viewport2.scrollTop = viewport2.scrollHeight;
    }
    function removeTask2() {
      const { project: project2, selectedId: selectedId2 } = read2();
      if (!selectedId2 || project2.edges.some((e) => e.includes(selectedId2)) && !confirm("\u5220\u9664\u8BE5\u4EFB\u52A1\u53CA\u5173\u8054\u4F9D\u8D56\u7EBF\uFF1F"))
        return;
      edit2((draft) => {
        draft.rows.forEach((r) => r.tasks = r.tasks.filter((task) => task.id !== selectedId2));
        draft.edges = draft.edges.filter((e) => !e.includes(selectedId2));
      });
    }
    function duplicate2() {
      const { schedule: schedule2, selectedId: selectedId2 } = read2();
      let id = createId();
      edit2((draft, task) => {
        let a = draft.rows[schedule2.by.get(selectedId2).i].tasks;
        a.splice(a.indexOf(task) + 1, 0, {
          ...task,
          id,
          name: task.name.slice(0, 75) + " \u526F\u672C",
          s: null,
          min: 0
        });
      }, id);
    }
    function transfer2(i) {
      const { schedule: schedule2, selectedId: selectedId2 } = read2();
      edit2((draft, task) => {
        let a = draft.rows[schedule2.by.get(selectedId2).i].tasks;
        a.splice(a.indexOf(task), 1);
        task.min = task.s;
        draft.rows[i].tasks.push(task);
      });
    }
    function moveWithinRow2(k) {
      const { schedule: schedule2, selectedId: selectedId2 } = read2();
      edit2((draft, task) => {
        let a = draft.rows[schedule2.by.get(selectedId2).i].tasks, j = a.indexOf(task);
        if (a[j + k]) {
          a.splice(j, 1);
          a.splice(j + k, 0, task);
          task.min = 0;
          task.s = null;
        }
      });
    }
    function follow2() {
      edit2((draft, task) => {
        task.min = 0;
        task.s = null;
      });
    }
    return { add: add2, newRow: newRow2, removeTask: removeTask2, duplicate: duplicate2, transfer: transfer2, moveWithinRow: moveWithinRow2, follow: follow2 };
  }

  // src/domain/schedule.js
  function plan(project2, strict = false) {
    const fail = (message) => {
      throw Error(message);
    };
    const check = (b, message = "\u9879\u76EE\u6570\u636E\u4E0D\u5B8C\u6574") => {
      if (!b) fail(message);
    };
    const num = (node) => Number.isSafeInteger(node) && node >= 0;
    const valid = (s) => typeof s == "string" && s.trim() && s.length <= 100;
    check(
      project2.v === 1 && valid(project2.name) && ["\u5206\u949F", "\u79D2", "\u5C0F\u65F6"].includes(project2.unit) && typeof project2.auto === "boolean" && Array.isArray(project2.rows) && project2.rows.length && Array.isArray(project2.edges)
    );
    const list = project2.rows.flatMap((r) => r.tasks), by = /* @__PURE__ */ new Map(), order = [];
    for (const [i, r] of project2.rows.entries()) {
      check(valid(r.name) && Array.isArray(r.tasks));
      for (const task of r.tasks) {
        check(
          /^[a-zA-Z0-9_-]+$/.test(task.id) && typeof task.id === "string" && !by.has(task.id) && valid(task.name) && num(task.d) && task.d > 0 && num(task.min) && num(task.c) && task.c < 6 && (num(task.s) || task.s == null && !strict),
          "\u4EFB\u52A1\u53C2\u6570\u6216 ID \u65E0\u6548"
        );
        by.set(task.id, { task, i, predecessors: /* @__PURE__ */ new Set(), successors: /* @__PURE__ */ new Set() });
      }
    }
    function link(a, b) {
      check(by.has(a) && by.has(b) && a !== b, "\u4F9D\u8D56\u65E0\u6548\uFF0C\u4E0D\u80FD\u8FDE\u63A5\u81EA\u8EAB\u6216\u4E0D\u5B58\u5728\u7684\u4EFB\u52A1");
      by.get(a).successors.add(b);
      by.get(b).predecessors.add(a);
    }
    for (const r of project2.rows) r.tasks.slice(1).forEach((task, j) => link(r.tasks[j].id, task.id));
    const seen = /* @__PURE__ */ new Set();
    for (const pair of project2.edges) {
      check(Array.isArray(pair) && pair.length === 2);
      check(!seen.has(pair.join(":")), "\u8BE5\u4F9D\u8D56\u5DF2\u5B58\u5728");
      seen.add(pair.join(":"));
      link(...pair);
    }
    let total = 0, T = 0;
    function visit(node, path) {
      if (node.done) return;
      if (node.busy)
        fail(
          "\u5FAA\u73AF\u4F9D\u8D56 \xB7 " + [...path.slice(path.indexOf(node)), node].reverse().map((k) => k.task.name).join(" \u2192 ")
        );
      node.busy = true;
      const task = node.task;
      let es = task.min, required = task.min;
      for (const id of node.predecessors) {
        const a = by.get(id);
        visit(a, [...path, node]);
        es = Math.max(es, a.ef);
        required = Math.max(required, a.end);
      }
      if (!project2.auto && task.s != null && task.s < required)
        fail("\u300C" + task.name + "\u300D\u65F6\u95F4\u51B2\u7A81\uFF0C\u8BF7\u5F00\u542F\u8054\u52A8\u6216\u8C03\u6574\u4F4D\u7F6E");
      if (strict && project2.auto) check(task.s === required, "\u6392\u7A0B\u4E0E\u4F9D\u8D56\u4E0D\u4E00\u81F4");
      if (project2.auto || task.s == null) task.s = required;
      Object.assign(node, { es, ef: es + task.d, end: task.s + task.d, done: true });
      check(num(node.end), "\u65F6\u95F4\u8D85\u51FA\u8303\u56F4");
      T = Math.max(T, node.ef);
      total = Math.max(total, node.end);
      order.push(node);
    }
    for (const node of by.values()) visit(node, []);
    for (const node of order.reverse()) {
      node.slack = Math.min(T, ...[...node.successors].map((id) => by.get(id).ls)) - node.ef;
      node.ls = node.es + node.slack;
    }
    return { by, total, T, list };
  }
  function demo() {
    let k = 0;
    const task = (name, d, c, min = 0) => ({ name, d, c, min, id: "t" + ++k });
    return {
      v: 1,
      name: "\u53D1\u5E03\u6D41\u7A0B",
      unit: "\u5206\u949F",
      auto: true,
      edges: [],
      rows: [
        [
          task("\u5B89\u88C5\u4F9D\u8D56", 2, 0),
          task("\u6784\u5EFA\u9879\u76EE", 4, 1),
          task("\u90E8\u7F72\u73AF\u5883", 3, 2),
          task("\u5192\u70DF\u6D4B\u8BD5", 3, 3)
        ],
        [task("\u4EE3\u7801\u68C0\u67E5", 3, 3), task("\u5355\u5143\u6D4B\u8BD5", 5, 4)],
        [task("\u51C6\u5907\u6570\u636E", 4, 5, 2), task("\u63A5\u53E3\u6D4B\u8BD5", 5, 1)],
        []
      ].map((tasks, i) => ({ name: "\u8F68\u9053 " + (i + 1), tasks }))
    };
  }

  // src/editor/history.js
  function createHistory(limit = 100) {
    const past = [], future = [];
    return {
      get canUndo() {
        return past.length > 0;
      },
      get canRedo() {
        return future.length > 0;
      },
      record(snapshot) {
        past.push(snapshot);
        if (past.length > limit) past.shift();
        future.length = 0;
      },
      step(direction, current) {
        const [from, to] = direction < 0 ? [past, future] : [future, past];
        if (!from.length) return null;
        to.push(current);
        return from.pop();
      }
    };
  }

  // src/editor/storage.js
  var storageKey = "shixu-v1";
  function parseProject(text) {
    const project2 = JSON.parse(text);
    plan(project2, true);
    return project2;
  }
  function loadProject(storage) {
    const raw = storage.getItem(storageKey);
    return raw === null ? null : parseProject(raw);
  }
  function saveProject(storage, project2) {
    storage.setItem(storageKey, JSON.stringify(project2));
  }

  // src/editor/drag.js
  function dragDraft(project2, schedule2, selectedId2, mode, delta, targetRow, pixelsPerUnit, snap2) {
    const { task, i, end, predecessors } = schedule2.by.get(selectedId2);
    const draft = structuredClone(project2), sourceTasks = draft.rows[i].tasks, movedTask = sourceTasks.find((o) => o.id === selectedId2);
    let raw = (mode === "right" ? end : task.s) + delta, near = null, dist = 6 / pixelsPerUnit;
    if (snap2) {
      for (let k of schedule2.list)
        if (k.id !== selectedId2)
          for (let edge of [k.s, k.s + k.d])
            for (let position of mode === "move" ? [edge, edge - task.d] : [edge]) {
              if (Math.abs(position - raw) <= dist) {
                near = position;
                dist = Math.abs(position - raw);
              }
            }
    }
    let start = Math.max(0, Math.round(near ?? raw)), index = i;
    if (mode === "right") movedTask.d = Math.max(1, start - task.s);
    if (mode === "left") {
      let low = Math.max(0, ...[...predecessors].map((id) => schedule2.by.get(id).end));
      movedTask.s = movedTask.min = Math.max(low, Math.min(start, end - 1));
      movedTask.d = end - movedTask.s;
    }
    if (mode === "move") {
      index = targetRow;
      sourceTasks.splice(sourceTasks.indexOf(movedTask), 1);
      let targetTasks = draft.rows[index].tasks, position = targetTasks.findIndex((k) => raw < k.s + k.d / 2);
      if (position < 0) position = targetTasks.length;
      const prev = targetTasks[position - 1];
      movedTask.s = start;
      movedTask.min = prev && near === prev.s + prev.d ? 0 : start;
      targetTasks.splice(position, 0, movedTask);
    }
    return { draft, movedTask, index, start };
  }

  // src/ui/playback.js
  function createPlayer(viewport2, read2, notify2) {
    let pos = 0, clock = 0, running = false;
    function paint(draft, preview) {
      const { laneWidth: laneWidth2, unitWidth: unitWidth2, rulerHeight: rulerHeight2, rowHeight: rowHeight2, board: board2 } = read2();
      const bar = $("needle");
      bar.style.cssText = "left:" + (laneWidth2 + unitWidth2 * pos) + "px;top:" + rulerHeight2 + "px;height:" + rowHeight2 * draft.rows.length + "px;display:" + (pos || running ? "block" : "none");
      for (let el of board2.querySelectorAll(".task")) {
        let node = preview.by.get(el.dataset.id), active = running || pos > 0;
        el.classList.toggle("running", active && pos >= node.task.s && pos < node.end);
        el.classList.toggle("done", active && pos >= node.end);
        const wait = [...node.predecessors].some((id) => preview.by.get(id).end > pos);
        el.querySelector("span").textContent = node.task.d + " " + draft.unit + (active ? " \xB7 " + (pos >= node.end ? "\u5DF2\u5B8C\u6210" : pos >= node.task.s ? "\u6267\u884C\u4E2D" : wait ? "\u7B49\u5F85\u524D\u7F6E" : "\u672A\u5F00\u59CB") : "");
        let pct = active ? Math.max(0, Math.min(100, (pos - node.task.s) / node.task.d * 100)) : 0;
        el.style.backgroundImage = "linear-gradient(to right,#ffffff50 " + pct + "%,transparent " + pct + "%)";
      }
    }
    function seek2(x) {
      const { schedule: schedule2, project: project2 } = read2();
      pos = Math.max(0, Math.min(schedule2.total, x));
      paint(project2, schedule2);
    }
    function pausePlayback2() {
      running = false;
      cancelAnimationFrame(clock);
      $("play").innerHTML = icon("play") + "\u6A21\u62DF\u6267\u884C";
    }
    function togglePlay2() {
      const { schedule: schedule2 } = read2();
      if (running) return pausePlayback2();
      if (!schedule2.total) return notify2("\u8BF7\u5148\u6DFB\u52A0\u4EFB\u52A1");
      if (pos >= schedule2.total) pos = 0;
      running = true;
      $("play").innerHTML = icon("pause") + "\u6682\u505C\u6267\u884C";
      let last = performance.now();
      function frame(now) {
        const { laneWidth: laneWidth2, unitWidth: unitWidth2 } = read2();
        seek2(pos + (now - last) / 1e3 * +$("speed").value);
        last = now;
        if (pos * unitWidth2 > viewport2.scrollLeft + viewport2.clientWidth - laneWidth2 - 15 || pos * unitWidth2 < viewport2.scrollLeft)
          viewport2.scrollLeft = pos * unitWidth2 - 40;
        if (pos >= schedule2.total) pausePlayback2();
        else clock = requestAnimationFrame(frame);
      }
      clock = requestAnimationFrame(frame);
    }
    return {
      seek: seek2,
      paint,
      pausePlayback: pausePlayback2,
      togglePlay: togglePlay2,
      get position() {
        return pos;
      }
    };
  }

  // src/ui/dialogs.js
  function createDialogs({
    dialog: dialog2,
    pausePlayback: pausePlayback2,
    edit: edit2,
    commit: commit2,
    notify: notify2,
    resetView,
    showLines,
    read: read2
  }) {
    function modal(title, html) {
      pausePlayback2();
      dialog2.innerHTML = '<div class="flex"><h2>' + title + '</h2><div class="space"></div><button data-cmd="close">' + icon("close") + "</button></div><hr>" + html;
      if (!dialog2.open) dialog2.showModal();
    }
    function rowMenu(i) {
      const { project: project2, schedule: schedule2 } = read2();
      const r = project2.rows[i];
      modal(
        "\u8F68\u9053\u8BBE\u7F6E",
        '<label>\u540D\u79F0<input id="rn" maxlength="60" value="' + esc(r.name) + '"></label><p>' + r.tasks.length + " \u4E2A\u4EFB\u52A1 \xB7 " + project2.edges.filter((e) => r.tasks.some((task) => e.includes(task.id))).length + ' \u6761\u5173\u8054\u4F9D\u8D56</p><div class="flex"><button class="danger" id="delrow">\u5220\u9664\u8F68\u9053</button><div class="space"></div><button id="savern" class="primary">\u4FDD\u5B58</button></div>'
      );
      $("savern").onclick = () => {
        if (edit2((draft) => draft.rows[i].name = $("rn").value.trim())) dialog2.close();
      };
      $("delrow").onclick = () => {
        const links = project2.edges.filter((e) => r.tasks.some((task) => e.includes(task.id)));
        if (r.tasks.length && !confirm(
          "\u5220\u9664 " + r.tasks.map((task) => task.name).join("\u3001") + "\uFF1F\n" + links.map((e) => e.map((id) => schedule2.by.get(id).task.name).join(" \u2192 ")).join("\n")
        ))
          return;
        edit2((draft) => {
          draft.rows.splice(i, 1);
          if (!draft.rows.length) draft.rows = [{ name: "\u8F68\u9053 1", tasks: [] }];
          draft.edges = draft.edges.filter((e) => !r.tasks.some((task) => e.includes(task.id)));
        });
        dialog2.close();
      };
    }
    function deps() {
      const { project: project2, schedule: schedule2, selectedId: selectedId2 } = read2();
      let node = schedule2.by.get(selectedId2), a = project2.rows[node.i].tasks, prev = a[a.indexOf(node.task) - 1];
      modal(
        "\u524D\u7F6E\u4EFB\u52A1 \xB7 " + esc(node.task.name),
        "<p>\u540C\u8F68\u524D\u9879\u3000" + esc(prev?.name || "\u65E0") + "</p>" + project2.edges.filter((e) => e[1] === selectedId2).map(
          ([id]) => '<div class="flex">' + esc(schedule2.by.get(id).task.name) + '<div class="space"></div><button class="danger" data-cmd="unlink" data-value="' + id + '">\u79FB\u9664\u4F9D\u8D56</button></div>'
        ).join("") + '<label>\u65B0\u589E\u4F9D\u8D56<select id="pred"><option value="">\u9009\u62E9\u524D\u7F6E\u4EFB\u52A1</option>' + schedule2.list.filter((task) => task.id !== selectedId2 && !node.predecessors.has(task.id)).map(
          (task) => '<option value="' + task.id + '">' + esc(project2.rows[schedule2.by.get(task.id).i].name + " / " + task.name) + "</option>"
        ).join("") + '</select></label><button class="primary" id="connect">\u6DFB\u52A0\u4F9D\u8D56</button>'
      );
      $("connect").onclick = () => {
        let id = $("pred").value;
        if (id) {
          dialog2.close();
          showLines();
          edit2((draft) => draft.edges.push([id, selectedId2]));
        }
      };
    }
    function unlinkTask(id) {
      const { selectedId: selectedId2 } = read2();
      dialog2.close();
      edit2((draft) => draft.edges = draft.edges.filter((e) => e[0] !== id || e[1] !== selectedId2));
    }
    function projects() {
      const { project: project2 } = read2();
      modal(
        "\u9879\u76EE\u7BA1\u7406",
        '<div class="flex"><input id="pn" maxlength="60" style="flex:1" value="' + esc(project2.name) + '"><button class="primary" id="rename">\u91CD\u547D\u540D</button></div><hr><button data-cmd="exportPlan">\u5BFC\u51FA\u9879\u76EE JSON</button><button data-cmd="import">\u4ECE JSON \u5BFC\u5165</button><button data-cmd="example">\u52A0\u8F7D\u53D1\u5E03\u6D41\u7A0B\u793A\u4F8B</button><hr><div class="flex"><select id="unit"><option>\u5206\u949F</option><option>\u79D2</option><option>\u5C0F\u65F6</option></select><button class="primary" data-cmd="blank">\u65B0\u5EFA\u7A7A\u767D\u9879\u76EE</button></div><p>\u5F53\u524D\u9879\u76EE\u81EA\u52A8\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668\u3002\u5207\u6362\u524D\u53EF\u5BFC\u51FA JSON \u7559\u5B58\u3002</p>'
      );
      $("rename").onclick = () => {
        if ($("pn").value.trim()) {
          edit2((draft) => draft.name = $("pn").value.trim());
          dialog2.close();
        }
      };
    }
    function blank() {
      let draft = demo();
      draft.name = "\u672A\u547D\u540D\u9879\u76EE";
      draft.unit = $("unit").value;
      draft.rows.forEach((r) => r.tasks = []);
      replacePlan(draft);
    }
    function replacePlan(draft) {
      if (confirm("\u6253\u5F00\u65B0\u9879\u76EE\uFF1F\u5F53\u524D\u9879\u76EE\u53EF\u901A\u8FC7\u64A4\u9500\u6062\u590D\uFF0C\u5237\u65B0\u540E\u4EC5\u4FDD\u7559\u65B0\u9879\u76EE\u3002")) {
        dialog2.close();
        resetView();
        commit2(draft, null);
      }
    }
    function exportPlan() {
      const { project: project2 } = read2();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(project2, null, 2)], { type: "application/json" })
      );
      a.download = project2.name + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
      dialog2.close();
    }
    $("file").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        let draft = parseProject(await f.text());
        replacePlan(draft);
      } catch (err) {
        dialog2.close();
        notify2("\u5BFC\u5165\u5931\u8D25 \xB7 " + err.message);
      }
      e.target.value = "";
    };
    function help() {
      modal(
        "\u64CD\u4F5C\u6307\u5357",
        "<p><b>\u7F16\u6392</b>\u3000\u53CC\u51FB\u7A7A\u767D\u65B0\u589E\uFF0C\u62D6\u52A8\u4E2D\u592E\u6362\u4F4D\u6216\u6362\u8F68\uFF0C\u62D6\u4E24\u7AEF\u8C03\u65F6\u957F\u3002\u6309 Alt \u6682\u505C\u5438\u9644\uFF0CEsc \u53D6\u6D88\u62D6\u52A8\u3002\u62D6\u52A8\u8F68\u9053\u5DE6\u4FA7\u70B9\u9635\u53EF\u8C03\u6574\u884C\u5E8F\u3002</p><p><b>\u8054\u52A8</b>\u3000\u540C\u4E00\u8F68\u9053\u4F9D\u6B21\u6267\u884C\u3002\u624B\u52A8\u7559\u767D\u4F1A\u8BBE\u7F6E\u6700\u65E9\u5F00\u59CB\u65F6\u95F4\uFF0C\u70B9\u51FB\u300C\u7D27\u8DDF\u524D\u9879\u300D\u6E05\u9664\u3002\u5173\u95ED\u8054\u52A8\u65F6\u4E0D\u6324\u52A8\u5176\u4ED6\u4EFB\u52A1\u3002</p><p><b>\u4F9D\u8D56</b>\u3000\u62D6\u52A8\u53F3\u4E0A\u84DD\u70B9\u5230\u540E\u7EED\u4EFB\u52A1\u3002\u9009\u4E2D\u540E\u7EED\u4EFB\u52A1\uFF0C\u5728\u4E0B\u65B9\u300C\u524D\u7F6E\u4EFB\u52A1\u300D\u4E2D\u79FB\u9664\u8FDE\u7EBF\u3002</p><p><b>\u5173\u952E\u8DEF\u5F84</b>\u3000\u6A59\u8272\u63CF\u8FB9\u8868\u793A\u6309\u6700\u65E9\u6392\u7A0B\u8BA1\u7B97\u7684\u96F6\u65F6\u5DEE\u4EFB\u52A1\u3002\u865A\u7EBF\u6846\u8868\u793A\u6700\u65E9\u53EF\u884C\u4F4D\u7F6E\u3002</p><p><b>\u6A21\u62DF</b>\u30001\xD7 \u65F6\u6BCF\u79D2\u8D70\u4E00\u683C\uFF0C\u62D6\u52A8\u523B\u5EA6\u5B9A\u4F4D\u3002Delete \u5220\u9664\uFF0CCtrl / \u2318 + Z \u64A4\u9500\uFF0C\u52A0\u5165 Shift \u91CD\u505A\u3002</p>"
      );
    }
    return {
      rowMenu,
      deps,
      unlinkTask,
      projects,
      help,
      exportPlan,
      blank,
      example: () => replacePlan(demo())
    };
  }

  // src/ui/timeline.js
  function render(draft, preview, { board: board2, viewport: viewport2, laneWidth: laneWidth2, unitWidth: unitWidth2, drag: drag2, schedule: schedule2, selectedId: selectedId2, critical: critical2, lines: lines2 }) {
    let rulerHeight2, rowHeight2;
    const end = Math.max(preview.total, drag2?.extent || 0), width = Math.max(viewport2.clientWidth, laneWidth2 + unitWidth2 * end + 32);
    board2.style.width = width + "px";
    const step = Math.max(1, Math.ceil(37 / unitWidth2)), u = draft.unit;
    board2.style.setProperty("--step", step * unitWidth2 + "px");
    let ticks = "";
    for (let x = 0; x <= (width - laneWidth2 - 16) / unitWidth2 && x < step * 3e3; x += step)
      ticks += '<span class="tick" style="left:' + x * unitWidth2 + 'px">' + x + "</span>";
    $("total").innerHTML = "\u603B\u8017\u65F6 <b>" + (drag2 && preview.total !== schedule2.total ? schedule2.total + " \u2192 " : "") + preview.total + "</b> " + u + (preview.T !== preview.total ? " \xB7 \u6700\u65E9 " + preview.T : "");
    board2.innerHTML = '<div class="ruler"><div class="lane">\u65F6\u95F4\uFF08' + u + '\uFF09</div><div class="grid">' + ticks + "</div></div>" + draft.rows.map((r, i) => {
      let body = "", prev = 0;
      for (const task of r.tasks) {
        const node = preview.by.get(task.id), w = task.d * unitWidth2;
        if (task.s > prev)
          body += '<div style="position:absolute;height:100%;left:' + prev * unitWidth2 + "px;width:" + (task.s - prev) * unitWidth2 + 'px" title="' + esc(reason(node, preview, draft.unit)) + '"></div>';
        prev = node.end;
        if (critical2 && !node.slack && task.min > 0 && node.es === task.min && task.min > prevTime(node, preview))
          body += '<div style="position:absolute;top:48%;left:' + prevTime(node, preview) * unitWidth2 + "px;width:" + (task.min - prevTime(node, preview)) * unitWidth2 + 'px;border-top:3px dotted #db761a" title="\u624B\u52A8\u7B49\u5F85"></div>';
        if (critical2 && node.es !== task.s)
          body += '<div class="ghost" style="left:' + node.es * unitWidth2 + "px;width:" + w + 'px"></div>';
        body += '<div data-id="' + task.id + '" title="' + esc(
          task.name + " \xB7 " + task.s + "\u2013" + node.end + " " + u + " \xB7 " + reason(node, preview, draft.unit)
        ) + '" class="task ' + (selectedId2 === task.id ? "selected " : "") + (critical2 && !node.slack ? "key" : "") + '" style="left:' + task.s * unitWidth2 + "px;width:" + w + "px;--bg:" + colors[task.c] + ";--ink:" + inks[task.c] + ";" + (w < 52 ? "padding:0 3px;" : "") + '"><strong>' + esc(task.name) + "</strong><span>" + task.d + " " + u + '</span><em data-action="left"></em><em data-action="right"></em><u data-action="wire" title="\u62D6\u81F3\u540E\u7EED\u4EFB\u52A1\u521B\u5EFA\u4F9D\u8D56"></u></div>';
      }
      return '<div class="line" data-i="' + i + '"><div class="lane"><span class="grip" draggable="true" title="\u62D6\u52A8\u8F68\u9053">\u283F</span><b title="' + esc(r.name) + '">' + esc(r.name) + '</b><button data-cmd="rowMenu" data-value="' + i + '">' + icon("more") + '</button></div><div class="grid">' + (body || '<button class="empty" style="width:' + Math.max(60, viewport2.clientWidth - laneWidth2 - 30) + 'px" data-cmd="add" data-value="' + i + '">' + icon("plus") + "\u6DFB\u52A0\u4EFB\u52A1</button>") + "</div></div>";
    }).join("") + '<button class="newrow" data-cmd="newRow" style="width:' + viewport2.clientWidth + 'px">' + icon("plus") + '\u6DFB\u52A0\u8F68\u9053</button><svg class="wires" id="wires"></svg><div id="needle"><i></i></div>';
    rulerHeight2 = board2.firstChild.getBoundingClientRect().height;
    rowHeight2 = board2.children[1].getBoundingClientRect().height;
    let paths = "";
    if (lines2 || critical2)
      for (const [a, b] of draft.edges) {
        const x = preview.by.get(a), y = preview.by.get(b), k = critical2 && !x.slack && !y.slack && x.ef === y.es;
        if (!lines2 && !k) continue;
        const ax = laneWidth2 + x.end * unitWidth2, ay = rulerHeight2 + (x.i + 0.5) * rowHeight2, bx = laneWidth2 + y.task.s * unitWidth2, by = rulerHeight2 + (y.i + 0.5) * rowHeight2, mid = ay + (y.i >= x.i ? 0.5 : -0.5) * rowHeight2;
        const color = k ? "#dc681d" : a === selectedId2 || b === selectedId2 ? "#2459ec" : "#65799d";
        paths += '<path d="M' + (ax - 10) + " " + ay + "V" + mid + "H" + (bx + 10) + "V" + by + '" fill="none" stroke="' + color + '" stroke-width="2" marker-end="url(#arr)"/>';
      }
    $("wires").innerHTML = '<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#465ba0"/></marker></defs>' + paths + '<path id="guide" stroke="#285bfa" fill="none" stroke-dasharray="5 3" stroke-width="2"/>';
    return { rulerHeight: rulerHeight2, rowHeight: rowHeight2 };
  }
  function reason(node, preview, unit) {
    const a = [...node.predecessors].map((id) => preview.by.get(id)), last = a.filter((v) => v.end === node.task.s);
    return last.length ? "\u7B49\u5F85 " + last.map((v) => v.task.name).join("\u3001") + " \u5B8C\u6210" + (a.length > 1 ? " \xB7 \u76F8\u5DEE " + (node.task.s - Math.min(...a.map((v) => v.end))) + " " + unit : "") : node.task.s ? "\u624B\u52A8\u5F00\u59CB\u65F6\u95F4 " + node.task.s : "\u53EF\u7ACB\u5373\u5F00\u59CB";
  }
  function renderInspector(project2, schedule2, selectedId2) {
    const unit = project2.unit;
    const node = schedule2.by.get(selectedId2), box = $("props");
    if (!node) {
      box.innerHTML = '<button class="primary" data-cmd="add">\uFF0B \u6DFB\u52A0\u7B2C\u4E00\u4E2A\u4EFB\u52A1</button>';
      return;
    }
    const task = node.task;
    box.innerHTML = '<div class="flex"><div class="dot" style="background:' + colors[task.c] + '"></div><input id="name" maxlength="80" title="\u4EFB\u52A1\u540D\u79F0" value="' + esc(task.name) + '" data-field="name"><label class="item">\u8F68\u9053<select class="rowselect" data-field="row">' + project2.rows.map(
      (r, i) => '<option value="' + i + '" ' + (i === node.i ? "selected" : "") + ">" + esc(r.name) + "</option>"
    ).join("") + '</select></label><label class="item">\u6700\u65E9\u5F00\u59CB<input type="number" min="0" value="' + task.min + '" data-field="min"></label><label class="item">\u65F6\u957F<input type="number" min="1" value="' + task.d + '" data-field="duration">' + unit + '</label><div class="space"></div><div class="palette">' + colors.map(
      (c, i) => '<button title="\u989C\u8272 ' + (i + 1) + '" class="' + (task.c === i ? "active" : "") + '" style="background:' + c + '" data-cmd="color" data-value="' + i + '"></button>'
    ).join("") + '</div><span class="div"></span><button title="\u590D\u5236" data-cmd="duplicate">' + icon("copy") + '</button><button title="\u5220\u9664" class="danger" data-cmd="removeTask">' + icon("trash") + '</button></div><div class="meta"><b>\u5B9E\u9645 ' + task.s + " \u2013 " + node.end + " " + unit + "</b><span>" + esc(reason(node, schedule2, unit)) + "</span><span>" + (node.slack ? "\u53EF\u5EF6\u8FDF " + node.slack + " " + unit : "\u5173\u952E\u4EFB\u52A1 \xB7 \u65F6\u5DEE 0") + '</span><button data-cmd="deps">\u524D\u7F6E\u4EFB\u52A1 (' + node.predecessors.size + ')</button><button data-cmd="earlier">\u524D\u79FB</button><button data-cmd="later">\u540E\u79FB</button><button data-cmd="follow">\u7D27\u8DDF\u524D\u9879</button></div>';
  }
  function prevTime(node, preview) {
    return Math.max(0, ...[...node.predecessors].map((id) => preview.by.get(id).ef));
  }

  // src/app.js
  var history = createHistory();
  document.querySelectorAll("[data-icon]").forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)));
  var viewport = $("scroll");
  var board = $("board");
  var dialog = $("dlg");
  var project = demo();
  var selectedId = "t6";
  var schedule;
  var snap = true;
  var critical = false;
  var lines = true;
  var zoom = 1;
  var laneWidth;
  var unitWidth;
  var rulerHeight;
  var rowHeight;
  var drag = null;
  var timer;
  var read = () => ({
    project,
    schedule,
    selectedId,
    laneWidth,
    unitWidth,
    rulerHeight,
    rowHeight,
    board
  });
  var player = createPlayer(viewport, read, notify);
  var { pausePlayback, seek, togglePlay } = player;
  var dialogs = createDialogs({
    dialog,
    pausePlayback,
    edit,
    commit,
    notify,
    read,
    resetView() {
      seek(0);
      zoom = 1;
      viewport.scrollTo(0, 0);
    },
    showLines() {
      lines = true;
    }
  });
  function render2(draft, preview) {
    const size = render(draft, preview, {
      board,
      viewport,
      laneWidth,
      unitWidth,
      drag,
      schedule,
      selectedId,
      critical,
      lines
    });
    rulerHeight = size.rulerHeight;
    rowHeight = size.rowHeight;
    player.paint(draft, preview);
  }
  function renderInspector2() {
    renderInspector(project, schedule, selectedId);
  }
  try {
    project = loadProject(localStorage) ?? project;
  } catch {
    notify("\u672C\u5730\u9879\u76EE\u8BFB\u53D6\u5931\u8D25\uFF0C\u5DF2\u8F7D\u5165\u793A\u4F8B");
  }
  function notify(s) {
    $("toast").textContent = s;
    $("toast").hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => $("toast").hidden = true, 3300);
  }
  function save() {
    try {
      saveProject(localStorage, project);
      $("saved").textContent = "\u5DF2\u4FDD\u5B58\u81F3\u672C\u5730";
    } catch {
      $("saved").textContent = "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u5BFC\u51FA";
    }
  }
  function finish(result) {
    pausePlayback();
    save();
    draw(result);
  }
  function commit(draft, id = selectedId) {
    let result;
    try {
      result = plan(draft);
    } catch (e) {
      notify(e.message);
      draw();
      return false;
    }
    history.record([project, selectedId]);
    project = draft;
    selectedId = id;
    finish(result);
    return true;
  }
  function edit(fn, id = selectedId) {
    let draft = copy(project);
    fn(
      draft,
      draft.rows[schedule.by.get(selectedId)?.i]?.tasks.find((task) => task.id === selectedId)
    );
    return commit(draft, id);
  }
  function historyStep(d) {
    const snapshot = history.step(d, [project, selectedId]);
    if (snapshot) {
      ;
      [project, selectedId] = snapshot;
      finish();
    }
  }
  function autoChange() {
    let draft = copy(project);
    draft.auto = !draft.auto;
    if (draft.auto) {
      const preview = plan(draft), diff = preview.list.filter((task) => schedule.by.get(task.id).task.s !== task.s);
      if (diff.length && !confirm(
        "\u5F00\u542F\u8054\u52A8\u540E\u5C06\u8C03\u6574\u4EE5\u4E0B\u4EFB\u52A1\uFF08" + draft.unit + "\uFF09\n" + diff.map((task) => task.name + "  " + schedule.by.get(task.id).task.s + " \u2192 " + task.s).join("\n")
      ))
        return;
    }
    commit(draft);
  }
  function scale(f) {
    zoom = Math.max(0.05, Math.min(6, zoom * f));
    draw();
  }
  function fit() {
    zoom = 12 / Math.max(1, schedule.total);
    viewport.scrollLeft = 0;
    draw();
  }
  function draw(result = plan(project)) {
    schedule = result;
    if (!schedule.by.has(selectedId)) selectedId = schedule.list[0]?.id;
    $("project").innerHTML = "<b>" + esc(project.name) + "</b>" + icon("down");
    $("undo").disabled = !history.canUndo;
    $("redo").disabled = !history.canRedo;
    for (const [k, v] of Object.entries({ auto: project.auto, snap, critical, lines })) {
      $(k).classList.toggle("on", v);
      $(k).setAttribute("aria-pressed", v);
    }
    $("percent").textContent = Math.round(zoom * 100) + "%";
    laneWidth = parseFloat(getComputedStyle(document.body).getPropertyValue("--left"));
    unitWidth = Math.max(1e-3, (viewport.clientWidth - laneWidth - 32) / 12 * zoom);
    render2(project, schedule);
    renderInspector2();
    seek(Math.min(player.position, schedule.total));
  }
  var { add, newRow, removeTask, duplicate, transfer, moveWithinRow, follow } = createTaskActions({
    read,
    edit,
    viewport
  });
  var coord = (e) => (e.clientX - board.getBoundingClientRect().left - laneWidth) / unitWidth;
  var rowAt = (e) => Math.min(
    project.rows.length - 1,
    Math.max(
      0,
      Math.floor((e.clientY - board.getBoundingClientRect().top - rulerHeight) / rowHeight)
    )
  );
  function tip(e, s) {
    let b = $("tip");
    b.hidden = false;
    b.textContent = s;
    b.style.left = Math.max(4, Math.min(innerWidth - b.offsetWidth - 6, e.clientX + 14)) + "px";
    b.style.top = Math.max(0, e.clientY - 49) + "px";
  }
  board.onpointerdown = (e) => {
    if (e.button || e.target.closest("button,.lane")) return;
    if (e.target.closest(".ruler")) {
      pausePlayback();
      drag = { mode: "seek" };
      seek(coord(e));
      return;
    }
    let el = e.target.closest(".task");
    if (!el) return;
    pausePlayback();
    selectedId = el.dataset.id;
    board.querySelector(".selected")?.classList.remove("selected");
    el.classList.add("selected");
    renderInspector2();
    drag = {
      mode: e.target.dataset.action || "move",
      extent: schedule.total,
      x: e.clientX,
      y: e.clientY,
      orig: coord(e),
      node: schedule.by.get(selectedId)
    };
    e.preventDefault();
  };
  board.ondblclick = (e) => {
    if (e.target.closest("button,.ruler")) return;
    if (e.target.closest(".task")) $("name").select();
    else if (e.target.closest(".lane")) dialogs.rowMenu(+e.target.closest(".line").dataset.i);
    else if (e.target.closest(".grid")) add(rowAt(e), Math.max(0, Math.round(coord(e))));
  };
  var scrollFrame;
  function movement(e) {
    if (!drag) return;
    if (drag.mode === "seek") {
      seek(coord(e));
      return;
    }
    const d = drag, { i, end } = d.node;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.moved = true;
    const rect = viewport.getBoundingClientRect();
    cancelAnimationFrame(scrollFrame);
    let dx = e.clientX > rect.right - 24 ? 12 : e.clientX < rect.left + laneWidth + 12 ? -12 : 0, dy = e.clientY > rect.bottom - 16 ? 10 : e.clientY < rect.top + rulerHeight ? -10 : 0;
    if (dx || dy)
      scrollFrame = requestAnimationFrame(() => {
        if (!drag) return;
        if (dx > 0 && viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2) {
          d.extent += Math.max(1, 30 / unitWidth);
          board.style.width = viewport.scrollWidth + 32 + "px";
        }
        let before = viewport.scrollLeft + viewport.scrollTop;
        viewport.scrollBy(dx, dy);
        if (viewport.scrollLeft + viewport.scrollTop !== before) movement(e);
      });
    const x = coord(e), delta = x - d.orig;
    if (d.mode === "wire") {
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest(".task");
      d.to = target?.dataset.id;
      $("guide").setAttribute(
        "d",
        "M" + (laneWidth + end * unitWidth) + " " + (rulerHeight + (i + 0.15) * rowHeight) + "L" + (laneWidth + x * unitWidth) + " " + (e.clientY - board.getBoundingClientRect().top)
      );
      tip(e, d.to ? "\u8FDE\u63A5\u81F3 " + schedule.by.get(d.to).task.name : "\u62D6\u5230\u540E\u7EED\u4EFB\u52A1\u4E0A");
      return;
    }
    const { draft, movedTask, index, start } = dragDraft(
      project,
      schedule,
      selectedId,
      d.mode,
      delta,
      rowAt(e),
      unitWidth,
      snap && !e.altKey
    );
    try {
      const preview = plan(draft);
      d.result = draft;
      render2(draft, preview);
      board.children[index + 1].classList.add("highlight");
      const ref = laneWidth + unitWidth * (d.mode === "right" ? movedTask.s + movedTask.d : movedTask.s);
      $("guide").setAttribute(
        "d",
        "M" + ref + " " + rulerHeight + "v" + rowHeight * draft.rows.length
      );
      tip(
        e,
        movedTask.s + " \u2013 " + (movedTask.s + movedTask.d) + " \xB7 " + movedTask.d + " " + draft.unit + (d.mode === "move" && start < movedTask.s ? " \xB7 " + reason(preview.by.get(selectedId), preview, draft.unit) : "")
      );
    } catch (err) {
      d.result = null;
      render2(project, schedule);
      board.children[index + 1].classList.add("bad");
      tip(e, err.message);
    }
  }
  window.addEventListener("pointermove", movement);
  function release(cancel = false) {
    if (!drag) return;
    const d = drag;
    drag = null;
    cancelAnimationFrame(scrollFrame);
    $("tip").hidden = true;
    if (d.mode === "seek") return;
    if (!cancel && d.to) {
      lines = true;
      edit((draft) => draft.edges.push([selectedId, d.to]));
    } else if (!cancel && d.result) commit(d.result);
    else draw();
  }
  window.onpointerup = () => release();
  window.onpointercancel = window.onblur = () => release(true);
  var source = null;
  board.ondragstart = (e) => {
    if (!e.target.closest(".grip")) return;
    source = +e.target.closest(".line").dataset.i;
    e.dataTransfer.setData("text/plain", source);
  };
  board.ondragover = (e) => {
    if (source != null) e.preventDefault();
  };
  board.ondrop = (e) => {
    if (source == null) return;
    e.preventDefault();
    const target = rowAt(e);
    edit((draft) => draft.rows.splice(target, 0, draft.rows.splice(source, 1)[0]));
    source = null;
  };
  window.ondragend = () => source = null;
  var commands = {
    ...dialogs,
    add: (i) => add(i === void 0 ? void 0 : +i),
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
    color: (i) => edit((draft, task) => task.c = +i),
    undo: () => historyStep(-1),
    redo: () => historyStep(1),
    reset() {
      pausePlayback();
      seek(0);
    },
    zoomIn: () => scale(1.25),
    zoomOut: () => scale(0.8),
    zoomReset() {
      zoom = 1;
      draw();
    },
    snap() {
      snap = !snap;
      draw();
    },
    critical() {
      critical = !critical;
      draw();
    },
    lines() {
      lines = !lines;
      draw();
    },
    close: () => dialog.close(),
    import: () => $("file").click()
  };
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-cmd]");
    if (button) commands[button.dataset.cmd](button.dataset.value);
  });
  $("props").addEventListener("change", ({ target }) => {
    const value = target.value;
    switch (target.dataset.field) {
      case "name":
        edit((draft, task) => task.name = value.trim());
        break;
      case "row":
        transfer(+value);
        break;
      case "min":
        edit((draft, task) => task.min = task.s = +value);
        break;
      case "duration":
        edit((draft, task) => task.d = +value);
        break;
    }
  });
  window.onkeydown = (e) => {
    if (dialog.open) return;
    if (e.key === "Escape") return release(true);
    if (drag || e.target.matches("input,select,textarea")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      historyStep(e.shiftKey ? 1 : -1);
    }
    if (e.key === "Delete") removeTask();
  };
  window.onresize = () => {
    if (!drag) draw();
  };
  draw();
})();
