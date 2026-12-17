const assert=require('node:assert/strict')
const {demo,plan}=new Function(require('fs').readFileSync('docs/model.js','utf8')+';return {demo,plan}')()
let p=demo(),z=plan(p)
assert.equal(z.total,12)
assert.deepEqual(z.list.filter(t=>t.s<=6&&t.s+t.d>6).map(t=>t.name),['部署环境','单元测试','接口测试'])
p.edges.push(['t3','t8'])
z=plan(p)
assert.deepEqual([z.total,z.by.get('t8').t.s,z.by.get('t4').slack],[14,9,2])
z.by.get('t3').t.d=1
z=plan(p)
assert.deepEqual([z.total,z.by.get('t8').t.s,z.by.get('t4').t.s],[12,7,7])
assert.equal(plan(JSON.parse(JSON.stringify(p)),true).total,12)
p.edges.push(['t8','t1'])
assert.throws(()=>plan(p),/循环/)
p=demo();let [a,b,c]=p.rows[0].tasks
p.rows[0].tasks=[a,b,c];p.rows.length=1
a.d=7;b.d=c.d=2;c.min=8
assert.equal(plan(p).total,11)
a.d=3;assert.equal(plan(p).total,10);assert.equal(c.s,8)
p.auto=false;a.d=4;assert.throws(()=>plan(p),/冲突/)
a.d=2;plan(p);assert.equal(b.s,3)
p.auto=true;p.rows[0].tasks=[a];p.rows.push({name:'B',tasks:[b]})
a.d=b.d=5;z=plan(p);assert.ok([...z.by.values()].every(n=>!n.slack))
a.d=4;z=plan(p);assert.equal(z.total,5);assert.equal(z.by.get(a.id).slack,1)
a.min=4;a.d=3;assert.equal(plan(p).total,7)
p=demo();plan(p);b=p.rows[1].tasks.pop();b.min=1;p.rows[3].tasks.push(b);plan(p)
assert.equal(plan(JSON.parse(JSON.stringify(p)),true).by.get(b.id).end,6)
for(let i=0;i<500;i++){
 p=demo()
 for(let r of p.rows)for(let t of r.tasks){t.d=Math.ceil(Math.random()*20)||1;t.min=Math.floor(Math.random()*8)}
 for(let j=1;j<=6;j++)if(Math.random()<.5)p.edges.push(['t'+j,'t'+(j+2)])
 z=plan(p)
 for(let n of z.by.values()){
 assert.ok(n.slack>=0&&n.t.s>=n.t.min)
 for(let id of n.pre)assert.ok(z.by.get(id).end<=n.t.s)
 const q=structuredClone(p);let t=plan(q).by.get(n.t.id).t;t.d+=n.slack+1
 assert.equal(plan(q).total,z.total+1)
 }
}
console.log('Example and 500 randomized schedules passed')
