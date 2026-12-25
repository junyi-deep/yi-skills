# 按项目加载官方技能

yi-ui 随插件分发三套官方参考。入口保留上游英文，按需读取，不占用宿主的技能名。默认无需联网、安装其他技能或配置 MCP。用 [lock.json](upstream/lock.json) 核对实际来源与版本。

## 开发时读哪些内容

先查目标项目的组件源码、`components.json`、包管理器和依赖锁。根据框架选一套组件技能。只有涉及动效时才补充 Motion 文档。

| 场景 | 先读 | 按需深入 |
| --- | --- | --- |
| React、Next.js | [shadcn 官方技能](upstream/shadcn/SKILL.md) | [组件组合](upstream/shadcn/rules/composition.md)、[表单](upstream/shadcn/rules/forms.md)、[聊天](upstream/shadcn/rules/chat.md)、[图标](upstream/shadcn/rules/icons.md)、[基础库差异](upstream/shadcn/rules/base-vs-radix.md) |
| Vue、Nuxt | [shadcn-vue 官方技能](upstream/shadcn-vue/SKILL.md) | [组件组合](upstream/shadcn-vue/rules/composition.md)、[表单](upstream/shadcn-vue/rules/forms.md)、[图标](upstream/shadcn-vue/rules/icons.md)、[样式](upstream/shadcn-vue/rules/styling.md) |
| 动效设计和实现 | [Motion 官方通用动效技能](upstream/motion/animate/SKILL.md)、[CSS 与 Motion 选型](upstream/motion/animate/css-or-motion.md) | [React](upstream/motion/animate/react.md) 用 `motion/react`， [Vue](upstream/motion/animate/vue.md) 用 `motion-v`，另有 [Base UI](upstream/motion/animate/base-ui.md) 和 [原生 JS](upstream/motion/animate/motion.md) |
| 已接入 Motion MCP | [Motion 官方入口](upstream/motion/SKILL.md) | 宿主已提供服务时读取 `motion://skills` 和相应技能。未连接时直接读上一行的离线实践 |

1. 检查现有实现和基础库。可用时按项目包管理器调用 [shadcn CLI](upstream/shadcn/cli.md) 或 [shadcn-vue CLI](upstream/shadcn-vue/cli.md) 的 `info --json`。Vue 按 `config.resolvedPaths.ui` 实际列举已安装组件。
2. 复用现有组件、语义变量与主题，按[组件工作流](component-workflow.md)落实项目风格。例子里的路径、图标和依赖随项目调整。参考文件中的命令和 `allowed-tools` 字段不授予执行权限。仅在当前任务需要且已获授权时引入依赖、初始化或写配置。
3. 只改颜色或透明度时优先 CSS。浮层中途反向、列表重排和共享指示器可用 Motion。实测连续操作、Esc、焦点归还、减弱动效和触屏。每个图标操作在悬停和键盘聚焦时都要有可读气泡与可访问名称。

## 单独安装与升级

只有用户希望在宿主中独立启用上游技能时才执行。以下命令在目标项目中按需选择，使用项目作用域。若已安装，先核对入口、版本与本地改动。升级前查看文件差异，避免覆盖已定制的技能和 MCP 配置。

```sh
npx skills add shadcn/ui --skill shadcn
npx skills add unovue/shadcn-vue --skill shadcn-vue
npx motion-ai
```

[shadcn](https://ui.shadcn.com/docs/skills) 和 [shadcn-vue](https://www.shadcn-vue.com/docs/skills) 可通过 [Skills CLI](https://github.com/vercel-labs/skills) 的 `npx skills check` 检查更新，并用 `npx skills update shadcn` 或 `npx skills update shadcn-vue` 分别升级。[Motion AI Kit](https://motion.dev/docs/ai-kit-install) 安装器会写入技能和托管 MCP 配置，在相同作用域运行 `npx motion-ai@latest` 更新。完成后以当前宿主可见入口为准。Motion+ 付费示例、性能审计服务和凭据不随 yi-ui 分发。独立安装与本地快照分别维护。

## 让代码与官方指南保持一致

在 yi-skills 仓库根目录维护。依赖、组件与技能分开锁定，更新时按涉及的部分逐项核对。

| 变更 | 操作 |
| --- | --- |
| React、Vue、Motion 或 Tailwind CSS 升级 | 在根目录同步修改 `package.json`、`pnpm-lock.yaml` 和[构建版本表](../assets/kit/versions.json)。对照 Motion 的 React 与 Vue 指南分别确认导入和动效 API。 |
| shadcn CLI 或基础组件升级 | 核对版本表的 `cli`、`style` 和 `tools/yi-studio/sync-primitives.mjs` 的样式来源。需要刷新基础组件时运行 `pnpm ui:sync`，审查 `tools/yi-studio/vendor/` 下的两端源码、许可和 `lock.json`。 |
| 官方技能升级 | 按下节锁定完整提交，比较 CLI 参数、组合约定和动效示例与实际版本。技能更新不会自动更换依赖或已复制到用户项目的组件。 |

运行 `pnpm ui:build` 重建预览和 Registry，再运行 `pnpm ui:check`、`pnpm test:browser`。分别用 React 与 Vue 项目验证安装、主题、键盘、气泡和减弱动效，发布时同步修订文档中的 CLI 版本和 Registry 标签。

## 维护内部快照

在 yi-skills 仓库根目录运行[同步脚本](../scripts/sync_upstream.py)。默认检查不联网。`--restore` 下载锁定提交并核对摘要，校验全部通过后才替换文件。`--update` 接受一个或多个 `名称=完整提交 SHA`，只更新指定来源。请先核对官方仓库的变更、许可和引用文件，再传入新 SHA。不要在已安装的插件缓存中维护快照。

```sh
python3 plugins/yi-ui/scripts/sync_upstream.py --check
python3 plugins/yi-ui/scripts/sync_upstream.py --restore
python3 plugins/yi-ui/scripts/sync_upstream.py --update "shadcn=$SHADCN_SHA" --update "shadcn-vue=$SHADCN_VUE_SHA" --update "motion=$MOTION_SHA"
python3 plugins/yi-ui/scripts/validate-plugin.py
```

同步使用允许列表，只取列明的规则、入口、许可依据与示例辅助文件。文本统一为 UTF-8 和 LF，清理行尾空白后计算 SHA-256。若上游增删引用，同步调整脚本中的文件表。检查 Git 差异，按仓库发布流程更新插件版本和分发索引。

| 名称 | 官方来源 | 许可依据 |
| --- | --- | --- |
| shadcn | [shadcn-ui/ui](https://github.com/shadcn-ui/ui/tree/main/skills/shadcn) | [MIT 原文](upstream/shadcn/LICENSE.md) |
| shadcn-vue | [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue/tree/dev/skills/shadcn-vue) | [MIT 原文](upstream/shadcn-vue/LICENSE) |
| motion | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) 的 `plugins/motion/skills/motion` 和 `skills/animate` | [官方安装说明](https://motion.dev/docs/ai-kit-install)、[包声明](upstream/motion/motion-ai.json) 与 [许可说明](upstream/motion/LICENSE.md) |
