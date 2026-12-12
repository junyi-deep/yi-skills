import { applyPreferences, getPreferences, historyKey, savePreferences, writeLocal } from '../../preferences.js';

const settings = getPreferences();
const status = document.getElementById('status');
const confirm = document.getElementById('confirm');
applyPreferences();
for (const name of ['theme', 'motion']) {
  const control = document.getElementById(name);
  control.value = settings[name];
  control.addEventListener('change', () => {
    settings[name] = control.value;
    const saved = savePreferences(settings);
    applyPreferences();
    status.textContent = saved ? '设置已保存' : '当前浏览器无法保存设置';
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
