'use strict'

// 1600 × 900 CSS 像素对应 13⅓ × 7½ 英寸。由实际字形位置确定每行坐标。
function measure({slide, index, font}) {
  const section = document.querySelectorAll('main > section')[index]
  const cards = slide.rows?.flatMap(row => row.cards) || slide.items || []
  const cardSources = new Map([...section.querySelectorAll('.tile')].map((tile, i) => [tile, cards[i]]))
  const layers = []
  const pixel = document.createElement('canvas').getContext('2d', {willReadFrequently:true})
  function rect(el) {
    const {x,y,width:w,height:h} = el.getBoundingClientRect()
    return {x,y,w,h}
  }
  function hex(css) {
    // CSS color-mix 的序列化结果可能是 color(srgb …)，按画布实际颜色读取。
    pixel.clearRect(0,0,1,1)
    pixel.fillStyle = css
    pixel.fillRect(0,0,1,1)
    const [r,g,b,a] = pixel.getImageData(0,0,1,1).data
    return a ? [r,g,b].map(v => v.toString(16).padStart(2,'0')).join('') : null
  }
  function format(el) {
    const style = getComputedStyle(el)
    const fontFace = el.closest('pre,code') ? 'Consolas' : font || (navigator.platform.startsWith('Mac') ? 'PingFang SC' : 'Microsoft YaHei')
    return {fontFace, fontSize:parseFloat(style.fontSize)*.6, color:hex(style.color)||'171719', bold:Number(style.fontWeight)>=600}
  }
  function measureText(node) {
    const range = document.createRange()
    range.selectNodeContents(node)
    const runs = [...range.getClientRects()].filter(r=>r.width>0 && r.height>0)
    const options = format(node.parentElement)
    function line(text, box) {
      if (!text.trim()) return
      layers.push({kind:'text', text, options, box:{x:box.x,y:box.y,w:box.width,h:box.height}})
    }
    // 多行文本按浏览器已换行的位置拆分，避免不同办公软件二次换行。
    if (runs.length<2) {
      if (runs.length) line(node.data.trim(),runs[0])
      return
    }
    let current, offset=0, text=''
    for (const char of node.data) {
      range.setStart(node,offset)
      offset += char.length
      range.setEnd(node,offset)
      const box = range.getBoundingClientRect()
      if (!box.width || !box.height) continue
      if (!current || Math.abs(current.y-box.y)>1) {
        if (current) line(text,current)
        text = ''
        current = {x:box.x, y:box.y, height:box.height}
      }
      current.width = box.right - current.x
      text += char
    }
    if (current) line(text,current)
  }
  function inspectTable(table) {
    return {
      rows:[...table.rows].map(row=>[...row.cells].map(cell=>{
        const {backgroundColor,textAlign} = getComputedStyle(cell)
        const bg = hex(backgroundColor) || hex(getComputedStyle(row).backgroundColor)
        return {text:cell.innerText, options:{...format(cell),align:textAlign==='right'?'right':'left', fill:bg ? {color:bg} : undefined}}
      })),
      rowH:[...table.rows].map(r=>rect(r).h/120),
      colW:[...table.rows[0].cells].map(c=>rect(c).w/120),
      bars:[...table.querySelectorAll('.cell-bar i')].map(el=>{
        const box = rect(el)
        box.w *= parseFloat(el.style.getPropertyValue('--amount')) / 100
        return {box, fill:hex(getComputedStyle(el,'::before').backgroundColor)}
      })
    }
  }
  function inspectChart(el) {
    const src = cardSources.get(el.closest('.tile')) || slide
    if (el.matches('.bar-chart')) {
      return {kind:'chart', type:'bars', series:src.bars, colors:[...el.querySelectorAll('em')].map(b=>hex(getComputedStyle(b).backgroundColor)),unit:src.unit}
    }
    if (el.matches('.trend-plot')) return {kind:'chart', type:'line',series:src.data,unit:src.unit}
    if (el.matches('.ratio > div')) {
      return {kind:'chart', type:'doughnut', series:[['占比',src.percent],['其余',100-src.percent]], colors:[hex(getComputedStyle(el.querySelector('.arc')).stroke),'E6E7EA']}
    }
    if (el.matches('.plot') && ['line','area','grouped','stacked','pie'].includes(el.dataset.kind)) {
      const {data:series,series:names,unit} = src.visual
      // 缺测点不替换成零。原生图表可能把缺测当作零，用静态图保留间隙。
      if (series.every(row=>row.slice(1).every(Number.isFinite))) return {kind:'chart',type:el.dataset.kind,series,names,unit}
    }
  }
  function visit(el) {
    if (el.nodeType===Node.TEXT_NODE) {
      if (el.data.trim()) measureText(el)
      return
    }
    if (el.nodeType!==Node.ELEMENT_NODE || el.matches('template,button:not([data-target-page]),video')) return
    const style = getComputedStyle(el)
    if (style.display==='none' || style.visibility==='hidden' || Number(style.opacity)===0) return
    const box = rect(el)
    if (el.matches('h1') && el.querySelector('mark') && box.h < parseFloat(style.lineHeight)*1.45) {
      // 同一标题的红色强调与正文共享一个富文本框，避免字距变化导致标点重叠。
      const range = document.createRange()
      range.selectNodeContents(el)
      const text = [...el.childNodes].map(node=>({
        text:node.textContent, options:format(node.nodeType===Node.TEXT_NODE?el:node)
      })).filter(run=>run.text)
      const size = range.getBoundingClientRect()
      layers.push({kind:'text',text,options:format(el),box:{x:box.x,y:size.y,w:box.w,h:size.height},
        align:style.textAlign==='center'?'center':'left'})
      return
    }
    if (el.matches('.tile:is(.metric,.text,.bars,.ring,.table,.trend,.visual)') && hex(style.backgroundColor)) {
      layers.push({kind:'shape',box,fill:hex(style.backgroundColor),stroke:hex(style.borderTopColor),border:parseFloat(style.borderTopWidth)})
      el.setAttribute('data-export-shape','')
    }
    const chart = inspectChart(el)
    if (chart || el.matches('table,img,svg,.scene-board,.hotspot-frame,.compare,.clip,.equation')) {
      if (box.w<=0 || box.h<=0) return
      if (chart) layers.push({...chart,box})
      else if (el.matches('table')) layers.push({kind:'table',box,...inspectTable(el)})
      else {
        const reason = el.matches('.scene-board') ? '分步场景' : el.matches('.plot') ? '高级图形'
          : el.matches('.clip') ? '视频封面' : el.matches('img') ? '图片'
          : el.matches('.equation') ? '公式' : '复合图形'
        layers.push({kind:'picture',reason,box})
      }
      el.setAttribute('data-export-hide','')
      return
    }
    for (const node of el.childNodes) visit(node)
  }
  visit(section)
  const style = document.createElement('style')
  style.id='ppt-background'
  style.textContent='main section,main section *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}main [data-export-hide]{opacity:0!important}main [data-export-shape]{background:transparent!important;border-color:transparent!important}'
  document.head.append(style)
  return {layers,cover:!!section.querySelector(':scope > canvas')}
}

