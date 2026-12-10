# 发布

从已配置 GitHub 远程的仓库发布。每个插件独立版本化。若是首次发布 0.1.0，使用元数据已有的初始版本。

1. 修改插件内容，必要时运行 `pnpm marketplace:bump yi-ui minor`，在 `CHANGELOG.md` 添加 `## yi-ui@<version>` 小节。
2. 运行构建、测试和一致性校验，把生成文件与源码一起提交。
3. 在该提交打标签，比如 `git tag yi-ui@0.1.0`。本地预检可运行 `pnpm marketplace:release --tag yi-ui@0.1.0 --repository https://github.com/<owner>/<repo>`，产物位于 `dist/release/`。发布要求工作区干净。
4. GitHub Settings → Pages 将 Source 设为 GitHub Actions，然后推送对应标签。Release workflow 校验代码，按该提交可达的插件版本标签生成索引、发布带完整 Git SHA 的 DSH 文件、创建带 CHANGELOG 内容的 GitHub Release。
5. Claude Code、Codex 用户添加 GitHub 仓库市场后可更新插件。DSH 用户添加 Pages 的 `/dsh-market/index.json`，索引中每个历史版本对应自己的标签提交。

Workflow 自动从 `GITHUB_SERVER_URL` 与 `GITHUB_REPOSITORY` 得到 Git 来源，使用仓库自带 `GITHUB_TOKEN` 创建 Release，Pages 使用 `pages: write` 与 `id-token: write`。Git 分发无需 npm Token。可选 npm 发布需先取得包名权限，在仓库设 `PUBLISH_DSH_NPM=true` 和 `NPM_TOKEN` Secret，并按包名配置发布权限。默认不开启。
