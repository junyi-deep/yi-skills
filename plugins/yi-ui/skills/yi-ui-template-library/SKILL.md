---
name: yi-ui-template-library
description: 查找和复用 yi-ui 风格下的工具、官网、对话模板，或将已验证的页面和组件沉淀为项目或个人模板。
---

# 页面与组件模板库

先用[组件检索与预览](../../references/component-workflow.md)查询已有实现。沉淀时补齐场景、状态、规则和可运行入口，再用 component inspect 验证发现结果。

复用与沉淀时验证[紧凑布局与渐进式披露](../../references/compact-disclosure.md)，按页面和组件的实际功能匹配[场景交互规则](../../references/interaction-rules.md)。交接时记录适用条件、默认可见的主任务、披露入口、风险提示和静态替代。

涉及内置风格时先按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。明确指定织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`。不得用历史档案、同名副本或外部默认主题替代。

按[场景表](../../references/design-principles.md)选取最小可复用单元。移植图标菜单时同步复制图标文件、基础样式与主题变量，检查独立目录下的资源地址。

1. 用 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <项目> template list [--profile <档案标识>] [--original]` 找到当前风格的模板。复用前读模板 README 和相关组件的 README。
2. 页面实现放进 `pages/<页面 ID>/`，可按相对路径引用 `components/<组件 ID>/`。组件目录至少包含实现与使用说明。把组合逻辑留在页面，组件管理自身的交互和状态。
3. 沉淀前运行 [设计追问](../grill-me-design/SKILL.md) 的「沉淀变更」阶段，确认复用对象、适用范围及保存作用域，再核对源目录可复用。移除客户内容、凭据、临时依赖和对项目绝对路径的引用。注明输入、依赖、键盘行为、主题和状态，并从独立页面验证可复用性。
4. 按 [模板工作流](../../references/template-workflow.md) 保存单个页面或组件，再用 `template list` 核对保存位置。若页面依赖未收录的组件，先保存组件，再保存页面。维护内置模板时在仓库编辑对应风格目录。