function addChart(sheet, layer, position) {
  const {type,series,names,unit,colors} = layer
  const chartType = ['grouped','stacked','bars'].includes(type) ? 'bar' : type
  const labels = series.map(row=>String(row[0]))
  const seriesData = series[0].slice(1).map((_,i)=>({
    name:names?.[i] || unit || '数据'+(i+1),labels,values:series.map(row=>row[i+1])
  }))
  const small = position.w<6
  const size = small?9:12
  const style = {
    ...position, showTitle:false, showLegend:seriesData.length>1 || type==='pie', legendPos:'b',
    chartColors:colors || ['2865DB','098477','C16B12','8353C7','CC4663','177FA4'],
    catAxisLabelFontSize:size, valAxisLabelFontSize:size, legendFontSize:size,
    dataLabelFormatCode:unit?'0.##"'+unit.replaceAll('"','""')+'"':'General',
    showValue:series.length<13 && type!=='doughnut', dataLabelFormatFontSize:size,
    dataLabelPosition:{bars:'outEnd',pie:'bestFit',line:'t'}[type],
    valGridLine:{color:'DADFE7',size:.5,style:'dash'},
    barDir:type==='bars'?'bar':'col', barGrouping:type==='stacked'?'stacked':'clustered',
    holeSize:78, showPercent:type==='doughnut',
    lineSize:2, lineDataSymbol:'circle',lineDataSymbolSize:5
  }
  sheet.addChart(chartType,seriesData,style)
}

