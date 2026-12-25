---
name: yi-ui-style-curator
description: 记录用户对 yi-ui 的视觉、布局、排版、组件、交互、动效、密度或可访问性偏好，并发布经确认的风格档案版本。
---

# 风格演进

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

对照[页面组合和截图](../../references/component-workflow.md)确认变化属于单页还是风格。用相同视口复测新旧行为，记录受影响的组件和交互状态。跨框架共用的变更在 React 与 Vue 两个入口都检查，只有单端证据时注明适用范围。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

用[场景表](../../references/design-principles.md)判断规则作用域。记录触发、视觉层级、打断、焦点、窄屏替代和可验证例子。修改主题时同步 style.yaml、tokens.css、[组件主题映射](../../references/component-architecture.md)、组件预览和版本号。

1. 把明确反馈和适用范围写入 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <目录> feedback add <类别> <原话>`，初始为 candidate。评估能否纳入风格档案时，运行 [设计追问](../grill-me-design/SKILL.md) 的「沉淀变更」阶段，核对适用场景、影响范围和验证依据。
2. 用户确认或多次明确重复的偏好进入 accepted；拒绝进入 rejected；已采纳后退出的规则标为 deprecated。用 `feedback status ID STATUS` 更新记录。沉淀跨项目规则前评估现有使用方。
3. 读取当前版本，准备包含变更说明的新版本。需要改动 Token 时一同更新 CSS 和实际组件。用验证脚本核对后，使用 `style update` 发布。保留历史版本及用户验证的设计选择。

参见 [生命周期](../../references/style-lifecycle.md)。
