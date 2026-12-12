# 发布

从已配置 GitHub 远程的仓库发布。每个插件独立管理版本。首次发布使用插件元数据中的当前版本。

1. 修改插件内容，必要时运行 `pnpm marketplace:bump yi-ui minor`，在 `CHANGELOG.md` 添加 `## yi-ui@<version>` 小节。
2. 运行构建、测试和一致性校验，把生成文件与源码一起提交。
3. 按 `插件 ID@版本` 在该提交打标签。以 0.1.1 为例，运行 `git tag yi-ui@0.1.1`，再用 `pnpm marketplace:release --tag yi-ui@0.1.1` 预检。发布要求工作区干净，产物位于 `dist/release/`。
4. 推送对应标签。如果需要发布历史版本索引，先在 Settings → Pages 中将 Source 设为 GitHub Actions。未开启 Pages 时跳过站点部署，仍创建 GitHub Release。发布流程会校验代码，根据提交可达的插件版本标签生成 DSH 索引，并从 `CHANGELOG.md` 提取 GitHub 发布说明。索引中的各版本均固定到完整的 Git 提交 SHA。
5. Claude Code、Codex 用户添加 GitHub 仓库市场后可更新插件。已启用 Pages 时，DSH 用户可添加 Pages 的 `/dsh-market/index.json`，索引中每个历史版本对应自己的标签提交。

发布流程自动从 `GITHUB_SERVER_URL` 与 `GITHUB_REPOSITORY` 得到 Git 来源，使用仓库自带的 `GITHUB_TOKEN` 创建发布版本。Pages 使用 `pages: write` 与 `id-token: write` 权限。通过 Git 分发无需 npm 访问令牌。需要发布到 npm 时，先取得包名权限，在仓库设置 `PUBLISH_DSH_NPM=true` 和名为 `NPM_TOKEN` 的密钥，并按包名配置发布权限。

## DSH 主分支订阅

直接添加 `https://raw.githubusercontent.com/junyi-deep/yi-skills/main/dsh-market/main/index.json`。此地址不依赖 Pages，每个插件提供当前版本。使用完整 Git 历史，先提交插件与生成清单，再运行 `pnpm marketplace:dsh`、`pnpm marketplace:dsh --check` 并单独提交索引。保留两次提交，避免压缩合并或改写索引引用的 SHA。发布标签应指向包含索引的最终提交。

首次打标签前，若 Pages 已配置 GitHub Actions，主分支工作流可将订阅索引部署到 `https://junyi-deep.github.io/yi-skills/dsh-market/index.json`。此后由标签发布流程维护 Pages 历史版本。
