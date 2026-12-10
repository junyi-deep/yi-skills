# yi-skills

Junyi's personal plugin marketplace for Claude Code, Codex, and DeepSeek Harness. Each plugin has shared Agent Skills and a single metadata file. The marketplace builder derives the host manifests and indexes.

[中文安装和开发指南](README.zh-CN.md) · [yi-ui plugin](plugins/yi-ui/README.md) · [Platform compatibility](docs/platform-compatibility.md)

## Install yi-ui

The first command for each host registers the GitHub marketplace. The second installs the selected plugin.

```sh
claude plugin marketplace add junyi-deep/yi-skills
claude plugin install yi-ui@yi-skills

codex plugin marketplace add junyi-deep/yi-skills
codex plugin add yi-ui@yi-skills
```

DeepSeek Harness can install the bundle from a local checkout into a web profile.

```sh
dsh plugin --profile web add "$PWD/plugins/yi-ui"
```

For local marketplace registration, version updates, and removal, see the [installation instructions](README.zh-CN.md#安装与更新).

## Develop

Use Node.js 22 LTS, pnpm 10, and Python 3.10+ for yi-ui tooling. GitHub Actions checks generated output and can publish a DSH index using commit-pinned Git sources. [Architecture](docs/architecture.md) · [Publishing](docs/publishing.md)

```sh
pnpm install --frozen-lockfile
pnpm marketplace:build
pnpm marketplace:validate
pnpm marketplace:check
pnpm typecheck
pnpm test
```

Preview the interactive design system with `python3 -m http.server 8000 --directory plugins/yi-ui/assets`, then open [Design Playground](http://localhost:8000/templates/tool-app/).
