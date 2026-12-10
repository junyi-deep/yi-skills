# 架构

仓库使用单份插件源码和元数据。每个 `plugins/<id>` 可作为一个独立插件安装，目录内的 `agent-plugin.yaml` 声明版本、组件和分发平台。根目录的 `marketplace.yaml` 声明市场身份、显示文字和可选 Git 来源。

Builder 读取 Zod 验证后的元数据，为 Claude、Codex 和 DSH 生成各自清单，再生成根目录的市场索引。安装由客户端完成。DSH Bundle 通过 Cordis 访问宿主 Skill Registry，读取同一份 Markdown 和资源，无需二次生成技能正文。

```text
marketplace.yaml + plugins/<id>/agent-plugin.yaml + skills/
                           |
                  marketplace-builder
                    /      |      \
                Claude   Codex    DSH
```

新增后端开发、测试或演示稿能力时，根据用户会否单独安装来选择新包或已有包。已在同一插件的技能可相对链接，跨插件复用以文档链接或宿主声明的依赖为准。
