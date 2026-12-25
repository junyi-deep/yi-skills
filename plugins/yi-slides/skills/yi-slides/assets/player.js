'use strict';
const $ = selector => document.querySelector(selector);
const stage = $('main');
const pages = Array.from(stage.children);
const dialog = $('dialog');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const body = document.body;
const nav = $('nav');
const preset = body.dataset.motion || 'smooth';
let manualOff = preset === 'none';
let reading = false;
let readingStep = null;
let readingObserver;
let outgoing;
let touch;
let refreshPresenter = () => {};
let resetInk = () => {};
let stopTools = () => {};
let presenterKey = () => false;
const isExport = () => body.classList.contains('exporting');
const compactNav = matchMedia('(max-width: 720px)');
const mediaControl = 'input,select,textarea,video,a,[contenteditable],button:not(.expand),[role="slider"]';
const titleOf = page => page.querySelector('h1').textContent;
const notesOf = page => page.querySelector('template')?.content.textContent || '';
const noMotion = () => preference.matches || !Element.prototype.animate;
let index = 0;
let step = 0;
let frame;
const reduced = () => manualOff || noMotion() || isExport();
const scale = () => isExport() ? 1 : Math.max(.01, Math.min(innerWidth / 1600, (innerHeight - 48) / 900));
const lastStep = page => Math.max(0, page.querySelectorAll('.cues li').length - 1,
  ...Array.from(page.querySelectorAll('.tile'), el => +el.dataset.step || 0));
const ease = 'cubic-bezier(.22,.8,.22,1)';

function animate(el, frames, duration, delay = 0) {
  if (!el || reduced()) return;
  const speed = {minimal: .48, expressive: 1.12, technical: .85, cinematic: 1.2}[preset] || 1;
  el.animate(frames, { duration: duration * speed, delay: delay * speed, easing: ease, fill: 'backwards' });
}

// 在固定的演示稿坐标系中取旧矩形，用目标节点承接同一内容。
function positions(page) {
  const map = new Map();
  for (const tile of page.querySelectorAll('[data-key]')) {
    if (tile.style.visibility !== 'hidden') map.set(tile.dataset.key, tile.getBoundingClientRect());
  }
  return map;
}

function moveFrom(el, rect, factor) {
  const dest = el.getBoundingClientRect();
  if (!dest.width || !dest.height) return;
  const x = (rect.left - dest.left) / factor;
  const y = (rect.top - dest.top) / factor;
  const transform = 'translate(' + x + 'px,' + y + 'px) scale(' +
    rect.width / dest.width + ',' + rect.height / dest.height + ')';
  animate(el, [{ transformOrigin: '0 0', transform }, { transformOrigin: '0 0', transform: 'none' }], 520);
}

function drawChart(tile, delay) {
  const plot = tile.querySelector('.plot');
  if (plot) revealPlot(plot, delay);
  tile.querySelectorAll('.bar-chart em').forEach((bar, i) => {
    animate(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 570, delay + i * 60);
  });
  const arc = tile.querySelector('.arc');
  if (arc) animate(arc, [{ strokeDashoffset: '100' }, { strokeDashoffset: arc.getAttribute('stroke-dashoffset') }], 800, delay);
  for (const svg of tile.querySelectorAll('.trend-plot,.kpi-detail svg')) revealPlot(svg, delay);
  const value = tile.querySelector('strong');
  if (value) animate(value, [{ opacity: 0, transform: 'translateY(15px)' }, { opacity: 1, transform: 'none' }], 420, delay);
}

function revealPlot(plot, delay) {
  const rise = ['grouped', 'stacked', 'waterfall', 'pyramid'].includes(plot.dataset.kind);
  animate(plot, [{clipPath: rise ? 'inset(100% 0 0)' : 'inset(0 100% 0 0)'}, {clipPath:'inset(0)'}], 950, delay);
}

