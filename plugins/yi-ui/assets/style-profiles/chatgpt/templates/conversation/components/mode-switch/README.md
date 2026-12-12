# 模式切换

给包含 `button[data-mode]` 的容器调用 `mountModeSwitch`。按键或点击会触发模式切换，页面再调用 `select(mode)` 将当前值写入 `aria-pressed`。左右方向键在相邻模式间导航。
