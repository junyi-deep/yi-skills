# 组件架构与 Registry

每次新增或编辑 UI 都要按[控件使用规范](../references/component-policy.md)选择对应组件。禁止在业务层直接使用原生控件，含系统下拉、临时回退和动态内容。交付前用 `check-controls` 检查变动源码，展开弹层复核键盘、触屏和图标提示。

框架、风格与功能分别选择。例子中的 `cc-switch` 代表切换台风格，`switchboard` 代表供应商管理模板，`react` 或 `vue` 决定采用哪份源码。组件交互和信息架构在两端保持一致。

## 从目标工程选入口

1. 先检查目标应用的 `package.json`、锁文件、`components.json`、现有组件和 CSS 入口。在多包仓库定位到真正使用组件的包。Next.js 按 React 判断，Nuxt 按 Vue 判断。
2. 记录用户指定的框架与版本约束。已有项目核对实际安装版本、基础库、别名和构建环境。空项目按目标应用选择，只有会影响交付且缺乏证据时再追问。若用户要求的版本与项目版本不一致，报告差异并确定适配范围，避免悄悄升级或降级。
3. 按[官方技能](upstream.md)取用当前阶段的规则。组件源码按下表选择。

| 技术栈 | 源码与组件 | 动效 | 注册表 |
| --- | --- | --- | --- |
| React | `index.tsx` · shadcn/ui | `motion/react` | `assets/registry/react/<id>.json` |
| Vue | `index.vue` · shadcn-vue、Reka UI | `motion-v` | `assets/registry/vue/<id>.json` |

两端使用 Tailwind CSS v4。先确认项目实际的 `ui`、`utils` 别名和基础组件 API。React 需分辨 Base UI 与 Radix 的触发器、合成事件和插槽写法。Vue 使用自身的插槽、事件和 `v-model`，保留 Reka UI 的焦点管理。浏览器 API、Portal 和测量逻辑放在客户端可用的生命周期内。

## 保持职责清晰

语义 Token 描述角色，阅读背景、控件背景、文字和焦点各有独立名字。组件封装可访问名称、键盘、状态和焦点恢复。页面组合业务数据、路由和表单生命周期。已有设计系统通过主题层映射语义角色，保持组件 API 与状态归属。

- 把 shadcn 的背景、前景、主操作、边界、危险态与焦点等语义映射到档案的 `--yi-*` 变量。Tailwind 工具类引用语义角色。保持现有深色主题选择器，检查挂载到页面外层的弹层也能取得正确变量。
- 用 `Button`、组合框、菜单、对话框等已有组件处理键盘和焦点。在图标操作上提供真实气泡、可访问名称和可见焦点，包含异步状态和动态项。复用时把气泡实现一起带入，单独复制 `data-tip` 无法生成气泡。
- [Motion](https://github.com/motiondivision/motion) 处理需要打断的入退场、共享高亮和状态切换。同一属性只由一套动画控制。焦点、选中值和状态播报即时更新。系统减弱动效时保留可读静态结果。

## 从 Playground 安装组件

在插件目录运行 `python3 -m http.server 8000 --directory assets`，打开[组件工坊](http://localhost:8000/playground/)。搜索模板、页面组合或组件，切换 React / Vue、主题和宽度，核对预览与源码。确定适用组件后，在**目标应用目录**按实际框架选一种方式。保留项目包管理器，下面以 npm 为例。

### 单次使用

在插件目录执行 `python3 scripts/yi_ui.py registry inspect model-picker --framework react` 或将框架改为 `vue`。核对 `path`、`dependencies`、`registryDependencies` 和 `files`，在目标项目目录执行返回的 `command`。下例固定到 yi-ui 0.10.0 的模型选择器和本版[锁定的 CLI](../assets/kit/versions.json)。

```sh
npx shadcn@4.24.1 add 'https://raw.githubusercontent.com/junyi-deep/yi-skills/yi-ui@0.10.0/plugins/yi-ui/assets/registry/react/model-picker.json'
```

```sh
npx shadcn-vue@2.9.0 add 'https://raw.githubusercontent.com/junyi-deep/yi-skills/yi-ui@0.10.0/plugins/yi-ui/assets/registry/vue/model-picker.json'
```

也可将网址换成已安装插件内对应 JSON 的实际文件路径。离线读取源码无需 CLI，安装缺失的依赖仍需项目缓存或网络。

### 多次使用

将下面的 `@yi-ui` 键合并到目标应用已有的 `components.json` 的 `registries` 字段。React 使用原示例，Vue 把末段 `/react/{name}.json` 改为 `/vue/{name}.json`。保留字面量 `{name}`，不要覆盖其他注册表、主题或别名。

```json
{
  "registries": {
    "@yi-ui": "https://raw.githubusercontent.com/junyi-deep/yi-skills/yi-ui@0.10.0/plugins/yi-ui/assets/registry/react/{name}.json"
  }
}
```

- [React CLI](upstream/shadcn/cli.md) 可先用 `npx shadcn@4.24.1 add @yi-ui/model-picker --dry-run` 检查写入路径。确认覆盖范围后执行 `npx shadcn@4.24.1 add @yi-ui/model-picker`。
- [Vue CLI](upstream/shadcn-vue/cli.md) 先用 `npx shadcn-vue@2.9.0 view @yi-ui/model-picker` 查看条目，再用 `npx shadcn-vue@2.9.0 add @yi-ui/model-picker`。当前快照记载的 Vue CLI 不支持 `add --dry-run`。
- 安装后核对导入路径、主题、图标气泡和依赖差异。用宿主构建并按[质量标准](quality-standards.md)走完主流程。注册表提供源码，已复制到项目中的代码需要单独比对和合并更新。

## 在宿主中打开完整模板

- 模板条目为 `chatgpt`、`tool-app`、`website`、`cc-switch`。React 采用 Base Nova，Vue 采用 Reka Nova。使用 `components/yi-ui/<条目>/index.tsx` 或 `index.vue` 作为客户端入口。确认 Tailwind v4 能扫描安装目录，宿主 shadcn 主题已使用背景、文字和主色等语义变量。
- 同一模板内使用 `?yi-page=settings` 等参数打开对应页面，刷新和后退仍可用。官网跨模板的「体验工作区」指向 `/workspace/`，接入时在该路由挂载 `tool-app`，或把 `website/site.ts` 中的 `desk` 改为实际工作区地址。已有路由器的应用可直接导入模板下的 `pages/<页面>/index`，保留入口样式和风格标识。
- 模板入口用 `data-yi-style` 决定整页主题并覆盖弹层。一个文档展示一个完整风格，并排比较使用工坊中的独立预览框。嵌入局部组件时按宿主主题配置语义颜色。演示交互保留本地状态，真实业务须替换会话、文件和存储逻辑。
