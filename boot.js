(function(){
 'use strict';
 var direct=new URLSearchParams(location.search).get('view')
 if(!location.hash&&direct&&/^(face-id[0-9]{1,2}-clay|altar-clay|head-[123])$/.test(direct))history.replaceState(null,'','#'+direct)
 var boot=document.getElementById('boot'), phase=document.getElementById('phase');
 var localFile=location.protocol === 'file:';
 try{
   const u=new URL(location.href)
   if(u.searchParams.has('render')){
     u.searchParams.delete('render')
     history.replaceState(history.state,'',u.href)
   }
 }catch{}
 var note=document.createElement('p'), actions=document.createElement('div'), detail=document.createElement('details'), timer, isReady=false, stopped=false;
 note.className='explain';actions.className='options';actions.hidden=detail.hidden=true;
 boot.appendChild(note);boot.appendChild(actions);boot.appendChild(detail);
 function options(){
   if(!actions.hidden)return;
   actions.hidden=false;
   var reload=document.createElement('a');
   reload.textContent='重新加载三维';
   var address=new URL(location.href);
   address.searchParams.set('retry',String(Date.now()));
   reload.href=address.href;actions.appendChild(reload);

   if(!localFile&&navigator.clipboard&&navigator.clipboard.writeText){
     var copy=document.createElement('button');copy.type='button';copy.textContent='复制地址';
     copy.onclick=function(){navigator.clipboard.writeText(location.href).then(function(){copy.textContent='已复制'},function(){copy.textContent='请复制地址栏链接'})};
     actions.appendChild(copy)
   }
 }
 var errors={
  webgl:['浏览器未能创建 WebGL 2 画布','请在支持 WebGL 2 的浏览器中打开此页，确认已启用图形加速后重试。'],
  lost:['图形上下文已中断','请关闭占用显存的其他页面，再重新载入三维场景。'],
  script:['三维程序下载失败','请检查网络连接并重新加载。'],
  init:['三维场景初始化失败','请重试，或展开下方的错误详情查看原因。'],
  model:['三维资源读取失败','请检查网络或文件是否完整，然后重新加载。'],
  shadow:['材质编译失败','请检查显卡驱动与 WebGL 2 支持后重试。']
 };
 function fail(code,info){
   if(stopped)return;
   stopped=true;clearTimeout(timer);
   if(!document.body.contains(boot))document.body.appendChild(boot);
   Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'),function(d){if(d.close)d.close()});
   var msg=errors[code]||errors.init;
   boot.setAttribute('data-error',code);phase.textContent=msg[0];note.textContent=info&&info.login?info.message:msg[1];
   var summary=document.createElement('summary');summary.textContent='错误详情';detail.appendChild(summary);
   detail.appendChild(document.createTextNode(code+' · '+String(info&&info.message||info||msg[0]).slice(0,590)));
   detail.hidden=false;options()
 }
 function label(txt){if(!stopped&&!isReady)phase.textContent=txt}
 function wait(){
   clearTimeout(timer);
   if(!document.hidden&&!stopped&&!isReady)timer=setTimeout(function(){
     note.textContent='正在等待三维资源。可继续等待或重新连接。';options()
   },15000)
 }
 function ready(){
   if(stopped||isReady)return;
   isReady=true;clearTimeout(timer);boot.remove();
   document.removeEventListener('visibilitychange',wait)
 }
 var start=window.templeStart={get stopped(){return stopped},fail:fail,ready:ready,label:label};
 window.addEventListener('error',function(e){if(!isReady&&e.target===window&&e.message)fail('init',e.error||e.message)});
 window.addEventListener('unhandledrejection',function(e){if(!isReady)fail('init',e.reason)});
 document.addEventListener('visibilitychange',wait);wait();
 label('正在建立 WebGL 2 画布…');
 var reason='',gl,canvas;
 function problem(event){if(event.statusMessage)reason=event.statusMessage}
 for(var i=0;i<2;i++){
   canvas=document.createElement('canvas');
   canvas.addEventListener('webglcontextcreationerror',problem);
   try{
     gl=canvas.getContext('webgl2',{alpha:true,depth:true,antialias:true,preserveDrawingBuffer:false,powerPreference:i?'default':'high-performance'});
     if(gl&&!gl.isContextLost())break;
   }catch(e){reason=e.message}
   gl=null
 }
 if(!gl){fail('webgl',reason||'WebGL 2 上下文不可用，浏览器未返回具体原因。');return}
 canvas.addEventListener('webglcontextlost',function(){fail('lost')});
 start.canvas=canvas;start.context=gl;label('正在读取三维场景…')
})();
if(!window.templeStart.stopped){
 const match=location.hash.match(/^#(?:face|figure|hand)-(id(\d+))(?:-[rl])?(?:-clay)?$/)
 const groups={"id29": 7, "id30": 7, "id31": 6, "id32": 6, "id33": 6, "id34": 6, "id35": 8, "id36": 8, "id37": 8, "id38": 8, "id64": 5, "id65": 5, "id66": 5, "id67": 5, "id39": 7, "id40": 7, "id41": 6, "id42": 6, "id43": 8, "id44": 8, "id59": 5, "id60": 5, "id61": 5, "id62": 5, "id63": 5, "id27": 7, "id28": 7, "id45": 5, "id49": 5, "id54": 0, "id57": 4}, cards=[27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 54, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67]
 Object.assign(groups,{id0:1,id5:2,id10:3})
 const preload=[]
 if(/^#inscription-[1-4]$/.test(location.hash)){
  const ink=document.createElement('link')
  ink.rel='preload';ink.as='image';ink.href='assets/fine/soffit-8f0a5dcc4088.webp'
  document.head.appendChild(ink)
 }else if(location.hash==='#donor'||location.hash==='#figure-id68'){
  for(const file of ['dizi90.z','recess90.z','dizi90.webp','diziGlaze90.webp']){
   const part=document.createElement('link')
   part.rel='preload';part.href='assets/clay/'+file
   if(file.endsWith('.z')){part.as='fetch';part.crossOrigin='anonymous'}else part.as='image'
   document.head.appendChild(part)
  }
 }else if(match && !/^id(?:39|4[0-4])$/.test(match[1]) && Object.hasOwnProperty.call(groups,match[1])){
  preload.push(groups[match[1]])
  if(cards.includes(+match[2]))preload.push('card32-'+match[2])
  const p=document.getElementById('phase')
  if(p)p.textContent='正在读取第 '+match[2]+' 号造像…'
 }else if(/^#shrine-(?:near|view)-[0-4]$/.test(location.hash)){
  const k=Number(location.hash.slice(-1))
  preload.push(k)
  if(k===1||k===3){
   for(const file of k===1?['head0.webp?v=74','amitabha.webp']:['head10.webp?v=74','maitreya.webp']){
     const l=document.createElement('link')
     l.rel='preload';l.as='image';l.href='assets/clay/'+file
     document.head.appendChild(l)
   }
  }
 }else if(/^#(?:altar(?:-clay)?|shrine|beam58)$/.test(location.hash)){
  preload.push(location.hash==='#beam58'?3:2)
  if(location.hash.endsWith('-clay'))preload.push('portrait')
  if(!location.hash.endsWith('-clay')){
   const right=location.hash==='#beam58'
   for(const file of ['fine/altar-d10be036b8f4.webp',...(right?['clay/head10.webp?v=74','clay/maitreya.webp']:['clay/head5.webp?v=74','clay/shakyamuni.webp'])]){
    const l=document.createElement('link')
    l.rel='preload';l.as='image';l.href='assets/'+file
    document.head.appendChild(l)
   }
  }
 }
  if(/^#(?:shrine|altar|donor|figure|head|face|hand|beam|inscription|column|parts|west|entry)/.test(location.hash)&&location.protocol!=="file:"){const asset=document.createElement("link");asset.rel="preload",asset.as="fetch",asset.crossOrigin="anonymous",asset.href="assets/base/altar-f2455823b3d9.bin",document.head.appendChild(asset),window.templeStart.aperture148=!0}
const firstView115=location.protocol!=="file:" && /^(?:#(?:hall|bracket|interbay|corner-set))?$/.test(location.hash)
 window.templeStart.small115=firstView115
 for(const base of ['plaque','relief','foot','plate','mineral','timber']){
  const image=document.createElement('link')
  image.rel='preload'
  image.as='image'
  image.href='assets/base/'+base+(firstView115?'115':'')+'.webp'
  image.crossOrigin='anonymous'
  document.head.appendChild(image)
 }
const loadHall=attempt=>{
  const s=document.createElement('script')
  s.src="app.js?v=8336475c65e6"+(attempt?'&retry=1':'');s.fetchPriority='high'
  s.onerror=()=>attempt?window.templeStart.fail('script'):setTimeout(()=>loadHall(1),350)
  document.head.appendChild(s)
 }
 loadHall(0)
 for(const key of preload){
  const l=document.createElement('link')
  l.rel='preload';l.as='fetch';l.href='assets/clay/'+key+'.z?v=74';l.crossOrigin='anonymous'
  document.head.appendChild(l)
 }
}
