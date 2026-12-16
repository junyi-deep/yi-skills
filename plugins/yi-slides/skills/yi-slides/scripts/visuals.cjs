// 构建时一次处理整份演示稿，播放端只接收图片。
const { createRequire } = require('node:module')
const { homedir } = require('node:os')
const { join } = require('node:path')
const { readFileSync } = require('node:fs')
const { pathToFileURL } = require('node:url')

const engineRoot = process.env.YI_SLIDES_ENGINES || join(homedir(), '.yi-slides', 'engines')
const installed = createRequire(join(require('node:path').resolve(engineRoot), 'package.json'))
function resolveEngine(name) {
  try {
    return require.resolve(name)
  } catch {
    return installed.resolve(name)
  }
}

const templates = {
  process: 'sequence-steps-simple',
  timeline: 'sequence-timeline-simple',
  roadmap: 'sequence-roadmap-vertical-simple',
  pyramid: 'sequence-pyramid-simple',
  cycle: 'sequence-circular-simple',
  hierarchy: 'hierarchy-tree-curved-line-capsule-item',
  comparison: 'compare-binary-horizontal-simple-vs',
  matrix: 'compare-quadrant-simple-illus',
}
const ink = '#182a45'
const font = 'system-ui, PingFang SC, Microsoft YaHei, sans-serif'
const label = { color: ink, fontSize: 22, fontFamily: font }
const axisLabel = { ...label, margin: 17, hideOverlap: true }
const width = 1400
const height = 510

function verify(ok, message) {
  if (!ok) throw new Error(message)
}
function word(value) {
  verify(typeof value === 'string' && value.trim() && value.length <= 100, '名称或描述需要 1–100 个字符')
  return value
}
function number(value) {
  verify(Number.isFinite(value) && Math.abs(value) <= 1e15, '需要有限数值')
  return value
}
function nonnegative(value) {
  verify(number(value) >= 0, '此图需要非负数')
  return value
}
function row(values, length) {
  verify(Array.isArray(values) && values.length === length, '数据列数应为 ' + length)
  return values
}
function names(values) {
  verify(new Set(values.map(word)).size === values.length, '类别名应唯一')
  return values
}

async function infographic({ kind, data, palette, root }) {
  const { renderToString } = require(resolveEngine('@antv/infographic/ssr'))
  verify(data.length >= 2 && data.length <= 8, '信息图需要 2–8 项')
  const items = data.map((pair) => {
    const [label, desc] = row(pair, 2).map(word)
    verify(!/[<>]/.test(label + desc), '信息图请使用纯文本')
    return { label, desc }
  })
  let content = { items }
  if (kind === 'hierarchy') content = { root: { label: word(root), children: items } }
  if (kind === 'comparison') {
    row(items, 2)
    content = { compares: items.map((item) => ({ children: [item] })) }
  }
  if (kind === 'matrix') row(items, 4)
  const svg = await renderToString({ template: templates[kind], data: content, themeConfig: { palette } })
  return svg.slice(svg.indexOf('<svg ')).replaceAll('Alibaba PuHuiTi', font)
}

function cartesian({ kind, data, unit, palette, series }) {
  const categories = names(data.map((item) => item[0]))
  const options = {
    grid: { left: 32, right: 52, top: 60, bottom: 18, containLabel: true },
    xAxis: { type: 'category', data: categories, axisLabel, axisTick: { show: false } },
    yAxis: {
      type: 'value',
      axisLabel: { ...axisLabel, formatter: (value) => value + unit },
      splitLine: { lineStyle: { type: 'dashed', color: '#d6dfec' } },
    },
  }
  if (kind === 'waterfall') {
    let total = 0
    const bases = []
    const bars = data.map(([name, delta], index) => {
      row(data[index], 2)
      const next = total + number(delta)
      verify(next >= 0, '瀑布图累计值不能小于零')
      bases.push(Math.min(total, next))
      total = next
      return {
        value: Math.abs(delta),
        itemStyle: { color: index ? palette[index % palette.length] : ink },
        label: { formatter: (index && delta > 0 ? '+' : '') + delta + unit },
      }
    })
    categories.push('最终合计')
    bars.push({
      value: total,
      itemStyle: { color: ink },
      label: { formatter: Number(total.toPrecision(12)) + unit },
    })
    bases.push(0)
    options.series = [
      { type: 'bar', stack: 'total', data: bases, itemStyle: { color: 'transparent' } },
      {
        type: 'bar',
        stack: 'total',
        data: bars,
        barMaxWidth: 156,
        itemStyle: { borderRadius: 5 },
        label: { ...label, show: true, position: 'top' },
      },
    ]
  } else {
    const groups = names(series || ['数值'])
    verify(groups.length >= 1 && groups.length <= 6, '序列数为 1–6')
    if (groups.length > 1) options.legend = { textStyle: label }
    const trend = ['line', 'area'].includes(kind)
    options.series = groups.map((name, index) => ({
      name,
      type: trend ? 'line' : 'bar',
      data: data.map((item) => {
        const value = row(item, groups.length + 1)[index + 1]
        return value === null && trend ? null : number(value)
      }),
      symbolSize: 12,
      lineStyle: { width: 5 },
      barMaxWidth: 120,
      areaStyle: kind === 'area' ? { opacity: 0.16 } : undefined,
      stack: kind === 'stacked' ? 'sum' : undefined,
      label: { ...label, show: groups.length === 1 && data.length <= 10, position: 'top', formatter: '{c}' },
    }))
  }
  return options
}

