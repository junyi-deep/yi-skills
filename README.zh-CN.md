# yi-skills

Junyi 的个人 Agent 技能集合。仓库根目录提供 Claude Code 和 Codex 的 Marketplace，DSH 支持从 Git 安装 Bundle，并可在版本发布后从 GitHub Pages 读取索引。插件按领域和安装边界拆分。当前市场提供前端设计与交互插件 [yi-ui](plugins/yi-ui/README.md)。

## 安装与更新

### Claude Code

添加 GitHub 市场并安装。

```sh
claude plugin marketplace add junyi-deep/yi-skills
claude plugin install yi-ui@yi-skills
```

从本地 checkout 注册时，在仓库根目录用 `claude plugin marketplace add "$PWD"`。刷新市场用 `claude plugin marketplace update yi-skills`，更新插件用 `claude plugin update yi-ui@yi-skills`，卸载用 `claude plugin uninstall yi-ui@yi-skills`。如需移除市场，运行 `claude plugin marketplace remove yi-skills`。新会话中可用 `/yi-ui:doctor`、`/yi-ui:init` 或 `/yi-ui:style list`。

### Codex

```sh
codex plugin marketplace add junyi-deep/yi-skills
codex plugin add yi-ui@yi-skills
codex plugin list
```

从本地 checkout 注册时，在仓库根目录用 `codex plugin marketplace add "$PWD"`。CLI 的 `codex plugin marketplace upgrade yi-skills` 刷新 Git 源市场。本地市场索引随 checkout 更新。按宿主显示的更新入口更新插件，CLI 上可重新安装获取当前市场版本。需要移除插件时运行 `codex plugin remove yi-ui@yi-skills`，移除市场用 `codex plugin marketplace remove yi-skills`。调用 `$yi-ui-orchestrator` 或在插件界面选择相应技能。

### DeepSeek Harness

从仓库根目录安装到 Web Profile。已有其他 Profile 时换成要安装的 Profile 名称。

```sh
dsh plugin --profile web add "$PWD/plugins/yi-ui"
```

首次版本发布和 Pages 部署完成后，在 Plugins 的 Experimental Plugins 中启用 Custom Plugin Indexes，在 Discover 添加 `https://junyi-deep.github.io/yi-skills/dsh-market/index.json` 并选中 **dsh-yi-ui** 安装。重新加载 Discover 可刷新索引。选择新版本并确认即可更新。CLI 也支持通过完整提交 SHA 安装 Git 子目录。

```sh
dsh plugin --profile web add 'git+https://github.com/junyi-deep/yi-skills.git#<40 位 SHA>&path:/plugins/yi-ui'
dsh plugin --profile web remove dsh-yi-ui
```

移除索引在 Discover 中单独完成。DSH Provider 加载共享技能，可以直接请求「使用 yi-ui 初始化当前项目」。发布前本地索引为空，Bundle 可直接安装。

## 目录

```text
yi-skills/
├── AGENTS.md / CLAUDE.md        # 中文仓库指令
├── marketplace.yaml           # 市场设置
├── .claude-plugin/             # Claude Code 市场
├── .agents/plugins/            # Codex 市场
├── dsh-market/                 # DSH 索引，公开版由标签生成
├── plugins/
│   └── yi-ui/                  # 首个插件，八个 Skill 和风格管理工具
├── tools/marketplace-builder/  # 元数据解析、校验和平台适配
├── schemas/                    # 生成元数据 Schema 与平台 Schema
├── tests/                     # 测试与 example-plugin 夹具
├── docs/                      # 开发和发布指南
└── .github/workflows/
```

`AGENTS.md` 是共享规则入口，`CLAUDE.md` 使用 Claude Code 的 Markdown 导入语法。Next.js 官方模板采用同一组织方式。DeepSeek Harness 源码也以 `AGENTS.md` 为规则源，并以链接提供 `CLAUDE.md`。 [Next.js 指南](https://nextjs.org/docs/app/guides/ai-agents) [DeepSeek Harness 仓库](https://github.com/deepseek-ai/deepseek-harness)

## 构建和测试

```sh
pnpm install --frozen-lockfile
pnpm marketplace:build
pnpm marketplace:validate
pnpm marketplace:check
pnpm typecheck
pnpm test
python3 -m pip install -r plugins/yi-ui/scripts/requirements.txt
python3 -m unittest discover -s tests -p 'test_yi_ui.py'
pnpm exec playwright install chromium
pnpm test:browser
pnpm test:platforms
```

平台验证使用隔离配置。缺少宿主 CLI 时会跳过，`REQUIRE_PLATFORM_TESTS=1` 将跳过视为失败。DSH Desktop 的 shim 可能覆盖 `DSH_HOME`，使用 `DSH_TEST_BIN` 指向独立 CLI 可运行隔离测试。

`python3 -m http.server 8000 --directory plugins/yi-ui/assets` 启动 [Design Playground](http://localhost:8000/templates/tool-app/)。

维护参阅 [架构](docs/architecture.md)、[插件开发](docs/plugin-development.md)、[市场维护](docs/marketplace-development.md)、[兼容性](docs/platform-compatibility.md)、[发布](docs/publishing.md) 和 [安全](docs/security.md)。
