# 紧凑状态反馈

给 Status 传入含 kind、text 的 state 和 reduce。Badge 内的图标分别表示加载、完成、停止和失败。状态文字通过 role="status" 读出，失败时始终显示原因。复用时确保运行时已加载主题和共享状态图标。
