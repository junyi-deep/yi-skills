---
name: yi-ui-frontend-builder
description: 使用 yi-ui 或现有 yi-ui 项目的设计规范开发功能、创建前端页面或定向改进已有 UI，并验证交互与响应式行为。
---

# 前端开发

1. 读取 `PRODUCT.md`、`DESIGN.md` 和当前页面实现。通过 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> project resolve` 取得继承后的 Profile 和资源路径。需要搭建空项目时进入 [项目初始化](../yi-ui-project-init/SKILL.md)。
2. 记录用户完成任务的动作及成功条件，选择布局、密度与操作呈现方式。现有页面的变更范围由用户请求决定。
3. 按 [开发流程](references/frontend-workflow.md) 复用并扩展组件。复杂行为先读取 [交互设计](../yi-ui-interaction-designer/SKILL.md)。
4. 从正常入口运行页面，在浏览器操作主流程、键盘和关键状态。用 [设计审查](../yi-ui-design-auditor/SKILL.md) 核查回归；只有形成可复用规则时才更新设计文档。
