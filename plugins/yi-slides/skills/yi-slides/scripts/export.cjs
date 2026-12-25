// 从本机浏览器逐步定位，导出各格式使用相同的页码、步骤和静态画面。
'use strict'
const fs = require('node:fs')
const { createRequire } = require('node:module')
const { join, dirname, resolve } = require('node:path')
const { homedir } = require('node:os')
const engineRoot = process.env.YI_SLIDES_ENGINES || join(homedir(), '.yi-slides', 'engines')
const installed = createRequire(resolve(engineRoot, 'package.json'))
function engine(name) {
  try { return require(name) } catch {
    try { return installed(name) } catch {
      throw new Error('请在导出环境中安装 ' + name + '，详见 references/export.md。')
    }
  }
}
function doctor() {
  const result = { chromium: false }
  for (const name of ['playwright', 'pptxgenjs', 'pdf-lib']) {
    try {
      const module = engine(name)
      if (name === 'playwright') result.chromium = fs.existsSync(module.chromium.executablePath())
      result[name] = true
    } catch { result[name] = false }
  }
  console.log(JSON.stringify(result))
}

async function pdfPage(page, pdf, PDFDocument, notes) {
  const height = await page.evaluate(notes => {
    if (!notes) return 900
    const block = document.createElement('div')
    block.id = 'export-notes'
    block.style.cssText = 'position:absolute;top:900px;left:0;width:1600px;padding:32px 56px;color:#141519;background:white;white-space:pre-wrap;overflow-wrap:anywhere;font:26px/1.55 sans-serif'
    block.textContent = '讲稿\n' + notes
    document.body.append(block)
    return 900 + block.offsetHeight
  }, notes)
  if (height > 12000) throw new Error('本页讲稿过长，请拆分后再导出。')
  const source = await page.pdf({ width: '1600px', height: height + 'px', printBackground: true,
    displayHeaderFooter: false, preferCSSPageSize: false })
  const one = await PDFDocument.load(source)
  if (one.getPageCount() !== 1) throw new Error('打印时出现额外分页，请检查页面高度。')
  const [copy] = await pdf.copyPages(one, [0])
  pdf.addPage(copy)
  await page.evaluate(() => document.querySelector('#export-notes')?.remove())
}

async function inspectImage(page, data, width) {
  const png = data.toString('base64')
  const rgb = await page.evaluate(async base64 => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + base64
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 160
    canvas.height = 90
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, 160, 90)
    const values = ctx.getImageData(0, 0, 160, 90).data.filter((v,i) => i%4 !== 3)
    return btoa(String.fromCharCode(...values))
  }, png)
  const image = Buffer.from(rgb, 'base64')
  if (data.readUInt32BE(16) !== width || Math.abs(data.readUInt32BE(20) - width * 9/16) > 1) throw new Error('导出图片尺寸不符。')
  if (Math.max(...image) - Math.min(...image) < 5) throw new Error('导出画面为空白。')
  return image
}

async function prepare(page, work, settings, report) {
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => { if (/^https?:/i.test(req.url())) errors.push('尝试访问网络') })
  await page.emulateMedia({media:'screen'})
  await page.setContent(fs.readFileSync(join(work, 'deck.html'), 'utf8'))
  await page.addStyleTag({content: [
    '@page{size:auto!important;margin:0!important}',
    'body.exporting{display:block!important;height:auto!important;overflow:visible!important;margin:0!important;width:1600px!important}',
    'body.exporting > :not(main,#export-notes){display:none!important}',
    'body.exporting main{position:relative!important;left:0!important;top:0!important;transform:none!important;width:1600px!important;height:900px!important}',
    'body.exporting main video,body.exporting .expand{display:none!important}',
    '.hero-value{background:none!important;color:var(--deck-ink,#171719)!important}'
  ].join('\n')})
  const stats = await page.evaluate(async font => {
    for (const type of ['beforeprint','afterprint']) window.addEventListener(type, e=>e.stopImmediatePropagation(), true)
    document.body.classList.add('exporting')
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('main img')].map(i=>i.decode()))
    const api = window.yiSlides
    api.goTo(0)
    const audit = api.audit()
    const faces = new Set()
    for (const el of document.querySelectorAll('main h1, main p, main code')) {
      faces.add(getComputedStyle(el).fontFamily)
    }
    let fontFound = true
    if (font) {
      try { await new FontFace('检查字体', 'local("' + font + '")').load() }
      catch {
        // 演示稿 CSP 可能禁用 FontFace。比较两组字体回退的实际文本宽度。
        const ctx = document.createElement('canvas').getContext('2d')
        const measure = fallback => {
          ctx.font = '40px "' + font + '",' + fallback
          return ctx.measureText('演示稿MWi13579').width
        }
        fontFound = measure('monospace') === measure('serif')
      }
    }
    return { audit, fonts: [...faces], fontFound }
  }, settings.font)
  report.fonts = stats.fonts
  if (!stats.fontFound) report.warnings.push('制作机未检测到指定字体 ' + settings.font + '，已使用系统替代字体。')
  for (const issue of stats.audit) {
    if (settings.pages.includes(issue.page)) report.warnings.push('第 ' + issue.page + ' 页，' + issue.reason)
  }
  return errors
}

