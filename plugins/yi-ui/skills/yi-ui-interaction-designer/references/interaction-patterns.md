# 输入与导航

| 模式 | 行为 |
| --- | --- |
| Searchable Dropdown、Autocomplete、Combobox | 区分活动项与选中值；方向键移动、Enter 提交、Escape 退出；输入时保留搜索文本，展示无结果状态 |
| Multi-select、Tag Input | 用可命名的移除按钮；展示数量和重复校验；键盘移除后焦点有明确归属 |
| Async Search | 防抖；取消旧请求或拒绝过期响应；加载、重试、无结果各有反馈 |
| Command Palette | 同时提供可见入口和快捷键；搜索与键盘导航一致；关闭时返回触发点 |
| Date Picker | 支持可键入日期和解析错误；公开本地化格式、时区或区间端点 |
| Contextual Input | 输入建议随实体或选区更新；编辑、确认、取消的对象保持可见 |
| Sidebar、Nested Navigation | 标出当前路由，恢复折叠状态；窄屏保证打开和关闭入口 |
| Breadcrumb | 按浏览层级链接，当前位置使用 `aria-current` |
| Tabs | 同一上下文内切换并使用对应 tab 键盘行为；按需记录当前 tab |
| Context Menu、Floating Toolbar | 为选区提供有名称的等价主入口，避免遮挡焦点内容 |
| Keyboard Shortcuts | 对操作的作用域和冲突作检查，在输入框中保留浏览器与编辑默认行为 |
