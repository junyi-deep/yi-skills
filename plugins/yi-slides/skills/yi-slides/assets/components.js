// 事件委托同时覆盖舞台与放大后的副本。内容来自已转义的结构化字段。
(() => {
  function selectPanel(group, selected) {
    for (const tab of group.querySelectorAll('[data-panel]')) {
      tab.setAttribute('aria-pressed', String(Number(tab.dataset.panel) === selected));
    }
    group.querySelectorAll('.flow-items > div').forEach((row, i) => row.classList.toggle('active', selected === i));
  }
  document.querySelectorAll('main .tabs').forEach(group => selectPanel(group, 0));

  // 数据图由制作端生成矢量图片。交互视图独立绘制原始序列，缺测点不连线。
  function inspect(chart) {
    const {data, series, kind, unit, axes, alt, palette} = JSON.parse(chart.dataset.visual);
    const categorical = ['grouped','stacked','line','area'].includes(kind);
    const names = categorical ? (series || ['数值']) : [];
    const columns = {
      waterfall:['项目','变化量'], sankey:['起点','终点','权重'], network:['起点','终点','权重'],
      scatter:['类别',...(axes || [])], bubble:['类别',...(axes || []),'面积指标'],
      heatmap:['横轴','纵轴','数值'], dumbbell:['对象','之前','之后'], gantt:['任务','开始','结束']
    };
    const headers = categorical ? ['分组',...names] :
      columns[kind] || ['项目', typeof data[0][1] === 'string' ? '说明' : '数值'];
    const head = node('h2', alt);
    const switches = node('div', '', 'series-list');
    const table = node('table', '', 'source-data');
    table.setAttribute('aria-label', alt);
    const header = table.createTHead().insertRow();
    headers.forEach(text => header.append(node('th', text)));
    const rows = table.createTBody();
    const progress = node('div', '', 'plot-status');
    progress.setAttribute('aria-live','polite');
    const chartArea = node('div', '', 'series-preview');
    const colors = palette || ['blue','teal','amber','violet','rose','cyan'];
    const enabled = names.map(() => true);
    data.forEach(values => {
      const row = rows.insertRow();
      for (const val of values) row.insertCell().textContent = val === null ? '缺测' : String(val);
    });
    function renderComparison() {
      const shown = enabled.filter(Boolean).length;
      for (const row of table.rows) {
        enabled.forEach((visible, i) => row.cells[i+1].hidden = !visible);
      }
      [...switches.children].forEach((el, i) => {
        el.setAttribute('aria-pressed',String(enabled[i]));
        el.disabled = shown === 1 && enabled[i];
      });
      progress.textContent = [unit && '单位为 ' + unit, '共 ' + data.length + ' 项',
        names.length && '已显示 ' + shown + ' / ' + names.length + ' 个序列'].filter(Boolean).join('　·　');
      if (!categorical) return;
      // 保持原数据的等距类别和共同零基线。柱图按组并排，避免隐藏某系列后误读合计。
      const numbers = data.flatMap(row => row.slice(1)).filter(Number.isFinite);
      const low = Math.min(0,...numbers), high = Math.max(0,...numbers);
      const y = v => 138 - 119 * (v-low)/(high-low || 1);
      const stride = 604/data.length;
      const x = i => 58 + (i+.5)*stride;
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 680 167');
      svg.setAttribute('role','img');
      svg.setAttribute('aria-label','数据对照，原始值见下表');
      function mark(name, attrs, label) {
        const shape = document.createElementNS(svg.namespaceURI,name);
        for (const [k,v] of Object.entries(attrs)) shape.setAttribute(k,String(v));
        if (label !== undefined) shape.textContent = label;
        svg.append(shape);
      }
      for (const v of new Set([low, 0, high])) {
        mark('line',{x1:58,x2:662,y1:y(v),y2:y(v),stroke:'#d8d9dc'});
        mark('text',{x:52,y:y(v)+4,'text-anchor':'end'},Number(v.toPrecision(3)));
      }
      const skip = Math.ceil(data.length / 6);
      data.forEach(([label],i) => {
        if (!(i % skip)) mark('text',{x:x(i),y:157,'text-anchor':'middle'},String(label).slice(0,6));
      });
      let order = 0;
      enabled.forEach((visible,i) => {
        if (!visible) return;
        const color = 'var(--'+colors[i]+')';
        let path = '', next = 'M';
        data.forEach((row,k) => {
          const val = row[i+1];
          if (val === null) { next = 'M'; return; }
          if (kind === 'grouped' || kind === 'stacked') {
            const width = .8*stride/shown;
            mark('rect',{x:x(k)-.4*stride+width*order,y:Math.min(y(val),y(0)),width:width*.93,
              height:Math.abs(y(0)-y(val)),fill:color});
          } else {
            path += next+x(k)+','+y(val)+' ';
            next = 'L';
            mark('circle',{cx:x(k),cy:y(val),r:data.length>80?1.1:3.5,fill:color});
          }
        });
        if (path) mark('path',{d:path,stroke:color,'stroke-width':2,fill:'none'});
        order++;
      });
      chartArea.replaceChildren(svg);
    }
    if (names.length > 1) names.forEach((name,i) => {
      const el = button(name,'切换「'+name+'」的数据',() => {
        enabled[i] = !enabled[i];
        renderComparison();
      });
      el.style.setProperty('--swatch','var(--'+colors[i]+')');
      switches.append(el);
    });
    renderComparison();
    modal('图表数据','chart-dialog',head,switches,progress,chartArea,table);
  }

  document.querySelectorAll('main .plot[data-visual]').forEach(plot => {
    const link = node('button','数据','plot-data');
    link.type = 'button';
    link.dataset.tip = '查看图表原始数据与系列对照';
    plot.after(link);
  });

  // 热点坐标相对于内嵌图片本身，排除 object-fit:contain 在两侧留下的空白。
  function positionMarkers(frame) {
    const photo = frame.querySelector('img');
    if (!photo?.naturalWidth || !frame.clientWidth) return;
    const ratio = Math.min(frame.clientWidth/photo.naturalWidth, frame.clientHeight/photo.naturalHeight);
    const width = ratio*photo.naturalWidth, height = ratio*photo.naturalHeight;
    for (const marker of frame.querySelectorAll('button')) {
      marker.dataset.x ||= parseFloat(marker.style.left);
      marker.dataset.y ||= parseFloat(marker.style.top);
      const clamp = (n,max) => Math.max(20,Math.min(max-20,n));
      marker.style.left = clamp((frame.clientWidth-width)/2 + width*marker.dataset.x/100, frame.clientWidth)+'px';
      marker.style.top = clamp((frame.clientHeight-height)/2 + height*marker.dataset.y/100, frame.clientHeight)+'px';
    }
  }
  if (document.querySelector('main .hotspot-frame')) {
    const observed = new ResizeObserver(entries => entries.forEach(entry => positionMarkers(entry.target)));
    const watch = el => el.querySelectorAll('.hotspot-frame').forEach(frame => observed.observe(frame));
    watch(stage);
    new MutationObserver(() => watch($('#detail'))).observe($('#detail'),{childList:true});
    document.addEventListener('load', event => {
      if (event.target.matches?.('.hotspot-frame img')) positionMarkers(event.target.parentElement);
    }, true);
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    const card = control.closest('.tile');
    if (control.matches('[data-panel]')) selectPanel(card, Number(control.dataset.panel));
    if (control.matches('.plot-data')) inspect(control.parentElement.querySelector('img.plot'));
    if (control.matches('.hotspot-frame button')) {
      const summary = card.querySelector('.labels');
      for (const note of summary.children) {
        note.classList.toggle('focus-value',note.dataset.marker === control.textContent);
      }
    }
    if (control.matches('[data-target-page]')) window.yiSlides.jump(control.dataset.targetPage);
  });
  document.addEventListener('input', event => {
    const input = event.target;
    if (input.matches('.comparison input')) {
      input.closest('.comparison').style.setProperty('--split',input.value+'%');
    }
    if (input.matches('.simulation input')) {
      const total = Number(input.value)*Number(input.dataset.mul)+Number(input.dataset.add);
      input.closest('.simulation').querySelector('output').textContent =
        input.value+' → '+Number(total.toPrecision(10))+input.dataset.unit;
    }
  });
})();