function echartsOptions(visual) {
  const { kind, data, palette, unit } = visual
  if (['line', 'area', 'grouped', 'stacked', 'waterfall'].includes(kind)) return cartesian(visual)
  if (['pie', 'funnel', 'treemap'].includes(kind)) {
    const points = data.map((pair) => {
      const [name, value] = row(pair, 2)
      return { name: word(name), value: nonnegative(value) }
    })
    names(points.map((point) => point.name))
    verify(
      points.some((point) => point.value > 0),
      '需要至少一项正值',
    )
    return {
      series: [
        {
          type: kind,
          sort: kind === 'funnel' ? 'none' : undefined,
          data: points,
          breadcrumb: { show: false },
          roam: false,
          label: {
            ...label,
            show: true,
            color: kind === 'treemap' ? '#fff' : ink,
            formatter: (item) => item.name + '  ' + item.value + unit,
          },
        },
      ],
    }
  }
  if (kind === 'sankey' || kind === 'network') {
    const links = data.map((edge) => {
      const [source, target, value] = row(edge, 3)
      verify(nonnegative(value) > 0 && source !== target, '连线需要不同的端点和正值')
      return { source: word(source), target: word(target), value }
    })
    const nodes = [...new Set(links.flatMap((edge) => [edge.source, edge.target]))].map((name, index) => ({
      name,
      itemStyle: { color: palette[index % palette.length] },
      label: { position: links.some((edge) => edge.target === name) ? 'right' : 'left' },
    }))
    if (kind === 'network')
      return {
        series: [
          {
            type: 'graph',
            layout: 'circular',
            data: nodes,
            links,
            top: 45,
            bottom: 45,
            symbolSize: 31,
            edgeSymbol: ['none', 'arrow'],
            edgeSymbolSize: 12,
            lineStyle: { width: 3, curveness: 0.15 },
            label: { ...label, show: true, distance: 12 },
          },
        ],
      }
    return {
      series: [
        {
          type: 'sankey',
          top: 14,
          bottom: 14,
          left: 230,
          right: 230,
          nodeWidth: 16,
          nodeGap: 22,
          layoutIterations: 0,
          data: nodes,
          links,
          lineStyle: { color: 'source', opacity: 0.4, curveness: 0.5 },
          label: { ...label, distance: 14, formatter: (item) => item.name + '  ' + item.value + unit },
        },
      ],
    }
  }
  if (kind === 'heatmap') {
    const axes = [0, 1].map((index) => [...new Set(data.map((item) => word(item[index])))])
    const points = data.map((item) => [
      axes[0].indexOf(item[0]),
      axes[1].indexOf(item[1]),
      number(row(item, 3)[2]),
    ])
    const values = points.map((point) => point[2])
    const [xAxis, yAxis] = axes.map((data) => ({ type: 'category', data, axisLabel }))
    return {
      xAxis,
      yAxis,
      grid: { containLabel: true, top: 8, left: 20, bottom: 30, right: 20 },
      visualMap: {
        show: false,
        min: Math.min(...values),
        max: Math.max(...values),
        inRange: { color: ['#edf3fa', '#85b4ee'] },
      },
      series: [
        {
          type: 'heatmap',
          data: points,
          label: { ...label, show: true, formatter: (item) => item.value[2] + unit },
        },
      ],
    }
  }
  if (kind === 'scatter' || kind === 'bubble') {
    const points = data.map((item) => {
      row(item, kind === 'bubble' ? 4 : 3)
      const [name, x, y, size] = item
      return {
        name: word(name),
        value: [number(x), number(y)],
        symbolSize: size === undefined ? 17 : nonnegative(size),
      }
    })
    const largest = Math.max(...points.map((point) => point.symbolSize))
    if (kind === 'bubble') {
      verify(largest > 0, '气泡大小需要至少一项正值')
      for (const point of points) point.symbolSize = 80 * Math.sqrt(point.symbolSize / largest)
    }
    const [xAxis, yAxis] = row(visual.axes, 2).map((name) => ({
      name: word(name),
      nameLocation: 'center',
      nameGap: 50,
      nameTextStyle: label,
      axisLabel,
      type: 'value',
      splitLine: { lineStyle: { color: '#e7ebf0' } },
    }))
    return {
      xAxis,
      yAxis,
      grid: { left: 145, right: 120, top: 75, bottom: 90 },
      series: [
        { type: 'scatter', data: points, label: { ...label, show: true, position: 'top', formatter: '{b}' } },
      ],
    }
  }
  throw new Error('未知图形类型 ' + kind)
}

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