async function embedVideo(page, sheet) {
  const media = await page.evaluate(() => {
    const clip = document.querySelector('main > section:not([hidden]) .clip')
    const image = clip.querySelector('img')
    const data = clip.querySelector('video').src
    const canvas = document.createElement('canvas')
    const box = clip.getBoundingClientRect()
    const scale = Math.min(box.width/image.naturalWidth, box.height/image.naturalHeight)
    const w = image.naturalWidth*scale
    const h = image.naturalHeight*scale
    canvas.width = Math.round(w*devicePixelRatio)
    canvas.height = Math.round(h*devicePixelRatio)
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
    return {data, cover:canvas.toDataURL(), w:w/120,h:h/120,
      x:(box.x+(box.width-w)/2)/120, y:(box.y+(box.height-h)/2)/120}
  })
  if (!media.data.startsWith('data:video/mp4;base64,')) throw new Error('内嵌视频仅支持 MP4，请先转码或选择默认静态封面。')
  sheet.addMedia({...media, type:'video', extn:'mp4'})
}

async function render(work, settings, report) {
  const { format, output, notes, slides, pages, steps, single } = settings
  const pdfMode = ['pdf', 'handout'].includes(format)
  const edit = format === 'editable'
  const { PDFDocument } = pdfMode ? engine('pdf-lib') : {}
  const pdf = pdfMode ? await PDFDocument.create() : null
  const presentation = edit || format === 'pptx' ? new (engine('pptxgenjs'))() : null
  if (presentation) {
    presentation.layout = 'LAYOUT_WIDE'
    presentation.author = 'yi-slides'
  }
  const { chromium } = engine('playwright')
  const browser = await chromium.launch().catch(() => { throw new Error('无法启动 Chromium，请先运行 playwright install chromium。') })
  try {
    const width = pdfMode ? 1600 : settings.width
    const page = await browser.newPage({ viewport: {width:1600, height:900}, deviceScaleFactor:width/1600,
      offline:true, reducedMotion:'reduce', colorScheme:'light' })
    const errors = await prepare(page, work, settings, report)
    if (format === 'png' && !single) fs.mkdirSync(output)
    for (const n of pages) {
      const slide = slides[n-1]
      const count = await page.evaluate(n => window.yiSlides.steps(n-1), n)
      if (!Number.isInteger(count) || count < 1) throw new Error('步骤数量异常')
      if (slide.video && !settings.embedVideo) report.warnings.push('第 '+n+' 页的视频以封面替代。')
      for (let k=steps ? 0 : count - 1; k<count; ++k) {
        const i = report.frames.length
        if (single && i > 0) throw new Error('导出多张 PNG 需指定新目录，请去掉 .png 后缀。')
        const frame = { page:n, step:k+1 }
        report.frames.push(frame)
        const id = await page.evaluate(async ([n,k]) => {
          window.yiSlides.goTo(n-1,k)
          await document.fonts.ready
          const section = document.querySelectorAll('main > section')[n-1]
          const bounds = section.getBoundingClientRect()
          if (bounds.width !== 1600 || bounds.height !== 900 || Math.abs(bounds.left)+Math.abs(bounds.top)>1) {
            throw new Error('播放窗口未正确切换到导出尺寸')
          }
          return section.dataset.id
        }, [n,k])
        frame.id = id
        const image = await page.screenshot({animations:'disabled'})
        const thumb = await inspectImage(page, image, width)
        if (pdf || presentation) fs.writeFileSync(join(work, i+'.rgb'), thumb)
        if (format === 'png') {
          const filename = single ? output : join(output, String(i+1).padStart(3,'0')+'-p'+n+'-s'+(k+1)+'.png')
          fs.writeFileSync(filename, image)
          if (!image.equals(fs.readFileSync(filename))) throw new Error('PNG 回读失败')
        } else if (format === 'mp4') {
          fs.writeFileSync(join(work, i+'.png'), image)
        } else if (pdf) {
          await pdfPage(page, pdf, PDFDocument, notes ? slide.notes : null)
        } else if (presentation) {
          const sheet = presentation.addSlide()
          if (edit) await require('./export-editable.cjs').compose({sheet, page, slide, frame, image, settings})
          else sheet.addImage({data:'data:image/png;base64,'+image.toString('base64'), x:0,y:0,w:40/3,h:7.5})
          if (slide.video && settings.embedVideo) {
            await embedVideo(page,sheet)
            frame.embeddedVideo = true
          }
          if (notes && slide.notes) sheet.addNotes(slide.notes)
        }
      }
    }
    if (errors.length) throw new Error('播放器出现异常，' + errors.join('，'))
    if (pdf) {
      fs.writeFileSync(output, await pdf.save())
      const reread = await PDFDocument.load(fs.readFileSync(output))
      const wrong = reread.getPages().some(p=>Math.abs(p.getWidth()-1200)>1 || p.getHeight()<674)
      if (wrong || reread.getPageCount()!==report.frames.length) throw new Error('PDF 回读尺寸或页数不符。')
      report.packageVerified = true
    }
    if (presentation) await presentation.writeFile({fileName:output, compression:true})
    report.offline = true
  } finally { await browser.close() }
}

if (process.argv[2] === '--doctor') doctor()
else {
  const work = dirname(process.argv[2])
  const settings = JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
  const report = { warnings:[], frames:[] }
  render(work, settings, report).catch(err=>{
    console.error(err.message)
    process.exitCode = 1
  }).finally(()=>fs.writeFileSync(join(work, 'status.json'), JSON.stringify(report)))
}
