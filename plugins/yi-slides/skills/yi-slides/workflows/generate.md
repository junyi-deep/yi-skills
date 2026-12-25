# 从定稿制作

1. 读[输入格式](../references/format.md)、[制作规则](../references/production.md)和所选的[设计资料](design.md)。先映射每页主张、依据、素材和口述内容，核对视觉化不会改变结论。
2. 新稿按[协议](../schemas/deck.schema.json)写入 JSON。交互组件遵循[组件规则](../references/components.md)，图形、视频和机制分步按[选型表](../references/visuals.md)处理。按[动效](../references/motion.md)设置阅读顺序。静态讲解单独补足无法从末帧读出的因果关系。
3. 运行 python3 scripts/build.py deck.json 预览.html --audience，按[验收流程](audit.md)检查。局部变更只重新审查相关内容，重新生成整份文件检验前后衔接。按授权提供审阅稿或[交付件](export.md)。
