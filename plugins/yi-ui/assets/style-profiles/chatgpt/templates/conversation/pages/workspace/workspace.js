import '../../components/composer/index.js';
import { mountModeSwitch } from '../../components/mode-switch/index.js';
import { applyPreferences, historyKey, readLocal, writeLocal } from '../../preferences.js';
import { getMode, isMode, simulateReply } from '../../replies.js';

const $ = (id) => document.getElementById(id);
applyPreferences();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPreferences);
const mobile = matchMedia('(max-width: 740px)');
const sidebarButton = $('toggle-sidebar');
const composer = $('composer');
const thread = $('thread');
const list = $('history');
const finder = $('finder');
const query = $('query');
let sessions = readLocal(historyKey, []);
if (!Array.isArray(sessions)) sessions = [];
let mode = 'chat';
let current;
let stopReply;
let searchOrigin;

function toggleSidebar(visible) {
  $('shell').classList.toggle('closed', !visible);
  $('shell').classList.toggle('open', visible);
  sidebarButton.setAttribute('aria-expanded', String(visible));
  $('sidebar').inert = !visible;
}
toggleSidebar(!mobile.matches);
mobile.addEventListener('change', () => toggleSidebar(!mobile.matches));
sidebarButton.addEventListener('click', () => toggleSidebar(sidebarButton.getAttribute('aria-expanded') !== 'true'));

function captureHistory() { writeLocal(historyKey, sessions); }
function announce(message) { $('status').textContent = message; }

function createMessage(message) {
  const article = document.createElement('article');
  article.className = 'message ' + message.role;
  const title = document.createElement('h2');
  title.textContent = message.role === 'user' ? '你的任务' : '示例回复';
  const body = document.createElement('p');
  body.textContent = message.text;
  article.append(title, body);
  if (message.role === 'assistant' && message.text && message.text !== '正在准备回复…') {
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'quiet';
    copy.textContent = '复制回复';
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(message.text); announce('回复已复制'); }
      catch { announce('复制不可用，可选中文本后手动复制。'); }
    });
    article.append(copy);
  }
  return article;
}

function draw() {
  const hasMessages = Boolean(current?.messages.length);
  $('stage').classList.toggle('has-thread', hasMessages);
  $('start').hidden = hasMessages;
  $('tasks').hidden = hasMessages;
  thread.replaceChildren(...(current?.messages ?? []).map(createMessage));
  thread.setAttribute('aria-busy', String(Boolean(stopReply)));
  renderHistory(list, sessions);
}

function setMode(next) {
  if (!isMode(next)) return;
  if (stopReply) stopReply();
  mode = next;
  current = undefined;
  $('work-area').classList.toggle('with-context', mode !== 'chat');
  $('mode-context').hidden = mode === 'chat';
  $('plan').hidden = mode !== 'work';
  $('snippet').hidden = mode !== 'code';
  const view = getMode(mode);
  $('stage-title').textContent = view.title;
  $('stage-detail').textContent = view.detail;
  $('tasks').replaceChildren(...view.tasks.map((label) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.type = 'button';
    button.addEventListener('click', () => composer.setPrompt(label));
    return button;
  }));
  modeSwitch.select(mode);
  composer.reset();
  announce('');
  draw();
}

const modeSwitch = mountModeSwitch($('modes'), setMode);
modeSwitch.connect();
setMode('chat');

const checks = [...$('plan').querySelectorAll('input')];
$('plan').addEventListener('change', () => {
  $('plan-progress').textContent = '已完成 ' + checks.filter((input) => input.checked).length + ' / ' + checks.length + ' 项';
});
$('use-snippet').addEventListener('click', () => composer.setPrompt($('snippet').querySelector('code').textContent));

function historyButton(session, fromFinder) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'history-link';
  const title = document.createElement('span');
  title.textContent = session.title;
  const type = document.createElement('small');
  type.textContent = getMode(session.mode).name;
  if (current?.id === session.id) button.setAttribute('aria-current', 'true');
  button.append(title, type);
  button.addEventListener('click', () => {
    if (fromFinder) { searchOrigin = composer.input; finder.close(); }
    setMode(session.mode);
    current = session;
    if (mobile.matches) toggleSidebar(false);
    draw();
    composer.input.focus();
  });
  return button;
}

function renderHistory(target, matches, fromFinder = false) {
  target.replaceChildren(...matches.map((session) => historyButton(session, fromFinder)));
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'muted';
    empty.textContent = fromFinder ? '没有匹配的任务。' : '首个任务将在这里显示。';
    target.append(empty);
  }
}
function search() { renderHistory($('results'), sessions.filter((item) => item.title.includes(query.value.trim())), true); }
function openFinder() {
  if (finder.open) return;
  searchOrigin = document.activeElement;
  query.value = '';
  search();
  finder.showModal();
}
$('open-search').addEventListener('click', openFinder);
finder.addEventListener('close', () => searchOrigin?.focus());
query.addEventListener('input', search);
query.addEventListener('keydown', (event) => {
  if (!event.isComposing && event.key === 'ArrowDown') {
    event.preventDefault();
    $('results').querySelector('button')?.focus();
  }
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openFinder();
  } else if (event.key === 'Escape' && mobile.matches && !finder.open && !event.defaultPrevented && sidebarButton.getAttribute('aria-expanded') === 'true') {
    toggleSidebar(false);
    sidebarButton.focus();
  }
});
$('new').addEventListener('click', () => {
  setMode(mode);
  if (mobile.matches) toggleSidebar(false);
  composer.input.focus();
});

composer.addEventListener('request-send', ({ detail: { prompt, files } }) => {
  const title = (prompt || files[0]).replace(/\s+/g, ' ').slice(0, 46);
  if (!current) {
    current = { id: crypto.randomUUID(), title, mode, messages: [] };
    sessions.unshift(current);
  }
  const input = files.length ? (prompt + '\n附件：' + files.join('、')).trim() : prompt;
  current.messages.push({ role: 'user', text: input });
  const reply = { role: 'assistant', text: '正在准备回复…' };
  current.messages.push(reply);
  composer.setBusy(true);
  announce('正在生成本地示例回复');
  function finish(message) {
    stopReply = undefined;
    composer.setBusy(false);
    captureHistory();
    draw();
    announce(message);
  }
  const cancel = simulateReply({
    mode, files,
    update(text) {
      reply.text = text;
      thread.lastElementChild.querySelector('p').textContent = text;
    },
    done() { finish('回复已完成'); },
  });
  stopReply = () => {
    cancel();
    reply.text = reply.text === '正在准备回复…' ? '已停止回复。' : reply.text + '\n已停止回复。';
    finish('已停止回复');
  };
  draw();
});
composer.addEventListener('request-stop', () => stopReply?.());
