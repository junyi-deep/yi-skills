// 坐标和路径由步骤决定。静态、缩略图与回退直接取该步骤的终点。
function sceneLayout(name, count, beat, progress) {
  const nodes = []
  const edges = []
  const columns = Math.ceil(count / 2)
  for (let index = 0; index < count; index++) {
    const ratio = index / (count - 1)
    let x = 114 + ratio * 1172
    let y = 230
    let parent = index - 1
    switch (name) {
      case 'agent-orchestration': {
        const angle = (index - 1) * Math.PI * 2 / (count - 1)
        x = index ? 700 + Math.cos(angle) * 510 : 700
        y = index ? 230 + Math.sin(angle) * 174 : 230
        parent = 0
        break
      }
      case 'network-growth': {
        const angle = 2 * Math.PI * index / count
        x = 700 + Math.cos(angle) * 525
        y = 230 + Math.sin(angle) * 170
        parent = Math.floor((index - 1) / 2)
        break
      }
      case 'architecture-build':
        x = 700 + ((index % columns) - (columns - 1) / 2) * 305
        y = index < columns ? 122 : 338
        parent = index < columns ? index - 1 : index - columns
        break
      case 'request-routing':
        y = index % 2 ? 335 : 120
        break
      case 'code-execution':
        x = index < columns ? 354 : 1046
        y = 64 + ((index < columns ? index : count - index - 1) * 332) / Math.max(1, columns - 1)
        break
      case 'comparison-morph':
        y += (index % 2 ? 100 : -100) * Math.cos(Math.PI * (beat + progress))
        break
      case 'data-compression':
        y = 89
        break
      case 'timeline-reveal':
        y = 230 + (index % 2 ? 98 : -98)
        break
      case 'token-stream':
        y = index % 2 ? 265 : 195
        break
      case 'particle-flow':
        y += Math.sin(ratio * Math.PI * 2) * 116
        break
    }
    nodes.push({ x, y })
    if (index) edges.push([parent, index])
  }
  return { nodes, edges }
}

function paintStructure(ctx, scene, nodes, current, progress) {
  const active = nodes[current]
  ctx.fillStyle = '#edf1f8'
  if (scene === 'architecture-build') {
    // 分层保留依赖方向，突出当前层。
    for (const y of [122,338]) {
      ctx.fillStyle = y === active.y ? '#e7f0ff' : '#f5f6f8'
      ctx.fillRect(32,y-78,1336,156)
    }
  } else if (scene === 'code-execution') {
    ctx.fillRect(52,14,600,432)
    ctx.fillRect(748,14,600,432)
    ctx.fillStyle = '#d6e5ff'
    ctx.fillRect(active.x-286,active.y-38,572*progress,76)
    ctx.font = '600 24px monospace'
    nodes.forEach(({x,y},i) => {
      ctx.fillStyle = current === i ? '#174990' : '#56617a'
      ctx.fillText(String(i+1).padStart(2,'0'),x-254,y+8)
    })
  } else if (scene === 'timeline-reveal') {
    ctx.fillStyle = '#c9d3e2'
    ctx.fillRect(nodes[0].x,228,nodes.at(-1).x-nodes[0].x,4)
    ctx.fillStyle = '#2865db'
    ctx.fillRect(nodes[0].x,228,active.x-nodes[0].x,4)
    for (const [i,{x,y}] of nodes.entries()) {
      ctx.fillStyle = i<=current ? '#2865db' : '#9aa8bd'
      ctx.fillRect(x-1,y,2,230-y)
      ctx.beginPath()
      ctx.arc(x,230,i === current ? 10 : 6,0,Math.PI*2)
      ctx.fill()
    }
  } else if (scene === 'data-compression') {
    // 按层收拢数据块，轨道不编码真实字节数。
    for (const [i,{x}] of nodes.entries()) {
      const count = Math.round(14 - 11*i/(nodes.length-1))
      const incoming = i === current ? progress : 1
      for (let n=0;n<count;n++) {
        const offset = (n-(count-1)/2) * 17
        ctx.fillStyle = i === current ? (n%3 ? '#2865db' : '#098477') : '#a8bddc'
        ctx.fillRect(x-49,280+offset*(1.18-.18*incoming),98,12)
      }
    }
  } else if (scene === 'network-growth' || scene === 'agent-orchestration') {
    ctx.beginPath()
    ctx.ellipse(active.x,active.y,113+progress*10,46,0,0,2*Math.PI)
    ctx.fill()
  }
}

