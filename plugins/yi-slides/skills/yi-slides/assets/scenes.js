// 离页、重播、打印共用同一个可定位的场景时间轴。
function sceneLayout(name, count, beat, progress) {
  const nodes = []
  const edges = []
  const columns = Math.ceil(count / 2)
  for (let index = 0; index < count; index++) {
    const ratio = index / (count - 1)
    const angle = 2 * Math.PI * ratio - Math.PI / 2
    let x = 132 + ratio * 1136
    let y = 230
    let parent = index - 1
    switch (name) {
      case 'agent-orchestration':
        if (index) {
          x = 700 + Math.cos(angle - Math.PI / (count - 1)) * 515
          y = 230 + Math.sin(angle - Math.PI / (count - 1)) * 183
          parent = 0
        } else x = 700
        break
      case 'network-growth':
        x = 700 + Math.cos((2 * Math.PI * index) / count) * 520
        y = 230 + Math.sin((2 * Math.PI * index) / count) * 178
        parent = Math.floor((index - 1) / 2)
        break
      case 'architecture-build':
        x = 700 + ((index % columns) - (columns - 1) / 2) * 305
        y = index < columns ? 115 : 340
        parent = index < columns ? index - 1 : index - columns
        break
      case 'request-routing':
        y = index % 2 ? 335 : 120
        break
      case 'code-execution':
        x = index < columns ? 400 : 1000
        y = 65 + ((index < columns ? index : count - index - 1) * 330) / Math.max(1, columns - 1)
        break
      case 'comparison-morph':
        y += (index % 2 ? 100 : -100) * Math.cos(Math.PI * (beat + progress))
        break
      case 'data-compression':
        y += (index % 2 ? 160 : -160) * (1 - ratio)
        break
      case 'timeline-reveal':
        y = 344 - ratio * 228
        break
      case 'token-stream':
        y = index % 2 ? 265 : 195
        break
      case 'particle-flow':
        y += Math.sin(ratio * 2 * Math.PI) * 116
        break
    }
    nodes.push({ x, y })
    if (index) edges.push([parent, index])
  }
  return { nodes, edges }
}

function playScene(board, beat, play) {
  const canvas = board.querySelector('canvas')
  const context = canvas.getContext('2d')
  const labels = [...board.querySelectorAll('li')]
  const cues = [...board.nextElementSibling.children]
  const { scene, duration, preset } = board.dataset
  const current = beat % labels.length
  labels.forEach((label, index) => label.classList.toggle('current', index === current))
  cues.forEach((cue, index) => cue.classList.toggle('current', index === beat))
  canvas.width = 2800
  canvas.height = 920
  context?.scale(2, 2)
  const start = performance.now()
  function paint(now) {
    const progress = play ? Math.min(1, (now - start) / Number(duration)) : 1
    const { nodes, edges } = sceneLayout(scene, labels.length, beat, progress)
    nodes.forEach(({ x, y }, index) => {
      labels[index].style.left = x / 14 + '%'
      labels[index].style.top = y / 4.6 + '%'
    })
    if (!context) return
    context.clearRect(0, 0, 1400, 460)
    edges.forEach(([from, to], index) => {
      const first = nodes[from]
      const last = nodes[to]
      const focus = from === current || to === current || cues.length === 1
      const time = Math.max(0, Math.min(1, progress * 1.4 - (0.4 * index) / edges.length))
      const amount = preset === 'draw' ? time : 1
      const deltaX = last.x - first.x
      const deltaY = last.y - first.y
      context.beginPath()
      context.moveTo(first.x, first.y)
      context.lineTo(first.x + deltaX * amount, first.y + deltaY * amount)
      context.strokeStyle = focus ? '#96b7f3' : '#d1d9e6'
      context.lineWidth = focus ? 4 : 2
      context.stroke()
      if (!focus) return
      const streams = scene === 'particle-flow' ? 32 : scene === 'data-compression' ? 22 : 1
      for (let lane = 0; lane < streams; lane++) {
        const phase = (time + lane / streams) % 1
        const distance = streams === 1 ? 0.5 + (time - 0.5) * 0.65 : phase
        const amplitude = scene === 'data-compression' ? 90 * (1 - index / edges.length) : 80
        const offset = streams === 1 ? 0 : amplitude * Math.sin(lane * 7.3) * Math.sin(distance * Math.PI)
        const radius = preset === 'pulse' ? 7 + 5 * Math.sin(time * Math.PI) : streams > 1 ? 3 : 6
        context.fillStyle = lane % 2 ? '#098477' : '#2865db'
        if (distance > amount) continue
        context.beginPath()
        context.arc(first.x + deltaX * distance, first.y + deltaY * distance + offset, radius, 0, Math.PI * 2)
        context.fill()
      }
    })
    if (progress < 1) frame = requestAnimationFrame(paint)
  }
  paint(start)
}
