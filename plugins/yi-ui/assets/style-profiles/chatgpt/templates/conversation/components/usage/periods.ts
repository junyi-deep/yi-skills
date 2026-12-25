export function periods(used: unknown[]) {
  return ['5 小时', '本周'].map((period, i) => {
    const raw = used[i]
    const value =
      typeof raw === 'number' && Number.isFinite(raw) ? Math.min(100, Math.max(0, raw)) : null
    return {
      period,
      value,
      radius: i === 0 ? 13 : 8,
      caption: value === null ? '暂不可用' : value === 100 ? '已用尽' : '已用 ' + value + '%',
      reset: value === null ? '请稍后重试' : i === 0 ? '2 小时 15 分钟后重置' : '周一 00:00 重置',
    }
  })
}
