// 在独立的文档副本中取末步，下载不切页、不带备注、不使用外部服务。
async function pageImage(source) {
  const model = body.cloneNode(false);
  model.className = [...body.classList].filter(c => !['reading','snap','with-chapters'].includes(c)).join(' ')+' exporting';
  const style = node('style',document.querySelector('head style').textContent);
  const main = node('main');
  const copy = source.cloneNode(true);
  model.append(style, main);
  main.append(copy);
  copy.hidden = copy.inert = false;
  copy.querySelectorAll('video,template,.expand,.plot-data,.switches,.scrub').forEach(el => el.remove());
  copy.querySelectorAll('.tile').forEach(el => el.style.visibility = 'visible');
  drawPage(copy,lastStep(copy));
  for (const surface of copy.querySelectorAll('canvas')) {
    const still = node('img');
    still.src = surface.toDataURL();
    still.style.cssText = 'position:absolute;inset:auto 0 0;width:100%;height:' +
      (surface.closest('.scene-board') ? '100%' : '52%');
    surface.replaceWith(still);
  }
  model.style.cssText += ';display:block;position:relative;width:1600px;height:900px';
  main.style.cssText = 'position:relative;left:0;top:0;transform:none';
  const markup = new XMLSerializer().serializeToString(model);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">' +
    '<foreignObject width="100%" height="100%">' + markup + '</foreignObject></svg>';
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  await image.decode();
  const canvas = node('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  canvas.getContext('2d').drawImage(image,0,0);
  const png = await new Promise(resolve => canvas.toBlob(resolve));
  if (!png || png.size < 1000) throw new Error('无法生成图片');
  return png;
}

// PNG 已压缩。用不再压缩的 ZIP 条目，避免连续触发浏览器多次下载。
async function imageArchive(status) {
  const chunks = [], directory = [];
  let offset = 0;
  const crcTable = Uint32Array.from({length:256}, (_,n) => {
    for (let j=0;j<8;j++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n;
  });
  for (const [i,page] of pages.entries()) {
    if (!dialog.open || !status.isConnected) return null;
    status.textContent = '正在生成第 '+(i+1)+' / '+pages.length+' 页';
    const png = await pageImage(page);
    const name = new TextEncoder().encode(String(i+1).padStart(3,'0')+'.png');
    const bytes = new Uint8Array(await png.arrayBuffer());
    let check = -1;
    for (const byte of bytes) check = (check >>> 8) ^ crcTable[(check ^ byte) & 255];
    const header = new DataView(new ArrayBuffer(30));
    header.setUint32(0,0x04034b50,true);
    header.setUint16(4,20,true);
    header.setUint16(12,33,true);
    header.setUint32(14,~check,true);
    header.setUint32(18,png.size,true);
    header.setUint32(22,png.size,true);
    header.setUint16(26,name.length,true);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0,0x02014b50,true);
    entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer,6,26).set(new Uint8Array(header.buffer,4));
    entry.setUint32(42,offset,true);
    directory.push(entry,name);
    chunks.push(header,name,png);
    offset += 30 + name.length + png.size;
    if (offset > 512*1024**2) throw new Error('图片总量过大');
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,pages.length,true);
  end.setUint16(10,pages.length,true);
  end.setUint32(12,directory.reduce((size,v)=>size+v.byteLength,0),true);
  end.setUint32(16,offset,true);
  return new Blob([...chunks,...directory,end], {type:'application/zip'});
}

function imageDownloads() {
  const status = node('p');
  status.setAttribute('role','status');
  const options = [button('当前页 PNG','保存本页完整状态，不含讲稿',() => save(false)),
    button('全部页面 PNG','按页序下载图片压缩包，关闭窗口可中止',() => save(true))];
  async function save(all) {
    options.forEach(item => item.disabled = true);
    try {
      await document.fonts.ready;
      const file = all ? await imageArchive(status) : await pageImage(pages[index]);
      if (!file || !dialog.open || !status.isConnected) return;
      const link = node('a');
      link.href = URL.createObjectURL(file);
      link.download = document.title + (all ? '.zip' : '-'+(index+1)+'.png');
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      status.textContent = '已生成，请在浏览器下载列表中查看。';
    } catch {
      status.textContent = '当前浏览器无法导出图片，请在制作项目中使用 export.py。';
    } finally { options.forEach(item => item.disabled = false); }
  }
  return [...options,status];
}
