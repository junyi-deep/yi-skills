# 发布

从已配置 GitHub 远程的仓库发布。每个插件独立管理版本。首次发布使用插件元数据中的当前版本。

1. 修改插件内容，必要时运行 `pnpm marketplace:bump yi-ui minor`，在 `CHANGELOG.md` 添加 `## yi-ui@<version>` 小节。
2. 运行构建、测试和一致性校验，把生成文件与源码一起提交。
3. 按 `插件 ID@版本` 在该提交打标签。以 0.1.1 为例，运行 `git tag yi-ui@0.1.1`，再用 `pnpm marketplace:release --tag yi-ui@0.1.1` 预检。发布要求工作区干净，产物位于 `dist/release/`。
4. 在 GitHub 的 Settings → Pages 中将 Source 设为 GitHub Actions，再推送对应标签。发布流程会校验代码，根据提交可达的插件版本标签生成 DSH 索引，并从 `CHANGELOG.md` 提取 GitHub 发布说明。索引中的各版本均固定到完整的 Git 提交 SHA。
5. Claude Code、Codex 用户添加 GitHub 仓库市场后可更新插件。DSH 用户添加 Pages 的 `/dsh-market/index.json`，索引中每个历史版本对应自己的标签提交。

发布流程自动从 `GITHUB_SERVER_URL` 与 `GITHUB_REPOSITORY` 得到 Git 来源，使用仓库自带的 `GITHUB_TOKEN` 创建发布版本。Pages 使用 `pages: write` 与 `id-token: write` 权限。通过 Git 分发无需 npm 访问令牌。需要发布到 npm 时，先取得包名权限，在仓库设置 `PUBLISH_DSH_NPM=true` 和名为 `NPM_TOKEN` 的密钥，并按包名配置发布权限。
