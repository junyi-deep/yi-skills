# 任务输入框

通过 `index.tsx` 或 `index.vue` 渲染 `Composer`，并引入 `index.css`。组件在客户端注册 `yi-composer`。提交触发 `request-send`，结果包含文本与用户选择的附件名。运行中可用 `setBusy(true)` 将按钮更改为停止，并监听 `request-stop`。组合输入期间保留输入法的按键行为。专注页与工作区共用此组件。

输入较短时保持一行，超过宽度或添加附件后操作区下移。通过 `setStatus` 将加载、完成、停止或错误反馈放在发送键附近。复用时加载[状态组件](../status/README.md)的样式。
