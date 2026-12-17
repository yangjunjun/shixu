const $=s=>document.getElementById(s),copy=structuredClone,esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons={plus:'M12 5v14M5 12h14',minus:'M4 12h16',undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',folder:'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20',down:'M6 9l6 6 6-6',play:'M6 4l14 8-14 8z',pause:'M8 5v14M16 5v14',reset:'M5 5v14M20 5L9 12l11 7z',link:'M10 14l4-4M8 11l-3 3a4 4 0 0 0 6 6l3-3M16 13l3-3a4 4 0 0 0-6-6l-3 3',snap:'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0zM4 9h5m6 0h5',edge:'M2 4h7v5H2zM15 15h7v5h-7zM9 6h3v11h3',path:'M3 5h5v5H3zM16 14h5v5h-5zM8 7h10v7M5 10v7h5',fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',size:'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.1',copy:'M9 9h12v12H9zM15 6V3H3v12h3',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',close:'M6 6l12 12M6 18L18 6',more:'M4 12h.2m7.8 0h.2m7.8 0h.2'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='more'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const colors=['#aaddff','#c5bcff','#ffcaab','#a5edcd','#92bdff','#ffdf91'],inks=['#123f67','#362e75','#773820','#15553e','#123d83','#714a13']
const sc=$('scroll'),board=$('board'),dlg=$('dlg'),key='shixu-v1'
let p=demo(),sel='t6',m,back=[],future=[],snap=true,critical=false,lines=true,zoom=1,L,W,H,R,drag=null,pos=0,running=false,clock=0,timer
try{const stored=JSON.parse(localStorage.getItem(key));if(stored){plan(stored,true);p=stored}}catch{}
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3300)}
function save(){try{localStorage.setItem(key,JSON.stringify(p));$('saved').textContent='已保存至本地'}catch{$('saved').textContent='保存失败，请导出'}}
function finish(){pausePlayback();save();draw()}
function commit(q,id=sel){
 try{plan(q);back.push([p,sel]);if(back.length>100)back.shift();future=[];p=q;sel=id;finish();return true}
 catch(e){notify(e.message);draw();return false}
}
function edit(fn,id=sel){let q=copy(p);fn(q,plan(q).by.get(sel)?.t);return commit(q,id)}
function historyStep(d){const a=d<0?back:future,b=d<0?future:back;if(a.length){b.push([p,sel]);[p,sel]=a.pop();finish()}}
function autoChange(){
 let q=copy(p);q.auto=!q.auto
 if(q.auto){const z=plan(q),diff=z.list.filter(t=>m.by.get(t.id).t.s!==t.s);if(diff.length&&!confirm('开启联动后将调整以下任务（'+q.unit+'）\n'+diff.map(t=>t.name+'  '+m.by.get(t.id).t.s+' → '+t.s).join('\n')))return}
 commit(q)
}
function scale(f){zoom=Math.max(.05,Math.min(6,zoom*f));draw()}
function fit(){zoom=12/Math.max(1,m.total);sc.scrollLeft=0;draw()}
function draw(){
 m=plan(p);if(!m.by.has(sel))sel=m.list[0]?.id
 $('project').innerHTML='<b>'+esc(p.name)+'</b>'+icon('down')
 $('undo').disabled=!back.length;$('redo').disabled=!future.length
 for(const [k,v] of Object.entries({auto:p.auto,snap,critical,lines})){$(k).classList.toggle('on',v);$(k).setAttribute('aria-pressed',v)}
 $('percent').textContent=Math.round(zoom*100)+'%'
 L=parseFloat(getComputedStyle(document.body).getPropertyValue('--left'))
 W=Math.max(.001,(sc.clientWidth-L-32)/12*zoom)
 render(p,m);props();seek(Math.min(pos,m.total))
}
function render(q,z){
 const end=Math.max(z.total,drag?.extent||0),width=Math.max(sc.clientWidth,L+W*end+32)
 board.style.width=width+'px'
 const step=Math.max(1,Math.ceil(37/W)),u=q.unit
 board.style.setProperty('--step',step*W+'px')
 let ticks=''
 for(let x=0;x<=(width-L-16)/W&&x<step*3000;x+=step)ticks+='<span class="tick" style="left:'+x*W+'px">'+x+'</span>'
 $('total').innerHTML='总耗时 <b>'+(drag&&z.total!==m.total?m.total+' → ':'')+z.total+'</b> '+u+(z.T!==z.total?' · 最早 '+z.T:'')
 board.innerHTML='<div class="ruler"><div class="lane">时间（'+u+'）</div><div class="grid">'+ticks+'</div></div>'+q.rows.map((r,i)=>{
 let body='',prev=0
 for(const t of r.tasks){
 const n=z.by.get(t.id),w=t.d*W
 if(t.s>prev)body+='<div style="position:absolute;height:100%;left:'+prev*W+'px;width:'+(t.s-prev)*W+'px" title="'+esc(reason(n,z))+'"></div>'
 prev=n.end
 if(critical&&!n.slack&&t.min>0&&n.es===t.min&&t.min>prevTime(n,z))body+='<div style="position:absolute;top:48%;left:'+prevTime(n,z)*W+'px;width:'+(t.min-prevTime(n,z))*W+'px;border-top:3px dotted #db761a" title="手动等待"></div>'
 if(critical&&n.es!==t.s)body+='<div class="ghost" style="left:'+n.es*W+'px;width:'+w+'px"></div>'
 body+='<div data-id="'+t.id+'" title="'+esc(t.name+' · '+t.s+'–'+n.end+' '+u+' · '+reason(n,z))+'" class="task '+(sel===t.id?'selected ':'')+(critical&&!n.slack?'key':'')+'" style="left:'+t.s*W+'px;width:'+w+'px;--bg:'+colors[t.c]+';--ink:'+inks[t.c]+';'+(w<52?'padding:0 3px;':'')+'"><strong>'+esc(t.name)+'</strong><span>'+t.d+' '+u+'</span><em data-action="left"></em><em data-action="right"></em><u data-action="wire" title="拖至后续任务创建依赖"></u></div>'
 }
 return '<div class="line" data-i="'+i+'"><div class="lane"><span class="grip" draggable="true" title="拖动轨道">⠿</span><b title="'+esc(r.name)+'">'+esc(r.name)+'</b><button onclick="rowMenu('+i+')">'+icon('more')+'</button></div><div class="grid">'+(body||'<button class="empty" style="width:'+Math.max(60,sc.clientWidth-L-30)+'px" onclick="add('+i+')">'+icon('plus')+'添加任务</button>')+'</div></div>'
 }).join('')+'<button class="newrow" onclick="newRow()" style="width:'+sc.clientWidth+'px">'+icon('plus')+'添加轨道</button><svg class="wires" id="wires"></svg><div id="needle"><i></i></div>'
 H=board.firstChild.getBoundingClientRect().height;R=board.children[1].getBoundingClientRect().height
 let paths=''
 if(lines||critical)for(const [a,b] of q.edges){
 const x=z.by.get(a),y=z.by.get(b),k=critical&&!x.slack&&!y.slack&&x.ef===y.es
 if(!lines&&!k)continue
 const ax=L+x.end*W,ay=H+(x.i+.5)*R,bx=L+y.t.s*W,by=H+(y.i+.5)*R,mid=ay+(y.i>=x.i?.5:-.5)*R
 const color=k?'#dc681d':a===sel||b===sel?'#2459ec':'#65799d'
 paths+='<path d="M'+(ax-10)+' '+ay+'V'+mid+'H'+(bx+10)+'V'+by+'" fill="none" stroke="'+color+'" stroke-width="2" marker-end="url(#arr)"/>'
 }
 $('wires').innerHTML='<defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#465ba0"/></marker></defs>'+paths+'<path id="guide" stroke="#285bfa" fill="none" stroke-dasharray="5 3" stroke-width="2"/>'
 paint(q,z)
}
function reason(n,z){
 const a=[...n.pre].map(id=>z.by.get(id)),last=a.filter(v=>v.end===n.t.s)
 return last.length?'等待 '+last.map(v=>v.t.name).join('、')+' 完成'+(a.length>1?' · 相差 '+(n.t.s-Math.min(...a.map(v=>v.end)))+' '+p.unit:''):n.t.s?'手动开始时间 '+n.t.s:'可立即开始'
}
function props(){
 const n=m.by.get(sel),box=$('props')
 if(!n){box.innerHTML='<button class="primary" onclick="add()">＋ 添加第一个任务</button>';return}
 const t=n.t
 box.innerHTML='<div class="flex"><div class="dot" style="background:'+colors[t.c]+'"></div><input id="name" maxlength="80" title="任务名称" value="'+esc(t.name)+'" onchange="edit((q,t)=>t.name=this.value.trim())"><label class="item">轨道<select class="rowselect" onchange="transfer(+this.value)">'+p.rows.map((r,i)=>'<option value="'+i+'" '+(i===n.i?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></label><label class="item">最早开始<input type="number" min="0" value="'+t.min+'" onchange="edit((q,t)=>t.min=t.s=+this.value)"></label><label class="item">时长<input type="number" min="1" value="'+t.d+'" onchange="edit((q,t)=>t.d=+this.value)">'+p.unit+'</label><div class="space"></div><div class="palette">'+colors.map((c,i)=>'<button title="颜色 '+(i+1)+'" class="'+(t.c===i?'active':'')+'" style="background:'+c+'" onclick="edit((q,t)=>t.c='+i+')"></button>').join('')+'</div><span class="div"></span><button title="复制" onclick="duplicate()">'+icon('copy')+'</button><button title="删除" class="danger" onclick="removeTask()">'+icon('trash')+'</button></div><div class="meta"><b>实际 '+t.s+' – '+n.end+' '+p.unit+'</b><span>'+esc(reason(n,m))+'</span><span>'+(n.slack?'可延迟 '+n.slack+' '+p.unit:'关键任务 · 时差 0')+'</span><button onclick="deps()">前置任务 ('+n.pre.size+')</button><button onclick="adj(-1)">前移</button><button onclick="adj(1)">后移</button><button onclick="follow()">紧跟前项</button></div>'
}
function uid(){return 'i'+Math.random().toString(36).slice(2)}
function add(i=m.by.get(sel)?.i??0,x=null){
 const id=uid()
 edit(q=>{
 const ar=q.rows[i].tasks,t={id,name:'新任务',d:1,c:m.list.length%6,min:x??0,s:x??null}
 let j=x==null?-1:ar.findIndex(v=>v.s>=x)
 ar.splice(j<0?ar.length:j,0,t)
 },id)
 if(sel===id){document.querySelector('[data-id="'+id+'"]').scrollIntoView({block:'nearest',inline:'nearest'});$('name').select()}
}
function newRow(){edit(q=>q.rows.push({name:'轨道 '+(q.rows.length+1),tasks:[]}));sc.scrollTop=sc.scrollHeight}
function removeTask(){
 if(!sel||p.edges.some(e=>e.includes(sel))&&!confirm('删除该任务及关联依赖线？'))return
 edit(q=>{q.rows.forEach(r=>r.tasks=r.tasks.filter(t=>t.id!==sel));q.edges=q.edges.filter(e=>!e.includes(sel))})
}
function duplicate(){let id=uid();edit((q,t)=>{let a=q.rows[m.by.get(sel).i].tasks;a.splice(a.indexOf(t)+1,0,{...t,id,name:t.name.slice(0,75)+' 副本',s:null,min:0})},id)}
function transfer(i){edit((q,t)=>{let a=q.rows[m.by.get(sel).i].tasks;a.splice(a.indexOf(t),1);t.min=t.s;q.rows[i].tasks.push(t)})}
function adj(k){edit((q,t)=>{let a=q.rows[m.by.get(sel).i].tasks,j=a.indexOf(t);if(a[j+k]){a.splice(j,1);a.splice(j+k,0,t);t.min=0;t.s=null}})}
function follow(){edit((q,t)=>{t.min=0;t.s=null})}
const coord=e=>(e.clientX-board.getBoundingClientRect().left-L)/W
const rowAt=e=>Math.min(p.rows.length-1,Math.max(0,Math.floor((e.clientY-board.getBoundingClientRect().top-H)/R)))
function tip(e,s){let b=$('tip');b.hidden=false;b.textContent=s;b.style.left=Math.max(4,Math.min(innerWidth-b.offsetWidth-6,e.clientX+14))+'px';b.style.top=Math.max(0,e.clientY-49)+'px'}
board.onpointerdown=e=>{
 if(e.button||e.target.closest('button,.lane'))return
 if(e.target.closest('.ruler')){pausePlayback();drag={mode:'seek'};seek(coord(e));return}
 let el=e.target.closest('.task');if(!el)return
 pausePlayback();sel=el.dataset.id
 board.querySelector('.selected')?.classList.remove('selected');el.classList.add('selected');props()
 drag={mode:e.target.dataset.action||'move',extent:m.total,x:e.clientX,y:e.clientY,orig:coord(e),n:m.by.get(sel)}
 e.preventDefault()
}
board.ondblclick=e=>{
 if(e.target.closest('button,.ruler'))return
 if(e.target.closest('.task'))$('name').select()
 else if(e.target.closest('.lane'))rowMenu(+e.target.closest('.line').dataset.i)
 else if(e.target.closest('.grid'))add(rowAt(e),Math.max(0,Math.round(coord(e))))
}
let scrollFrame
function movement(e){
 if(!drag)return
 if(drag.mode==='seek'){seek(coord(e));return}
 const d=drag,{t,i,end}=d.n
 if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return
 d.moved=true
 const rect=sc.getBoundingClientRect()
 cancelAnimationFrame(scrollFrame)
 let dx=e.clientX>rect.right-24?12:e.clientX<rect.left+L+12?-12:0,dy=e.clientY>rect.bottom-16?10:e.clientY<rect.top+H?-10:0
 if(dx||dy)scrollFrame=requestAnimationFrame(()=>{
 if(!drag)return
 if(dx>0&&sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-2){d.extent+=Math.max(1,30/W);board.style.width=(sc.scrollWidth+32)+'px'}
 let before=sc.scrollLeft+sc.scrollTop;sc.scrollBy(dx,dy);if(sc.scrollLeft+sc.scrollTop!==before)movement(e)
 })
 const x=coord(e),delta=x-d.orig
 if(d.mode==='wire'){
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.task')
 d.to=target?.dataset.id
 $('guide').setAttribute('d','M'+(L+end*W)+' '+(H+(i+.15)*R)+'L'+(L+x*W)+' '+(e.clientY-board.getBoundingClientRect().top))
 tip(e,d.to?'连接至 '+m.by.get(d.to).t.name:'拖到后续任务上');return
 }
 const q=copy(p),a=q.rows[i].tasks,v=a.find(o=>o.id===sel)
 let raw=(d.mode==='right'?end:t.s)+delta,near=null,dist=6/W
 if(snap&&!e.altKey)for(let k of m.list)if(k.id!==sel)for(let edge of [k.s,k.s+k.d])for(let j of d.mode==='move'?[edge,edge-t.d]:[edge]){
 if(Math.abs(j-raw)<=dist){near=j;dist=Math.abs(j-raw)}
 }
 let start=Math.max(0,Math.round(near??raw)),index=i
 if(d.mode==='right')v.d=Math.max(1,start-t.s)
 if(d.mode==='left'){
 let low=Math.max(0,...[...d.n.pre].map(id=>m.by.get(id).end))
 v.s=v.min=Math.max(low,Math.min(start,end-1));v.d=end-v.s
 }
 if(d.mode==='move'){
 index=rowAt(e);a.splice(a.indexOf(v),1)
 let b=q.rows[index].tasks,j=b.findIndex(k=>raw<k.s+k.d/2)
 if(j<0)j=b.length
 const prev=b[j-1]
 v.s=start;v.min=prev&&near===prev.s+prev.d?0:start
 b.splice(j,0,v)
 }
 try{
 const z=plan(q);d.result=q;render(q,z)
 board.children[index+1].classList.add('highlight')
 const ref=L+W*(d.mode==='right'?v.s+v.d:v.s)
 $('guide').setAttribute('d','M'+ref+' '+H+'v'+R*q.rows.length)
 tip(e,v.s+' – '+(v.s+v.d)+' · '+v.d+' '+q.unit+(d.mode==='move'&&start<v.s?' · '+reason(z.by.get(sel),z):''))
 }catch(err){d.result=null;render(p,m);board.children[index+1].classList.add('bad');tip(e,err.message)}
}
window.addEventListener('pointermove',movement)
function release(cancel=false){
 if(!drag)return
 const d=drag;drag=null;cancelAnimationFrame(scrollFrame);$('tip').hidden=true
 if(d.mode==='seek')return
 if(!cancel&&d.to){lines=true;edit(q=>q.edges.push([sel,d.to]))}
 else if(!cancel&&d.result)commit(d.result)
 else draw()
}
window.onpointerup=()=>release();window.onpointercancel=window.onblur=()=>release(true)
let source=null
board.ondragstart=e=>{if(!e.target.closest('.grip'))return;source=+e.target.closest('.line').dataset.i;e.dataTransfer.setData('text/plain',source)}
board.ondragover=e=>{if(source!=null)e.preventDefault()}
board.ondrop=e=>{if(source==null)return;e.preventDefault();const target=rowAt(e);edit(q=>q.rows.splice(target,0,q.rows.splice(source,1)[0]));source=null}
window.ondragend=()=>source=null
function paint(q,z){
 const bar=$('needle');bar.style.cssText='left:'+(L+W*pos)+'px;top:'+H+'px;height:'+R*q.rows.length+'px;display:'+(pos||running?'block':'none')
 for(let el of board.querySelectorAll('.task')){
 let n=z.by.get(el.dataset.id),active=running||pos>0
 el.classList.toggle('running',active&&pos>=n.t.s&&pos<n.end);el.classList.toggle('done',active&&pos>=n.end)
 const wait=[...n.pre].some(id=>z.by.get(id).end>pos)
 el.querySelector('span').textContent=n.t.d+' '+q.unit+(active?' · '+(pos>=n.end?'已完成':pos>=n.t.s?'执行中':wait?'等待前置':'未开始'):'')
 let pct=active?Math.max(0,Math.min(100,(pos-n.t.s)/n.t.d*100)):0
 el.style.backgroundImage='linear-gradient(to right,#ffffff50 '+pct+'%,transparent '+pct+'%)'
 }
}
function seek(x){pos=Math.max(0,Math.min(m.total,x));paint(p,m)}
function pausePlayback(){running=false;cancelAnimationFrame(clock);$('play').innerHTML=icon('play')+'模拟执行'}
function togglePlay(){
 if(running)return pausePlayback()
 if(!m.total)return notify('请先添加任务')
 if(pos>=m.total)pos=0
 running=true;$('play').innerHTML=icon('pause')+'暂停执行'
 let last=performance.now()
 function frame(now){
 seek(pos+(now-last)/1000*+$('speed').value);last=now
 if(pos*W>sc.scrollLeft+sc.clientWidth-L-15||pos*W<sc.scrollLeft)sc.scrollLeft=pos*W-40
 if(pos>=m.total)pausePlayback();else clock=requestAnimationFrame(frame)
 }
 clock=requestAnimationFrame(frame)
}
function modal(title,html){
 pausePlayback();dlg.innerHTML='<div class="flex"><h2>'+title+'</h2><div class="space"></div><button onclick="dlg.close()">'+icon('close')+'</button></div><hr>'+html
 if(!dlg.open)dlg.showModal()
}
function rowMenu(i){
 const r=p.rows[i]
 modal('轨道设置','<label>名称<input id="rn" maxlength="60" value="'+esc(r.name)+'"></label><p>'+r.tasks.length+' 个任务 · '+p.edges.filter(e=>r.tasks.some(t=>e.includes(t.id))).length+' 条关联依赖</p><div class="flex"><button class="danger" id="delrow">删除轨道</button><div class="space"></div><button id="savern" class="primary">保存</button></div>')
 $('savern').onclick=()=>{if(edit(q=>q.rows[i].name=$('rn').value.trim()))dlg.close()}
 $('delrow').onclick=()=>{
 const links=p.edges.filter(e=>r.tasks.some(t=>e.includes(t.id)))
 if(r.tasks.length&&!confirm('删除 '+r.tasks.map(t=>t.name).join('、')+'？\n'+links.map(e=>e.map(id=>m.by.get(id).t.name).join(' → ')).join('\n')))return
 edit(q=>{q.rows.splice(i,1);if(!q.rows.length)q.rows=[{name:'轨道 1',tasks:[]}];q.edges=q.edges.filter(e=>!r.tasks.some(t=>e.includes(t.id)))});dlg.close()
 }
}
function deps(){
 let n=m.by.get(sel),a=p.rows[n.i].tasks,prev=a[a.indexOf(n.t)-1]
 modal('前置任务 · '+esc(n.t.name),'<p>同轨前项　'+esc(prev?.name||'无')+'</p>'+p.edges.filter(e=>e[1]===sel).map(([id])=>'<div class="flex">'+esc(m.by.get(id).t.name)+'<div class="space"></div><button class="danger" onclick="unlinkTask(\''+id+'\')">移除依赖</button></div>').join('')+'<label>新增依赖<select id="pred"><option value="">选择前置任务</option>'+m.list.filter(t=>t.id!==sel&&!n.pre.has(t.id)).map(t=>'<option value="'+t.id+'">'+esc(p.rows[m.by.get(t.id).i].name+' / '+t.name)+'</option>').join('')+'</select></label><button class="primary" id="connect">添加依赖</button>')
 $('connect').onclick=()=>{let id=$('pred').value;if(id){dlg.close();lines=true;edit(q=>q.edges.push([id,sel]))}}
}
function unlinkTask(id){dlg.close();edit(q=>q.edges=q.edges.filter(e=>e[0]!==id||e[1]!==sel))}
function projects(){
 modal('项目管理','<div class="flex"><input id="pn" maxlength="60" style="flex:1" value="'+esc(p.name)+'"><button class="primary" id="rename">重命名</button></div><hr><button onclick="exportPlan()">导出项目 JSON</button><button onclick="$(\'file\').click()">从 JSON 导入</button><button onclick="replacePlan(demo())">加载发布流程示例</button><hr><div class="flex"><select id="unit"><option>分钟</option><option>秒</option><option>小时</option></select><button class="primary" onclick="blank()">新建空白项目</button></div><p>当前项目自动保存在此浏览器。切换前可导出 JSON 留存。</p>')
 $('rename').onclick=()=>{if($('pn').value.trim()){edit(q=>q.name=$('pn').value.trim());dlg.close()}}
}
function blank(){let q=demo();q.name='未命名项目';q.unit=$('unit').value;q.rows.forEach(r=>r.tasks=[]);replacePlan(q)}
function replacePlan(q){if(confirm('打开新项目？当前项目可通过撤销恢复，刷新后仅保留新项目。')){dlg.close();pos=0;zoom=1;sc.scrollTo(0,0);commit(q,null)}}
function exportPlan(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download=p.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);dlg.close()
}
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{let q=JSON.parse(await f.text());plan(q,true);replacePlan(q)}catch(err){dlg.close();notify('导入失败 · '+err.message)}
 e.target.value=''
}
function help(){modal('操作指南','<p><b>编排</b>　双击空白新增，拖动中央换位或换轨，拖两端调时长。按 Alt 暂停吸附，Esc 取消拖动。拖动轨道左侧点阵可调整行序。</p><p><b>联动</b>　同一轨道依次执行。手动留白会设置最早开始时间，点击「紧跟前项」清除。关闭联动时不挤动其他任务。</p><p><b>依赖</b>　拖动右上蓝点到后续任务。选中后续任务，在下方「前置任务」中移除连线。</p><p><b>关键路径</b>　橙色描边表示按最早排程计算的零时差任务。虚线框表示最早可行位置。</p><p><b>模拟</b>　1× 时每秒走一格，拖动刻度定位。Delete 删除，Ctrl / ⌘ + Z 撤销，加入 Shift 重做。</p>')}
window.onkeydown=e=>{
 if(dlg.open)return
 if(e.key==='Escape')return release(true)
 if(drag||e.target.matches('input,select,textarea'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyStep(e.shiftKey?1:-1)}
 if(e.key==='Delete')removeTask()
}
window.onresize=()=>{if(!drag)draw()}
draw()

function prevTime(n,z){return Math.max(0,...[...n.pre].map(id=>z.by.get(id).ef))}
