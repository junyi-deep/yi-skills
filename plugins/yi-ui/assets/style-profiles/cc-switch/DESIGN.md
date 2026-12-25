# 切换台

参考 [CC Switch 4.0.52](https://github.com/farion1231/cc-switch/releases/tag/v4.0.52) 的桌面工具布局和额度刻度。示例独立实现，使用本地模拟数据。主界面第一眼应能看出正在管理哪个应用、使用何种连接方式以及哪项配置已经生效。

沿用[语义色](tokens.css)。侧栏用 rail，主区用 canvas，详情置于当前 panel 内。配置卡片以细描边分层。橙色保留给主操作和焦点，直连蓝、路由青与聚合紫只表示连接方式。浅色的橙色操作底加深，深色使用浅橙配深色字以保证可读性。

参考[布局](layout.md)、[交互](interaction.md)、[动效](motion.md)与[常见偏离](anti-patterns.md)核对[切换台模板](templates/switchboard/README.md)。
