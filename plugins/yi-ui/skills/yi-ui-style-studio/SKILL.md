---
name: yi-ui-style-studio
description: 创建、列出、查看、激活、克隆、比较、更新、归档或导出 yi-ui 风格档案。用于管理可复用风格及其版本。
---

# 风格管理

每次新增或编辑 UI 都要按[控件使用规范](../../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

创建、继承或覆盖风格时保留[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。在 Playground 比较同一控件的两种主题和目标框架，核对[语义变量映射](../../references/component-architecture.md)。调整风格时保持框架和依赖版本独立。

按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`，切换台用 `builtin:cc-switch`。保留项目已确认的例外。

CLI 位于 [yi_ui.py](../../scripts/yi_ui.py)，用 `python3 <脚本绝对路径> --project <目标目录> style --help` 查看参数。

| 操作 | CLI |
| --- | --- |
| 查看列表、某个版本或两个继承后的 Profile | `style list`、`style show IDENTIFIER`、`style compare A B` |
| 设置个人或项目的活动风格 | `style activate IDENTIFIER --scope personal\|project` |
| 刷新项目生成文件、检查偏差 | `project sync`、`project validate` |
| 保存新风格或发布已有风格的新版本 | `style create DIRECTORY`、`style update DIRECTORY` |
| 从已有版本派生草稿 | `style clone IDENTIFIER NEW_ID --into DIRECTORY` |
| 从默认列表隐藏个人风格或重新显示 | `style archive ID`、`style restore ID` |
| 导出跨项目目录或随项目分发 | `style export IDENTIFIER --into DIRECTORY`、`style vendor IDENTIFIER` |

离线交付时按[模板工作流](../../references/template-workflow.md)保留预览资源，打开目标目录中的入口验证主题、图标和跨页。派生档案通过 `extends` 锁定父档案，跨项目分发时优先用 `style vendor` 带上继承链。

IDENTIFIER 可写为 `builtin:claude-desktop@2.0.0` 或 `my-style@1.1.0`。未指定版本时，命令会先按来源顺序选中风格库，再取最高版本。项目激活时固定来源和版本。新 Profile 流程见 [创建流程](references/style-creation-workflow.md)，字段、布局及继承规则见 [档案格式](references/style-profile-schema.md)。
