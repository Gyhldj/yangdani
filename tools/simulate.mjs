import assert from 'node:assert/strict'
import {create,act,choices,move,onLeave,highlights,apply,repairScene,restore} from '../js/engine.mjs'
import {defaults,fields,questions} from '../js/data/profile.mjs'
import {relations,paths,fastStory,text,echo} from '../js/data/story.mjs'
import {events,locks,repair,repairByLock,lostWage} from '../js/data/events.mjs'

let seed=20261215
function random(n){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return Math.floor(seed/4294967296*n)
}
const sample=a=>a[random(a.length)]
const count=(obj,k)=>obj[k]=(obj[k]||0)+1
const total=2000,rel={},road={},mom={},types=new Set(),seen=new Set()
for(let run=0;run<total;run++){
  const p={...defaults,income:3000+random(20000),savings:random(65)}
  for(const k in fields)p[k]=random(fields[k][1].length)
  let s=create(p,random(2**32)),steps=0,chapters=0,years=0
  while(s.phase!=='share'){
    assert(++steps<120)
    let i
    if(s.phase==='quiz')i=random(questions[s.quiz][1].length)
    if(s.phase==='plan'){
      for(let k=0;k<3;k++)while(s.plan[k]>0)move(s,k,-1)
      for(let n=0;n<6;n++)move(s,sample([0,1,2].filter(k=>!(k===1&&onLeave(s))&&s.plan[k]<5)),1)
    }
    if(s.phase==='event'){
      // 年内存款只含年初余额和事件即时花费；全年收支到岁末才结算。
      const b=s.book
      assert.equal(s.cash,b.opening-b.extra-(s.age===-1&&s.flags.quit?lostWage(s):0))
      if(s.index===0&&s.age===-1)assert.equal(s.cash,Math.round(p.savings*10000))
      assert.equal(JSON.stringify(restore(JSON.parse(JSON.stringify(s))).cash),JSON.stringify(s.cash))
      seen.add(s.event)
      const opts=choices(s)
      i=sample(opts.map((o,k)=>k).filter(k=>!opts[k].disabled))
      assert(!text(s,events[s.event].text+echo(s)).includes('undefined'))
    }
    if(s.phase==='repair')i=random(2)
    if(s.phase==='review'){
      years++
      const b=s.book
      assert.equal(s.cash,b.opening+b.wage+b.support-b.total-b.extra)
    }
    if(s.phase==='chapter'){
      chapters++;assert([2,3].includes(highlights(s).length))
      s=JSON.parse(JSON.stringify(s))
    }
    if(s.phase==='fast')assert(!text(s,fastStory(s).join('')).includes('undefined'))
    act(s,i)
    for(const v of [...Object.values(s.c),s.energy,s.self])assert(v>=0&&v<=100)
  }
  const e=s.end
  assert.equal(years,8);assert.equal(chapters,4);assert.equal(s.reports.length,3)
  assert.equal(new Set(e.memories.map(m=>m.id)).size,3)
  types.add(s.type);count(rel,relations[e.level][0]);count(road,paths[e.path][0]);count(mom,e.mom)
}
console.log(`完成 ${total} 局 · ${seen.size} 个场景（含分段） · ${types.size} 种孩子性格`)
for(const [label,stats] of Object.entries({亲子关系:rel,出路:road,妈妈类型:mom})){
  console.log(label)
  for(const [key,n] of Object.entries(stats))console.log(`${key} ${n} (${(100*n/total).toFixed(2)}%)`)
}
assert.equal(Object.keys(rel).length,5);assert(Math.max(...Object.values(rel))<0.6*total)
assert.equal(types.size,8);assert.equal(seen.size,Object.keys(events).length)
const s=create(defaults);s.age=3;s.temper={sensitive:90}
apply(s,{safe:2,rule:1,stress:1})
assert.deepEqual([s.c.safe,s.c.rule,s.c.stress],[54,49.5,40])

// 定向回归，选项按数据表顺序，从零开始。
function visit(trust,anxiety=50,energy=80){
  const game=create(defaults,42)
  Object.assign(game,{age:5,phase:'event',event:'visit',index:1,sex:'女',temper:{sensitive:50},energy,book:{extras:[],extra:0}})
  game.parent.anxiety=anxiety;game.c.trust=trust
  return game
}
function pickAndNext(game,i){act(game,i);assert.equal(game.phase,'result');act(game)}
for(const trust of [40,60]){
  const g=visit(trust)
  pickAndNext(g,0);assert.equal(g.event,'castle')
  pickAndNext(g,1);assert.equal(g.event,'time')
  pickAndNext(g,2);assert.equal(g.event,'after')
  assert.equal(g.memories.at(-1).child,trust<50?'妈妈不喜欢我的朋友。':'妈妈怕太晚了不安全。')
  assert.equal(g.c.rule,trust<50?49.5:51)
  pickAndNext(g,2);assert.equal(g.phase,'review')
}
const refused=visit(45)
pickAndNext(refused,2);assert.equal(refused.event,'after')
pickAndNext(refused,2);assert.equal(refused.flags.silent,1)
const tired=visit(50,75,10)
pickAndNext(tired,0);pickAndNext(tired,0)
assert.deepEqual(choices(tired).map(o=>!!o.disabled),[true,false,false,true])
pickAndNext(tired,1);assert.equal(tired.phase,'repair')
const scene=repairScene(tired),lockedLabels=[0,3].map(k=>text(tired,events.time.options[k].label))
assert.deepEqual(tired.fix,{event:'time',lock:'quiet',labels:lockedLabels})
assert.deepEqual(scene.labels,lockedLabels);assert.equal(scene.reason,locks.quiet);assert.equal(scene.options,repairByLock.quiet)
assert.throws(()=>act(JSON.parse(JSON.stringify(tired)),2),/不可选/)
const oldSave=JSON.parse(JSON.stringify(tired));oldSave.fix=true
assert.equal(repairScene(oldSave).options,repair);assert.equal(repairScene(oldSave).labels,undefined)
act(oldSave,0);assert.equal(oldSave.phase,'result');assert.equal(oldSave.selected,repair[0][0])
const energyBefore=tired.energy
pickAndNext(tired,0);assert.equal(tired.phase,'review')
assert.equal(tired.energy,energyBefore+repair[0][2].energy)
const warm0=visit(60)
// 每种锁都有专属的补救与“算了”文案，页数字数同事件规则。
for(const lock of Object.keys(locks)){
  assert.equal(repairByLock[lock].length,2,lock)
  for(const [label,result] of repairByLock[lock]){
    assert(text(warm0,label).length<=15,label)
    const n=text(warm0,result).length;assert(n>=30&&n<=80,`${lock} ${label} ${n}`)
  }
}
const warm=visit(60)
pickAndNext(warm,0);pickAndNext(warm,0);pickAndNext(warm,3)
assert.match(warm.memories.at(-1).child,/妈妈当守卫/)
assert.equal(warm.cash,defaults.savings*10000-35)
for(const event of Object.values(events)){
  const length=text(warm,event.text).length
  assert(length>=30&&length<=80,event.title)
  for(const option of event.options)assert(text(warm,option.label).length<=15,option.label)
}
console.log('定向回归通过：倍率、气质、信任双路径、拒客跳转、失控补救、城堡留饭、事件字数')
