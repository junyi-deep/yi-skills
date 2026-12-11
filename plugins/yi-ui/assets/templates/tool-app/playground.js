const byId = (id) => document.getElementById(id);
const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const layouts = new Map([
  ['conversation', ['对话', '消息与输入框', '对话和输入框沿同一阅读轴排列。']],
  ['master-detail', ['列表与详情', '列表与详情面板', '所选记录的详情显示在列表旁。']],
  ['settings', ['设置', '分组配置', '相关设置分组后按顺序纵向排列。']],
]);
const legacyLayoutIds = new Map([
  ['Conversation', 'conversation'],
  ['Master detail', 'master-detail'],
  ['Settings', 'settings'],
]);
const sections = [...document.querySelectorAll('.rail a[href^="#"]:not(.brand)')];
const defaults = { name: '研究工作区', layout: 'conversation', restore: true };
const configKey = 'yi-ui-playground';
let preferences = {};
try {
  preferences = JSON.parse(localStorage.getItem(configKey) || '{}') || {};
} catch {
  preferences = {};
}

function savePreference(patch) {
  Object.assign(preferences, patch);
  try {
    localStorage.setItem(configKey, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  byId('toast').textContent = message;
  byId('toast').hidden = false;
  toastTimer = setTimeout(() => { byId('toast').hidden = true; }, 3600);
}

function drawPalette() {
  const roles = [['背景', 'canvas'], ['面板', 'panel'], ['正文', 'ink'], ['强调色', 'accent'], ['警示色', 'danger']];
  const computed = getComputedStyle(root);
  const buttons = roles.map(([name, role]) => {
    const value = computed.getPropertyValue('--yi-' + role).trim().toUpperCase();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.style.setProperty('--swatch', value);
    button.setAttribute('aria-label', `复制${name}色值 ${value}`);
    const tile = document.createElement('span');
    tile.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = name;
    const code = document.createElement('span');
    code.textContent = value;
    button.append(tile, label, code);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(value);
        toast(`已复制 ${value}`);
      } catch {
        toast(`请选中并复制 ${value}`);
      }
    });
    return button;
  });
  byId('palette').replaceChildren(...buttons);
}

function applyTheme() {
  const theme = ['light', 'dark'].includes(preferences.theme) ? preferences.theme : 'system';
  const dark = theme === 'dark' || (theme === 'system' && systemTheme.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  byId('theme').value = theme;
  byId('theme-toggle').setAttribute('aria-pressed', String(dark));
  drawPalette();
}

byId('theme').addEventListener('change', (event) => {
  savePreference({ theme: event.currentTarget.value });
  applyTheme();
});
byId('theme-toggle').addEventListener('click', () => {
  savePreference({ theme: root.dataset.theme === 'dark' ? 'light' : 'dark' });
  applyTheme();
});
systemTheme.addEventListener('change', applyTheme);
applyTheme();

byId('motion').value = preferences.motion === 'reduce' ? 'reduce' : 'system';
root.dataset.motion = byId('motion').value;
byId('motion').addEventListener('change', (event) => {
  savePreference({ motion: event.currentTarget.value });
  root.dataset.motion = event.currentTarget.value;
});

for (const token of ['space-1', 'space-2', 'space-3', 'space-4', 'space-6', 'space-8']) {
  const size = getComputedStyle(root).getPropertyValue('--yi-' + token).trim();
  const label = document.createElement('span');
  const sample = document.createElement('i');
  sample.style.setProperty('--sample', size);
  label.append(sample, size.replace('px', ' px'));
  byId('spacing').append(label);
}

const layout = byId('layout');
const listbox = byId('layout-options');
let active = -1;
let visible = [];
let selectedLayout = defaults.layout;

function updatePreview(mode) {
  const [label, summary, explanation] = layouts.get(mode);
  byId('diagram').dataset.layout = mode;
  byId('layout-summary').textContent = label + ' · ' + summary;
  byId('help-text').textContent = explanation;
}

function closeOptions() {
  listbox.hidden = true;
  layout.setAttribute('aria-expanded', 'false');
  layout.removeAttribute('aria-activedescendant');
}

function setActive(index) {
  active = index;
  const options = [...listbox.querySelectorAll('[role="option"]')];
  options.forEach((option, i) => option.toggleAttribute('data-active', i === index));
  if (options[index]) layout.setAttribute('aria-activedescendant', options[index].id);
  else layout.removeAttribute('aria-activedescendant');
}

function selectLayout(value) {
  selectedLayout = value;
  layout.value = layouts.get(value)[0];
  layout.removeAttribute('aria-invalid');
  layout.removeAttribute('aria-describedby');
  byId('layout-error').hidden = true;
  updatePreview(value);
  closeOptions();
}

function showOptions(query = '') {
  visible = [...layouts.keys()].filter((value) => layouts.get(value)[0].includes(query.trim()));
  const options = visible.map((value, index) => {
    const option = document.createElement('li');
    option.id = 'layout-option-' + index;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(value === selectedLayout));
    option.textContent = layouts.get(value)[0];
    option.addEventListener('mousedown', (event) => event.preventDefault());
    option.addEventListener('click', () => selectLayout(value));
    return option;
  });
  if (!options.length) {
    const empty = document.createElement('li');
    empty.className = 'no-results';
    empty.setAttribute('role', 'presentation');
    empty.textContent = '没有匹配的布局';
    options.push(empty);
  }
  listbox.replaceChildren(...options);
  listbox.hidden = false;
  layout.setAttribute('aria-expanded', 'true');
  setActive(-1);
}

