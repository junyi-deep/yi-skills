import { applyPreferences } from '../../preferences.js'
import { simulateReply } from '../../replies.js'
export function mount() {
  const abort = new AbortController()
  applyPreferences()
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPreferences, {
    signal: abort.signal,
  })
  const composer = document.getElementById('composer')
  const response = document.getElementById('response')
  let cancel

  function finish(state, message) {
    cancel = undefined
    composer.setBusy(false)
    composer.setStatus(state, message)
  }

  composer.addEventListener('request-send', ({ detail }) => {
    response.textContent = ''
    composer.setStatus('loading', '正在生成本地示例回复')
    composer.setBusy(true)
    cancel = simulateReply({
      mode: 'chat',
      files: detail.files,
      update(text) {
        response.textContent = text
      },
      done() {
        finish('success', '回复已完成')
      },
    })
  })
  composer.addEventListener('request-stop', () => {
    if (cancel) cancel()
    finish('stopped', '已停止回复')
  })
  return () => abort.abort()
}
