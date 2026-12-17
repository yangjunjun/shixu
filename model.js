function plan(p,strict=false){
 const fail=m=>{throw Error(m)}
 const check=(b,m='项目数据不完整')=>{if(!b)fail(m)}
 const num=n=>Number.isSafeInteger(n)&&n>=0
 const valid=s=>typeof s=='string'&&s.trim()&&s.length<=100
 check(p.v===1&&valid(p.name)&&['分钟','秒','小时'].includes(p.unit)&&typeof p.auto==='boolean'&&Array.isArray(p.rows)&&p.rows.length&&Array.isArray(p.edges))
 const list=p.rows.flatMap(r=>r.tasks),by=new Map(),order=[]
 for(const [i,r] of p.rows.entries()){
  check(valid(r.name)&&Array.isArray(r.tasks))
  for(const t of r.tasks){
   check(/^[a-zA-Z0-9_-]+$/.test(t.id)&&typeof t.id==='string'&&!by.has(t.id)&&valid(t.name)&&num(t.d)&&t.d>0&&num(t.min)&&num(t.c)&&t.c<6&&(num(t.s)||t.s==null&&!strict),'任务参数或 ID 无效')
   by.set(t.id,{t,i,pre:new Set(),next:new Set()})
  }
 }
 function link(a,b){check(by.has(a)&&by.has(b)&&a!==b,'依赖无效，不能连接自身或不存在的任务');by.get(a).next.add(b);by.get(b).pre.add(a)}
 for(const r of p.rows)r.tasks.slice(1).forEach((t,j)=>link(r.tasks[j].id,t.id))
 const seen=new Set()
 for(const pair of p.edges){check(Array.isArray(pair)&&pair.length===2);check(!seen.has(pair.join(':')),'该依赖已存在');seen.add(pair.join(':'));link(...pair)}
 let total=0,T=0
 function visit(n,path){
  if(n.done)return
  if(n.busy)fail('循环依赖 · '+[...path.slice(path.indexOf(n)),n].reverse().map(k=>k.t.name).join(' → '))
  n.busy=true
  const t=n.t
  let es=t.min,required=t.min
  for(const id of n.pre){
   const a=by.get(id);visit(a,[...path,n])
   es=Math.max(es,a.ef);required=Math.max(required,a.end)
  }
  if(!p.auto&&t.s!=null&&t.s<required)fail('「'+t.name+'」时间冲突，请开启联动或调整位置')
  if(strict&&p.auto)check(t.s===required,'排程与依赖不一致')
  if(p.auto||t.s==null)t.s=required
  Object.assign(n,{es,ef:es+t.d,end:t.s+t.d,done:true})
  check(num(n.end),'时间超出范围')
  T=Math.max(T,n.ef);total=Math.max(total,n.end);order.push(n)
 }
 for(const n of by.values())visit(n,[])
 for(const n of order.reverse()){
  n.slack=Math.min(T,...[...n.next].map(id=>by.get(id).ls))-n.ef
  n.ls=n.es+n.slack
 }
 return {by,total,T,list}
}
function demo(){
 let k=0
 const task=(name,d,c,min=0)=>({name,d,c,min,id:'t'+ ++k})
 return {v:1,name:'发布流程',unit:'分钟',auto:true,edges:[],rows:[
 [task('安装依赖',2,0),task('构建项目',4,1),task('部署环境',3,2),task('冒烟测试',3,3)],
 [task('代码检查',3,3),task('单元测试',5,4)],
 [task('准备数据',4,5,2),task('接口测试',5,1)],[]
 ].map((tasks,i)=>({name:'轨道 '+(i+1),tasks}))}
}
