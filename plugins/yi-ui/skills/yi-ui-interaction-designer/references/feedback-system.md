# 反馈

| 状态 | 设计 |
| --- | --- |
| Toast、Copy Feedback | 靠近当前工具区，短文案经礼貌 live region 播报；结果需要后续操作时保留持久入口 |
| Inline Validation | 错误关联字段，提供最小修复建议，提交失败时引导到首个错误 |
| Loading、Skeleton | 保留空间与已知内容；处理抢占、取消、重试，防止重复提交 |
| Empty State | 区分没有记录、无匹配和无权限；提供与原因相符的操作 |
| Error State | 描述失败的动作与可恢复路径，让已有输入仍可使用 |
| Success、Save Feedback | 成功发生时立即可感知，指出保存对象或位置 |
| Optimistic UI | 仅用于可逆操作；失败回滚并保留明确重试 |
| Undo / Redo | 定义记录边界、撤销范围与冲突处理，区分文本编辑和应用撤销 |