// 一次性点阵曲面。固定采样数，结束后不保留帧循环。
function wave(canvas, play, resolution = 1) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 2000 * resolution;
  canvas.height = 585 * resolution;
  ctx.scale(resolution,resolution);
  const start = performance.now();
  function paint(now) {
    const t = play ? Math.min(1, (now - start) / 3600) : 1;
    const phase = 2.6 * (1 - t) ** 2;
    ctx.clearRect(0, 0, 2000, 585);
    for (let row = 0; row < 46; row++) {
      const z = row / 45;
      ctx.fillStyle = 'rgba(15,15,18,' + (.17 + z * .74) + ')';
      ctx.beginPath();
      for (let col = 0; col < 174; col++) {
        const x = col * 12 + z * 18 - 36;
        const y = 180 + z * 205 + 114 * Math.sin(x / 275 + z * 2.7 + phase)
          + 52 * Math.sin(x / 166 - z * 3.7 + phase * 2);
        const radius = 1.05 + z * 1.85;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    if (t < 1) frame = requestAnimationFrame(paint);
  }
  paint(start);
}

function cancel() {
  cancelAnimationFrame(frame);
  pages[index].querySelector('video')?.pause();
  dialog.getAnimations?.().forEach(animation => animation.cancel());
  pages[index].getAnimations?.({ subtree: true }).forEach(animation => animation.cancel());
  if (outgoing) {
    outgoing.getAnimations().forEach(a => a.cancel());
    outgoing.hidden = true;
    outgoing.inert = false;
    discardCanvas(outgoing);
    outgoing = null;
  }
}

function transition(page, old, direction, axis, method) {
  const offset = 'translate' + axis + '(' + direction * 100 + '%)';
  if (method === 'push') {
    old.hidden = false;
    old.inert = true;
    outgoing = old;
    const out = old.animate([{ transform: 'none' },
      {transform: 'translate' + axis + '(' + -direction * 100 + '%)'}], {duration: 370, easing:ease});
    out.onfinish = () => {
      if (outgoing !== old || old === pages[index]) return;
      old.hidden = true;
      old.inert = false;
      discardCanvas(old);
      outgoing = null;
    };
    page.animate([{transform:offset}, {transform:'none'}], {duration:370, easing:ease});
  } else if (method === 'slide') {
    animate(page, [{transform:offset}, {transform:'none'}], 340);
  } else if (method === 'wipe') {
    animate(page, [{clipPath:direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'},
      {clipPath:'inset(0)'}], 360);
  } else if (method === 'zoom') {
    animate(page, [{transform: 'scale(.935)', opacity:0}, {transform:'none', opacity:1}], 350);
  } else {
    animate(page, [{opacity:0}, {opacity:1}], 290);
  }
}

function drawPage(page, beat, play = false, advanceScene = false, resolution = 1) {
  const canvas = page.querySelector(':scope > canvas');
  if (canvas) wave(canvas, play && preset !== 'minimal', resolution);
  const board = page.querySelector('.scene-board');
  if (board) playScene(board, beat, play || (advanceScene && board.dataset.trigger === 'step'), 2*resolution);
}

function discardCanvas(page) {
  // 已离开可视范围的画布不再持有全分辨率缓冲。
  for (const canvas of page.querySelectorAll(':scope > canvas,.scene-board canvas')) canvas.width = 0;
}

function render(target, beat, mode = 'page', axis = 'X') {
  const old = pages[index];
  const page = pages[target];
  const previousStep = step;
  const direction = target < index ? -1 : 1;
  const change = page !== old;
  const method = page.dataset.transition || 'auto';
  const enter = mode === 'page' && !reduced() && method !== 'none';
  const from = change && enter && (method === 'morph' || method === 'auto') ? positions(old) : new Map();
  cancel();
  old.hidden = true;
  index = target;
  step = beat;
  page.hidden = false;
  if (change || !step || mode === 'still') resetInk();
  body.classList.toggle('animated', !reduced());
  const forwardStep = !reduced() && mode === 'step' && beat > previousStep;
  drawPage(page, beat, enter, forwardStep);
  const video = page.querySelector('video');
  if (video && mode === 'page') video.currentTime = 0;
  const matching = [...page.querySelectorAll('[data-key]')].some(tile =>
    from.has(tile.dataset.key) && +tile.dataset.step <= beat);
  let effect = method;
  if (method === 'auto') effect = matching ? 'morph' :
    preset === 'cinematic' ? 'zoom' : preset === 'expressive' ? 'push' :
    preset === 'technical' ? 'wipe' : axis === 'Y' && preset !== 'minimal' ? 'slide' : 'fade';
  if (change && enter) transition(page, old, direction, axis, effect);
  if (change && !outgoing) discardCanvas(old);
  const details = enter && preset !== 'minimal';
  if (details) {
    const plot = page.querySelector(':scope > .plot');
    if (plot) revealPlot(plot, 100);
    animate(page.querySelector('h1'), [
      {clipPath: 'inset(0 0 100% 0)', transform: 'translateY(18px)'},
      {clipPath: 'inset(0)', transform: 'none'}
    ], 390);
    animate(page.querySelector('header p'), [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}], 340, 80);
    animate(page.querySelector(':scope > img, .hero-value'), [{opacity: 0, transform: 'scale(.96)'}, {opacity: 1, transform: 'none'}], 430, 65);
  }
  let order = 0;
  for (const tile of page.querySelectorAll('.tile')) {
    const group = +tile.dataset.step || 0;
    tile.style.visibility = group > step ? 'hidden' : 'visible';
    if (group > step || (!details && !(forwardStep && group === step))) continue;
    const rect = from.get(tile.dataset.key);
    const delay = Math.min(190, order++ * 42) + (enter ? 65 : 0);
    if (rect) {
      moveFrom(tile, rect, scale());
      // 相同对象的条形与代码行也保持连续，数字始终直接显示目标值。
      const source = [...old.querySelectorAll('[data-key]')].find(t => t.dataset.key === tile.dataset.key);
      const bars = source.querySelectorAll('.bar-chart em');
      tile.querySelectorAll('.bar-chart em').forEach((bar,i) => {
        if (bars[i]) animate(bar, [{ width:bars[i].style.width }, { width:bar.style.width }], 430);
      });
      const before = source.querySelector('pre')?.textContent;
      const code = tile.querySelector('pre');
      if (code && before && code.textContent !== before) {
        const newLines = code.querySelectorAll('code');
        const oldLines = [...source.querySelectorAll('pre code')];
        const content = line => line.textContent.replace(/^\d+\s*/, '');
        // 按文本和出现次序配对，移行保持连续，新增行短暂淡入。
        for (const line of newLines) {
          const at = oldLines.findIndex(oldLine => content(oldLine) === content(line));
          if (at < 0) animate(line,[{opacity:0},{opacity:1}],320,90);
          else {
            const [prior] = oldLines.splice(at,1);
            const offset = (Array.prototype.indexOf.call(prior.parentElement.children, prior) -
              Array.prototype.indexOf.call(code.children,line)) * line.offsetHeight;
            animate(line,[{transform:'translateY('+offset+'px)'},{transform:'none'}],390);
          }
        }
        if (!newLines.length) animate(code,[{opacity:0},{opacity:1}],310);
      }
      continue;
    }
    animate(tile, [{opacity: 0, transform: 'translateY(17px) scale(.99)'}, {opacity: 1, transform: 'none'}], 330, delay);
    if (preset !== 'minimal') drawChart(tile, delay + 65);
  }
  updateControls();
}

function jump(target, beat = 0, mode = 'page', axis = 'X') {
  if (!Number.isInteger(target) || !pages[target]) return;
  if (dialog.open) {
    dialog.close();
    // 若触发按钮翻页后被禁用，浏览器可能保留已关闭弹窗的输入焦点。
    if (dialog.contains(document.activeElement)) document.activeElement.blur();
  }
  if (reading) scrollToPage(target);
  else render(target, beat, mode, axis);
}

function advance(delta, axis = 'X', pageOnly = false) {
  const next = step + delta;
  if (!pageOnly && !reading && next >= 0 && next <= lastStep(pages[index])) {
    render(index, next, 'step');
  } else if (pages[index + delta]) {
    jump(index + delta, delta < 0 ? lastStep(pages[index - 1]) : 0, 'page', axis);
  }
}

function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

function button(label, tip, action, id) {
  const el = node('button', label);
  el.type = 'button';
  el.dataset.tip = tip;
  if (id) el.id = id;
  el.onclick = action;
  return el;
}

function modal(label, cls, ...children) {
  dialog.className = cls || '';
  dialog.setAttribute('aria-label', label);
  $('#detail').replaceChildren(...children);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  hideTip();
}

function showDetail(tile) {
  if (tile) {
    const clone = tile.cloneNode(true);
    clone.querySelector('.expand')?.remove();
    clone.style.visibility = 'visible';
    modal('放大查看', '', clone);
    moveFrom(dialog, tile.getBoundingClientRect(), 1);
  } else if (notesOf(pages[index])) {
    modal('讲稿', '', node('p', notesOf(pages[index])));
    animate(dialog, [{opacity: 0, transform: 'translateY(20px)'}, {opacity: 1, transform: 'none'}], 240);
  }
}

stage.addEventListener('click', event => {
  const expand = event.target.closest('.expand');
  if (expand) showDetail(expand.closest('.tile'));
});
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target === $('#close')) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  dialog.getAnimations?.().forEach(animation => animation.cancel());
  $('#detail').replaceChildren();
  dialog.className = '';
  stopPreviews();
  hideTip();
});

