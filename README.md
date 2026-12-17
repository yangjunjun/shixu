# 时序 · Shixu

在同一张时间轴上编排串行与并发任务，调整时长，观察关键路径和总耗时的变化。

[在线使用](https://yangjunjun.github.io/shixu/)

## 快速体验

1. 打开「发布流程」示例，拖动任务块换位或换轨，拖动边缘调整时长。
2. 从「部署环境」右上角的蓝点拖到「接口测试」，总耗时从 12 分钟变为 14 分钟。
3. 将部署环境缩短至 1 分钟。开启「关键路径」，观察总耗时回到 12 分钟。
4. 点击「模拟执行」播放，拖动时间刻度定位。默认一秒模拟一个时间单位。

同轨顺序与手动依赖共同决定执行次序。关闭联动后，冲突编辑会回退。项目保存在当前浏览器的本地存储中，跨设备或跨站点迁移请使用「项目」中的 JSON 导入导出。

## 本地开发

无需构建或安装依赖。直接打开 docs/index.html，或在仓库根目录运行以下命令后访问 http://localhost:8080 。

```sh
python3 -m http.server 8080 --directory docs
```

使用 Node.js 20 或更高版本运行示例与随机调度测试。

```sh
node test.cjs
```

## 文件与部署

- docs/model.js 负责排程、冲突检测、关键路径和示例。
- docs/app.js 负责时间轴编辑、模拟播放、历史记录与项目管理。
- docs/index.html 和 docs/style.css 提供界面结构与样式。

GitHub Pages 使用 Deploy from a branch，选择 main 分支的 /docs 目录。提交后可在 Actions 查看部署状态。
