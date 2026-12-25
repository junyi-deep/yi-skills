export function move(event: KeyboardEvent) {
  if (event.isComposing) return
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('#history-results button'))
  const index = buttons.findIndex((x) => x === document.activeElement)
  if (index < 0 && event.key !== 'ArrowDown') return
  const target = (
    { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: buttons.length - 1 } as Record<
      string,
      number
    >
  )[event.key]
  if (target === undefined) return
  event.preventDefault()
  if (target < 0) document.getElementById('history-query')?.focus()
  else buttons[Math.min(buttons.length - 1, target)]?.focus()
}