// 缩略图只为可见页复制内容，不复制视频源，场景始终展示指定步骤。
const previewSheets = new WeakMap();
function preview(parent, i, beat = lastStep(pages[i])) {
  // 预览保留 main 的品牌和密度样式，以 Shadow DOM 隔离详情弹层的排版。
  const doc = parent.ownerDocument;
  const host = parent.shadowRoot || parent.attachShadow({mode:'open'});
  const css = document.querySelector('head style').textContent +
    'body {display:block;width:1600px;height:900px;text-align:left;color:#171719;}' +
    'body main {position:absolute;inset:0;transform-origin:0 0;transform:scale(var(--ratio));}';
  if ('adoptedStyleSheets' in host) {
    if (!previewSheets.has(doc)) {
      const sheet = new doc.defaultView.CSSStyleSheet();
      sheet.replaceSync(css);
      previewSheets.set(doc,sheet);
    }
    host.adoptedStyleSheets = [previewSheets.get(doc)];
  }
  const copy = pages[i].cloneNode(true);
  copy.removeAttribute('id');
  copy.hidden = copy.inert = false;
  copy.style.removeProperty('transform');
  copy.querySelectorAll('video,template,.expand,.plot-data').forEach(el => el.remove());
  copy.querySelectorAll('.tile').forEach(tile => tile.style.visibility = (+tile.dataset.step || 0) > beat ? 'hidden' : 'visible');
  const surface = body.cloneNode(false);
  surface.classList.remove('reading','with-chapters','exporting','covered');
  surface.inert = true;
  const main = node('main');
  surface.append(main);
  main.append(copy);
  host.replaceChildren(surface);
  if (!previewSheets.has(doc)) host.prepend(node('style',css));
  parent.style.setProperty('--ratio',parent.getBoundingClientRect().width/1600);
  if (!parent.previewResize) {
    parent.previewResize = new ResizeObserver(([entry])=>{
      parent.style.setProperty('--ratio',entry.contentRect.width/1600);
    });
    parent.previewResize.observe(parent);
  }
  const board = copy.querySelector('.scene-board');
  if (board) playScene(board, beat, false, .56);
  const canvas = copy.querySelector(':scope > canvas');
  if (canvas) wave(canvas, false, .42);
}