async function compose({sheet, page, slide, frame, image, settings}) {
  const {layers,cover} = await page.evaluate(measure,{slide,index:frame.page-1,font:settings.font})
  const background = await page.screenshot({animations:'disabled'})
  await page.evaluate(()=>{
    document.querySelector('#ppt-background').remove()
    for(const el of document.querySelectorAll('[data-export-hide],[data-export-shape]')) {
      el.removeAttribute('data-export-hide')
      el.removeAttribute('data-export-shape')
    }
  })
  const pictures = layers.filter(l=>l.kind==='picture')
  const data = pictures.length ? await page.evaluate(async ({png,boxes})=>{
    const original=new Image()
    original.src='data:image/png;base64,'+png
    await original.decode()
    const ratio = original.naturalWidth/1600
    return boxes.map(({x,y,w,h})=>{
      const canvas = document.createElement('canvas')
      canvas.width=Math.max(1,Math.round(w*ratio))
      canvas.height=Math.max(1,Math.round(h*ratio))
      canvas.getContext('2d').drawImage(original,x*ratio,y*ratio,w*ratio,h*ratio,0,0,canvas.width,canvas.height)
      return canvas.toDataURL()
    })
  },{png:image.toString('base64'),boxes:pictures.map(l=>l.box)}) : []
  sheet.background = {data:'data:image/png;base64,'+background.toString('base64')}
  Object.assign(frame,{title:slide.title, texts:0, tables:0, charts:0, shapes:0, pictures:pictures.length,
    fonts:[], rasterized:cover?['封面背景']:[]})
  for(const layer of layers) {
    const {box}=layer
    const position={x:box.x/120,y:box.y/120,w:box.w/120,h:box.h/120}
    if(layer.kind==='shape') {
      sheet.addShape('roundRect',{...position,rectRadius:.1,fill:{color:layer.fill},
        line:{color:layer.stroke||layer.fill, transparency:layer.border?0:100, width:layer.border*.6}})
      frame.shapes++
    } else if(layer.kind==='text') {
      const {options,text}=layer
      if(!frame.fonts.includes(options.fontFace)) frame.fonts.push(options.fontFace)
      sheet.addText(text,{...position,...options,margin:0,breakLine:false,align:layer.align||'center',valign:'middle',
        lang:'zh-CN',wrap:false,paraSpaceAfter:0,paraSpaceBefore:0})
      frame.texts++
    } else if(layer.kind==='picture') {
      sheet.addImage({data:data.shift(),...position})
      if(layer.reason!=='图片') frame.rasterized.push(layer.reason)
    } else if(layer.kind==='chart') {
      addChart(sheet,layer,position)
      frame.charts++
    } else if(layer.kind==='table') {
      sheet.addTable(layer.rows,{...position,colW:layer.colW,rowH:layer.rowH,margin:0.01,
        autoPage:false,valign:'middle',border:{type:'solid',color:'DDDFE2',pt:.45}})
      for (const bar of layer.bars) {
        const {x,y,w,h} = bar.box
        if (!w || !h) continue
        sheet.addShape('rect',{x:x/120,y:y/120,w:w/120,h:h/120,
          fill:{color:bar.fill || '2865DB'},line:{transparency:100}})
        frame.shapes++
      }
      frame.tables++
    }
  }
}
module.exports={compose}
