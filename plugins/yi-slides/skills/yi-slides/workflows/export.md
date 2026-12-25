# 交付与导出

明确用途。交互演示用 HTML，分发归档用 PDF，继续协作用 editable，视觉优先用高清 PPTX。按[导出说明](../references/export.md)选择范围和分步策略，未指定时用完整末步、去掉备注。交付必须可独立打开。演讲者窗口的使用方法见[播放](../references/player.md)。

```sh
python3 scripts/build.py deck.json 观众版.html --audience
python3 scripts/build.py deck.json 演讲者版.html --presenter
python3 scripts/export.py deck.json 汇报.pdf
python3 scripts/export.py deck.json 可编辑.pptx --format editable
```

按[验收流程](audit.md)核对各格式对应的页、有效数字和单位。只有明确要求时才交付带备注的文件。导出的报告、时间记录与源数据留在项目内。