let previewObserver;
function stopPreviews() {
  previewObserver?.disconnect();
  previewObserver = null;
}

function overview() {
  stopPreviews();
  const search = node('input');
  search.type = 'search';
  search.placeholder = '搜索章节、标题或页码';
  search.setAttribute('aria-label', search.placeholder);
  const list = node('div', '', 'overview-list');
  const count = node('small');
  count.setAttribute('aria-live','polite');
  modal('页面总览', 'overview', node('h2','页面总览'), search, count, list);
  const observer = previewObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.target.isConnected) continue;
      if (entry.isIntersecting) preview(entry.target, Number(entry.target.dataset.page));
      else entry.target.shadowRoot?.replaceChildren();
    }
  }, { root:dialog, rootMargin:'120px' });
  const groups = [];
  pages.forEach((page, i) => {
    const chapter = page.dataset.chapter || '全部页面';
    if (chapter !== groups.at(-1)?.chapter) {
      const grid = node('div', '', 'overview-grid');
      const toggle = button(chapter, '展开或折叠本组页面', () => {
        grid.hidden = !grid.hidden;
        toggle.setAttribute('aria-expanded', String(!grid.hidden));
      });
      toggle.setAttribute('aria-expanded','true');
      const group = node('div');
      group.append(toggle, grid);
      list.append(group);
      groups.push({ chapter, grid, toggle, group, items:[] });
    }
    const text = (i+1) + '　' + titleOf(page);
    const select = button('', '跳转到第 ' + (i+1) + ' 页', () => jump(i));
    select.className = 'slide-pick';
    select.setAttribute('aria-label', text);
    if (i === index) select.setAttribute('aria-current', 'page');
    const frame = node('div', '', 'preview');
    frame.dataset.page = i;
    frame.setAttribute('aria-hidden','true');
    select.append(frame, node('span', text));
    groups.at(-1).grid.append(select);
    groups.at(-1).items.push({select, text: (chapter + ' ' + text).toLowerCase()});
    observer.observe(frame);
  });
  search.oninput = () => {
    const key = search.value.trim().toLowerCase();
    let shown = 0;
    for (const {group,items,grid,toggle} of groups) {
      grid.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      group.hidden = true;
      for (const item of items) {
        item.select.hidden = !item.text.includes(key);
        if (!item.select.hidden) {
          group.hidden = false;
          shown++;
        }
      }
    }
    count.textContent = '共 ' + shown + ' 页';
  };
  search.oninput();
  list.onkeydown = e => {
    const buttons = [...list.querySelectorAll('.slide-pick')].filter(el => el.offsetWidth);
    const at = buttons.indexOf(e.target);
    if (at < 0) return;
    const cols = getComputedStyle(e.target.parentElement).gridTemplateColumns.split(' ').length;
    const next = {ArrowDown: cols, ArrowRight: 1, ArrowUp: -cols, ArrowLeft:-1}[e.key];
    if (next) {
      e.preventDefault();
      buttons[at + next]?.focus();
    }
  };
  search.onkeydown = e => {
    const first = list.querySelector('.slide-pick:not([hidden])');
    if (e.key === 'Enter' && !e.isComposing) first?.click();
    if (e.key === 'ArrowDown') { e.preventDefault(); first?.focus(); }
    if (e.key === 'Escape') dialog.close();
  };
  search.focus();
  list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}

