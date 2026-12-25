---
name: yi-ui-template-library
description: 通过 yi-ui Playground、Registry 或模板库查找、安装和复用 React、Vue 组件，覆盖工具、官网、对话、CC Switch 供应商管理。将验证过的页面和组件沉淀为项目或个人模板。
---

# 页面与组件模板库

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

先用[组件检索与预览](../../references/component-workflow.md)查询已有实现。按[组件架构](../../references/component-architecture.md)在 Playground 核对框架、源码、状态和依赖。需要安装时按[官方技能](../../references/upstream.md)选 CLI 和匹配的 Registry。沉淀时补齐场景、状态、规则和可运行入口，再用 component inspect 验证发现结果。

复用与沉淀时验证[紧凑布局与渐进式披露](../../references/compact-disclosure.md)，按页面和组件的实际功能匹配[场景交互规则](../../references/interaction-rules.md)。交接时记录适用条件、默认可见的主任务、披露入口、风险提示和静态替代。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

查找可安装实现时使用 `registry list [关键词] --framework react|vue`，按 `registry inspect <条目> --framework react|vue` 核对源码、依赖和安装命令。`playground <条目> --profile cc-switch --framework vue --open` 打开切换台风格的 Vue 预览。安装后在目标项目核对别名、样式与行为。

按[场景表](../../references/design-principles.md)选取最小可复用单元。移植图标菜单时同步复制图标文件、基础样式与主题变量，检查独立目录下的资源地址。

1. 用 [yi_ui.py](../../scripts/yi_ui.py) 的 `--project <项目> template list [--profile <档案标识>] [--original]` 找到当前风格的模板。复用前读模板 README 和相关组件的 README。
2. 页面实现放进 `pages/<页面 ID>/`，可按相对路径引用 `components/<组件 ID>/`。内置实现提供 `index.tsx` 和 `index.vue`。项目沉淀按实际支持的框架保存源码、依赖与使用说明，不宣称已覆盖未经验证的框架。把组合逻辑留在页面，组件管理自身的交互和状态。
3. 沉淀前运行 [设计追问](../grill-me-design/SKILL.md) 的「沉淀变更」阶段，确认复用对象、适用范围及保存作用域，再核对源目录可复用。移除客户内容、凭据、临时依赖和对项目绝对路径的引用。注明输入、依赖、键盘行为、主题和状态，并从独立页面验证可复用性。
4. 按 [模板工作流](../../references/template-workflow.md) 保存单个页面或组件，再用 `template list` 核对保存位置。若页面依赖未收录的组件，先保存组件，再保存页面。维护内置模板时在仓库编辑对应风格目录。
