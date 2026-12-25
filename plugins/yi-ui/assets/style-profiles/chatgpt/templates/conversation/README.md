# 织语 · 智能体工作台

[工作台](pages/workspace/index.html)将 ChatGPT 和 Codex 放在应用菜单。对话和工作共享项目资料与最近任务，代码任务独立保存和搜索。工作模式提供可勾选清单，代码视图提供可折叠示例和分组回复方式。[专注输入](pages/focus/index.html)共用输入区，不写入历史。[设置](pages/settings/index.html)支持主题、减少动效和清除本地记录。

每一页和组件分别提供 React TSX 与 Vue SFC 实现。React 用 shadcn/ui，Vue 用 shadcn-vue，样式使用 Tailwind CSS v4，动画使用 Motion。两端共用 [workspace.ts](workspace.ts) 的会话和草稿逻辑，以及 [appearance.ts](appearance.ts) 的外观偏好与交互样式。

## 复用

- [输入框](components/composer/README.md)组合[选项菜单](components/choice-menu/README.md)和[状态反馈](components/status/README.md)。可搭配[模式切换](components/mode-switch/README.md)与[任务上下文](components/context/README.md)。
- [最近任务](components/recents/README.md)、[搜索历史](components/finder/README.md)和[用量](components/usage/README.md)各自独立。每页加载一次[图标操作提示](components/icon-tooltip/README.md)。带文字或动态出现的图标同样提供动作气泡。
- 低频详情按需展开，常用操作和状态尽量同行。清除数据的影响和失败原因在页面或对话框内直接说明。

本地示例使用预置回复和用量。附件只记录名称，不上传文件，不连接模型服务。布局依据与实现边界见[风格说明](../../DESIGN.md)。
