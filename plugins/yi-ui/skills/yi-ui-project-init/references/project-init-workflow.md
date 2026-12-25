# 初始化流程

- 新项目从主要用户任务、内容来源、操作频率、反馈和可访问性着手。记录已知事实，结合请求补齐 `PRODUCT.md` 和 `DESIGN.md`。保留项目使用的语言及框架。
- 已有项目先核对锁定版本和原始模板。在 `project resolve` 中检查 warnings 与 issues。切换后运行 `project sync`，若有手改冲突按用户要求逐项合并，核对主题和组件 API 兼容。先建立语义映射，再为需要的 UI 接入 Token。保留现有样式入口；已有组件继续放在项目惯用目录。
- 空项目经用户要求可复制 [当前风格的模板](../../yi-ui-template-library/SKILL.md) 中适用的结构。从[组件架构](../../../references/component-architecture.md)选定 `index.tsx` 或 `index.vue`，把页面所需的组件、CSS、图标气泡和动效一次核对清楚。初始化时记录目标版本，按工程实际依赖独立构建。设计规范可以先于代码，代码存在后从渲染结果核对。
- 为团队分发时执行 `style vendor`，将活动风格固定到 `project:` 来源。提交 `.yi-ui/config.json` 和项目风格档案。