async function intervalChart({ kind, data, unit, palette }) {
  const d3 = await import(pathToFileURL(resolveEngine('d3')).href)
  const points = data.map((item) => {
    const [name, start, end] = row(item, 3)
    if (kind === 'gantt') verify(start <= end, '结束时间应晚于起始时间')
    return { name: escape(word(name)), start: number(start), end: number(end) }
  })
  verify(points.length <= 9, '区间图最多九行')
  const x = d3
    .scaleLinear()
    .domain(d3.extent(points.flatMap((point) => [point.start, point.end])))
    .nice()
    .range([300, 1240])
  const y = d3.scalePoint().domain(d3.range(points.length)).padding(0.5).range([0, height])
  const rows = points.map(({ name, start, end }, index) => {
    const from = x(start)
    const to = x(end)
    const low = Math.min(from, to)
    const high = Math.max(from, to)
    const color = palette[index % palette.length]
    const marker =
      kind === 'gantt'
        ? '<rect x="' +
          low +
          '" y="-13" rx="5" width="' +
          (high - low) +
          '" height="26" fill="' +
          color +
          '"/>'
        : '<line x1="' +
          from +
          '" x2="' +
          to +
          '" stroke="' +
          color +
          '" stroke-width="5"/>' +
          '<circle cx="' +
          from +
          '" r="10" fill="white" stroke="' +
          color +
          '" stroke-width="4"/>' +
          '<circle cx="' +
          to +
          '" r="11" fill="' +
          color +
          '"/>'
    return (
      '<g transform="translate(0 ' +
      y(index) +
      ')"><text x="8">' +
      name +
      '</text>' +
      '<text text-anchor="end" x="' +
      (low - 20) +
      '">' +
      Math.min(start, end) +
      escape(unit) +
      '</text>' +
      marker +
      '<text x="' +
      (high + 20) +
      '">' +
      Math.max(start, end) +
      escape(unit) +
      '</text></g>'
    )
  })
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 510" font-size="24" font-family="' +
    font +
    '" fill="' +
    ink +
    '" dominant-baseline="central">' +
    rows.join('') +
    '</svg>'
  )
}

async function render(visual) {
  const { kind, data, palette } = visual
  verify(
    Array.isArray(data) && data.length > 0 && data.length <= 500 && data.every(Array.isArray),
    '数据应为 1–500 行数组',
  )
  if (Object.hasOwn(templates, kind)) return infographic(visual)
  if (['gantt', 'dumbbell'].includes(kind)) return intervalChart(visual)
  const echarts = require(resolveEngine('echarts'))
  const options = echartsOptions(visual)
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width, height })
  try {
    chart.setOption({ animation: false, color: palette, textStyle: label, ...options })
    return chart.renderToSVGString()
  } finally {
    chart.dispose()
  }
}

async function main() {
  const output = []
  for (const visual of JSON.parse(readFileSync(0, 'utf8'))) {
    try {
      const svg = await render(visual)
      verify(
        svg.startsWith('<svg') && !/<(?:script|iframe|image)\b|(?:href|src)="(?!#)/i.test(svg),
        '图形包含不支持的外部资源或内容',
      )
      output.push(Buffer.from(svg).toString('base64'))
    } catch (error) {
      throw new Error('第 ' + visual.page + ' 页 ' + visual.kind + ' 渲染失败。' + error.message)
    }
  }
  process.stdout.write(JSON.stringify(output))
}
main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
