---
name: yi-ui-interaction-designer
description: 为 yi-ui 项目设计或修复渐进式披露、输入、导航、状态反馈、键盘行为、操作图标气泡和 Motion 动效。用于有明确操作状态或可访问性约束的界面。
---

# 交互设计

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

所有控制与反馈均遵循[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。按[场景交互规则](../../references/interaction-rules.md)确定具体行为，先区分直接执行后可撤销、原位二次确认和高风险对话框。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

从[场景表](../../references/design-principles.md)判断信息应常驻、就近展开还是阻断流程。对每次切换写清触发、被改变的对象、打断路径、焦点落点与静态替代。

1. 从用户目标定义首次可见内容、主动作和可选控制。列出状态、进入条件、取消、错误恢复和持久化范围。
2. 依据具体问题读取参考并实现。组合控件需要一起验证焦点和状态转换。

| 问题 | 参考 |
| --- | --- |
| 隐藏次要选项、复杂配置或分步流程 | [渐进式披露](references/progressive-disclosure.md) |
| 智能输入、键盘、导航、快捷操作 | [交互模式](references/interaction-patterns.md) |
| 反馈、二次确认、异步和可逆操作 | [反馈](references/feedback-system.md) |
| 动画、过渡与 reduced motion | [动效](references/motion-system.md)与 [Motion 官方实践](../../references/upstream/motion/animate/SKILL.md)，按框架选 [React](../../references/upstream/motion/animate/react.md) 或 [Vue](../../references/upstream/motion/animate/vue.md) |

所有图标操作同时提供可访问名称和气泡，随状态更新。悬停和键盘聚焦都能看见，触屏无需先悬停。对快速切换验证旧动效能被打断、反馈跟随最新对象。完成时用键盘和触屏走完整流程，确认展开、提交及退出后的焦点、内容和反馈。
