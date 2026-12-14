# 风格档案格式

[JSON Schema](../../../schemas/style-profile.schema.json) 定义结构。档案目录包含 `style.yaml`、`DESIGN.md`、`tokens.css`、`layout.md`、`interaction.md`、`motion.md`、`anti-patterns.md`。根档案提供完整语义 Token 和设计规则。派生档案也保留这套文件结构，以便预览和审查。

`extends` 固定父档案 ID 和版本，可声明 `source` 固定来源。省略来源时，项目档案按 project → personal → builtin 查找父档案，个人档案从 personal 开始。解析器递归合并对象，数组和标量完全替换。CSS 导入顺序为父档案在前、子档案在后，再应用项目覆盖。派生档案的 CSS 只写它声明的值。运行 `project resolve` 可取得按顺序排列的 CSS 和设计资料路径。Vendor 时把完整祖先链一起复制，并将新副本的父级来源固定到项目。

个人档案保存在 `$YI_UI_HOME/styles/<id>/<version>/`，内置默认值是 `~/.yi-ui`。团队版本保存于项目 `.yi-ui/styles/<id>/<version>/`。旧版本保持可读取，归档只影响个人档案的默认列表和激活。

风格自带的 templates 目录会随版本档案导出或纳入项目。用户沉淀的页面及组件按风格和版本保存到 captured 目录，参见 [模板工作流](../../../references/template-workflow.md)。

独立档案、派生档案和项目覆盖共用[紧凑布局与渐进式披露](../../../references/compact-disclosure.md)。规则写入项目 `DESIGN.md` 的生成区块，继承和覆盖调整具体风格数值；旧档案按原版本解析，模板仍随其版本导出。
