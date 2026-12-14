import { mountChoice } from '../../components/choice-menu/index.js';
import { applyPreferences, getPreferences, historyKey, savePreferences, writeLocal } from '../../preferences.js';

const settings = getPreferences();
const status = document.getElementById('status');
const confirm = document.getElementById('confirm');
applyPreferences();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPreferences);
for (const name of ['theme', 'motion']) {
  mountChoice(name, settings[name], value => {
    settings[name] = value;
    if (!savePreferences(settings)) {
      Object.assign(settings, getPreferences());
      status.textContent = '当前浏览器无法保存设置';
      return false;
    }
    applyPreferences();
    status.textContent = '设置已保存';
    return true;
  });
}
document.getElementById('clear').addEventListener('click', () => {
  confirm.returnValue = '';
  confirm.showModal();
});
confirm.addEventListener('close', () => {
  if (confirm.returnValue === 'clear') {
    status.textContent = writeLocal(historyKey, []) ? '本地历史已清除' : '无法清除本地历史';
  }
});
