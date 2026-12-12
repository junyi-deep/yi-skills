# Modern Web Guidance 接入

将 Modern Web Guidance 作为按需使用的外部技能。yi-ui 负责设计、风格和模板，Modern Web Guidance 用于浏览器兼容性、原生 HTML/CSS、动效、性能和可访问性。安装 yi-ui 本身不会触发它的安装或联网。

做出平台实现选择前，先确定项目的浏览器和设备范围。当前会话可用时，读取 Modern Web Guidance 的技能说明，让它针对当前问题查询指南。它所建议的新特性需与项目的支持范围相符，交互在目标浏览器中实际验证。未安装时，用 MDN、Web Platform Baseline 和浏览器测试查证。

`yi_ui.py doctor` 只读检查常见技能目录、Claude Code 与 Codex 的插件缓存、PATH 和项目的 `.mwgrc`。文件存在时，以宿主当前会话能否调用为准。

需要安装时，由用户选择官方方式。Claude Code 和 Codex 可添加 `GoogleChrome/modern-web-guidance` 的市场再安装 `modern-web-guidance@googlechrome`。通用安装器需要 Node.js 22+，运行 `npx modern-web-guidance@latest install` 后选择适用的目标。DeepSeek Harness 应确认目标目录受当前配置扫描。安装、下载软件包或修改配置前取得用户同意。离线且已有缓存时，可按上游说明使用 `npx --offline`。上游关于联网与遥测的行为见官方文档。 [官方仓库与安装说明](https://github.com/GoogleChrome/modern-web-guidance#alternative-installation-methods)
