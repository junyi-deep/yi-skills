# 交互控件必须来自组件库

本规则适用于每个新建或修改的页面、业务组件、示例、工坊、弹层和动态生成内容。所有风格、继承档案及本地模板都遵守。密度、视觉偏好和设计参数只能改变组合方式与样式，不能放宽控件要求。

## 编写前先确定组件

1. 找到当前工程的组件入口和已有业务封装，读实际 API 和对应框架的[官方技能](upstream.md)。先列出本次会改变的操作，再为每一项选择组件。连同加载、空数据、失败、窄屏、无权限和动态添加状态一起检查。
2. React 使用 shadcn/ui，Vue 使用 shadcn-vue。已有业务封装可以继续用，须能追溯到对应的设计系统组件。缺少时用 Registry 加入匹配的基础组件，或通过已有基础组件组合出专用控件。对暂时无法安装的依赖说明缺口，不得用浏览器默认控件临时代替。
3. 样式使用 Tailwind CSS v4 和项目语义变量。Motion 或 motion-v 处理指示器、展开、高度和状态切换。切换中途反向时保持连续，减弱动效下即时呈现可读反馈。不要用全局样式重置抹掉基础组件的边界、选中、禁用和焦点反馈。

| 操作需求 | 对应组件与要求 |
| --- | --- |
| 在有限选项中选择 | Select、SelectTrigger、SelectContent、SelectItem。短选项且需要直接比较时可用 RadioGroup 或 ToggleGroup。不得使用系统 select、option、NativeSelect、datalist 或在自绘图层下叠放透明下拉框。 |
| 搜索或多选 | Combobox，或 Popover + Command / Input + 结果项组件。保留输入法组词、键盘移动、选中、无结果、取消和焦点恢复。 |
| 菜单操作 | DropdownMenu、ContextMenu。切换及互斥项用 CheckboxItem 或 RadioGroup 与 RadioItem。 |
| 操作、图标、导航 | Button 或基于它的动作组件。真实地址导航保留链接语义。每个含图标的操作提供可访问名称和说明动作的气泡，悬停及键盘聚焦都可读，随状态改变。图标旁有文字也要覆盖。 |
| 表单和上传 | Input、Textarea、Label、Field。文件输入用封装的 Input 接收文件，选择入口用 Button 或 Label，避免直接露出系统文件按钮。 |
| 勾选、开关、滑动、日期 | Checkbox、Switch、RadioGroup、Slider、Calendar 或基于 Popover 的日期选择器。避免给 Input 设置 date、time、color、checkbox、radio、range 等类型来绕过专用组件。 |
| 弹层和确认 | Dialog、Sheet、AlertDialog、Popover、Tooltip。简单可恢复动作沿用原位二次确认。禁止原生 dialog、alert、confirm、prompt。 |
| 折叠、切换、进度、表格 | Accordion、Collapsible、Tabs、Progress、Table。自定义业务展示须复用对应组件及语义，不能靠给 div 或 span 加点击事件和角色模仿控件。 |

普通布局、标题、段落、列表、链接、表单容器和装饰图形保留 HTML 语义。组件库内部为键盘操作、表单提交及辅助技术生成的底层元素由库管理。不得删除这些内部元素，也不得给手写控件补一个标记来绕过检查。

## 验收每项修改

在目标工程检测实际变动的文件，包括新文件。以下命令中的路径相对于目标项目。

```sh
python3 "$YI_UI/scripts/yi_ui.py" --project "$APP" check-controls src/features/Settings.tsx src/features/Picker.tsx
python3 "$YI_UI/scripts/yi_ui.py" --project "$APP" check http://localhost:5173/settings --probe '[data-action="choose-model"]'
```

- 第一条命令做静态预检，识别常见模板、JSX、生成标签、浏览器弹框和伪控件，并给出文件、行号和替代组件。扫描上层目录时跳过依赖、构建产物和上游的 components/ui 实现。选中具体文件可单独检查。模板沉淀前也执行检查。
- 第二条命令检查实际页面。对动态加载的内容、门户浮层、错误回退和触屏变体分别触发核对。浏览器看不到源码归属，对第三方组件需对照导入和组件树复核。不要把编译产物或底层渲染标签当成业务源码。
- 人工复测 Tab、方向键、Enter、Escape、点击外部、焦点归还、滚动定位、深浅主题、窄屏与减弱动效。对下拉框展开后确认列表在应用内渲染，触发器和选项有正确的名称、选中态与键盘反馈。检查器无法静态证明动态表达式或所有第三方封装的来源。