function askPage(digit) {
  const field = node('input');
  field.type = 'number';
  field.min = '1';
  field.max = String(pages.length);
  field.required = true;
  field.value = digit || String(index + 1);
  field.setAttribute('aria-label','目标页码');
  const submit = button('跳转','跳转到输入的页码');
  submit.type = 'submit';
  const form = node('form');
  form.append(field, node('span','/ ' + pages.length), submit);
  form.onsubmit = event => {
    event.preventDefault();
    jump(Number(field.value)-1);
  };
  modal('跳转到指定页', 'page-picker', node('h2','跳转到指定页'), form);
  field.focus();
  if (!digit) field.select();
}

function help() {
  const list = [
    ['前进 / 后退一步','→ ↓ 空格 / ← ↑ Shift + 空格'],
    ['整页切换','PageDown / PageUp'],
    ['首页 / 尾页','Home / End'],
    ['跳到指定页','数字 + 回车'],
    ['总览 / 连续阅读','O / V'],
    ['重播本页 / 动效','R / M'],
    ['讲稿 / 演讲者窗口','N / S'],
    ['全屏 / 退出当前操作','F / Esc'],
    ['黑屏 / 白屏 / 冻结','B / W / P'],
    ['激光笔 / 聚光灯 / 放大镜','L / G / Z'],
    ['画笔 / 清除','D / C'],
    ['打印或另存为 PDF','Ctrl / ⌘ + P'],
    ['快捷键帮助','?'],
  ];
  const dl = node('dl');
  for (const [text, key] of list) dl.append(node('dt',text), node('dd',key));
  modal('快捷键帮助','shortcuts',node('h2','快捷键帮助'), dl);
}

// 阅读时保留每页的 16:9 舞台，只渲染视口附近的 Canvas。
const chapters = node('div','','reading-chapters');
chapters.setAttribute('aria-label','章节导航');
chapters.hidden = true;
body.append(chapters);
pages.forEach((page,i) => {
  const chapter = page.dataset.chapter;
  if (!chapter || chapter === pages[i-1]?.dataset.chapter) return;
  const item = button(chapter, '到第 ' + (i+1) + ' 页 · ' + chapter, () => scrollToPage(i));
  item.dataset.chapterIndex = i;
  chapters.append(item);
});

function positionReader(target) {
  const page = pages[target];
  stage.scrollTop += page.getBoundingClientRect().top + page.getBoundingClientRect().height / 2 - stage.clientHeight / 2;
}

function trackReader(target) {
  if (index !== target) {
    pages[index].querySelector('video')?.pause();
    readingStep = null;
  }
  index = target;
  step = lastStep(pages[index]);
  updateControls();
}

function scrollToPage(target) {
  if (!pages[target]) return;
  positionReader(target);
  trackReader(target);
}

function setReading(on) {
  if (dialog.open) dialog.close();
  if (reading === on) return;
  cancel();
  stopTools();
  reading = on;
  body.classList.toggle('reading', on);
  chapters.hidden = !on || !chapters.childElementCount;
  body.classList.toggle('with-chapters', !chapters.hidden);
  if (!on) {
    readingObserver?.disconnect();
    for (const page of pages) {
      page.hidden = true;
      if (page !== pages[index]) discardCanvas(page);
    }
    stage.scrollTop = 0;
    resize();
    render(index,readingStep ?? 0,'still');
    readingStep = null;
    return;
  }
  readingStep = step;
  readingObserver = new IntersectionObserver(entries => {
    if (!reading) return;
    for (const {target:page,isIntersecting} of entries) {
      if (isIntersecting) drawPage(page,lastStep(page));
      else {
        page.querySelector('video')?.pause();
        discardCanvas(page);
      }
    }
  }, {root:stage, rootMargin:'50% 0px'});
  for (const page of pages) {
    page.hidden = false;
    for (const tile of page.querySelectorAll('.tile')) tile.style.visibility = 'visible';
    readingObserver.observe(page);
  }
  resize();
  scrollToPage(index);
}
let scrollTick = 0;
stage.addEventListener('scroll', () => {
  if (!reading || scrollTick) return;
  scrollTick = requestAnimationFrame(() => {
    scrollTick = 0;
    if (!reading || pages.length < 2) return;
    const first = pages[0].getBoundingClientRect();
    const pitch = pages[1].getBoundingClientRect().top - first.top;
    const visible = Math.round((stage.clientHeight / 2 - first.top - first.height / 2) / pitch);
    const target = Math.max(0,Math.min(visible,pages.length-1));
    if (target !== index) trackReader(target);
  });
}, {passive:true});

function resize() {
  stage.style.setProperty('--scale', scale());
  if (!reading) return;
  const zoom = Math.min(1,(stage.clientWidth - 16)/1600,stage.clientHeight/900);
  stage.style.setProperty('--zoom', zoom);
  stage.style.setProperty('--pad', Math.max(0,(stage.clientHeight-900*zoom)/2) + 'px');
  positionReader(index);
}

function printDeck() {
  dialog.close();
  window.print();
}