layout.addEventListener('focus', () => showOptions());
layout.addEventListener('click', () => { if (listbox.hidden) showOptions(); });
layout.addEventListener('input', () => showOptions(layout.value));
layout.addEventListener('blur', closeOptions);
layout.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    if (listbox.hidden) showOptions();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    if (visible.length) setActive((active < 0 && direction < 0 ? visible.length - 1 : active + direction + visible.length) % visible.length);
  } else if (event.key === 'Enter' && !listbox.hidden && active >= 0) {
    event.preventDefault();
    selectLayout(visible[active]);
  } else if (event.key === 'Escape' && !listbox.hidden) {
    event.preventDefault();
    selectLayout(selectedLayout);
  }
});

function loadWorkspace(workspace) {
  byId('workspace-name').value = workspace.name;
  byId('restore-view').checked = workspace.restore;
  const mode = layouts.has(workspace.layout) ? workspace.layout : legacyLayoutIds.get(workspace.layout);
  selectLayout(mode ?? defaults.layout);
}
loadWorkspace({ ...defaults, ...preferences.workspace });

byId('workspace-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const entry = [...layouts].find(([, [label]]) => label === layout.value.trim());
  if (!entry) {
    byId('layout-error').hidden = false;
    layout.setAttribute('aria-invalid', 'true');
    layout.setAttribute('aria-describedby', 'layout-error');
    layout.focus();
    return;
  }
  const [mode] = entry;
  selectLayout(mode);
  const workspace = { name: byId('workspace-name').value.trim(), layout: mode, restore: byId('restore-view').checked };
  const saved = savePreference({ workspace });
  byId('save-status').textContent = saved ? '已保存到此浏览器' : '已保存到本次会话';
});

byId('reset-open').addEventListener('click', () => {
  byId('reset-dialog').returnValue = '';
  byId('reset-dialog').showModal();
});
byId('reset-dialog').addEventListener('close', (event) => {
  if (event.currentTarget.returnValue === 'reset') {
    loadWorkspace(defaults);
    savePreference({ workspace: defaults });
    byId('save-status').textContent = '';
    toast('工作区设置已重置');
  }
});
for (const button of document.querySelectorAll('.sample-button')) {
  button.addEventListener('click', () => toast(`已执行${button.textContent}`));
}
byId('example-input').addEventListener('input', (event) => {
  const input = event.currentTarget;
  const valid = input.value === '' || (input.validity.valid && input.value.startsWith('https://'));
  input.setAttribute('aria-invalid', String(!valid));
  byId('example-error').hidden = valid;
});

function drawSectionLinks(target, query = '') {
  const links = sections.filter((link) => link.textContent.toLowerCase().includes(query.trim().toLowerCase())).map((link) => {
    const copy = document.createElement('a');
    copy.href = link.getAttribute('href');
    copy.textContent = link.textContent;
    copy.addEventListener('click', () => target.closest('dialog').close());
    return copy;
  });
  target.replaceChildren(...links);
  if (!links.length) target.textContent = '没有匹配的章节。';
}
function updateCurrentSection() {
  const current = location.hash || '#workspace';
  for (const link of sections) {
    if (link.getAttribute('href') === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateCurrentSection);
updateCurrentSection();
drawSectionLinks(byId('mobile-links'));
byId('mobile-nav').addEventListener('click', () => byId('mobile-dialog').showModal());
function showCommands() {
  if (document.querySelector('dialog[open]')) return;
  byId('command-search').value = '';
  drawSectionLinks(byId('command-results'));
  byId('command-dialog').showModal();
}
byId('open-commands').addEventListener('click', showCommands);
byId('command-search').addEventListener('input', (event) => drawSectionLinks(byId('command-results'), event.currentTarget.value));
byId('command-search').addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    byId('command-results').querySelector('a')?.focus();
  }
  if (event.key === 'Enter') byId('command-results').querySelector('a')?.click();
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    showCommands();
  }
});

function simulateRequest(fail) {
  const controls = [byId('simulate'), byId('simulate-error')];
  const status = byId('request-status');
  controls.forEach((button) => { button.disabled = true; });
  status.dataset.state = 'loading';
  status.textContent = '正在加载工作区…';
  setTimeout(() => {
    controls.forEach((button) => { button.disabled = false; });
    status.dataset.state = fail ? 'error' : 'success';
    status.textContent = fail ? '工作区加载失败。请重新发起请求。' : '工作区已加载。';
  }, 650);
}
byId('simulate').addEventListener('click', () => simulateRequest(false));
byId('simulate-error').addEventListener('click', () => simulateRequest(true));
byId('motion-demo').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const panel = byId('motion-panel');
  panel.hidden = !panel.hidden;
  button.setAttribute('aria-expanded', String(!panel.hidden));
  button.textContent = panel.hidden ? '显示活动' : '隐藏活动';
});
