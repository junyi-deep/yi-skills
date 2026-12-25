# 织语 · 对话与任务

以桌面工作台为参照。左上角切换 ChatGPT 与 Codex。进入 ChatGPT 后可以在对话和工作之间切换，两者共享最近任务。对话和工作都能使用侧栏所选项目的上下文。Codex 的代码任务另有历史。界面结构参照 [ChatGPT 桌面应用迁移说明](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app) 和 [ChatGPT 智能体工具说明](https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt)。

这些资料能说明功能和入口。下列尺寸、色值和时长是本模板的实现参数，未经特定版本客户端的逐像素和逐帧比对。示例保留中文演示内容和独立的本地交互。

## 阅读与操作

1. 正文和输入用 15px 系统无衬线，导航和模式切换用 13px，次级说明用 12–13px。空态提示居中，首条消息提交后将输入区固定在阅读区底部。
2. 画布、导航、气泡和主操作沿用[中性灰阶](tokens.css)。浅色画布白色，侧栏 #f7f7f7。深色画布 #212121，侧栏 #181818。正文和发送键浅色用 #171717，深色用 #f5f5f5，箭头取 on-accent。
3. 用户消息靠右并使用浅灰气泡，深色随主题调整。普通回复直接排在画布上。以细边和低投影区分输入框，深投影保留给弹层和抽屉。
4. hover 表示指针停留，accent-soft 配合字重、勾号或 aria-pressed 表达选择。以 2px 的焦点环给出键盘位置。危险操作、失败和配额告警显示文字与 danger 色。
5. 紧凑布局与渐进式披露贯穿每页。优先同行放置常用操作，次要设置使用菜单和弹层。风险及补救措施保持可见。每个操作图标须提供可访问名称、悬停和键盘聚焦气泡。

在[模板](templates/conversation/README.md)中核对[布局](layout.md)、[交互](interaction.md)、[动效](motion.md)和[常见偏离](anti-patterns.md)。
