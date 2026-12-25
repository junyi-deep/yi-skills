---
name: yi-ui-impeccable-bridge
description: 检查 yi-ui 环境、项目配置和 Impeccable 安装版本以及可用的 Modern Web Guidance 文件，使用已可调用的 Impeccable 命令或通过 yi-ui 内置流程继续设计工作。
---

# 环境与 Impeccable

在初始化、开发和审查中主动按[分阶段协作](references/impeccable-integration.md)执行当前阶段可用的命令，记录输入、结论、修复与复测。

运行 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> doctor`。分别报告发现的技能文件和当前宿主实际可用的调用入口。需要调用或确认 Hook 时读取 [集成说明](references/impeccable-integration.md)。

Impeccable 未加载时，用 yi-ui 完成产品上下文、风格种子、实现和浏览器审查。有明确安装请求和用户同意时，按官方步骤安装，通过重载后的宿主技能列表确认。

shadcn、shadcn-vue 与 Motion 的[内置官方参考](../../references/upstream.md)可以离线读取。分别说明快照、宿主已注册技能与已连接 MCP 的可用范围。按当前项目框架取用，避免把上游文件当作已安装的独立入口。

浏览器原生能力、兼容性或性能问题参见 [Modern Web Guidance 接入](references/modern-web-guidance.md)。
