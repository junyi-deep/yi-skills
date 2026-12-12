let nextComposerId = 0;

class YiComposer extends HTMLElement {
  #files = [];
  #busy = false;

  connectedCallback() {
    if (this.firstElementChild) return;
    const inputId = 'chat-prompt-' + ++nextComposerId;
    this.innerHTML = `<form class="compose">
      <label class="sr-only" for="${inputId}">输入任务</label>
      <textarea id="${inputId}" rows="2" placeholder="描述你想处理的任务…"></textarea>
      <div class="attachments" aria-label="已添加的附件"></div>
      <div class="compose-bar">
        <input class="sr-only" tabindex="-1" type="file" multiple aria-label="选择附件">
        <button type="button" class="quiet attach" aria-label="添加附件">＋ 添加附件</button>
        <span class="compose-hint">回车发送</span>
        <button type="submit" class="compose-send" disabled>发送 ↑</button>
      </div>
    </form>`;
    this.input = this.querySelector('textarea');
    this.send = this.querySelector('.compose-send');
    const picker = this.querySelector('input[type="file"]');
    const form = this.querySelector('form');
    this.querySelector('.attach').addEventListener('click', () => picker.click());
    picker.addEventListener('change', () => {
      this.#files.push(...Array.from(picker.files, (file) => file.name).filter((name) => !this.#files.includes(name)));
      picker.value = '';
      this.#drawFiles();
    });
    this.input.addEventListener('input', () => this.#refresh());
    this.input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
      event.preventDefault();
      if (!this.#busy) form.requestSubmit();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (this.#busy) {
        this.dispatchEvent(new Event('request-stop'));
        return;
      }
      const prompt = this.input.value.trim();
      if (!prompt && !this.#files.length) return;
      const files = this.#files.slice();
      this.reset();
      this.dispatchEvent(new CustomEvent('request-send', { detail: { prompt, files } }));
    });
  }

  #refresh() {
    this.send.disabled = !this.#busy && !this.input.value.trim() && !this.#files.length;
    this.send.textContent = this.#busy ? '停止回复' : '发送 ↑';
  }

  #drawFiles() {
    const attachments = this.querySelector('.attachments');
    attachments.replaceChildren(...this.#files.map((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'attachment';
      button.textContent = name + ' ×';
      button.setAttribute('aria-label', '移除附件 ' + name);
      button.addEventListener('click', () => {
        this.#files = this.#files.filter((item) => item !== name);
        this.#drawFiles();
        this.querySelector('.attach').focus();
      });
      return button;
    }));
    this.#refresh();
  }

  setBusy(value) { this.#busy = value; this.#refresh(); }
  setPrompt(value) { this.input.value = value; this.#refresh(); this.input.focus(); }
  reset() { this.input.value = ''; this.#files = []; this.#drawFiles(); }
}
if (!customElements.get('yi-composer')) customElements.define('yi-composer', YiComposer);
