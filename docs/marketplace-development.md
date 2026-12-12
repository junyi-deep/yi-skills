# 市场维护

根目录 `marketplace.yaml` 配置市场名称、所有者、双语标题与描述。仓库发布时也可提供 HTTPS `repository`。各插件独立声明 `distribution` 和 `compatibility`。在 `plugins/` 放入一个带元数据的目录，Builder 会按 ID 顺序发现插件。

| 命令 | 行为 |
| --- | --- |
| `pnpm marketplace:build` | 生成插件清单、两种仓库市场、DSH 开发索引和元数据 Schema |
| `pnpm marketplace:validate` | 验证元数据、组件与在内存中生成的格式 |
| `pnpm marketplace:check` | 校验并对比磁盘上的生成文件，漂移时退出失败 |
| `pnpm marketplace:bump <id> patch` | 更新插件 SemVer 并重新生成清单，可改用 minor 或 major |
| `pnpm marketplace:release --tag <id>@<version>` | 从本地标签构建发布产物和 Git 固定版本索引 |

工作区中没有真实公开标签时，DSH 开发索引保留格式与标题，插件条目由 Release Builder 根据实际标签生成。Claude 和 Codex 将本地相对路径解析到市场 checkout，注册远程 GitHub 市场时也使用同一相对路径。关闭 distribution 后运行 build，索引会移除插件；下架包时一并删除对应平台的过期清单。

新增平台时，在 `tools/marketplace-builder/src/adapters/` 实现清单与索引函数，在 Zod 元数据中声明目标和能力，在生成器中接入校验。添加一个测试夹具覆盖平台入口与资源解析，再更新兼容性表。

独立的 `dsh-market/main/index.json` 是可订阅的主分支索引。按[发布指南](publishing.md#dsh-主分支订阅)在提交插件后运行 `pnpm marketplace:dsh`，CI 使用 `pnpm marketplace:dsh --check` 检查同步状态。