function playScene(board, beat, play, resolution = 2) {
  const canvas = board.querySelector('canvas')
  const context = canvas.getContext('2d')
  const labels = [...board.querySelectorAll('li')]
  const cues = [...board.nextElementSibling.children]
  const { scene, duration, preset } = board.dataset
  const current = beat % labels.length
  labels.forEach((label,i) => label.classList.toggle('current', i === current))
  cues.forEach((cue,i) => {
    cue.classList.toggle('current', i === beat)
    if (i === beat) cue.setAttribute('aria-current','step')
    else cue.removeAttribute('aria-current')
  })
  canvas.width = 1400*resolution
  canvas.height = 460*resolution
  context?.scale(resolution,resolution)
  const start = performance.now()
  function paint(now) {
    const progress = play ? Math.min(1,(now-start)/Number(duration)) : 1
    const {nodes,edges} = sceneLayout(scene,labels.length,beat,progress)
    if (now===start || scene === 'comparison-morph') nodes.forEach(({x,y},i) => {
      labels[i].style.left = x/14 + '%'
      labels[i].style.top = y/4.6 + '%'
    })
    if (!context) return
    context.clearRect(0,0,1400,460)
    paintStructure(context,scene,nodes,current,progress)
    if (scene !== 'timeline-reveal') edges.forEach(([from,to],i) => {
      const first = nodes[from], last = nodes[to]
      const focus = from === current || to === current || cues.length === 1
      const fan = scene === 'agent-orchestration'
      const time = fan ? progress : Math.max(0,Math.min(1,progress*1.4-.4*i/edges.length))
      const amount = preset === 'draw' || scene === 'network-growth' ? time : 1
      const dx = last.x-first.x, dy = last.y-first.y
      const xy = t => scene === 'request-routing' ?
        [first.x+dx*(t<.25 ? t*2 : t>.75 ? (t-.5)*2 : .5),
          first.y+dy*Math.max(0,Math.min(1,(t-.25)*2))] :
        [first.x+dx*t,first.y+dy*t]
      context.beginPath()
      context.moveTo(first.x,first.y)
      if (scene === 'request-routing') {
        context.lineTo(...xy(Math.min(.25,amount)))
        context.lineTo(...xy(Math.min(.75,amount)))
      }
      context.lineTo(...xy(amount))
      context.strokeStyle = focus ? '#75a0ee' : '#d1d9e6'
      context.lineWidth = focus ? 4 : 2
      context.stroke()
      if (!focus) return
      const streams = scene === 'particle-flow' ? 32 : 1
      for (let lane=0;lane<streams;lane++) {
        const distance = streams>1 ? (time+lane/streams)%1 : fan ? .2+.6*Math.sin(time*Math.PI) :
          scene === 'request-routing' ? .3+.4*time : .5+(time-.5)*.7
        if (distance>amount) continue
        const [x,y] = xy(distance)
        const offset = streams>1 ? 80*Math.sin(lane*7.3)*Math.sin(distance*Math.PI) : 0
        context.fillStyle = lane%2 ? '#098477' : '#2865db'
        if (scene === 'token-stream') context.fillRect(x-10,y-7,20,14)
        else {
          const radius = preset==='pulse' ? 7+5*Math.sin(time*Math.PI) : streams>1 ? 3 : 6
          context.beginPath()
          context.arc(x,y+offset,radius,0,Math.PI*2)
          context.fill()
        }
      }
    })
    if (progress<1) frame = requestAnimationFrame(paint)
  }
  paint(start)
}
