---
name: yi-ui-project-init
description: 为新项目建立 yi-ui 产品上下文及设计系统，或在兼容现有组件和 Token 的前提下接入已有项目。
---

# 初始化项目

1. 运行 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> doctor`，核对框架、包管理器、组件和 Token，再检查 [Impeccable](../yi-ui-impeccable-bridge/SKILL.md)。
2. 读取已有 `PRODUCT.md`、`DESIGN.md`、样式入口和组件。对于已有设计系统，确定沿用的语义 Token 和需要映射的 Profile 字段。
3. 运行 `--project <目录> project init [--style IDENTIFIER]` 固定活动风格、补齐缺失文档并输出档案路径。已有配置时用 `style activate` 切换活动风格。有可用的 Impeccable 时可先用它完成产品上下文和种子设计，初始化脚本只补齐缺项。
4. 按 [初始化流程](references/project-init-workflow.md) 把 Token 接入实际入口，运行 `project validate`，再核对项目原有启动和构建命令。
