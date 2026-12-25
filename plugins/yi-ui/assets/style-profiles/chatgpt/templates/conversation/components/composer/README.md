# 任务输入框

工作台与专注页复用 Composer。传入 createWorkspace 返回的 actions、当前快照 state 和 reduce。用 Textarea 输入，文件通过 Input 与附件菜单选择。保留文件名，可逐个移除。思考方式通过单选菜单修改。

未提供文字或附件时无法发送。生成期间按钮原位切换为停止图标。状态反馈和错误说明与发送键同列。Enter 提交，Shift+Enter 换行，输入法组字期间不提交。
