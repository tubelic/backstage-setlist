// All measurements are PDF points. This renderer has no access to the sheet state.
window.createStagePdf = async function (report) {
  const {PDFDocument,rgb} = window.PDFLib;
  const doc = await PDFDocument.create();
  if(report.output_id)doc.setSubject('Backstage output '+report.output_id);
  doc.registerFontkit(window.fontkit);
  const response = await fetch('./stage.ttf?release=v51');
  if (!response.ok) throw new Error('日本語フォントを読み込めません。');
  const font = await doc.embedFont(await response.arrayBuffer(),{subset:true});
  const supported = new Set(font.getCharacterSet()), missing = new Set();
  const widths = new Map();
  function measure(ch) {
    if (!widths.has(ch)) widths.set(ch,font.widthOfTextAtSize(ch,1));
    return widths.get(ch);
  }
  function wrap(value,width,size) {
    const lines = [];
    let line = '', used = 0;
    for (let ch of value.replace(/\r\n?/g,'\n').replace(/\t/g,'  ').replace(/[\uFE0E\uFE0F]/g,'')) {
      if (ch === '\n') {lines.push(line); line=''; used=0; continue;}
      if (!supported.has(ch.codePointAt(0))) {missing.add(ch);ch='□';}
      const step = measure(ch)*size;
      if (used+step>width-1 && line) {lines.push(line); line=''; used=0;}
      line+=ch;
      used+=step;
    }
    lines.push(line);
    return lines;
  }
  const W=841.89, H=595.28, pad=26, area=W-2*pad;
  const color=(r,g,b,gray)=>report.mono?rgb(gray,gray,gray):rgb(r,g,b);
  const ink=color(.08,.15,.26,.06), slate=color(.24,.32,.42,.22), accent=color(.18,.24,.58,.1);
  const paper=rgb(1,1,1), pale=color(.95,.96,.99,.965), border=color(.75,.79,.86,.72);
  const bands={SE:color(1,.95,.8,.9),MC:color(.86,.97,.93,.91),EC:color(1,.89,.9,.86),'その他':color(.93,.9,1,.92)};
  const weights=report.columns.reduce((n,c)=>n+c.weight,0);
  const columns=report.columns.map(c=>({...c,width:area*c.weight/weights}));
  const heading = [
    {value:report.artist,size:18,color:ink},
    {value:[report.meta,report.event].filter(Boolean).join('   /   '),size:12,color:slate},
    {value:report.counts,size:10,color:accent},
    {value:report.eventId?'公演ID　'+report.eventId:'',size:9,color:slate}
  ].filter(t=>t.value).flatMap(t=>wrap(t.value,area,t.size).map(value=>({...t,value})));
  const inspection=report.warning?.startsWith('確認用・配布禁止');
  const flag=[report.warning,report.delivery].filter(Boolean).join(' ／ ').replace('下書き ／ 未同期下書き','未同期下書き');
  const top = (inspection?72:39) + heading.reduce((h,t)=>h+t.size+5,0);
  const footer=H-58;
  if (top>footer-105) throw new Error('公演名または会場名が長すぎます。');
  const layout = size=>{
    const step = size*1.3;
    const cells = row=>row.map((v,i)=>wrap(v,columns[i].width-(i===0?6:12),size));
    const height = row=>step*Math.max(...row.map(lines=>lines.length))+7;
    const header=cells(columns.map(c=>c.title));
    const body=report.rows.map(cells);
    const headerHeight=height(header);
    return {size,step,header,body,height,headerHeight,total:top+headerHeight+body.reduce((n,row)=>n+height(row),0)};
  };
  let grid;
  for (const size of report.size==='auto'?[14,13,12,11,10,9]:[Number(report.size)]) {
    grid=layout(size);
    if (grid.total<=footer) break;
  }
  const {size,step,header,headerHeight,body,height}=grid;
  const extra=body.length && grid.total<=footer?Math.min(18,Math.max(0,(footer-grid.total-1)/body.length)):0;
  const pageRows=[];
  let page,y;
  const text=(value,x,top,size,color=ink)=>page.drawText(value,{x,y:H-top-size,size,font,color});
  const rect=(x,top,width,height,color)=>page.drawRectangle({x,y:H-top-height,width,height,color});
  function drawRow(row,index) {
    const head=index<0, h=height(row)+(head?0:extra);
    const back=head?ink:bands[report.kinds[index]] || (index%2?pale:paper);
    let x=pad;
    row.forEach((lines,i)=>{
      const w=columns[i].width;
      rect(x,y,w,h,back);
      const shift=(h-lines.length*step)/2-1;
      lines.forEach((line,k)=>{
        const dx=i===0||i===2?(w-font.widthOfTextAtSize(line,size))/2:6;
        text(line,x+dx,y+shift+k*step,size,head?paper:ink);
      });
      if (!head) rect(x,y,.5,h,border);
      x+=w;
    });
    rect(x-.5,y,.5,h,border);
    y+=h;
    rect(pad,y-.5,area,.5,border);
  }
  function nextPage() {
    page=doc.addPage([W,H]);
    pageRows.push([]);
    rect(pad,17,24,3,accent);
    text('SETLIST   /   進行表     /     '+report.role,pad+31,13,10,accent);
    text('rev.'+report.revision,pad+302,11,13,ink);
    if(inspection){
      const alert=color(.68,.04,.04,0);
      page.drawRectangle({x:pad+1,y:H-58,width:area-2,height:27,borderWidth:2,borderColor:alert});
      text('確認用・配布禁止',pad+10,34,15,alert);
      text(flag.slice('確認用・配布禁止'.length).replace(/^ ／ /,''),pad+165,35,12,alert);
    }else if(flag)text(flag,pad+364,11,Math.min(12,218/font.widthOfTextAtSize(flag,1)),report.warning?color(.72,.08,.08,0):slate);
    const stamp='出力　'+report.stamp;
    text(stamp,W-pad-font.widthOfTextAtSize(stamp,10),13,10,slate);
    y=inspection?65:32;
    heading.forEach(t=>{text(t.value,pad,y,t.size,t.color);y+=t.size+5;});
    y=top;
    drawRow(header,-1);
  }
  // Keep the greedy page count, then even out adjacent pages without splitting rows.
  const capacity=footer-top-headerHeight;
  const starts=new Set();
  if (report.balance && grid.total>footer && body.every(r=>height(r)<=capacity)) {
    const groups=[];
    body.forEach((row,i)=>{
      if (!groups.length || groups.at(-1).used+height(row)>capacity) groups.push({start:i,used:0});
      groups.at(-1).used+=height(row);
    });
    for (let pass=0;pass<groups.length;pass++) {
      let moved=false;
      for (let i=groups.length-1;i>0;i--) {
        const a=groups[i-1],b=groups[i];
        while (b.start>a.start+1) {
          const h=height(body[b.start-1]);
          if (a.used-b.used<=h || b.used+h>capacity) break;
          a.used-=h; b.used+=h; b.start--; moved=true;
        }
      }
      if (!moved) break;
    }
    groups.slice(1).forEach(group=>starts.add(group.start));
  }
  nextPage();
  body.forEach((row,i)=>{
    // Keep rows together unless one row exceeds a full page.
    if (starts.has(i)) nextPage();
    const isPair=!starts.size && i===body.length-2 && height(row)+height(body[i+1])<=footer-top-headerHeight;
    if ((y+height(row)>footer || (isPair && y+height(row)+height(body[i+1])>footer)) && y>top+headerHeight) nextPage();
    let split=false;
    while (y+height(row)>footer) {
      const count=Math.floor((footer-y-8)/step);
      if (count<1) throw new Error('1ページに収まるように見出しを短くしてください。');
      const first=row[0][0];
      const piece=row.map(lines=>lines.splice(0,count));
      split=true;
      pageRows.at(-1).push({index:i,part:piece.flat(),cells:piece});
      drawRow(piece,i);
      if (!row[0].length) row[0]=[first];
      nextPage();
    }
    pageRows.at(-1).push({index:i,part:split?row.flat():null,cells:split?row:null});
    drawRow(row,i);
  });
  const pages=doc.getPageCount();
  doc.getPages().forEach((p,i)=>{
    page=p;
    rect(pad,footer+6,area,29,pale);
    text('TOTAL    '+report.summary,pad+8,footer+11,13,accent);
    text((i+1)+' / '+pages,W-pad-57,footer+12,11,slate);
  });
  return {bytes:await doc.save(),size_pt:size,pages,pageRows,missing:[...missing].join(' ')};
};

