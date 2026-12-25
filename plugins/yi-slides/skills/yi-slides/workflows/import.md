# 从 PowerPoint 重建

在技能目录运行 python3 scripts/import_pptx.py 原稿.pptx 新目录。默认不提取备注。明确授权时加 --notes，并在生成演讲者版时单独使用 --presenter。加 --brand 应用原稿首个主题的可识别字体和强调色。

仅解析包内关系，不执行宏、不下载外链。新目录中的 deck.json 依演示顺序重建可编辑正文、分片表格、图表缓存数据、本地 PNG/JPEG/WebP 和可选讲稿。theme.json 可用于[品牌复用](design.md)。import-report.json 保存原页与新页 ID 映射、外链或需要复核的对象。

对照原稿逐项检查页序、合并单元格、图表含义、字体、图文关联和分组。复杂动画、母版、SmartArt、视频和裁切不能自动等价还原。图表数据需按原意重新选图。多图、宽表和长文本可能拆页。图片型 PPTX 只能恢复图片，请勿承诺恢复图内文字编辑。确认缺失素材的处理方式，完成[验收](audit.md)后再[制作](generate.md)。
