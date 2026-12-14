# Impeccable 集成

用户指定 yi-ui 档案时，以[对应风格与原始模板](../../../references/style-consistency.md)为基准。外部建议不得重置主题、形状、字体或动效。

先检查宿主技能列表、发现的 SKILL.md 和版本。启用状态以宿主为准。先打开已安装的技能文档，使用该版本的命令或对其描述的工作流发起自然语言调用。

| 工作 | 入口 |
| --- | --- |
| 建立产品上下文 | `impeccable init`，写入缺失的 PRODUCT.md |
| 建立设计方向、整理真实实现 | `impeccable document --seed`、`impeccable document` |
| 规划或提取共享模式 | `impeccable shape`、`impeccable extract` |
| 局部改进 | `animate`、`layout`、`clarify`、`quieter`、`polish` |
| 评估与诊断 | `critique`、`audit`、`doctor` 和 `hooks status` |

Claude Code 用宿主实际显示的斜杠入口。Codex 用 `$impeccable`，DSH 在当前技能目录确认该技能及其调用方式。只在用户同意时安装或启用 Hooks，按宿主信任提示处理授权。官方安装器为 `npx impeccable install`。Claude Code 可添加 `pbakaus/impeccable` 市场再选择插件安装。重载后确认命令可用并检查项目 Hook 状态。如果入口不可用，读取 yi-ui 的初始化、开发和质量规范完成任务。

来源 [Impeccable 官方仓库](https://github.com/pbakaus/impeccable)。

安装 yi-ui 时不检查、不安装 Impeccable。只有诊断命令或使用相关工作流时才检查当前环境。没有 Impeccable 时继续使用 yi-ui 内置规范。网页平台问题可按需使用 [Modern Web Guidance](modern-web-guidance.md)。
