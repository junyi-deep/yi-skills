# 仓库指令

这是 Junyi 的个人 Agent 插件市场。按安装与发布边界划分插件，每个插件可以包含多个技能。新技能与已有插件共享同一工作流时放在该插件内，需要独立安装或发布时创建新插件。

- 项目自述、文档、插件说明、界面文案和面向用户的命令行提示统一使用简体中文。平台名称、命令、路径和协议字段沿用各自规范。
- 修改插件身份、版本或分发配置时编辑 `plugins/<id>/agent-plugin.yaml`，然后运行 `pnpm marketplace:build`。平台清单和索引由 Builder 生成。
- 编写技能时将入口置于 `plugins/<id>/skills/<name>/SKILL.md`，在 description 写清触发场景。用相对链接按需加载资料。改动组件发现方式前核对目标平台规范。
- 插件开发参阅 [插件开发指南](docs/plugin-development.md)。修改 Schema、平台适配或发布流程时参阅 [市场维护指南](docs/marketplace-development.md) 和 [发布指南](docs/publishing.md)。安装语法和覆盖范围以 [兼容性矩阵](docs/platform-compatibility.md) 为准。
- 新增或编辑 yi-ui 页面、模板、工坊和业务组件时，使用对应的 shadcn/ui 或 shadcn-vue 控件，禁止系统选择器和手写原生交互控件。每个图标操作均需提供悬停和键盘聚焦气泡。执行 `pnpm ui:check`，详见 [控件使用与检查](plugins/yi-ui/references/component-policy.md)。
- 提交前运行 `pnpm typecheck`、`pnpm marketplace:check` 和 `pnpm test`。涉及 Playground 时运行 `pnpm test:browser`；涉及平台安装时运行 `pnpm test:platforms`，使用隔离配置。
- 若仓库根目录已有 `.codegraph/`，定位或理解代码前先使用 `codegraph_explore` 或 `codegraph explore`。CodeGraph 索引由用户管理。
- 新增、修改或下架插件时，必须同步维护 DSH 分发开关、包名、版本、兼容范围和索引源。可安装内容更新时提升版本。运行 `pnpm marketplace:build` 并先提交插件和生成清单，再用完整 Git 历史运行 `pnpm marketplace:dsh` 和 `pnpm marketplace:dsh --check`，将 `dsh-market/main/` 的变更单独提交并一起推送。保留被索引的提交，避免压缩合并；变基后重新生成。索引地址变更时同步更新 README 和发布指南。