function exportHelp() {
  modal('导出与打印','shortcuts',node('h2','导出与打印'),
    node('p','在此浏览器中打印全部页面。选择横向、无边距、背景图形，可另存为 PDF。分步内容合并为完整状态，视频使用静态图。'),
    button('打印或另存为 PDF','打开系统打印对话框',printDeck), ...imageDownloads(),
    node('p','需要高清图片、可编辑 PowerPoint、逐步页面或讲义时，在制作项目中用 export.py 导出。在技能目录执行以下示例命令。'),
    node('pre','python3 scripts/export.py deck.json 成稿.pdf\npython3 scripts/export.py deck.json 成稿.pptx --format editable'));
}

const previous = $('#previous'), next = $('#next');
const replay = $('#replay'), motion = $('#motion'), notes = $('#notes'), full = $('#full');
const oldPosition = $('#position');
const position = button('','输入页码跳转（数字 + 回车）', () => askPage(), 'position');
position.setAttribute('aria-live','polite');
oldPosition.replaceWith(position);
const first = button('⇤','跳转到首页（Home）', () => jump(0), 'first');
const last = button('⇥','跳转到尾页（End）', () => jump(pages.length-1,lastStep(pages.at(-1))), 'last');
first.setAttribute('aria-label','首页');
last.setAttribute('aria-label','尾页');
const all = button('总览','按章节浏览缩略图（O）', overview, 'overview');
const read = button('阅读','切换连续阅读与演示模式（V）', () => setReading(!reading), 'read');
const more = button('•••','更多操作与快捷键', openMenu, 'more');
more.setAttribute('aria-label','更多操作');
const rail = node('input');
rail.type = 'range';
rail.min = 1;
rail.max = pages.length;
rail.id = 'progress';
rail.setAttribute('aria-label','演示进度');
rail.dataset.tip = '拖动或点击跳页';
rail.oninput = () => jump(+rail.value-1,0,'still');
for (const el of [motion,replay,notes,full]) {
  el.dataset.tip = el.dataset.tip || el.title;
  el.removeAttribute('title');
}
nav.replaceChildren(first, previous, position, next, last, all, read, replay, motion, notes, full, more, rail);
previous.onclick = () => advance(-1);
next.onclick = () => advance(1);
notes.onclick = () => showDetail();
replay.onclick = () => {
  if (reading) setReading(false);
  render(index, 0);
};
motion.onclick = () => {
  manualOff = !manualOff;
  if (reading) updateControls();
  else render(index, step, 'still');
};
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { full.textContent = '不可用'; }
};
function wake() {
  nav.classList.remove('idle');
  clearTimeout(wake.timer);
  if (document.fullscreenElement) wake.timer = setTimeout(() => nav.classList.add('idle'),2200);
}
document.addEventListener('fullscreenchange', () => {
  full.textContent = document.fullscreenElement ? '退出' : '全屏';
  wake();
});
document.addEventListener('pointermove', wake, {passive:true});
document.addEventListener('pointerdown', wake, {passive:true});

function updateControls() {
  hideTip();
  const end = lastStep(pages[index]);
  position.textContent = (index + 1) + '/' + pages.length + (end && !reading ? ' · ' + (step + 1) + '/' + (end + 1) : '');
  position.setAttribute('aria-label', '当前第 ' + (index+1) + ' 页，点击跳转');
  first.disabled = previous.disabled = !index && (!step || reading);
  last.disabled = next.disabled = index === pages.length - 1 && step === end;
  replay.disabled = false;
  notes.disabled = !notesOf(pages[index]);
  read.textContent = reading ? '演示' : '阅读';
  read.setAttribute('aria-pressed',String(reading));
  motion.textContent = reduced() ? '静态' : '动效';
  motion.setAttribute('aria-pressed', String(!reduced()));
  motion.disabled = noMotion();
  rail.value = index+1;
  rail.style.setProperty('--done', ((index+1)/pages.length*100) + '%');
  if (reading) {
    const items = [...chapters.children];
    const active = items.filter(item => +item.dataset.chapterIndex <= index).at(-1);
    items.forEach(item => item.setAttribute('aria-current',item === active ? 'location' : 'false'));
  }
  refreshPresenter();
  window.dispatchEvent(new CustomEvent('yi:change', {detail:{index,step,reading}}));
}

function openMenu() {
  const choices = [];
  if (compactNav.matches) {
    for (const control of [all,read,replay,motion,notes]) {
      const item = button(control.textContent, control.dataset.tip, () => {
        dialog.close();
        control.click();
      });
      item.disabled = control.disabled;
      choices.push(item);
    }
  }
  if (reading) choices.push(button(body.classList.contains('snap') ? '自由滚动' : '整页吸附','切换阅读吸附方式', () => {
    body.classList.toggle('snap');
    dialog.close();
  }));
  choices.push(
    button('演讲者视图','在独立窗口预览、计时与排练（S）', () => {dialog.close();presenterKey('s');},'speaker'),
    button('演示工具','使用聚光灯、放大镜、画笔和观众屏工具', () => presenterKey('tools')),
    button('导出与打印','打印或另存为 PDF', exportHelp),
    button('快捷键','查看所有快捷键（?）',help)
  );
  modal('更多操作','tools',node('h2','更多操作'), ...choices);
}

