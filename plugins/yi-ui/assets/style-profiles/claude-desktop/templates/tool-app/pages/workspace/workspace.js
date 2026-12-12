import { mountOptionMenu } from '../../components/option-menu/index.js';
import { createFeedback } from '../../components/feedback/index.js';

const byId = (id) => document.getElementById(id);
const frame = byId('frame');
const railToggle = byId('rail-toggle');
const mobile = matchMedia('(max-width: 720px)');
const prompt = byId('prompt');
const send = byId('send');
const messages = byId('messages');
const search = byId('search-dialog');
const searchInput = byId('search-input');
const notify = createFeedback(byId('feedback'));
const recents = ['项目文档初稿', '本周待跟进事项', '界面评审笔记'];
const responses = {
  balanced: '先按目标、现状和下一步整理。把已知事实与待确认问题分别记录，再选择一个可以独立完成的小步骤。',
  brief: '建议先写清目标，再列出一件现在能做的事。',
  detailed: '先明确这项工作的目标和交付物。接下来核对已有材料、缺失信息与可能的约束。把任务拆成小步，为每一步标出负责人和完成条件。',
};
let mode = 'balanced';
let pending;
let lastTrigger;

function setRail(open) {
  frame.classList.toggle('rail-closed', !open);
  frame.classList.toggle('rail-open', open);
  railToggle.setAttribute('aria-expanded', String(open));
  byId('rail').inert = !open;
}
setRail(!mobile.matches);
mobile.addEventListener('change', () => setRail(!mobile.matches));
railToggle.addEventListener('click', () => setRail(railToggle.getAttribute('aria-expanded') !== 'true'));
mountOptionMenu(byId('mode-trigger'), byId('mode-menu'), (value, label) => {
  mode = value;
  byId('mode-label').textContent = label;
  notify('已切换回复方式：' + label);
});

function resetChat(title, focusInput = true) {
  clearTimeout(pending);
  pending = undefined;
  byId('crumb').textContent = title;
  byId('title').textContent = title === '编辑工作台' ? '先从一件手头的事开始' : title;
  byId('welcome').hidden = false;
  byId('prompts').hidden = false;
  messages.replaceChildren();
  prompt.value = '';
  updateSend();
  if (mobile.matches) setRail(false);
  if (focusInput) prompt.focus();
}

function createRecent(title, closeSearch = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'item';
  button.textContent = title;
  button.addEventListener('click', () => {
    if (closeSearch) {
      lastTrigger = prompt;
      search.close();
    }
    resetChat(title);
  });
  return button;
}

function renderSearch() {
  const matches = recents.filter((title) => title.includes(searchInput.value.trim()));
  byId('search-results').replaceChildren(...matches.map((title) => createRecent(title, true)));
  if (!matches.length) byId('search-results').textContent = '没有匹配的会话。';
}

function openSearch() {
  if (search.open) return;
  lastTrigger = document.activeElement;
  searchInput.value = '';
  renderSearch();
  search.showModal();
}
byId('search').addEventListener('click', openSearch);
searchInput.addEventListener('input', renderSearch);
searchInput.addEventListener('keydown', (event) => {
  if (!event.isComposing && ['Enter', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    byId('search-results').querySelector('button')?.focus();
  }
});
search.addEventListener('close', () => lastTrigger?.focus());
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  } else if (event.key === 'Escape' && !event.defaultPrevented && mobile.matches && !search.open && frame.classList.contains('rail-closed') === false) {
    setRail(false);
    railToggle.focus();
  }
});
byId('recent').replaceChildren(...recents.map((title) => createRecent(title)));
byId('new-chat').addEventListener('click', () => resetChat('新会话'));
for (const button of document.querySelectorAll('[data-topic]')) {
  button.addEventListener('click', () => {
    for (const project of document.querySelectorAll('[data-topic]')) {
      project.classList.toggle('current', project === button);
      project.setAttribute('aria-pressed', String(project === button));
    }
    resetChat(button.dataset.topic);
  });
}

function updateSend() {
  send.disabled = !prompt.value.trim() && !pending;
  send.textContent = pending ? '停止回复' : '发送 ↑';
}
function appendMessage(text, role) {
  const message = document.createElement('p');
  message.className = 'message ' + role;
  message.textContent = text;
  messages.append(message);
  return message;
}
prompt.addEventListener('input', updateSend);
prompt.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!pending) byId('composer').requestSubmit();
  }
});
for (const suggestion of byId('prompts').querySelectorAll('button')) {
  suggestion.addEventListener('click', () => {
    prompt.value = suggestion.textContent;
    updateSend();
    prompt.focus();
  });
}
byId('composer').addEventListener('submit', (event) => {
  event.preventDefault();
  if (pending) {
    clearTimeout(pending);
    pending = undefined;
    messages.lastElementChild.textContent = '已停止生成。';
    updateSend();
    return;
  }
  const text = prompt.value.trim();
  if (!text) return;
  byId('welcome').hidden = true;
  byId('prompts').hidden = true;
  appendMessage(text, 'user');
  const reply = appendMessage('正在整理…', 'assistant');
  prompt.value = '';
  pending = setTimeout(() => {
    reply.textContent = responses[mode];
    pending = undefined;
    updateSend();
    notify('回复已完成');
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 80 : 900);
  updateSend();
});

byId('theme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  byId('theme').setAttribute('aria-pressed', String(dark));
});
