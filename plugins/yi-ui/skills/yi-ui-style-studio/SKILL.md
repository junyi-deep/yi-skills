---
name: yi-ui-style-studio
description: 创建、列出、查看、激活、克隆、比较、更新、归档或导出 yi-ui 风格档案。用于管理可复用风格及其版本。
---

# 风格管理

创建、继承或覆盖风格时保留[紧凑布局与渐进式披露](../../references/compact-disclosure.md)。

涉及内置风格时先按[风格一致性检查](../../references/style-consistency.md)锁定来源、版本与原始模板。明确指定织语用 `builtin:chatgpt`，拾页用 `builtin:claude-desktop`。不得用历史档案、同名副本或外部默认主题替代。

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

IDENTIFIER 可写为 `builtin:claude-desktop@1.3.1` 或 `my-style@1.1.0`。未指定版本时，命令会先按来源顺序选中风格库，再取最高版本。项目激活时固定来源和版本。新 Profile 流程见 [创建流程](references/style-creation-workflow.md)，字段、布局及继承规则见 [档案格式](references/style-profile-schema.md)。
