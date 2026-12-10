# 插件开发

1. 参考 `plugins/yi-ui/agent-plugin.yaml`，为新插件选择 kebab-case ID 和目标平台。在 `plugins/<id>` 下编写 README 与元数据。
2. 把共享技能放在 `skills/<name>/SKILL.md`。让名称匹配目录，description 写清触发条件，细节就近放入技能的 references。仅当同一个插件中的多个技能复用资源时，放到插件根目录共享。
3. 声明技能的 targets。Claude 与 Codex 原生扫描共享目录，需按宿主拆分安装的技能可单独建包；DSH 只注册声明了 dsh 的技能。
4. Claude 可在 `agents/` 添加带 `name`、`description` 的 Agent，用 `components.agents.claude` 声明；命令用 `components.commands.claude`。测试夹具 `tests/fixtures/example-plugin` 有两个共享技能和一个 Claude Agent。
5. 有真实 Hooks 时分别声明 Claude 与 Codex JSON，(Codex 用 `hooks/codex.json`)。有 MCP 时共享实现，Claude 使用其原生配置，Codex 在根目录用 Portable `mcp.json`。在文档描述行为和访问范围。DSH 的 Agent、Hook 和 MCP 配置由后续有具体用例的适配器实现。
6. 运行 `pnpm marketplace:build`、`pnpm marketplace:check`、`pnpm test`。有宿主变更时在隔离配置运行平台验证。

插件资源应可离线读取。脚本通过自身位置查找插件文件，并接受明确的项目路径。保存用户数据时使用用户或项目目录。