// 放大后的架构图支持平移、缩放与复位，默认视图保留完整节点关系。
(() => {
  if (!document.querySelector('main .diagram')) return;
  const detail = document.getElementById('detail');
  new MutationObserver(() => {
    const plot = detail.querySelector(':scope > .diagram > .flow-items');
    if (!plot) return;
    const bar = node('div','','diagram-tools');
    const pane = node('div','','diagram-viewport');
    pane.setAttribute('role','group');
    pane.setAttribute('aria-label','架构图，方向键移动，按加减号缩放，按 0 复位');
    pane.tabIndex = 0;
    plot.before(bar,pane);
    pane.append(plot);
    const amount = node('output','100%');
    let scale = 1, x = 0, y = 0, start;
    function draw() {
      const limit = (number, size) => Math.min(size,Math.max(-size,number));
      x = limit(x, pane.clientWidth*(scale-1)/2);
      y = limit(y, pane.clientHeight*(scale-1)/2);
      plot.style.transform = 'translate('+x+'px,'+y+'px) scale('+scale+')';
      amount.textContent = Math.round(scale*100)+'%';
    }
    function zoom(delta) {
      scale = Math.min(4,Math.max(1,scale+delta));
      draw();
    }
    bar.append(button('−','缩小架构图',() => zoom(-.25)), amount,
      button('+','放大架构图',() => zoom(.25)), button('复位','恢复完整图形',() => zoom(-4)));
    pane.addEventListener('pointerdown', event => {
      pane.setPointerCapture(event.pointerId);
      start = [event.clientX-x,event.clientY-y];
    });
    pane.addEventListener('pointermove', event => {
      if (!start || !pane.hasPointerCapture(event.pointerId)) return;
      x = event.clientX-start[0];
      y = event.clientY-start[1];
      draw();
    });
    pane.addEventListener('lostpointercapture', () => { start = null; });
    pane.addEventListener('keydown', event => {
      if (['+','=','-','0'].includes(event.key)) zoom(event.key === '-' ? -.25 : event.key === '0' ? -4 : .25);
      else if (event.key === 'ArrowRight') x -= 36;
      else if (event.key === 'ArrowLeft') x += 36;
      else if (event.key === 'ArrowDown') y -= 36;
      else if (event.key === 'ArrowUp') y += 36;
      else return;
      draw();
      event.preventDefault();
    });
  }).observe(detail,{childList:true});
})();
