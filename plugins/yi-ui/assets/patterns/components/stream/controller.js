export function mount(root) {
  const feed = root.querySelector('.scroll')
  const [add, jump] = root.querySelectorAll('button')
  let count = 0
  const atBottom = () => feed.scrollHeight - feed.scrollTop - feed.clientHeight < 3
  function follow() {
    feed.scrollTop = feed.scrollHeight
    jump.hidden = true
  }
  add.onclick = () => {
    const pinned = atBottom()
    const paragraph = document.createElement('p')
    paragraph.textContent = '第 ' + ++count + ' 条回复 · 已核对任务 ' + count
    feed.append(paragraph)
    if (pinned) follow()
    else jump.hidden = false
  }
  jump.onclick = follow
  feed.onscroll = () => {
    jump.hidden = atBottom()
  }
  for (let index = 0; index < 12; index++) add.click()
}
