// 使用本地同源空白窗口，两个视图共用一个播放状态和一套计时数据。
(() => {
  let monitor = null;
  let timer = null;
  let elapsedByPage = pages.map(() => 0);
  let started = 0;
  let activeIndex = index;
  const budget = pages.map(page => Number(page.dataset.duration) || 0);
  const sum = list => list.reduce((a,b) => a+b,0);
  const targetTime = Number(body.dataset.duration) || sum(budget);
  const time = seconds => {
    const value = Math.abs(Math.trunc(seconds));
    return (seconds < 0 ? '超时 ' : '') + Math.floor(value/60) + ':' + String(value%60).padStart(2,'0');
  };
  const account = () => {
    if (!started) return;
    const now = performance.now();
    elapsedByPage[activeIndex] += (now-started)/1000;
    started = now;
  };
  const speakerDoc = () => {
    try {
      if (monitor && !monitor.closed && monitor.document.querySelector('#speaker-root')) return monitor.document;
    } catch { /* 手动将演讲者窗口导航到了别处。 */ }
    return null;
  };
  const clock = () => {
    const doc = speakerDoc();
    if (!doc) {
      account();
      started = 0;
      clearInterval(timer);
      return;
    }
    account();
    const total = sum(elapsedByPage);
    const label = pages[index].dataset.chapter;
    const chapter = (values) => sum(values.filter((_,i)=>pages[i].dataset.chapter === label));
    const chapterBudget = chapter(budget);
    const values = [
      '已用 ' + time(total),
      targetTime ? (targetTime >= total ? '剩余 ' : '') + time(targetTime-total) : '未设总时长',
      '本页 ' + time(elapsedByPage[index]) + (budget[index] ? ' / ' + time(budget[index]) : ''),
      (label || '全稿') + '　' + time(chapter(elapsedByPage)) + (chapterBudget ? ' / ' + time(chapterBudget) : '')
    ];
    doc.querySelectorAll('.clock span').forEach((el,i) => {
      el.textContent = values[i];
      el.classList.toggle('over', i===1 && !!targetTime && total>targetTime ||
        i===2 && !!budget[index] && elapsedByPage[index] > budget[index] ||
        i===3 && !!chapterBudget && chapter(elapsedByPage)>chapterBudget);
    });
    doc.querySelector('#pause').textContent = started ? '暂停计时' : '继续计时';
  };
  function saveRehearsal(doc) {
    account();
    const record = {
      标题: document.title, 记录时间: new Date().toISOString(),
      总预算秒: targetTime, 总耗时秒: Math.round(sum(elapsedByPage)),
      页面: pages.map((page,i) => ({
        标识:page.dataset.id, 页码:i+1, 标题:titleOf(page), 章节:page.dataset.chapter,
        预算秒:budget[i], 耗时秒:Math.round(elapsedByPage[i]),
        超时秒:budget[i] ? Math.max(0,Math.round(elapsedByPage[i]-budget[i])) : 0
      }))
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(record,null,2)], {type:'application/json'}));
    const save = doc.createElement('a');
    save.href = url;
    save.download = '排练记录.json';
    save.click();
    setTimeout(() => URL.revokeObjectURL(url),10000);
  }

  const wall = node('div','', 'audience-screen');
  wall.hidden = true;
  wall.setAttribute('aria-hidden','true');
  wall.onclick = () => cover('');
  const ink = node('canvas','','ink');
  ink.hidden = true;
  ink.setAttribute('aria-hidden','true');
  body.append(wall);
  let drawing = '';
  let stroke = false;
  function camera(x,y) {
    const page = pages[index];
    page.style.transformOrigin = x/16 + '% ' + y/9 + '%';
    page.style.transform = 'scale(1.85)';
  }
  function pickTool(tool) {
    if (reading) setReading(false);
    resetInk();
    drawing = drawing === tool ? '' : tool;
    stroke = false;
    ink.hidden = !drawing;
    if (drawing) body.append(ink);
    else ink.remove();
    if (drawing) { ink.width = 1600; ink.height = 900; }
    refreshPresenter();
  }
  stopTools = () => { if (drawing) pickTool(''); };
  resetInk = () => {
    stroke = false;
    if (drawing === 'camera') pages.forEach(page => {
      page.style.removeProperty('transform');
      page.style.removeProperty('transform-origin');
    });
    if (drawing) ink.getContext('2d').clearRect(0,0,1600,900);
  };
  function paint(event) {
    if (!drawing || (drawing === 'draw' && !stroke)) return;
    const rect = ink.getBoundingClientRect();
    const x = (event.clientX-rect.left)*1600/rect.width;
    const y = (event.clientY-rect.top)*900/rect.height;
    const ctx = ink.getContext('2d');
    ctx.strokeStyle = ctx.fillStyle = '#d91533';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    if (drawing === 'camera') camera(x,y);
    else if (drawing === 'spot') {
      resetInk();
      ctx.fillStyle = 'rgba(12,18,24,.66)';
      ctx.fillRect(0,0,1600,900);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x,y,150,0,2*Math.PI);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.restore();
    } else if (drawing === 'laser') {
      resetInk();
      ctx.shadowColor = 'rgba(209,28,55,.7)';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x,y,8,0,Math.PI*2);
      ctx.fill();
    } else {
      if (event.type === 'pointerdown') {
        ctx.beginPath();
        ctx.moveTo(x,y);
      }
      ctx.lineTo(x,y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x,y);
    }
  }
  ink.onpointerdown = event => {
    ink.setPointerCapture(event.pointerId);
    stroke = true;
    paint(event);
  };
  ink.onpointermove = paint;
  ink.onpointerup = ink.onpointercancel = () => { stroke = false; };
  ink.onpointerleave = () => { if (['laser','spot','camera'].includes(drawing)) resetInk(); };
  const fitInk = () => {
    ink.style.width = scale()*1600 + 'px';
    ink.style.height = scale()*900 + 'px';
  };
  fitInk();
  window.addEventListener('resize',fitInk);
  function cover(state) {
    const next = state === wall.dataset.state ? '' : state;
    wall.hidden = !next;
    wall.dataset.state = next;
    wall.replaceChildren();
    body.classList.toggle('covered',!!next);
    if (next) {
      pages[index].querySelector('video')?.pause();
      if (next === 'freeze') {
        const box = node('div','','preview');
        wall.append(box);
        preview(box,index,step);
      }
    }
    refreshPresenter();
  }

  const tools = [
    ['b','黑屏','暂停展示，观众屏变黑（B）',()=>cover('black')],
    ['w','白屏','暂停展示，观众屏变白（W）',()=>cover('white')],
    ['p','冻结','观众屏固定在当前步，视频显示封面（P）',()=>cover('freeze')],
    ['l','激光笔','在观众屏移动指针（L）',()=>pickTool('laser')],
    ['g','聚光灯','在观众屏突出局部内容（G）',()=>pickTool('spot')],
    ['z','放大镜','移动指针平移放大后的页面（Z）',()=>pickTool('camera')],
    ['d','画笔','在观众屏拖动标注（D）',()=>pickTool('draw')],
    ['c','清除标注','清除本页的临时标注（C）',resetInk],
  ];
  function status() {
    return [({black:'黑屏',white:'白屏',freeze:'冻结'})[wall.dataset.state],
      ({laser:'激光笔',spot:'聚光灯',camera:'放大镜',draw:'画笔'})[drawing]].filter(Boolean).join(' · ') || '实时同步';
  }
  function toolButtons(inDialog) {
    return tools.map(([key,label,tip,run]) => {
      const item = button(label,tip, () => {
        if (inDialog) dialog.close();
        run();
      }, 'tool-'+key);
      return item;
    });
  }

  refreshPresenter = () => {
    const doc = speakerDoc();
    if (!doc) return;
    account();
    activeIndex = index;
    clock();
    const find = sel => doc.querySelector(sel);
    const page = pages[index];
    find('#now').textContent = '当前页　' + (index+1) + '/' + pages.length + ' · 第 ' + (step+1) + '/' + (lastStep(page)+1) + ' 步';
    find('#status').textContent = '观众屏 · ' + status();
    find('#script').textContent = notesOf(page) || '本页无讲稿';
    find('select').value = index;
    find('#back').disabled = previous.disabled;
    find('#forward').disabled = next.disabled;
    preview(find('#current-preview'),index,step);
    const nextPreview = find('#next-preview');
    if (pages[index+1]) preview(nextPreview,index+1);
    else nextPreview.textContent = '演示结束';
  };

  function openPresenter() {
    if (speakerDoc()) {
      monitor.focus();
      refreshPresenter();
      return;
    }
    monitor = window.open('','_blank','popup,width=1080,height=820');
    if (!monitor) {
      modal('演讲者窗口未打开','shortcuts',node('p','浏览器阻止了新窗口。允许弹出窗口后再按 S。可按 N 在当前屏幕查看讲稿。'));
      return;
    }
    const doc = monitor.document;
    doc.documentElement.lang = 'zh-CN';
    doc.title = '演讲者 · ' + document.title;
    doc.head.append(document.querySelector('style').cloneNode(true));
    doc.body.className = body.className;
    doc.body.classList.add('speaker-window');
    doc.body.style.cssText = body.style.cssText;
    doc.body.dataset.density = body.dataset.density;
    doc.body.dataset.view = 'slide';
    const root = node('div');
    root.id = 'speaker-root';
    const panel = node('div','','speaker-controls');
    const choice = node('select');
    choice.setAttribute('aria-label','选择页面');
    pages.forEach((page,i) => choice.add(new Option((i+1)+' · '+titleOf(page), String(i))));
    choice.onchange = () => jump(+choice.value);
    const screenStatus = node('span');
    screenStatus.id = 'status';
    screenStatus.setAttribute('aria-live','polite');
    panel.append(button('后退','回退一步（←）',()=>advance(-1),'back'),
      button('前进','前进一步（→）',()=>advance(1),'forward'),choice,screenStatus);
    const screens = node('div','','screens');
    for (const current of [true,false]) {
      const pane = node('div');
      const label = node('div',current ? '' : '下一页');
      if (current) label.id = 'now';
      const box = node('div','','preview');
      box.id = current ? 'current-preview' : 'next-preview';
      pane.append(label,box);
      screens.append(pane);
    }
    const script = node('div');
    script.id = 'script';
    const clocks = node('div','','clock');
    clocks.append(node('span'),node('span'),node('span'),node('span'));
    const actions = node('div','','speaker-controls');
    actions.append(button('','暂停或继续统计每页用时',()=>{
      if (started) {account(); started = 0;}
      else started = performance.now();
      clock();
    },'pause'), button('重置计时','重新开始一次排练',()=>{
      elapsedByPage.fill(0);
      started = performance.now();
      clock();
    }),button('保存排练','下载含每页预算、实际用时与超时秒数的记录',()=>saveRehearsal(doc)), ...toolButtons(false));
    root.append(panel,screens,clocks,script,actions);
    doc.body.append(root);
    installTips(doc);
    doc.addEventListener('keydown',event => {
      if (event.target.closest('input,select,textarea') || event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (['o','n','v','s','?','f'].includes(key) || /^[0-9]$/.test(key)) return;
      shortcuts(event);
    });
    started = performance.now();
    clearInterval(timer);
    timer = setInterval(clock,500);
    refreshPresenter();
  }
  window.addEventListener('pagehide', () => {
    if (speakerDoc()) monitor.close();
    clearInterval(timer);
  });
  presenterKey = key => {
    if (key === 's') openPresenter();
    else if (key === 'tools') modal('演示工具','tools',node('h2',status()), ...toolButtons(true));
    else if (key === 'escape' && !wall.hidden) cover('');
    else if (key === 'escape' && drawing) pickTool('');
    else {
      const tool = tools.find(([letter]) => letter === key);
      if (!tool) return false;
      tool[3]();
    }
    return true;
  };
})();
