'use strict';
const $ = selector => document.querySelector(selector);
const stage = $('main');
const pages = Array.from(stage.children);
const dialog = $('dialog');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let manualOff = false;
let index = 0;
let step = 0;
let frame;
const reduced = () => manualOff || preference.matches || !Element.prototype.animate;
const scale = () => Math.min(innerWidth / 1600, (innerHeight - 48) / 900);
const lastStep = page => Math.max(0, ...Array.from(page.querySelectorAll('.tile'), el => +el.dataset.step));
const ease = 'cubic-bezier(.22,.8,.22,1)';

function animate(el, frames, duration, delay = 0) {
  if (!reduced()) el.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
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
  tile.querySelectorAll('em').forEach((bar, i) => {
    animate(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 570, delay + i * 60);
  });
  const arc = tile.querySelector('.arc');
  if (arc) animate(arc, [{ strokeDashoffset: '100' }, { strokeDashoffset: arc.getAttribute('stroke-dashoffset') }], 800, delay);
  const value = tile.querySelector('strong');
  if (value) animate(value, [{ opacity: 0, transform: 'translateY(15px)' }, { opacity: 1, transform: 'none' }], 420, delay);
}

// 一次性点阵曲面。固定采样数，结束后不保留帧循环。
function wave(canvas, play) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = 2000;
  canvas.height = 585;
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
  dialog.getAnimations?.().forEach(animation => animation.cancel());
  stage.getAnimations?.({subtree: true}).forEach(animation => animation.cancel());
}

function render(target, beat, mode = 'page') {
  const old = pages[index];
  const page = pages[target];
  const previousStep = step;
  const from = page !== old && !reduced() ? positions(old) : new Map();
  cancel();
  old.hidden = true;
  index = target;
  step = beat;
  page.hidden = false;
  document.body.classList.toggle('animated', !reduced());
  const enter = mode === 'page' && !reduced();
  const canvas = page.querySelector('canvas');
  if (canvas) wave(canvas, enter);
  if (enter) {
    animate(page.querySelector('h1'), [
      {clipPath: 'inset(0 0 100% 0)', transform: 'translateY(25px)'},
      {clipPath: 'inset(0)', transform: 'none'}
    ], 540);
    animate(page.querySelector('header p'), [{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}], 420, 130);
    const hero = page.querySelector('img, .hero-value');
    if (hero) animate(hero, [{opacity: 0, transform: 'scale(.9)'}, {opacity: 1, transform: 'none'}], 730, 100);
  }
  let order = 0;
  for (const tile of page.querySelectorAll('.tile')) {
    const group = +tile.dataset.step;
    tile.style.visibility = group > step ? 'hidden' : 'visible';
    if (group > step || reduced() || mode === 'still') continue;
    if (!enter && (group !== step || step <= previousStep)) continue;
    const rect = from.get(tile.dataset.key);
    const delay = Math.min(300, order++ * 56) + (enter ? 95 : 0);
    if (rect) {
      moveFrom(tile, rect, scale());
      continue;
    }
    animate(tile, [{opacity: 0, transform: 'translateY(24px) scale(.985)'}, {opacity: 1, transform: 'none'}], 430, delay);
    drawChart(tile, delay + 95);
  }
  const last = lastStep(page);
  $('#position').textContent = (index + 1) + '/' + pages.length + (last ? ' · ' + (step + 1) + '/' + (last + 1) : '');
  $('#previous').disabled = !index && !step;
  $('#next').disabled = index === pages.length - 1 && step === last;
  $('#notes').disabled = !page.querySelector('template').content.textContent;
  $('#motion').textContent = reduced() ? '静态' : '动效';
  $('#motion').setAttribute('aria-pressed', String(!reduced()));
  $('#motion').disabled = preference.matches || !Element.prototype.animate;
}

function advance(delta) {
  const next = step + delta;
  if (next >= 0 && next <= lastStep(pages[index])) render(index, next, 'step');
  else if (pages[index + delta]) render(index + delta, delta < 0 ? lastStep(pages[index - 1]) : 0);
}

function showDetail(tile) {
  const detail = $('#detail');
  if (tile) {
    const clone = tile.cloneNode(true);
    clone.querySelector('button').remove();
    detail.replaceChildren(clone);
  } else {
    const notes = pages[index].querySelector('template').content.textContent;
    if (!notes) return;
    detail.textContent = notes;
  }
  dialog.showModal();
  dialog.scrollTop = 0;
  if (tile) moveFrom(dialog, tile.getBoundingClientRect(), 1);
  else animate(dialog, [{opacity: 0, transform: 'translateY(20px)'}, {opacity: 1, transform: 'none'}], 250);
}

stage.addEventListener('click', event => {
  if (event.target.matches('.expand')) showDetail(event.target.parentElement);
});
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target === $('#close')) dialog.close();
});
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  dialog.getAnimations?.().forEach(animation => animation.cancel());
  $('#detail').replaceChildren();
});
$('#next').onclick = () => advance(1);
$('#previous').onclick = () => advance(-1);
$('#notes').onclick = () => showDetail();
$('#replay').onclick = () => render(index, 0);
$('#motion').onclick = () => {
  manualOff = !manualOff;
  render(index, step, 'still');
};
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('#full').textContent = '不可用'; }
};
document.addEventListener('fullscreenchange', () => {
  $('#full').textContent = document.fullscreenElement ? '退出' : '全屏';
});

document.addEventListener('keydown', event => {
  if (dialog.open || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.target.matches('button') && [' ', 'Enter'].includes(event.key)) return;
  const key = event.key.toLowerCase();
  if (['arrowright', 'arrowdown', 'pagedown', ' '].includes(key)) advance(1);
  else if (['arrowleft', 'arrowup', 'pageup'].includes(key)) advance(-1);
  else if (key === 'home') render(0, 0);
  else if (key === 'end') render(pages.length - 1, lastStep(pages.at(-1)));
  else if (['r','m','n','f'].includes(key)) $('#' + ({r:'replay',m:'motion',n:'notes',f:'full'})[key]).click();
  else return;
  event.preventDefault();
});

let touch;
stage.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
stage.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
    if (e.cancelable) e.preventDefault();
    advance(dx < 0 ? 1 : -1);
  }
}, { passive: false });

function resize() {
  stage.style.setProperty('--scale', scale());
}
function audit() {
  cancel();
  const issues = [];
  for (const [i, page] of pages.entries()) {
    page.hidden = false;
    const end = page.querySelector('footer').getBoundingClientRect().top;
    const report = (el, reason) => issues.push({page: i + 1, reason, text: el.innerText.slice(0, 45)});
    for (const el of page.querySelectorAll('.tile,.grid,header,h1,header p,.hero-value,footer,.bar-chart,.ratio')) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) report(el, '内容超出容器');
      const box = el.getBoundingClientRect();
      if (!el.matches('footer') && (box.bottom > end + 1 || box.top < page.getBoundingClientRect().top - 1)) {
        report(el, '超出正文区');
      }
    }
    const img = page.querySelector('img');
    if (img && !img.naturalWidth) report(img, '图片不可用');
    page.hidden = i !== index;
  }
  render(index, step, 'still');
  return issues;
}
window.yiSlides = { audit };
window.addEventListener('resize', resize);
preference.addEventListener('change', () => render(index, step, 'still'));
window.addEventListener('beforeprint', () => {
  cancel();
  for (const canvas of stage.querySelectorAll('canvas')) wave(canvas, false);
});
resize();
render(0, 0);
