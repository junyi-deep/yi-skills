# 智能体工作台

左上角在 ChatGPT 与 Codex 之间切换。ChatGPT 含对话和工作，工作附带清单。Codex 显示独立的代码历史、分组菜单和折叠代码示例。从“项目”选择“产品调研”或“开发计划”，对话和工作保留项目上下文，退出项目可恢复全部 ChatGPT 记录。侧栏可筛选、排序、固定和恢复任务，Ctrl/Cmd+K 搜索当前应用的标题与消息。

React 通过 useSyncExternalStore 订阅工作台，Vue 使用 shallowRef 订阅同一数据模型。页面负责焦点、响应式侧栏和消息滚动。
