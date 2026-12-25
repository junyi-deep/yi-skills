---
name: yi-ui-orchestrator
description: 在 yi-ui 项目中分派设计、初始化、开发、动效、审查、Registry 安装和模板沉淀任务。覆盖 Claude Desktop、ChatGPT、CC Switch 灵感风格，支持 React、Vue、shadcn 和 Motion。
---

# yi-ui

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

先看用户要求处理哪个项目、风格和交付物。进入初始化、开发或审查时运行 doctor，按[组件与页面工作流](../../references/component-workflow.md)核对项目实现，按宿主实际能力启动 [Impeccable 分阶段协作](../yi-ui-impeccable-bridge/references/impeccable-integration.md)。

按阶段加载[官方技能快照](../../references/upstream.md)。已有工程先检查目标包的框架和版本。React 读 shadcn，Vue 读 shadcn-vue，涉及动画再读 Motion 对应章节。跨框架维护时分别验证。仅讨论风格、追问或记录偏好时无需加载实现资料。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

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
| 查 Playground、按 Registry 安装、复用或沉淀模板与组件 | [模板库](../yi-ui-template-library/SKILL.md) |
| 独立安装、更新或核对 shadcn、shadcn-vue、Motion 技能 | [官方来源与版本](../../references/upstream.md) |
| 检查环境或使用外部技能 | [Impeccable](../yi-ui-impeccable-bridge/SKILL.md) |
