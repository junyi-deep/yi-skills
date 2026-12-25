# 图标选项菜单

引入 `index.css` 与 `controller.js`，按设置页提供同一前缀的按钮、值和 popover。mountChoice 接收前缀、初始值和提交函数，返回真值才刷新选中标记。箭头和首尾键只移动焦点，Enter 或空格确认，Esc 取消。多个分组共用一个选中值。页面还依赖模板的 base.css 和 icons.svg。