// STORE (uncompressed) ZIP. PDF streams are already compressed. Names use UTF-8.
window.stagePdfArchive = async function(files) {
  const entries=[],directory=[];
  let offset=0,dirSize=0;
  const now=new Date();
  for (const file of files) {
    const name=new TextEncoder().encode(file.name);
    const data=new Uint8Array(await file.arrayBuffer());
    let crc=0xffffffff;
    for (const byte of data) {
      crc^=byte;
      for (let bit=0;bit<8;bit++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    const local=new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);
    local.setUint16(6,0x0800,true);
    local.setUint16(10,(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),true);
    local.setUint16(12,((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),true);
    local.setUint32(14,~crc,true);
    local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true);
    local.setUint16(26,name.length,true);
    entries.push(local,name,data);
    const record=new DataView(new ArrayBuffer(46));
    record.setUint32(0,0x02014b50,true);
    record.setUint16(4,20,true);
    new Uint8Array(record.buffer,6,26).set(new Uint8Array(local.buffer,4));
    record.setUint32(42,offset,true);
    directory.push(record,name);
    offset+=30+name.length+data.length;
    dirSize+=46+name.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);
  end.setUint16(10,files.length,true);
  end.setUint32(12,dirSize,true);
  end.setUint32(16,offset,true);
  return new Blob([...entries,...directory,end],{type:'application/zip'});
};

// Read the actual serialized PDF with a second library. Compare all printable text in
// drawing order including repeated page headings, wrapped rows and footers.
window.checkStagePdf = async function(report,output) {
  const {bytes,pages,missing,pageRows}=output;
  if (missing) throw new Error('未対応の文字があります（'+missing+'）。表記を変更してください。');
  const pdf=await import('./pdf.min.mjs?release=v51');
  pdf.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs?release=v51',document.baseURI).href;
  const task=pdf.getDocument({data:bytes.slice(),disableFontFace:true,isEvalSupported:false,useSystemFonts:false});
  const plain=s=>String(s).normalize('NFC').replace(/[\s\uFE0E\uFE0F]/g,'');
  try {
    const doc=await task.promise;
    if(report.output_id && (await doc.getMetadata()).info.Subject!=='Backstage output '+report.output_id)throw Error('PDF出力IDが一致しません。');
    if (doc.numPages!==pages || pageRows.length!==pages) throw new Error('ページ数が一致しません。');
    let next=0,parts=null;
    for (let i=0;i<pages;i++) {
      const page=await doc.getPage(i+1),{width,height}=page.getViewport({scale:1});
      if (Math.abs(width-841.89)>.05 || Math.abs(height-595.28)>.05) throw new Error('A4横の寸法と異なります。');
      const content=await page.getTextContent({disableNormalization:true});
      const text=plain(content.items.map(t=>t.str||'').join(''));
      const flag=[report.warning,report.delivery].filter(Boolean).join(' ／ ').replace('下書き ／ 未同期下書き','未同期下書き');
      const inspection=report.warning?.startsWith('確認用・配布禁止');
      if(inspection&&!content.items.some(t=>t.str?.includes('確認用・配布禁止')&&t.height>=10))throw Error('確認用の警告表示を確認できません。');
      const expected=['SETLIST / 進行表 / ',report.role,'rev.'+report.revision,inspection?flag.replace('確認用・配布禁止 ／ ','確認用・配布禁止'):flag,
        '出力',report.stamp,report.artist,report.meta,report.event?' / '+report.event:'',report.counts,
        report.eventId?'公演ID '+report.eventId:'',...report.columns.map(c=>c.title)];
      for (const {index,part} of pageRows[i]) {
        if(index!==next) throw new Error('ページ間で行の欠落・重複または順序の違いがあります。');
        if (part) {
          const cols=pageRows[i].find(row=>row.index===index).cells;
          if (!cols || cols.length!==report.columns.length) throw new Error('分割行の列数が異なります。');
          if (!parts) parts=cols.map(()=> '');
          cols.forEach((lines,k)=>{if(k || !parts[k]) parts[k]+=lines.join('');});
          if (pageRows[i+1]?.[0]?.index!==index) {
            if(parts.some((v,k)=>plain(v)!==plain(report.rows[index][k]))) throw new Error('分割行の内容が一致しません。');
            parts=null;next++;
          }
        } else {
          if(parts) throw new Error('分割行の続きがありません。');
          next++;
        }
        expected.push(...(part || report.rows[index]));
      }
      expected.push('TOTAL',report.summary,(i+1)+' / '+pages);
      if (text!==plain(expected.join(''))) throw new Error((i+1)+'ページ目の本文が配布予定と異なります。');
    }
    if (next!==report.rows.length || parts) throw new Error('明細の行数が一致しません。');
  } finally {await task.destroy();}
  return true;
};

// Our generator only emits UTF-8 STORE entries. Do not trust filenames or
// directory counts alone. Check both headers, CRC and every verified PDF byte.
window.checkStageArchive=(blob,files)=>checkArchiveContents(blob,files,4);
window.checkEvidenceArchive=(blob,files)=>checkArchiveContents(blob,files,files.length);
async function checkArchiveContents(blob,files,count) {
  const bytes=new Uint8Array(await blob.arrayBuffer()),view=new DataView(bytes.buffer);
  const u32=i=>view.getUint32(i,true),u16=i=>view.getUint16(i,true);
  const utf8=new TextDecoder('utf-8',{fatal:true});
  const ensure=ok=>{if (!ok) throw new Error('ZIP内のファイル名・件数またはファイル内容が一致しません。');};
  const end=bytes.length-22;
  ensure(end>=0 && u32(end)===0x06054b50 && !u16(end+20) && !u32(end+4) &&
    count>0 && files.length===count && new Set(files.map(f=>f.name)).size===count && u16(end+8)===count && u16(end+10)===count);
  let directory=u32(end+16),offset=0;
  ensure(directory+u32(end+12)===end);
  for (const file of files) {
    ensure(u32(directory)===0x02014b50 && u32(offset)===0x04034b50 && u32(directory+42)===offset);
    const size=u32(offset+18),length=u16(offset+26),start=offset+30+length;
    ensure(u16(offset+6)===0x800 && !u16(offset+8) && size===file.size && u32(offset+22)===size &&
      !u16(offset+28) && !u16(directory+30) && !u16(directory+32) && start+size<=u32(end+16));
    for(let i=0;i<26;i++) ensure(bytes[offset+4+i]===bytes[directory+6+i]);
    ensure(utf8.decode(bytes.subarray(offset+30,start))===file.name &&
      utf8.decode(bytes.subarray(directory+46,directory+46+length))===file.name);
    const expected=new Uint8Array(await file.arrayBuffer());
    let crc=0xffffffff;
    for(let i=0;i<size;i++) {
      ensure(bytes[start+i]===expected[i]);
      crc^=bytes[start+i];
      for(let bit=0;bit<8;bit++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
    }
    ensure((~crc>>>0)===u32(offset+14));
    offset=start+size;directory+=46+length;
  }
  ensure(offset===u32(end+16) && directory===end);
  return true;
};

// Read only this app's uncompressed ZIP format, in memory. Validate both directories and CRC before using any member.
window.readStageArchive=async function(blob,limit=32){
  const fail=()=>{throw Error('このアプリの元のZIPを選択してください。破損・再圧縮・未対応形式の可能性があります。');};
  if(blob.size<22||blob.size>64*1024*1024)fail();
  const bytes=new Uint8Array(await blob.arrayBuffer()),view=new DataView(bytes.buffer);
  const end=bytes.length-22,count=view.getUint16(end+10,true),files=[];
  if(!count||count>limit||view.getUint32(end,true)!==0x06054b50)fail();
  const utf8=new TextDecoder('utf-8',{fatal:true});
  let pos=0;
  for(let i=0;i<count;i++){
    if(pos+30>end||view.getUint32(pos,true)!==0x04034b50||view.getUint16(pos+8,true)!==0)fail();
    const start=pos+30+view.getUint16(pos+26,true),stop=start+view.getUint32(pos+18,true);
    if(stop>end||start>pos+1054)fail();
    const name=utf8.decode(bytes.subarray(pos+30,start));
    if(!name||/[\\/\x00-\x1f]/.test(name)||files.some(f=>f.name===name))fail();
    files.push(new File([blob.slice(start,stop)],name));
    pos=stop;
  }
  await checkArchiveContents(blob,files,count);
  return files;
};
