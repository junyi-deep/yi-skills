# yi-skills

Junyi 的个人智能体技能集合。仓库根目录提供 Claude Code 和 Codex 的插件市场。DeepSeek Harness（DSH）支持从 Git 安装插件包，并可直接订阅主分支索引。插件按领域和安装边界拆分。当前市场提供两个独立插件。

- [yi-ui](plugins/yi-ui/README.md) 提供 React 和 Vue 两套界面源码，使用 shadcn/ui 或 shadcn-vue、Tailwind CSS v4 和 Motion。可在[组件工坊](plugins/yi-ui/assets/playground/index.html)预览 4 个模板、8 种页面组合和 44 个通用组件，再从[独立 Registry](plugins/yi-ui/references/component-architecture.md)按需安装。
- [yi-slides](plugins/yi-slides/README.md) 将材料或 PPTX 制作成离线演示稿，支持 Insight 紧凑汇报、技术讲解、双屏排练、按页修订和 PDF、可编辑 PowerPoint 等多格式交付。

下面按需选择对应插件的安装命令。

## 安装与更新

### Claude Code

添加 GitHub 市场并安装。

```sh
claude plugin marketplace add junyi-deep/yi-skills
claude plugin install yi-ui@yi-skills
claude plugin install yi-slides@yi-skills
```

从本地仓库副本注册时，在仓库根目录用 `claude plugin marketplace add "$PWD"`。刷新市场用 `claude plugin marketplace update yi-skills`，更新插件用 `claude plugin update yi-ui@yi-skills`，卸载用 `claude plugin uninstall yi-ui@yi-skills`。如需移除市场，运行 `claude plugin marketplace remove yi-skills`。新会话中可用 `/yi-ui:doctor`、`/yi-ui:init` 或 `/yi-ui:style list`。

### Codex

```sh
codex plugin marketplace add junyi-deep/yi-skills
codex plugin add yi-ui@yi-skills
codex plugin add yi-slides@yi-skills
codex plugin list
```

从本地仓库副本注册时，在仓库根目录用 `codex plugin marketplace add "$PWD"`。运行 `codex plugin marketplace upgrade yi-skills` 刷新 Git 源市场。本地市场索引随本地仓库更新。按宿主显示的更新入口更新插件，也可以通过命令行重新安装获取当前市场版本。需要移除插件时运行 `codex plugin remove yi-ui@yi-skills`，移除市场用 `codex plugin marketplace remove yi-skills`。调用 `$yi-ui-orchestrator` 或在插件界面选择相应技能。

### DeepSeek Harness

从仓库根目录安装到 `web` 配置。也可将 `web` 替换成你要使用的配置名称。

```sh
dsh plugin --profile web add "$PWD/plugins/yi-ui"
dsh plugin --profile web add "$PWD/plugins/yi-slides"
```

在 Plugins 的 Experimental Plugins 中启用 Custom Plugin Indexes，在 Discover 添加 `https://raw.githubusercontent.com/junyi-deep/yi-skills/main/dsh-market/main/index.json` 并选中 **dsh-yi-ui** 或 **dsh-yi-slides** 安装。重新加载 Discover 可刷新索引。选择新版本并确认即可更新。CLI 也支持通过完整提交 SHA 安装 Git 子目录。

```sh
dsh plugin --profile web add 'git+https://github.com/junyi-deep/yi-skills.git#<40 位 SHA>&path:/plugins/yi-ui'
dsh plugin --profile web remove dsh-yi-ui
```

移除索引在 Discover 中单独完成。DSH 技能提供器加载共享技能，可以直接请求「使用 yi-ui 初始化当前项目」。主分支索引无需启用 Pages。根目录下的 `dsh-market/index.json` 是空模板，请使用上方含 `main/` 的订阅地址。

## 目录

```text
yi-skills/
├── AGENTS.md / CLAUDE.md        # 中文仓库指令
├── marketplace.yaml           # 市场设置
├── .claude-plugin/             # Claude Code 市场
├── .agents/plugins/            # Codex 市场
├── dsh-market/                 # DSH 主分支订阅索引与发布模板
├── plugins/
│   ├── yi-slides/              # HTML 演示稿技能和离线生成器
│   └── yi-ui/                  # 前端设计技能和风格管理工具
├── tools/marketplace-builder/  # 元数据解析、校验和平台适配
├── schemas/                    # 生成元数据与平台格式定义
├── tests/                     # 测试与 example-plugin 夹具
├── docs/                      # 开发和发布指南
└── .github/workflows/
```

`AGENTS.md` 是共享规则入口，`CLAUDE.md` 使用 Claude Code 的 Markdown 导入语法。Next.js 官方模板采用同一组织方式。DeepSeek Harness 源码也以 `AGENTS.md` 为规则源，并以链接提供 `CLAUDE.md`。 [Next.js 指南](https://nextjs.org/docs/app/guides/ai-agents) [DeepSeek Harness 仓库](https://github.com/deepseek-ai/deepseek-harness)

## 组件开发约定

新增和修改界面时执行 [yi-ui 控件使用规范](plugins/yi-ui/references/component-policy.md)。在仓库运行 `pnpm ui:controls` 检查模板、共享组件和工坊。提交前运行 `pnpm ui:build` 生成两端源码包与离线预览。

## 构建和测试

```sh
pnpm install --frozen-lockfile
pnpm ui:check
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

平台验证使用隔离配置。缺少宿主命令行工具时会跳过，`REQUIRE_PLATFORM_TESTS=1` 将跳过视为失败。DSH 桌面版的命令包装程序可能覆盖 `DSH_HOME`，可将 `DSH_TEST_BIN` 指向独立安装的命令行工具，运行隔离测试。

在本地直接打开 `plugins/yi-ui/assets/playground/index.html`，或用 `python3 -m http.server 8000 --bind 127.0.0.1 --directory plugins/yi-ui/assets` 启动[组件工坊](http://127.0.0.1:8000/playground/)。修改源码后执行 `pnpm ui:build`，再用 `pnpm ui:check` 检查两端类型、分发文件和[上游技能快照](plugins/yi-ui/references/upstream.md)。

维护参阅 [架构](docs/architecture.md)、[插件开发](docs/plugin-development.md)、[市场维护](docs/marketplace-development.md)、[兼容性](docs/platform-compatibility.md)、[发布](docs/publishing.md) 和 [安全](docs/security.md)。
