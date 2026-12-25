# 局部修改与版本对比

定位原始 JSON。只有 HTML 时先核对源稿是否可得，避免从截图虚构可编辑数据。在工作目录中先固定 ID，再按 ID 修改。标题变化、挪页均沿用 ID。新建页另取 ID，修改删除的页面要检查分支目标。

```sh
python3 scripts/revise.py 原稿.json --upgrade -o 稿件-v1.json
python3 scripts/revise.py 稿件-v1.json --patch 修改.json -o 稿件-v2.json
python3 scripts/revise.py 稿件-v1.json --diff 稿件-v2.json
```

修改文件举例：

```json
{"slides":[{"id":"context-outcome","focus":"75%","transition":"fade","duration":45}]}
```

未列出的页面及字段保持原样。数组完整替换，null 删除可选字段。输出与源稿同目录以复用相对素材。对比会报告全局字段、移除、新增、顺序和按页变化。插入和重排在新副本完成，再运行 --diff。按证据编号、共享对象 key、章节预算、分支和跨页颜色复查关联页面，照[制作](generate.md)完成新版本。
