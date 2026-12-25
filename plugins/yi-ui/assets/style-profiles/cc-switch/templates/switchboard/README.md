# 切换台 · 供应商管理

由 [应用切换](components/app-switcher/README.md)、[模式选择](components/mode-picker/README.md)、[供应商卡片](components/provider-card/README.md)与[额度条](components/quota-meter/README.md)组成。入口为 [React 源码](pages/workspace/index.tsx) 和 [Vue 源码](pages/workspace/index.vue)，共享 [示例数据和选择逻辑](catalog.ts)。

选择应用和模式，查看生效行，搜索供应商，展开额度说明，或重试连接超时的备用配置。可为各应用分别新增演示条目。只在页面内保存状态，刷新即恢复。检测采用本地定时演示，不读取本机应用配置，不请求网络。

复用时保留风格变量与项目的 shadcn 组件别名。图标按钮同时提供 `aria-label` 和 `data-tip`，随页面接入统一气泡组件，核对键盘聚焦和指针悬停。
