# 时序 · Shixu

[打开在线时间轴](https://yangjunjun.github.io/shixu/)

把任务拖入轨道来模拟串行、并发和前置依赖。用「发布流程」试一遍：从部署环境右上角连到接口测试，项目从 12 分钟变为 14 分钟。把部署环境缩至 1 分钟，总耗时回到 12 分钟。开启关键路径可以查看哪些任务没有时间余量。

数据只保存在当前浏览器。换设备或域名前，请在「项目」中导出 JSON。

## 开发

使用 Node.js 20+ 和 npm。运行以下命令后打开 http://127.0.0.1:8080 ，修改源码后刷新浏览器。

```sh
npm ci
npm run dev
```

| 命令 | 用途 |
| --- | --- |
| npm test | 运行领域和编辑器测试，包括固定种子的 500 组排程 |
| npm run format | 统一格式 |
| npm run check | ESLint、单元测试、构建和格式检查 |
| npm run build | 从 src 生成 docs，可直接打开 docs/index.html |
| npm run test:e2e | 自动启动本地服务并用 Chromium 测试操作流程，先停止占用 8080 的开发服务 |

首次运行浏览器测试前执行 `npx playwright install chromium`，也可设置 CHROMIUM_PATH 指向已有的 Chromium 可执行文件。

## 修改功能时从哪里开始

| 需求 | 入口 | 回归验证 |
| --- | --- | --- |
| 时间约束、依赖校验、关键路径 | src/domain/schedule.js | tests/schedule.test.js |
| 拖拽吸附和换轨 | src/editor/drag.js | tests/editor.test.js 和浏览器拖拽用例 |
| 撤销、重做、本地保存与导入 | src/editor/history.js、storage.js | tests/editor.test.js |
| 编辑按钮、属性栏、时间轴 | src/ui/task-actions.js、timeline.js | tests/editor.spec.js |
| 项目对话框、依赖编辑、模拟播放 | src/ui/dialogs.js、playback.js | tests/editor.spec.js |
| 事件分发、编辑提交、视图装配 | src/app.js | 浏览器完整流程 |

### 编辑与持久化约定

- 新增命令时使用 data-cmd 和命令表。通过 edit 修改草稿，commit 验证通过后统一写入历史、保存和刷新。拒绝的编辑不能污染原项目。连续拖拽只在松手时提交一次。
- plan(project) 会规范化传入对象的任务开始时间。预览必须传草稿。plan(project, true) 严格检查导入数据。调度器不依赖 DOM。
- JSON v1 沿用 shixu-v1 键。rows 中的任务顺序形成隐式依赖，edges 为前后任务 ID 对。d 为耗时，c 为颜色索引，min 为手动下限，s 为排程开始时间。关闭联动后 s 可以晚于最早可行时间。变更格式时先给 storage 增加迁移和旧项目回归用例。
- 新增业务规则时先写最小反例，再改领域代码。跨层操作补充浏览器用例。编辑项目后应能撤销并刷新恢复。

## 发布

main 只维护源码和测试。docs 是本地构建目录，不提交到 main。GitHub Pages 使用 gh-pages 分支根目录。推送 main 后，在已配置 Git 写权限的干净工作区运行 `npm run deploy`。此命令先做检查和浏览器测试，再把静态文件提交到临时 worktree，正常推送 gh-pages。并发发布出现冲突时重新同步，禁止强推。发布后打开在线时间轴验证示例和刷新恢复。
