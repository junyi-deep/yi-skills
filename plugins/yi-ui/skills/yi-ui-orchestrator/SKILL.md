---
name: yi-ui-orchestrator
description: 处理明确要求使用 yi-ui、Junyi 个人 UI 风格或 Claude Desktop、ChatGPT 灵感风格的前端任务。根据用户意图选择 yi-ui 的设计、开发、演进或检查流程。
---

# yi-ui

进入初始化、开发或审查时，先读[组件与页面工作流](../../references/component-workflow.md)。运行 doctor，按宿主实际能力启动 [Impeccable 分阶段协作](../yi-ui-impeccable-bridge/references/impeccable-integration.md)。

涉及内置风格时先按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。明确指定织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`。不得用历史档案、同名副本或外部默认主题替代。

创建、重构或审查界面时先按[场景与设计判断](../../references/design-principles.md)确定任务、首屏与反馈范围，再进入对应流程。

从当前技能文件定位插件根目录（上两级）。所有相对资源均从其链接所在文件解析。调用共享脚本时使用该根目录下的绝对脚本路径，将目标项目通过 `--project` 传入。

1. 识别目标是新项目、现有页面、风格库还是设计质量。项目任务先读取现有 `PRODUCT.md`、`DESIGN.md`、`.yi-ui/config.json` 和相关实现。
2. 按当前任务读取下表对应技能。一个任务有多个阶段时，在进入下一阶段后再读取对应入口。
3. 本次用户明确指定的目标优先，保留已确认的项目例外。未指定时沿用项目锁定风格。只有明确要求创建新风格时才创建 Profile。

| 意图 | 技能 |
| --- | --- |
| 单独追问界面诉求或验证设计方案 | [设计追问](../grill-me-design/SKILL.md) |
| 创建、切换、比较、导出风格 | [风格管理](../yi-ui-style-studio/SKILL.md) |
| 初始化产品和设计上下文 | [项目初始化](../yi-ui-project-init/SKILL.md) |
| 开发新页面或优化已有页面 | [前端开发](../yi-ui-frontend-builder/SKILL.md) |
| 展开、输入、导航、反馈和动效 | [交互设计](../yi-ui-interaction-designer/SKILL.md) |
| 记录偏好或演进正式风格 | [风格演进](../yi-ui-style-curator/SKILL.md) |
| 审查设计和可访问性 | [设计审查](../yi-ui-design-auditor/SKILL.md) |
| 复用或沉淀模板、页面和组件 | [模板库](../yi-ui-template-library/SKILL.md) |
| 检查环境或使用外部技能 | [Impeccable](../yi-ui-impeccable-bridge/SKILL.md) |
