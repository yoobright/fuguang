(function(){
 'use strict';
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
   boot.setAttribute('data-error',code);phase.textContent=msg[0];note.textContent=msg[1];
   var summary=document.createElement('summary');summary.textContent='错误详情';detail.appendChild(summary);
   detail.appendChild(document.createTextNode(code+' · '+String(info&&info.message||info||msg[0]).slice(0,590)));
   detail.hidden=false;options()
 }
 function label(txt){if(!stopped&&!isReady)phase.textContent=txt}
 function wait(){
   clearTimeout(timer);
   if(!document.hidden&&!stopped&&!isReady)timer=setTimeout(function(){
     note.textContent='仍在等待第一帧。可以继续等待，也可以重新加载三维。';options()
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
