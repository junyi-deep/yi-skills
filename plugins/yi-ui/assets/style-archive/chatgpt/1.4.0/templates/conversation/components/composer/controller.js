import { mountStatus } from '../status/controller.js'
export function register() {
  class YiComposer extends HTMLElement {
    #files = []
    #busy = false

    connectedCallback() {
      if (this.resize) return this.resize.observe(this)
      this.input = this.querySelector('textarea')
      this.send = this.querySelector('.compose-send')
      this.setStatus = mountStatus(this.querySelector('.compact-status'))
      const picker = this.querySelector('input[type="file"]')
      const form = this.querySelector('form')
      this.resize = new ResizeObserver(() => this.#resize())
      this.resize.observe(this)
      this.querySelector('.attach').addEventListener('click', () => picker.click())
      picker.addEventListener('change', () => {
        this.#files.push(
          ...Array.from(picker.files, (file) => file.name).filter((name) => !this.#files.includes(name)),
        )
        picker.value = ''
        this.#drawFiles()
      })
      this.input.addEventListener('input', () => this.#refresh())
      this.input.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
        event.preventDefault()
        if (!this.#busy) form.requestSubmit()
      })
      form.addEventListener('submit', (event) => {
        event.preventDefault()
        if (this.#busy) {
          this.dispatchEvent(new Event('request-stop'))
          return
        }
        const prompt = this.input.value.trim()
        if (!prompt && !this.#files.length) return
        const files = this.#files.slice()
        this.reset()
        this.dispatchEvent(new CustomEvent('request-send', { detail: { prompt, files } }))
      })
    }

    disconnectedCallback() {
      this.resize.disconnect()
    }

    #resize() {
      const form = this.querySelector('form')
      const forced = this.#files.length > 0 || this.input.value.includes('\n')
      // 始终按紧凑布局测量折行，避免工具栏换行后反复改变可用宽度。
      form.classList.toggle('expanded', forced)
      if (!forced && this.input.scrollHeight > 40) form.classList.add('expanded')
    }

    #refresh() {
      this.#resize()
      this.send.disabled = !this.#busy && !this.input.value.trim() && !this.#files.length
      this.send.dataset.tip = this.#busy
        ? '停止回复'
        : this.send.disabled
          ? '输入任务或添加附件后发送'
          : '发送（回车）'
      this.send.setAttribute('aria-label', this.#busy ? '停止回复' : '发送')
      this.send.querySelector('use').setAttribute('href', '#yi-icon-' + (this.#busy ? 'stop' : 'arrow'))
    }

    #drawFiles() {
      const attachments = this.querySelector('.attachments')
      attachments.replaceChildren(
        ...this.#files.map((name) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.className = 'attachment'
          button.textContent = name + ' ×'
          button.setAttribute('aria-label', '移除附件 ' + name)
          button.dataset.tip = '移除附件'
          button.addEventListener('click', () => {
            this.#files = this.#files.filter((item) => item !== name)
            this.#drawFiles()
            this.querySelector('.attach').focus()
          })
          return button
        }),
      )
      this.#refresh()
    }

    snapshot() {
      return { text: this.input.value, files: this.#files.slice() }
    }
    restore({ text = '', files = [] } = {}) {
      this.input.value = text
      this.#files = files.slice()
      this.#drawFiles()
    }
    setBusy(value) {
      this.#busy = value
      this.#refresh()
    }
    setPrompt(value) {
      this.input.value = value
      this.#refresh()
      this.input.focus()
    }
    reset() {
      this.input.value = ''
      this.#files = []
      this.#drawFiles()
    }
  }
  if (!customElements.get('yi-composer')) customElements.define('yi-composer', YiComposer)
}
