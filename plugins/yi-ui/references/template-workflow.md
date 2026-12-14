# 模板工作流

选择、改造或沉淀前，按[紧凑布局与渐进式披露](compact-disclosure.md)，交接时记录默认可见的主任务、披露入口、风险提示和静态替代。

一个风格档案可包含多个模板。模板的 `template.json` 记录名称、简介和相对入口，`pages/<页面>` 与 `components/<组件>` 分别存实现与说明。运行时可以从页面引用相邻组件，也可以用同一个页面的资源组装多个布局。组件入口采用现有项目的框架约定。

## 查看和复用

```sh
python scripts/yi_ui.py template list --profile builtin:claude-desktop
python scripts/yi_ui.py template list --profile builtin:chatgpt
```

核对内置基准时增加 `--original` 排除项目与个人后来沉淀的同名组件。按[一致性检查](style-consistency.md)核对变量来源。列表返回入口、页面路径、组件路径和来源。已有项目优先复用现有组件，再从模板选需要的结构。复制页面时一并复制所需组件和样式，将主题变量接入项目已有的设计系统。

## 保存页面和组件

```sh
python scripts/yi_ui.py --project ~/workspace/my-app template capture component date-filter ./date-filter --profile builtin:claude-desktop --template tool-app
python scripts/yi_ui.py --project ~/workspace/my-app template capture page reports ./reports --profile builtin:claude-desktop --template tool-app
```

项目条目保存至 `.yi-ui/styles/<风格>/captured/<版本>/<模板>/`，加 `--scope personal` 保存到 `YI_UI_HOME/styles/` 下相同结构。使用新 ID 保存新变体。页面和它通过相对路径引用的组件应保存到同一个风格版本、模板和作用域。模板库按项目、个人、风格档案的优先级查找同名条目。导出或随项目复制风格档案时，版本目录内自带的模板会一并复制。
