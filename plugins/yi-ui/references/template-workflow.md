# 模板工作流

每次新增或编辑 UI 都要按[控件使用规范](../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

选择、改造或沉淀前，按[紧凑布局与渐进式披露](compact-disclosure.md)，交接时记录默认可见的主任务、披露入口、风险提示和静态替代。

一个风格档案可包含多个模板。模板的 `template.json` 记录名称、简介和相对入口，`pages/<页面>` 与 `components/<组件>` 分别存实现与说明。运行时可以从页面引用相邻组件，也可以用同一个页面的资源组装多个布局。内置页面与组件提供 `index.tsx` 和 `index.vue` 源码。复用时选择与项目一致的入口，沿用[组件架构](component-architecture.md)中的主题、图标气泡、Motion 和依赖约定。

## 查看和复用

```sh
python scripts/yi_ui.py template list --profile builtin:claude-desktop
python scripts/yi_ui.py template list --profile builtin:chatgpt
python scripts/yi_ui.py template list --profile builtin:cc-switch --framework vue
```

核对内置基准时增加 `--original` 排除项目与个人后来沉淀的同名组件。按[一致性检查](style-consistency.md)核对变量来源。列表返回入口、按框架生成的 `previewUrl`、页面路径、组件路径和来源。已有项目优先复用现有组件，再从模板选需要的结构。复制页面时一并复制所需组件和样式，将主题变量接入项目已有的设计系统。

例如，选择 `builtin:cc-switch` 后读 [switchboard](../assets/style-profiles/cc-switch/templates/switchboard/README.md) 的应用切换、模式选择、供应商卡片与额度条。只需额度显示时提取对应组件，保留周期、数据异常、精确数值与主题。需要完整的切换管理流程时再接入页面及其共享逻辑。

## 离线预览与跨项目分发

从插件目录导出新副本。示例目标目录必须尚未存在。

```sh
python scripts/yi_ui.py style export builtin:cc-switch --into ./switch-demo
python scripts/yi_ui.py style clone builtin:claude-desktop compact --into ./compact-draft
python scripts/yi_ui.py --project ~/workspace/my-app style vendor builtin:chatgpt
```

- 导出副本直接打开 `switch-demo/templates/switchboard/pages/workspace/index.html`。React 默认加载，Vue 在地址末尾加 `?framework=vue`。移动时保留完整目录，`templates/_yi-ui/` 存放两端运行时、主题、图标和提示层源码。
- 派生草稿通过 `compact-draft/preview/templates/tool-app/pages/workspace/index.html` 预览父模板。预览会加载草稿中的 `tokens.css`。保存个人风格时保留 `extends` 继承关系，预览副本不会覆盖父模板。导出派生档案时同样附带父模板预览。
- 随项目分发用 `style vendor` 复制档案及整条父档案链。用 `template list --profile project:chatgpt --framework vue` 核对副本的入口。断网验证跨页、主题、按键和图标气泡，确保不会回到插件安装目录。
- 上述离线预览适用于织语和拾页 2.0.0、切换台 1.0.0。历史版本保留原始模板。离线预览使用构建时打包的实现，若修改 TSX 或 Vue 源码，请在目标项目中重新构建和验证。

## 保存页面和组件

```sh
python scripts/yi_ui.py --project ~/workspace/my-app template capture component date-filter ./date-filter --profile builtin:claude-desktop --template tool-app
python scripts/yi_ui.py --project ~/workspace/my-app template capture page reports ./reports --profile builtin:claude-desktop --template tool-app
```

从当前内置模板直接保存页面时，`resources/` 携带预览所需的同模板页面、组件和运行时，只有指定条目会出现在模板库。保存单个内置组件时仅随附其相对导入所需的本地文件，项目别名、外部依赖与主题仍由目标工程提供。

从用户工程收录时只复制提供的源目录，先把页面依赖的组件分别收录，保留使用说明、示例数据边界、框架版本、所需事件与依赖。个人或项目沉淀仅面向对应作用域，不会自动发布到公共 Registry。

项目条目保存至 `.yi-ui/styles/<风格>/captured/<版本>/<模板>/`，加 `--scope personal` 保存到 `YI_UI_HOME/styles/` 下相同结构。使用新 ID 保存新变体。页面和它通过相对路径引用的组件应保存到同一个风格版本、模板和作用域。模板库按项目、个人、风格档案的优先级查找同名条目。导出或随项目复制风格档案时，版本目录内自带的模板会一并复制。
