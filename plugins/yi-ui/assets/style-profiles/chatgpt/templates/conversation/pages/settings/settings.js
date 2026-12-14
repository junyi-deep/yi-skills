import { mountStatus } from '../../components/status/index.js';
import { mountChoice } from '../../components/choice-menu/index.js';
import { applyPreferences, getPreferences, historyKey, savePreferences, writeLocal } from '../../preferences.js';

const settings = getPreferences();
const status = mountStatus(document.getElementById('status'));
const confirm = document.getElementById('confirm');
applyPreferences();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPreferences);
for (const name of ['theme', 'motion']) {
  mountChoice(name, settings[name], value => {
    settings[name] = value;
    if (!savePreferences(settings)) {
      Object.assign(settings, getPreferences());
      status('error', '当前浏览器无法保存设置，已保留原设置');
      return false;
    }
    applyPreferences();
    status('success', '设置已保存');
    return true;
  });
}
document.getElementById('clear').addEventListener('click', () => {
  confirm.returnValue = '';
  confirm.showModal();
});
confirm.addEventListener('close', () => {
  if (confirm.returnValue === 'clear') {
    const cleared = writeLocal(historyKey, []);
    status(cleared ? 'success' : 'error', cleared ? '本地历史已清除' : '无法清除本地历史，请重试');
  }
});
