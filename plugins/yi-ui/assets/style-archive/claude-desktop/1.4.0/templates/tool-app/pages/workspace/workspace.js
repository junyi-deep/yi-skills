import { mountOptionMenu } from '../../components/option-menu/controller.js'
import { mountStatus } from '../../components/feedback/controller.js'
export function mount() {
  const abort = new AbortController()
  const listen = (target, type, handler) =>
    target.addEventListener(type, handler, { signal: abort.signal })
  const byId = (id) => document.getElementById(id)
  const frame = byId('frame')
  const railToggle = byId('rail-toggle')
  const mobile = matchMedia('(max-width: 720px)')
  const prompt = byId('prompt')
  const send = byId('send')
  const messages = byId('messages')
  const search = byId('search-dialog')
  const searchInput = byId('search-input')
  const notify = mountStatus(byId('feedback'))
  const recents = [
    ['项目文档初稿', '把会议结论按背景、范围和验收标准写成草稿。'],
    ['本周待跟进事项', '周三前确认打样时间，周五收集试用反馈。'],
    ['界面评审笔记', '检查窄屏侧栏、键盘顺序和搜索返回位置。'],
  ].map(([title, text]) => ({ title, messages: [{ text, role: 'assistant' }] }))
  let active
  const responses = {
    balanced:
      '先按目标、现状和下一步整理。把已知事实与待确认问题分别记录，再选择一个可以独立完成的小步骤。',
    brief: '建议先写清目标，再列出一件现在能做的事。',
    detailed:
      '先明确这项工作的目标和交付物。接下来核对已有材料、缺失信息与可能的约束。把任务拆成小步，为每一步标出负责人和完成条件。',
  }
  let mode = 'balanced'
  let pending
  let lastTrigger

  function setRail(open) {
    frame.classList.toggle('rail-closed', !open)
    frame.classList.toggle('rail-open', open)
    railToggle.setAttribute('aria-expanded', String(open))
    railToggle.dataset.tip = open ? '收起侧栏' : '展开侧栏'
    byId('rail').inert = !open
    document.querySelector('.scrim').hidden = !(mobile.matches && open)
    document.querySelector('.workbench').inert = mobile.matches && open
  }
  setRail(!mobile.matches)
  mobile.addEventListener('change', () => setRail(!mobile.matches))
  railToggle.addEventListener('click', () =>
    setRail(railToggle.getAttribute('aria-expanded') !== 'true'),
  )
  mountOptionMenu(byId('mode-trigger'), byId('mode-menu'), (value, label) => {
    mode = value
    byId('mode-label').textContent = label
    if (!pending) notify('changed', '已切换回复方式：' + label)
  })

  function resetChat(title, focusInput = true) {
    notify()
    if (pending) active.messages.at(-1).text = '已停止生成。'
    active = undefined
    clearTimeout(pending)
    pending = undefined
    byId('crumb').textContent = title
    byId('topic-title').textContent = title === '编辑工作台' ? '今天想写点什么？' : title
    renderRecents()
    byId('welcome').hidden = false
    byId('prompts').hidden = false
    messages.getAnimations().forEach((animation) => animation.cancel())
    messages.replaceChildren()
    prompt.value = ''
    updateSend()
    if (mobile.matches) setRail(false)
    if (focusInput) prompt.focus()
  }

  function renderRecents() {
    byId('recent').replaceChildren(...recents.map((item) => createRecent(item)))
  }
  function createRecent(item, closeSearch = false) {
    const { title } = item
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'item'
    button.dataset.tip = '打开历史会话：' + title
    const name = document.createElement('span')
    name.textContent = title
    button.append(name)
    if (active === item) button.setAttribute('aria-current', 'true')
    if (closeSearch) {
      const preview = document.createElement('small')
      const text = searchInput.value.trim()
      const match =
        (text && item.messages.find((part) => part.text.includes(text))) || item.messages.at(-1)
      const start = Math.max(0, match.text.indexOf(text) - 8)
      preview.textContent = (start ? '…' : '') + match.text.slice(start, start + 90)
      button.append(preview)
    }
    button.addEventListener('click', () => {
      if (closeSearch) {
        lastTrigger = prompt
        search.close()
      }
      resetChat(title)
      active = item
      byId('prompts').hidden = true
      for (const part of item.messages) appendMessage(part.text, part.role, false)
      if (!reduced())
        messages.animate(
          [
            { opacity: 0.3, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          parseFloat(getComputedStyle(messages).getPropertyValue('--yi-motion-message')),
        )
      renderRecents()
    })
    return button
  }

  function renderSearch() {
    const matches = recents.filter(({ title, messages }) =>
      [title, ...messages.map((part) => part.text)].some((text) =>
        text.includes(searchInput.value.trim()),
      ),
    )
    byId('search-results').replaceChildren(...matches.map((item) => createRecent(item, true)))
    if (!matches.length) byId('search-results').textContent = '没有匹配的会话。'
  }

  function openSearch() {
    if (search.open) return
    lastTrigger = document.activeElement
    searchInput.value = ''
    renderSearch()
    search.showModal()
  }
  byId('search').addEventListener('click', openSearch)
  document.querySelector('.clear-search').addEventListener('click', () => {
    const input = searchInput
    input.value = ''
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.focus()
  })
  searchInput.addEventListener('input', renderSearch)
  searchInput.addEventListener('keydown', (event) => {
    if (!event.isComposing && ['Enter', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      byId('search-results').querySelector('button')?.focus()
    }
  })
  search.addEventListener('close', () => lastTrigger?.focus())
  listen(document, 'keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openSearch()
    } else if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      mobile.matches &&
      !search.open &&
      frame.classList.contains('rail-closed') === false
    ) {
      setRail(false)
      railToggle.focus()
    }
  })
  renderRecents()
  byId('new-chat').addEventListener('click', () => resetChat('新会话'))
  for (const button of document.querySelectorAll('[data-topic]')) {
    button.addEventListener('click', () => {
      for (const project of document.querySelectorAll('[data-topic]')) {
        project.classList.toggle('current', project === button)
        project.setAttribute('aria-pressed', String(project === button))
      }
      resetChat(button.dataset.topic)
    })
  }

  function updateSend() {
    send.disabled = !prompt.value.trim() && !pending
    send.dataset.tip = pending ? '停止回复' : send.disabled ? '输入消息后发送' : '发送（回车）'
    send.setAttribute('aria-label', pending ? '停止回复' : '发送')
    send.querySelector('use').setAttribute('href', '#yi-icon-' + (pending ? 'stop' : 'arrow'))
  }
  function appendMessage(text, role, fresh = true) {
    const message = document.createElement('p')
    message.className = 'message ' + role
    message.classList.toggle('fresh', fresh)
    message.textContent = text
    messages.append(message)
    return message
  }
  prompt.addEventListener('input', updateSend)
  prompt.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault()
      if (!pending) byId('composer').requestSubmit()
    }
  })
  for (const suggestion of byId('prompts').querySelectorAll('button')) {
    suggestion.addEventListener('click', () => {
      prompt.value = suggestion.textContent
      updateSend()
      prompt.focus()
    })
  }
  byId('composer').addEventListener('submit', (event) => {
    event.preventDefault()
    if (pending) {
      clearTimeout(pending)
      pending = undefined
      messages.lastElementChild.hidden = false
      messages.lastElementChild.textContent = active.messages.at(-1).text = '已停止生成。'
      notify('stopped', '已停止回复')
      updateSend()
      return
    }
    const text = prompt.value.trim()
    if (!text) return
    byId('welcome').hidden = true
    byId('prompts').hidden = true
    if (!active) {
      active = { title: text.slice(0, 42), messages: [] }
      recents.unshift(active)
      byId('crumb').textContent = active.title
      renderRecents()
    }
    active.messages.push({ text, role: 'user' }, { text: '', role: 'assistant' })
    appendMessage(text, 'user')
    const reply = appendMessage('', 'assistant')
    reply.hidden = true
    notify('loading', '正在整理…')
    reply.previousElementSibling.scrollIntoView({ block: 'center' })
    prompt.value = ''
    pending = setTimeout(
      () => {
        reply.hidden = false
        reply.textContent = active.messages.at(-1).text = responses[mode]
        pending = undefined
        updateSend()
        notify('success', '回复已完成')
      },
      reduced() ? 80 : 900,
    )
    updateSend()
  })

  let preferences = {}
  try {
    preferences = JSON.parse(localStorage.getItem('yi-ui-playground')) || {}
  } catch {}
  // 独立预览覆盖初始主题，保留用户在模板内继续切换的能力。
  const preview = document.documentElement.dataset.previewTheme
  if (preview) preferences.theme = preview
  const darkMode = matchMedia('(prefers-color-scheme: dark)')
  function applyTheme() {
    const dark = preferences.theme === 'dark' || (preferences.theme !== 'light' && darkMode.matches)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.motion = preferences.motion ?? 'system'
    byId('theme').setAttribute('aria-pressed', String(dark))
  }
  applyTheme()
  listen(darkMode, 'change', applyTheme)
  byId('theme').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark'
    const next = { ...preferences, theme: dark ? 'dark' : 'light' }
    try {
      localStorage.setItem('yi-ui-playground', JSON.stringify(next))
    } catch {
      notify('error', '主题保存失败，已保留原设置')
      return
    }
    preferences = next
    applyTheme()
  })

  function reduced() {
    return (
      document.documentElement.dataset.motion === 'reduce' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }
  const scrim = document.querySelector('.scrim')
  scrim.addEventListener('click', () => {
    railToggle.click()
    railToggle.focus()
  })
  railToggle.addEventListener('click', () => {
    if (!scrim.hidden) document.getElementById('new-chat').focus()
  })
  document.querySelector('kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform)
    ? '⌘ K'
    : 'Ctrl K'
  const results = document.getElementById('search-results')
  results.addEventListener('keydown', (event) => {
    if (event.isComposing) return
    const rows = [...results.querySelectorAll('button')]
    const index = rows.indexOf(document.activeElement)
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    ;(next < 0 ? document.getElementById('search-input') : rows[Math.min(next, rows.length - 1)]).focus()
  })
  search.addEventListener('click', (event) => {
    const box = search.getBoundingClientRect()
    if (
      event.target === search &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom)
    )
      search.close()
  })
  return () => abort.abort()
}
