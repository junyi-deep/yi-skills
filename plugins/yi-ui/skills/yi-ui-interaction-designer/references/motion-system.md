# 动效

优先变换和透明度，保持输入响应即时。用本地工具确认动效目的和视觉稳定性。

| 动作 | 建议 |
| --- | --- |
| Hover、Press、Focus | 100–140 ms，焦点环立即可见，按压幅度小 |
| Expand / Collapse | 160–200 ms，优先内容淡入，布局位移仅服务空间连续性 |
| Popover、Dialog | 140–200 ms，短位移加淡入；关闭时同步处理焦点 |
| Sidebar、Page Transition | 180–240 ms，保持主内容位置可预测 |
| Stagger、Icon Morph | 仅对少量需要方向感的元素使用；选择和状态同时生效 |
| Loading Animation | 运动可选，给出文本语义与可取消反馈；持续动画保持低频 |

`prefers-reduced-motion` 优先，项目偏好可进一步关闭运动。减弱动画时事件、焦点、状态和可读反馈仍完整。
