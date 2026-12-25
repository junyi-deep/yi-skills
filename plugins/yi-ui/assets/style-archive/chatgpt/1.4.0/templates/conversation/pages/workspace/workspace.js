import { mountChoice } from '../../components/choice-menu/controller.js'
import { mountModeSwitch } from '../../components/mode-switch/controller.js'
import { applyPreferences, historyKey, readLocal, writeLocal } from '../../preferences.js'
import { getMode, isMode, simulateReply } from '../../replies.js'
export function mount() {
  const abort = new AbortController()
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal })
  const waiting = '正在准备回复…'

  const $ = (id) => document.getElementById(id)
  applyPreferences()
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyPreferences, {
    signal: abort.signal,
  })
  let review = 'diagnose'
  mountChoice('review', review, (value) => {
    review = value
    return true
  })
  const mobile = matchMedia('(max-width: 740px)')
  const sidebarButton = $('toggle-sidebar')
  const composer = $('composer')
  const thread = $('thread')
  const list = $('history')
  const finder = $('finder')
  const query = $('query')
  let sessions = readLocal(historyKey, [])
  sessions = Array.isArray(sessions)
    ? sessions.filter(
        (item) =>
          item &&
          isMode(item.mode) &&
          typeof item.title === 'string' &&
          Array.isArray(item.messages) &&
          item.messages.every(
            (message) =>
              ['user', 'assistant'].includes(message?.role) && typeof message.text === 'string',
          ),
      )
    : []
  let mode = 'chat'
  let current
  let stopReply
  let searchOrigin

  function toggleSidebar(visible) {
    $('shell').classList.toggle('closed', !visible)
    $('shell').classList.toggle('open', visible)
    sidebarButton.setAttribute('aria-expanded', String(visible))
    sidebarButton.dataset.tip = visible ? '收起侧栏' : '展开侧栏'
    $('sidebar').inert = !visible
    document.querySelector('.scrim').hidden = !(mobile.matches && visible)
    $('work-area').inert =
      $('modes').inert =
      document.querySelector('yi-usage').inert =
        mobile.matches && visible
  }
  toggleSidebar(!mobile.matches)
  mobile.addEventListener('change', () => toggleSidebar(!mobile.matches))
  sidebarButton.addEventListener('click', () =>
    toggleSidebar(sidebarButton.getAttribute('aria-expanded') !== 'true'),
  )

  function captureHistory() {
    return writeLocal(historyKey, sessions)
  }

  function createMessage(message) {
    const article = document.createElement('article')
    article.className = 'message ' + message.role
    article.hidden = message.role === 'assistant' && message.text === waiting
    const title = document.createElement('h2')
    title.textContent = message.role === 'user' ? '你的任务' : '示例回复'
    const body = document.createElement('p')
    body.textContent = message.text
    article.append(title, body)
    if (message.role === 'assistant' && message.text && !article.hidden) {
      const copy = document.createElement('button')
      copy.type = 'button'
      copy.className = 'quiet'
      copy.setAttribute('aria-label', '复制回复')
      copy.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#yi-icon-copy"/></svg>'
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(message.text)
          const mark = copy.querySelector('use')
          mark.setAttribute('href', '#yi-icon-check')
          composer.setStatus('success', '回复已复制')
          setTimeout(() => mark.setAttribute('href', '#yi-icon-copy'), 1400)
        } catch {
          composer.setStatus('error', '复制不可用，可选中文本后手动复制。')
        }
      })
      article.append(copy)
    }
    return article
  }

  function draw(refreshThread = true) {
    const hasMessages = Boolean(current?.messages.length)
    $('stage').classList.toggle('has-thread', hasMessages)
    $('start').hidden = hasMessages
    $('tasks').hidden = hasMessages
    if (refreshThread) thread.replaceChildren(...(current?.messages ?? []).map(createMessage))
    thread.setAttribute('aria-busy', String(Boolean(stopReply)))
    renderHistory(list, sessions)
  }

  const drafts = new Map()
  function setMode(next, fresh = false) {
    if (!isMode(next)) return
    if (fresh || next !== mode) window.scrollTo(0, 0)
    if (fresh && !current) drafts.delete(mode)
    else drafts.set(current?.id ?? mode, composer.snapshot())
    if (stopReply) stopReply()
    mode = next
    current = undefined
    $('work-area').classList.toggle('with-context', mode !== 'chat')
    const context = $('mode-context')
    context.hidden = mode === 'chat'
    if (!context.hidden && !reduced()) {
      context.getAnimations().forEach((animation) => animation.cancel())
      context.animate(
        [
          { opacity: 0.28, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        parseFloat(getComputedStyle(context).getPropertyValue('--yi-motion-base')),
      )
    }
    $('plan').hidden = mode !== 'work'
    if (fresh && mode === 'work') {
      for (const check of checks) check.checked = false
      $('plan').dispatchEvent(new Event('change'))
    }
    $('snippet').hidden = mode !== 'code'
    const view = getMode(mode)
    $('stage-title').textContent = view.title
    $('stage-detail').textContent = view.detail
    $('tasks').replaceChildren(
      ...view.tasks.map((label, index) => {
        const button = document.createElement('button')
        const icon = {
          chat: ['chat', 'book', 'list'],
          work: ['search', 'list', 'write'],
          code: ['code', 'layers', 'check'],
        }[mode][index]
        button.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#yi-icon-${icon}"/></svg>`
        button.append(label)
        button.type = 'button'
        button.addEventListener('click', () => composer.setPrompt(label))
        return button
      }),
    )
    modeSwitch.select(mode)
    composer.restore(drafts.get(mode))
    composer.input.placeholder = {
      chat: '有问题，尽管问',
      code: '粘贴报错或描述预期行为',
      work: '写下目标、材料和期限',
    }[mode]
    composer.setStatus()
    draw()
  }

  const modeSwitch = mountModeSwitch($('modes'), (next) => {
    if (mode !== next) setMode(next)
  })
  modeSwitch.connect()
  setMode('chat')

  const checks = [...$('plan').querySelectorAll('input')]
  $('plan').addEventListener('change', () => {
    updateProgress()
    if (current) {
      current.plan = checks.map((input) => input.checked)
      if (!stopReply && !captureHistory()) composer.setStatus('error', '未能保存任务进度，仅本页可见')
    }
  })
  function updateProgress() {
    const count = checks.filter((input) => input.checked).length
    const message = `已完成 ${count} / ${checks.length} 项`
    $('plan-count').textContent = `${count}/${checks.length}`
    $('plan-count').parentElement.title = message
    $('plan-progress').textContent = message
  }
  $('use-snippet').addEventListener('click', () =>
    composer.setPrompt($('snippet').querySelector('code').textContent),
  )

  function historyButton(session, fromFinder) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'history-link'
    button.dataset.tip = '打开历史任务：' + session.title
    const title = document.createElement('span')
    title.textContent = session.title
    const type = document.createElement('small')
    const term = query.value.trim()
    const sample =
      fromFinder &&
      (term
        ? (session.messages.find((message) => message.text.includes(term)) ?? session.messages.at(-1))
        : session.messages.at(-1))
    const start = sample && term ? Math.max(0, sample.text.indexOf(term) - 8) : 0
    type.textContent =
      getMode(session.mode).name +
      (fromFinder && sample ? ' · ' + (start ? '…' : '') + sample.text.slice(start, start + 90) : '')
    if (current?.id === session.id) button.setAttribute('aria-current', 'true')
    button.append(title, type)
    button.addEventListener('click', () => {
      if (fromFinder) {
        searchOrigin = composer.input
        finder.close()
      }
      setMode(session.mode)
      composer.restore(drafts.get(session.id))
      current = session
      if (mode === 'work') {
        checks.forEach((check, index) => {
          check.checked = Boolean(session.plan?.[index])
        })
        updateProgress()
      }
      thread.getAnimations().forEach((animation) => animation.cancel())
      if (!reduced())
        thread.animate(
          [
            { opacity: 0.35, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          parseFloat(getComputedStyle(thread).getPropertyValue('--yi-motion-message')),
        )
      if (mobile.matches) toggleSidebar(false)
      draw()
      composer.input.focus()
    })
    return button
  }

  function renderHistory(target, matches, fromFinder = false) {
    const fragment = document.createDocumentFragment()
    const today = new Date().setHours(0, 0, 0, 0)
    let previous
    for (const session of matches) {
      const group = session.updated >= today ? '今天' : '更早'
      if (group !== previous && fromFinder) {
        const label = document.createElement('h3')
        label.textContent = group
        fragment.append(label)
      }
      previous = group
      fragment.append(historyButton(session, fromFinder))
    }
    target.replaceChildren(fragment)
    if (!matches.length) {
      const empty = document.createElement('p')
      empty.className = 'muted'
      empty.textContent = fromFinder && sessions.length ? '没有匹配的任务。' : '首个任务将在这里显示。'
      target.append(empty)
    }
  }
  function search() {
    renderHistory(
      $('results'),
      sessions.filter(
        (item) =>
          item.title.includes(query.value.trim()) ||
          item.messages.some((message) => message.text.includes(query.value.trim())),
      ),
      true,
    )
  }
  function openFinder() {
    if (finder.open) return
    searchOrigin = document.activeElement
    query.value = ''
    search()
    finder.showModal()
  }
  $('open-search').addEventListener('click', openFinder)
  finder.addEventListener('close', () => searchOrigin?.focus())
  document.querySelector('.clear-search').addEventListener('click', () => {
    const input = query
    input.value = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.focus()
  })
  query.addEventListener('input', search)
  query.addEventListener('keydown', (event) => {
    if (!event.isComposing && event.key === 'ArrowDown') {
      event.preventDefault()
      $('results').querySelector('button')?.focus()
    }
  })
  listen(document, 'keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openFinder()
    } else if (
      event.key === 'Escape' &&
      mobile.matches &&
      !finder.open &&
      !event.defaultPrevented &&
      sidebarButton.getAttribute('aria-expanded') === 'true'
    ) {
      toggleSidebar(false)
      sidebarButton.focus()
    }
  })
  $('new').addEventListener('click', () => {
    setMode(mode, true)
    if (mobile.matches) toggleSidebar(false)
    composer.input.focus()
  })

  composer.addEventListener('request-send', ({ detail: { prompt, files } }) => {
    drafts.delete(current?.id ?? mode)
    const title = (prompt || files[0]).replace(/\s+/g, ' ').slice(0, 46)
    if (!current) {
      current = { id: crypto.randomUUID(), title, mode, messages: [] }
    }
    if (mode === 'work') current.plan = checks.map((input) => input.checked)
    current.updated = Date.now()
    sessions = [current, ...sessions.filter((session) => session !== current)]
    const input = files.length ? (prompt + '\n附件：' + files.join('、')).trim() : prompt
    current.messages.push({ role: 'user', text: input })
    const reply = { role: 'assistant', text: waiting }
    current.messages.push(reply)
    composer.setBusy(true)
    composer.setStatus('loading', '正在生成本地示例回复')
    function finish(state, message) {
      stopReply = undefined
      composer.setBusy(false)
      if (!captureHistory()) {
        state = 'error'
        message += '。历史保存失败，仅本页可见'
      }
      thread.lastElementChild.replaceWith(createMessage(reply))
      draw(false)
      composer.setStatus(state, message)
    }
    const cancel = simulateReply({
      mode,
      files,
      review,
      update(text) {
        reply.text = text
        const article = thread.lastElementChild
        article.querySelector('p').textContent = text
        article.hidden = false
      },
      done() {
        finish('success', '回复已完成')
      },
    })
    stopReply = () => {
      cancel()
      reply.text = reply.text === waiting ? '已停止回复。' : reply.text + '\n已停止回复。'
      finish('stopped', '已停止回复')
    }
    thread.append(createMessage(current.messages.at(-2)), createMessage(reply))
    draw(false)
    thread.lastElementChild.previousElementSibling.scrollIntoView({ block: 'center' })
  })
  composer.addEventListener('request-stop', () => stopReply?.())

  function reduced() {
    return (
      document.documentElement.dataset.motion === 'reduce' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }
  const scrim = document.querySelector('.scrim')
  scrim.addEventListener('click', () => {
    sidebarButton.click()
    sidebarButton.focus()
  })
  sidebarButton.addEventListener('click', () => {
    if (!scrim.hidden) document.getElementById('new').focus()
  })
  document.querySelector('kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform)
    ? '⌘ K'
    : 'Ctrl K'
  const results = document.getElementById('results')
  results.addEventListener('keydown', (event) => {
    if (event.isComposing) return
    const rows = [...results.querySelectorAll('button')]
    const index = rows.indexOf(document.activeElement)
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    ;(next < 0 ? document.getElementById('query') : rows[Math.min(next, rows.length - 1)]).focus()
  })
  finder.addEventListener('click', (event) => {
    const box = finder.getBoundingClientRect()
    if (
      event.target === finder &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom)
    )
      finder.close()
  })
  return () => abort.abort()
}
