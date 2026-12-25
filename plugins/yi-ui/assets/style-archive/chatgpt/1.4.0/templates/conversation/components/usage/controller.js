export function register() {
  // 数字来自本地演示。接入服务时使用同一份快照更新图形、文本和辅助名称。

  class YiUsage extends HTMLElement {
    connectedCallback() {
      this.update([36, 68])
    }

    update(used) {
      const periods = ['5 小时', '本周']
      const resets = ['2 小时 15 分钟后重置', '周一 00:00 重置']
      const arcs = this.querySelectorAll('circle[pathLength]')
      const summaries = []
      let exhausted = false
      this.querySelector('.periods').replaceChildren(
        ...periods.map((period, i) => {
          const value = Number.isFinite(used[i]) ? Math.min(100, Math.max(0, used[i])) : null
          const caption = value === null ? '暂不可用' : value === 100 ? '已用尽' : '已用 ' + value + '%'
          summaries.push(period + caption)
          exhausted ||= value === 100
          arcs[i].style.strokeDasharray = (value ?? 0) + ' 100'
          arcs[i].classList.toggle('limit', value >= 90)
          const row = document.createElement('div')
          row.innerHTML = `<span>${period} · ${i ? '内环' : '外环'}</span><b>${caption}</b>
        <small>${value === null ? '请稍后重试' : resets[i]}</small>`
          return row
        }),
      )
      const trigger = this.querySelector('button')
      trigger.setAttribute('aria-label', '演示用量，' + summaries.join('，'))
      trigger.querySelector('.usage-alert').toggleAttribute('hidden', !exhausted)
    }
  }
  if (!customElements.get('yi-usage')) customElements.define('yi-usage', YiUsage)
}
