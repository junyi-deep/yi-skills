# Claude Desktop · 阅读与编辑

[工作区与组件预览](templates/tool-app/README.md)以紧凑侧栏、衬线欢迎语和居中的输入区建立阅读顺序。[官网与指南](templates/website/README.md)延续相同排版和颜色，内容以「拾页」为例。

## 参考与边界

侧栏和搜索采用 [Claude 新界面说明](https://support.claude.com/en/articles/18694317-get-started-with-the-new-look-in-claude)的入口层次，任务和对话共用输入区，参考 [Cowork 与 Claude](https://claude.com/resources/articles/cowork-is-now-claude)。[桌面应用使用指南](https://academy.claude.com/tutorials/navigating-the-claude-desktop-app)介绍了添加菜单与文件操作。不同版本和账户的界面会有差别。模板保留本地示例数据，尺寸和过渡是可调整的实现值，未在本机 Claude Desktop 上逐像素校准。

## 视觉规范

用[语义变量](tokens.css)区分暖纸画布、略暗的侧栏和独立输入面板。主动作浅色用 `#ad492b`，深色用 `#d97757`，文字跟随 `on-accent`。欢迎图形单独使用 `emblem`。当前项采用 `accent-soft`，指针停留使用 `hover`，错误和危险操作使用 `danger`。

Georgia 或宋体用于欢迎语、长回复与编辑样张，系统无衬线用于工具正文、导航与操作。阅读正文 16–17px，工作台导航 14px。普通回复无框，输入区有细轮廓、浅双层投影和键盘焦点环。菜单、对话框和抽屉使用浮层阴影。

## 开发和验收

React 使用 shadcn/ui 与 Motion，Vue 使用 shadcn-vue 与 motion-v。两套组件共用 Tailwind CSS v4 语义变量、类型和状态逻辑。新交互从对应组件库选取按钮、文本框、菜单和弹窗。可筛选布局用组合框，有限选项用单选组或菜单。真实网址保留链接语义。

按[布局](layout.md)、[交互](interaction.md)、[动效](motion.md)和[常见偏离](anti-patterns.md)核对双端效果，覆盖深浅主题、触控、键盘、输入法候选、窄屏和减弱动效。
