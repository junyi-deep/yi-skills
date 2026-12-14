import '../../components/composer/index.js';
import { applyPreferences } from '../../preferences.js';
import { simulateReply } from '../../replies.js';

applyPreferences();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyPreferences);
const composer = document.getElementById('composer');
const response = document.getElementById('response');
const status = document.getElementById('status');
let cancel;

function finish(message) {
  cancel = undefined;
  composer.setBusy(false);
  status.textContent = message;
}

composer.addEventListener('request-send', ({ detail }) => {
  response.textContent = '';
  status.textContent = '正在生成本地示例回复';
  composer.setBusy(true);
  cancel = simulateReply({
    mode: 'chat', files: detail.files,
    update(text) { response.textContent = text; },
    done() { finish('回复已完成'); },
  });
});
composer.addEventListener('request-stop', () => {
  if (cancel) cancel();
  finish('已停止回复');
});
