---
name: yi-ui-interaction-designer
description: 为 yi-ui 项目设计或修复渐进式披露、输入、导航、状态反馈、键盘行为与动效。用于有明确操作状态或可访问性约束的界面。
---

# 交互设计

所有控制与反馈均遵循[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。按[场景交互规则](../../references/interaction-rules.md)确定具体行为，先区分直接执行后可撤销、原位二次确认和高风险对话框。

涉及内置风格时先按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。明确指定织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`。不得用历史档案、同名副本或外部默认主题替代。

从[场景表](../../references/design-principles.md)判断信息应常驻、就近展开还是阻断流程。对每次切换写清触发、被改变的对象、打断路径、焦点落点与静态替代。

1. 从用户目标定义首次可见内容、主动作和可选控制。列出状态、进入条件、取消、错误恢复和持久化范围。
2. 依据具体问题读取参考并实现。组合控件需要一起验证焦点和状态转换。

| 问题 | 参考 |
| --- | --- |
| 隐藏次要选项、复杂配置或分步流程 | [渐进式披露](references/progressive-disclosure.md) |
| 智能输入、键盘、导航、快捷操作 | [交互模式](references/interaction-patterns.md) |
| 反馈、二次确认、异步和可逆操作 | [反馈](references/feedback-system.md) |
| 动画、过渡与 reduced motion | [动效](references/motion-system.md) |

完成时用键盘和触屏走完整流程，确认展开、提交及退出后的焦点、内容和反馈。
