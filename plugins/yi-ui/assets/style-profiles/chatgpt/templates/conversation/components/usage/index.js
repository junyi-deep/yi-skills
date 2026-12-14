// 数字来自本地演示。接入服务时使用同一份快照更新图形、文本和辅助名称。
let number = 0;
class YiUsage extends HTMLElement {
  connectedCallback() {
    if (this.firstElementChild) return;
    const id = 'usage-' + ++number;
    this.innerHTML = `
      <button class="usage-button" popovertarget="${id}" title="查看用量（演示）">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="8"/>
          <circle cx="16" cy="16" r="13" pathLength="100"/>
          <circle cx="16" cy="16" r="8" pathLength="100"/>
        </svg>
        <svg class="icon usage-alert" aria-hidden="true" hidden><use href="../../icons.svg#warning"/></svg>
      </button>
      <section popover id="${id}" aria-label="用量摘要" class="usage-panel">
        <header><strong>用量摘要</strong><small>演示数据</small></header>
        <div class="periods"></div>
        <nav aria-label="工作台选项">
          <a href="../focus/"><svg class="icon" aria-hidden="true"><use href="../../icons.svg#focus"/></svg>专注输入</a>
          <a href="../settings/"><svg class="icon" aria-hidden="true"><use href="../../icons.svg#sliders"/></svg>工作台设置</a>
        </nav>
      </section>`;
    this.update([36, 68]);
  }

  update(used) {
    const periods = ['5 小时', '本周'];
    const resets = ['2 小时 15 分钟后重置', '周一 00:00 重置'];
    const arcs = this.querySelectorAll('circle[pathLength]');
    const summaries = [];
    let exhausted = false;
    this.querySelector('.periods').replaceChildren(...periods.map((period, i) => {
      const value = Number.isFinite(used[i]) ? Math.min(100, Math.max(0, used[i])) : null;
      const caption = value === null ? '暂不可用' : value === 100 ? '已用尽' : '已用 ' + value + '%';
      summaries.push(period + caption);
      exhausted ||= value === 100;
      arcs[i].style.strokeDasharray = (value ?? 0) + ' 100';
      arcs[i].classList.toggle('limit', value >= 90);
      const row = document.createElement('div');
      row.innerHTML = `<span>${period} · ${i ? '内环' : '外环'}</span><b>${caption}</b>
        <small>${value === null ? '请稍后重试' : resets[i]}</small>`;
      return row;
    }));
    const trigger = this.querySelector('button');
    trigger.title = '演示用量，' + summaries.join('，');
    trigger.setAttribute('aria-label', trigger.title);
    trigger.querySelector('.usage-alert').toggleAttribute('hidden', !exhausted);
  }
}
customElements.define('yi-usage', YiUsage);
