# 平台兼容性

验证环境使用 Claude Code 2.1.337、Codex CLI 0.153.4 和 DeepSeek Harness 0.2.3-alpha.4。安装路径和声明的兼容范围均从各平台能力出发。

| 能力 | Claude Code | Codex | DeepSeek Harness |
| --- | --- | --- | --- |
| 安装形态 | 原生插件，可由 Git 市场安装 | 原生 Portable Plugin，可由 Git 市场安装 | Cordis Bundle，可从本地包或 Git 子目录安装 |
| 共享 Skill | 原生 | 原生 | Provider 适配 |
| 参考资料、脚本与模板 | 包内资源 | 包内资源 | Provider 对应的包内资源 |
| Rules | 由 Skill 引用 | 由 Skill 引用 | 由 Skill 引用 |
| 命令 | yi-ui 的 6 个命令 | 使用对应 Skill | 使用对应 Skill |
| Agent | 支持 Claude Subagent 声明 | 目前无 Builder 适配 | 目前无 Preset Adapter |
| Hooks | 原生，Builder 支持独立 JSON | 支持独立 JSON，运行取决于宿主和信任 | 目前无 Cordis 事件适配 |
| MCP | 原生配置 | Portable Schema | 目前无 MCP Bundle 适配 |
| 市场更新 | Marketplace refresh | Marketplace upgrade | 自定义索引为实验功能 |
| 版本 | 每插件 SemVer | 每插件 SemVer | 索引发布时按提交固定版本 |

yi-slides 在三个平台共享同一技能、生成器和模板，生成时需要 Python 3.9+，播放时使用现代浏览器。yi-ui 交付共享技能、Claude 命令和 DSH Provider。Hook 与 MCP 配置能力用于其他有真实组件的插件；yi-ui 不启用这些组件。

规范来源 [Claude Manifest](https://code.claude.com/docs/en/plugins/manifest-reference) · [Claude Marketplace](https://code.claude.com/docs/en/plugins/marketplace-reference) · [Codex Portable Plugins](https://developers.openai.com/plugins/build/plugins) · [DSH Skills](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md) · [DSH 市场](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md)。