function shortcuts(event) {
  if (event.defaultPrevented || dialog.open || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  const target = event.target;
  if (target.closest('video,input,textarea,select,[contenteditable],a,[role="slider"]') ||
    (target.closest('button') && [' ', 'Enter'].includes(event.key))) return;
  const key = event.key.toLowerCase();
  if (reading && ['arrowdown','arrowup',' '].includes(key)) {
    if (!target.closest('button') || key !== ' ') {
      stage.scrollBy({top: (key === 'arrowup' || event.shiftKey ? -1 : 1) * (key === ' ' ? stage.clientHeight*.86 : 64)});
      event.preventDefault();
    }
    return;
  }
  if (key === 'arrowright' || key === 'arrowleft') advance(key === 'arrowright' ? 1 : -1);
  else if (key === 'arrowup' || key === 'arrowdown') advance(key === 'arrowdown' ? 1 : -1,'Y');
  else if (key === 'pageup' || key === 'pagedown') advance(key === 'pagedown' ? 1 : -1,'Y',true);
  else if (key === ' ') advance(event.shiftKey ? -1 : 1);
  else if (key === 'home') first.click();
  else if (key === 'end') last.click();
  else if (/^[0-9]$/.test(key)) askPage(key);
  else if (key === '?') help();
  else if (Object.hasOwn({r:replay,m:motion,n:notes,f:full,o:all,v:read},key)) ({r:replay,m:motion,n:notes,f:full,o:all,v:read})[key].click();
  else if (!presenterKey(key)) return;
  event.preventDefault();
}
document.addEventListener('keydown',shortcuts);

function gestureBlocked(e) {
  return reading || dialog.open || e.target.closest(mediaControl) || (window.visualViewport?.scale || 1) > 1.01;
}

// 触控板惯性尾部不翻多页；持续滚动按方向节流，反向立即重置。
let wheel = {stamp:0,amount:0,dir:0,until:0,peak:0};
document.addEventListener('wheel', event => {
  if (gestureBlocked(event) || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
  const delta = (vertical ? event.deltaY : event.deltaX) * [1,16,innerHeight][event.deltaMode];
  if (!delta) return;
  event.preventDefault();
  const now = performance.now(), dir = Math.sign(delta);
  if (now - wheel.stamp > 155 || dir !== wheel.dir) wheel = {dir,amount:0,until:0,peak:0};
  wheel.stamp = now;
  wheel.peak = Math.max(wheel.peak,Math.abs(delta));
  if (now < wheel.until || Math.abs(delta) < wheel.peak * .22) return;
  wheel.amount += Math.abs(delta);
  if (wheel.amount >= 45) {
    wheel.amount = 0;
    wheel.until = now + 350;
    advance(dir,vertical ? 'Y' : 'X');
  }
}, {passive:false});
stage.addEventListener('touchstart', e => {
  touch = !gestureBlocked(e) && e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
stage.addEventListener('touchcancel', () => touch = null);
stage.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (gestureBlocked(e)) return;
  const vertical = Math.abs(dy) > Math.abs(dx);
  const delta = vertical ? dy : dx;
  if (Math.abs(delta) > Math.max(42,Math.abs(vertical ? dx : dy)*1.2)) {
    if (e.cancelable) e.preventDefault();
    advance(delta < 0 ? 1 : -1,vertical ? 'Y' : 'X');
  }
}, {passive:false});

function audit() {
  const resume = reading, beat = readingStep;
  if (resume) setReading(false);
  cancel();
  const issues = [];
  for (const [i, page] of pages.entries()) {
    page.hidden = false;
    const board = page.querySelector('.scene-board');
    if (board) playScene(board,lastStep(page),false,.4);
    const area = page.getBoundingClientRect();
    const end = page.querySelector('footer').getBoundingClientRect().top;
    const report = (el, reason) => issues.push({page:i+1,reason,text:(el.innerText || el.alt || '').slice(0,45)});
    for (const el of page.querySelectorAll('.tile,.grid,header,h1,header p,.hero-value,footer,.bar-chart,.ratio,.scene-board li,.cues,section > .plot,.clip')) {
      if (!el.getClientRects().length || getComputedStyle(el).display === 'contents') continue;
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) report(el,'内容超出容器');
      const box = el.getBoundingClientRect();
      if (box.bottom > (el.matches('footer') ? area.bottom : end) + 1 || box.top < area.top - 1 ||
          box.left < area.left - 1 || box.right > area.right + 1) report(el,'超出正文区');
    }
    const labels = [...page.querySelectorAll('.scene-board li')];
    labels.forEach((el,n) => {
      const a = el.getBoundingClientRect();
      if (labels.slice(n+1).some(other => {
        const b = other.getBoundingClientRect();
        return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      })) report(el,'场景节点重叠');
    });
    for (const img of page.querySelectorAll('img')) if (!img.naturalWidth) report(img,'图片不可用');
    page.hidden = i !== index;
    if (page.hidden) discardCanvas(page);
  }
  render(index,step,'still');
  if (resume) { setReading(true); readingStep = beat; }
  return issues;
}

function goTo(target, beat) {
  if (!Number.isInteger(target) || !pages[target]) throw new RangeError('页码超出范围');
  const limit = lastStep(pages[target]);
  if (beat === undefined) beat = limit;
  if (!Number.isInteger(beat) || beat < 0 || beat > limit) throw new RangeError('步骤超出范围');
  if (reading) setReading(false);
  resize();
  jump(target,beat,'still');
}

window.yiSlides = {
  audit,goTo,
  steps: i => lastStep(pages[i])+1,
  jump: id => jump(pages.findIndex(page => (page.dataset.id || page.id) === id)),
  get position() { return {index,step,reading}; }
};
window.addEventListener('resize',resize);
preference.addEventListener('change', () => reading ? updateControls() : render(index,step,'still'));
window.addEventListener('beforeprint', () => {
  cancel();
  resetInk();
  // 原生打印需同时保留所有画布。按总像素分摊缓冲，逐页导出仍用完整分辨率。
  const pixels = stage.querySelectorAll('section > canvas').length * 2000 * 585
    + stage.querySelectorAll('.scene-board').length * 2800 * 920;
  const resolution = Math.min(1,Math.sqrt(32000000 / Math.max(1,pixels)));
  for (const page of pages) drawPage(page,lastStep(page),false,false,resolution);
});
window.addEventListener('afterprint', () => {
  if (reading) {
    const beat = readingStep;
    setReading(false);
    setReading(true);
    readingStep = beat;
  } else {
    pages.forEach((page,i) => { if (i !== index) discardCanvas(page); });
    render(index,step,'still');
  }
});
for (const video of stage.querySelectorAll('video')) {
  video.poster = video.previousElementSibling.src;
  const fallback = () => {
    video.hidden = true;
    video.nextElementSibling.hidden = false;
  };
  video.addEventListener('error', fallback);
  if (video.error) fallback();
}

// 事件代理兼顾动态生成的按钮与演讲者窗口。气泡挂载到最上层弹窗。
function installTips(doc) {
  const win = doc.defaultView;
  const tip = doc.createElement('div');
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  let owner, timer;
  const match = '[data-tip],button[aria-label]';
  function hide() {
    win.clearTimeout(timer);
    tip.remove();
    tip.replaceChildren();
    owner = null;
  }
  function show(el) {
    hide();
    owner = el;
    tip.textContent = el.dataset.tip || el.getAttribute('aria-label');
    (el.closest('dialog') || doc.body).append(tip);
    if (el === position) {
      const frame = node('div','','preview');
      frame.setAttribute('aria-hidden','true');
      tip.prepend(frame);
      preview(frame,index);
    }
    const box = el.getBoundingClientRect();
    const center = box.left + (box.width - tip.offsetWidth)/2;
    tip.style.left = Math.max(6,Math.min(win.innerWidth-tip.offsetWidth-6,center)) + 'px';
    const y = box.top - tip.offsetHeight - 5;
    tip.style.top = Math.max(5,y >= 5 ? y : Math.min(box.bottom+5,win.innerHeight-tip.offsetHeight-5)) + 'px';
  }
  doc.addEventListener('pointerover',event => {
    const el = event.target.closest(match);
    if (el && el !== owner && event.pointerType !== 'touch') show(el);
  });
  doc.addEventListener('focusin',event => {
    const el = event.target.closest(match);
    if (el?.matches(':focus-visible')) show(el);
  });
  doc.addEventListener('pointerout',event => {
    if (owner?.contains(event.target) && !owner.contains(event.relatedTarget) && !owner.matches(':focus-visible')) {
      win.clearTimeout(timer);
      timer = win.setTimeout(hide,160);
    }
  });
  doc.addEventListener('focusout',event => { if (owner === event.target) hide(); });
  tip.onpointerenter = () => win.clearTimeout(timer);
  tip.onpointerleave = hide;
  doc.addEventListener('click',hide,true);
  doc.addEventListener('keydown',hide,true);
  doc.addEventListener('scroll',hide,true);
  win.addEventListener('resize',hide);
  return hide;
}
const hideTip = installTips(document);
resize();
render(0,0);
if (body.dataset.view === 'scroll') setReading(true);
if (body.dataset.view === 'overview') overview();
