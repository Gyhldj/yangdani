import assert from 'node:assert/strict'
import {create,act,choices,move,onLeave,highlights,apply,repairScene,restore,match,eventText} from '../js/engine.mjs'
import {build,convertEvent} from './import_content.mjs'
import {baseEvents,merge,mergeExtra} from '../js/data/events.mjs'
import {jobs,chapterEnds,years as yearsData} from '../js/data/profile.mjs'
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
const total=2000,rel={},road={},mom={},types=new Set(),seen=new Set(),poolCount={}
for(let run=0;run<total;run++){
  const p={...defaults,income:3000+random(20000),savings:random(65)}
  for(const k in fields)p[k]=random(fields[k][1].length)
  let s=create(p,random(2**32)),steps=0,chapters=0,years=0,prev=null,yearEvents=[]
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
      if(s.event==='sound')assert.equal(s.cash,Math.round(p.savings*10000))
      // 顺序：同学来家里玩那条链不能被池事件插断；池事件章末年在最后一个固定事件之前，其他年份在最后
      const fixed=yearsData[s.age+1][3]
      if(s.event==='castle')assert.equal(prev,'visit');if(s.event==='time')assert.equal(prev,'castle')
      if(s.event==='after')assert(['time','visit'].includes(prev),prev)
      if(events[s.event].pool)count(poolCount,s.event)
      yearEvents.push(s.event)
      assert.equal(JSON.stringify(restore(JSON.parse(JSON.stringify(s))).cash),JSON.stringify(s.cash))
      seen.add(s.event)
      const opts=choices(s)
      i=sample(opts.map((o,k)=>k).filter(k=>!opts[k].disabled))
      assert(!text(s,events[s.event].text+echo(s)).includes('undefined'))
    }
    if(s.phase==='repair')i=random(2)
    if(s.phase==='review'){
      years++
      const fixedIds=yearsData[s.age+1][3],pool=yearEvents.find(id=>events[id].pool)
      if(pool){
        const at=yearEvents.indexOf(pool)
        if(chapterEnds.includes(s.age))assert.equal(at,yearEvents.indexOf(fixedIds.at(-1))-1,`章末年池事件应紧挨在最后一个固定事件之前：${yearEvents}`)
        else assert.equal(at,yearEvents.length-1,`非章末年池事件放最后：${yearEvents}`)
      }
      assert.equal(yearEvents.filter(id=>events[id].pool).length<=1,true)
      if(chapterEnds.includes(s.age))assert.equal(yearEvents.at(-1),fixedIds.at(-1)) // 章末最后一幕永远是固定的章末抉择
      yearEvents=[]
      const b=s.book
      assert.equal(s.cash,b.opening+b.wage+b.support-b.total-b.extra)
    }
    if(s.phase==='chapter'){
      chapters++;assert([2,3].includes(highlights(s).length))
      s=JSON.parse(JSON.stringify(s))
    }
    if(s.phase==='fast')assert(!text(s,fastStory(s).join('')).includes('undefined'))
    if(s.phase==='event')prev=s.event
    act(s,i)
    for(const v of [...Object.values(s.c),s.energy,s.self])assert(v>=0&&v<=100)
  }
  const e=s.end
  assert.equal(years,8);assert.equal(chapters,4);assert.equal(s.reports.length,3)
  assert.equal(new Set(e.memories.map(m=>m.id)).size,3)
  types.add(s.type);count(rel,relations[e.level][0]);count(road,paths[e.path][0]);count(mom,e.mom)
}
console.log(`完成 ${total} 局 · ${seen.size} 个场景（含分段） · ${types.size} 种孩子性格`)
for(const [label,stats] of Object.entries({亲子关系:rel,出路:road,妈妈类型:mom,'池事件被抽到次数':poolCount})){
  console.log(label)
  for(const [key,n] of Object.entries(stats).sort())console.log(`${key} ${n} (${(100*n/total).toFixed(2)}%)`)
}
assert.equal(Object.keys(rel).length,5);assert(Math.max(...Object.values(rel))<0.6*total)
assert.equal(types.size,8);assert.equal(seen.size,Object.keys(events).length)
const s=create(defaults);s.age=3;s.temper={sensitive:90}
apply(s,{safe:2,rule:1,stress:1})
assert.deepEqual([s.c.safe,s.c.rule,s.c.stress],[54,49.5,40])

// 定向回归：选项按 flag 或 label 定位（选项数随文案扩充会变），下标是过滤后列表里的位置。
function visit(trust,anxiety=50,energy=80){
  const game=create(defaults,42)
  // poolAge:5 表示今年的池事件已抽过，定向回归不受池事件干扰
  Object.assign(game,{age:5,poolAge:5,phase:'event',event:'visit',index:1,sex:'女',temper:{sensitive:50},energy,book:{extras:[],extra:0}})
  game.parent.anxiety=anxiety;game.c.trust=trust
  return game
}
const at=(game,key)=>{
  const k=choices(game).findIndex(o=>o.flag===key||o.label.includes(key))
  assert(k>=0,`找不到选项 ${key}`);return k
}
function pickAndNext(game,key){act(game,typeof key==='number'?key:at(game,key));assert.equal(game.phase,'result');act(game)}
for(const trust of [40,60]){
  const g=visit(trust)
  pickAndNext(g,'进来吧，我去切水果');assert.equal(g.event,'castle')
  pickAndNext(g,'玩完要自己收拾好');assert.equal(g.event,'time')
  pickAndNext(g,'sent');assert.equal(g.event,'after')
  assert.equal(g.memories.at(-1).child,trust<50?'妈妈不喜欢我的朋友。':'妈妈怕太晚了不安全。')
  assert.equal(g.c.rule,trust<50?49.5:51)
  pickAndNext(g,'silent');assert.equal(g.phase,'review')
}
const refused=visit(45)
pickAndNext(refused,'refused');assert.equal(refused.event,'after')
pickAndNext(refused,'silent');assert.equal(refused.flags.silent,1)
const tired=visit(50,75,10)
pickAndNext(tired,'进来吧，我去切水果');pickAndNext(tired,'guard')
// 时间事件里只有“等家长接”和“留同学吃饭”带 quiet 锁，其余不受影响
assert.deepEqual(choices(tired).filter(o=>o.disabled).map(o=>o.flag),['hint','dinner'])
assert(choices(tired).filter(o=>!o.disabled).length>=2)
pickAndNext(tired,'再玩二十分钟');assert.equal(tired.phase,'repair')
const scene=repairScene(tired),lockedLabels=['hint','dinner'].map(f=>text(tired,events.time.options.find(o=>o.flag===f).label))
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
pickAndNext(warm,'进来吧，我去切水果');pickAndNext(warm,'guard');pickAndNext(warm,'dinner')
assert.match(warm.memories.at(-1).child,/妈妈当守卫/)
assert.equal(warm.cash,defaults.savings*10000-35)
for(const event of Object.values(events)){
  const length=text(warm,event.text).length
  assert(length>=30&&length<=80,event.title)
  for(const option of event.options)assert(text(warm,option.label).length<=15,option.label)
}
console.log('定向回归通过：倍率、气质、信任双路径、拒客跳转、失控补救、城堡留饭、事件字数')

// ---- 内容扩展：转换脚本、addons、条件选项、事件池 ----
// 1. 转换规则：函数型 cost/need 由原选项继承，匹配不上则整项保留。
const warns=[]
const house=convertEvent({id:'house',title:'t',text:'x',options:[
  {label:'换学区房',result:'r',effect:{},memory:['a','b','c'],extra:{flag:'school',cost:1}},
  {label:'不搬了',result:'r',effect:{},memory:['a','b','c'],extra:{flag:'local'}}]},m=>warns.push(m))
assert.equal(house.options[0].base,0);assert.equal(house.options[1].base,undefined)
assert.equal(house.options[0].cost,undefined,'函数型 cost 不用 JSON 里的值')
const merged=merge(baseEvents,{house}).house
assert.equal(merged.options[0].cost,baseEvents.house.options[0].cost);assert.equal(merged.options[0].need,'cash')
assert.equal(merged.options[0].flag,'school')
const stub=convertEvent({id:'work',title:'t',text:'x',options:[{label:'随便',result:'r',effect:{},memory:['a','b','c'],extra:{flag:'other'}}]},m=>warns.push(m))
assert.deepEqual(stub.options[0],{keep:0})
assert.equal(merge(baseEvents,{work:stub}).work.options[0],baseEvents.work.options[0])
assert.deepEqual(build(['/nonexistent-dir']),{})
const fxDir=new URL('./fixtures/',import.meta.url).pathname
const fx=build([fxDir],m=>warns.push(m))
assert.deepEqual(warns,[]);assert.deepEqual(Object.keys(fx).sort(),['night','pool_cafe'])
assert.equal(fx.night.options.length,5);assert.equal(fx.night.options[0].lock,'soft');assert.equal(fx.night.options[3].when.partner[0],0)
// 暂时拿掉正式池事件，只用 fixture 里的 pool_cafe 测抽取机制，测完放回去
const realPools=Object.fromEntries(Object.entries(events).filter(([,e])=>e.pool))
for(const id in realPools)delete events[id]
const original=events.night;mergeExtra(fx)
assert.equal(events.night.options.length,5)

// 2. match 的各个条件
const ms=create({...defaults,partner:3,job:1},1);ms.sex='女'
assert(match(ms,undefined)&&match(ms,{job:['医生']})&&!match(ms,{job:['公务员']})&&!match(ms,{partner:[0,1,2]}))
assert(match(ms,{cashMin:ms.cash})&&!match(ms,{cashMin:ms.cash+1})&&match(ms,{sex:'女'})&&!match(ms,{sex:'男'}))
assert.throws(()=>match(ms,{foo:1}),/未知条件/)
assert(text(ms,'{elder}').includes('你妈')&&text({...ms,profile:{...ms.profile,partner:0}},'{partner}{elder}{coworker}{bestie}')==='陈默婆婆许姐小敏')

// 3. 整局随机跑：单亲不出现伴侣内容，条件选项按条件显示，池事件按年龄、读档不重抽
const drawn={}
for(let run=0;run<400;run++){
  const p={...defaults,income:5000+random(15000),savings:random(65)}
  for(const k in fields)p[k]=random(fields[k][1].length)
  let g=create(p,random(2**32)),steps=0,poolSeen=[]
  const pt=p.partner,doctor=jobs[p.job].name==='医生'
  while(g.phase!=='share'){
    assert(++steps<140)
    let i
    if(g.phase==='quiz')i=random(questions[g.quiz][1].length)
    if(g.phase==='plan'){
      for(let k=0;k<3;k++)while(g.plan[k]>0)move(g,k,-1)
      for(let n=0;n<6;n++)move(g,sample([0,1,2].filter(k=>!(k===1&&onLeave(g))&&g.plan[k]<5)),1)
    }
    if(g.phase==='event'){
      const opts=choices(g),shown=[eventText(g),...opts.map(o=>o.label)].map(l=>text(g,l)).join('|')
      assert(!shown.includes('undefined')&&!/\{\w+\}/.test(shown),shown)
      if(pt===3)assert(!shown.includes('陈默'),shown)
      assert(opts.every(o=>match(g,o.when)))
      if(g.event==='night'){
        assert.equal(opts.length,3+(pt===0)+doctor)
        assert.equal(shown.includes('换班'),pt===0);assert.equal(shown.includes('科室'),doctor)
        assert.equal(shown.includes('陈默的呼噜'),pt!==3);assert.equal(shown.includes('白大褂'),doctor)
      }
      if(events[g.event].pool){
        poolSeen.push(g.age);assert.equal(g.event,'pool_cafe');assert(g.poolUsed.includes('pool_cafe'))
        assert.equal(opts.length,3+(pt===0))
        const c=restore(JSON.parse(JSON.stringify(g)))
        assert.deepEqual(choices(c).map(o=>o.label),opts.map(o=>o.label));assert.equal(eventText(c),eventText(g))
      }
      i=sample(opts.map((o,k)=>k).filter(k=>!opts[k].disabled))
      // 下标对应过滤后的列表：选中的 label 就是列表里的那一项
      const label=text(g,opts[i].label);act(g,i);assert.equal(g.selected,label)
      if(pt===3)assert(!g.result.includes('陈默'),g.result)
      continue
    }
    if(g.phase==='result'&&g.age>=2&&g.age<=3){
      // 读档不重抽：结果页复制一份，两边各走一步，下一个事件必须一致
      const c=restore(JSON.parse(JSON.stringify(g))),a=JSON.parse(JSON.stringify(g));act(a,0);act(c,0)
      assert.equal(a.event,c.event);assert.equal(a.phase,c.phase);assert.deepEqual(a.poolUsed,c.poolUsed);assert.equal(a.seed,c.seed)
    }
    if(g.phase==='repair')i=random(2)
    act(g,i)
    if(g.phase==='chapter')g=JSON.parse(JSON.stringify(g))
  }
  assert.equal(poolSeen.length,1,'池事件每局恰抽 1 次（不重复）');assert([2,3].includes(poolSeen[0]))
  count(drawn,poolSeen[0])
}
// 唯一的池事件，ages [2,3]：进入窗口的第一年必抽到，之后不重复
assert.deepEqual(drawn,{2:400})
// 年龄之外不抽：把 ages 改成 [5,5] 再跑一局
mergeExtra({pool_cafe:{...fx.pool_cafe,pool:{ages:[5,5],weight:3}}})
{
  const g=create({...defaults},7),seenAges=[]
  while(g.phase!=='share'){
    if(g.phase==='plan'){for(let k=0;k<3;k++)while(g.plan[k]>0)move(g,k,-1);for(let n=0;n<6;n++)move(g,n%2*2,1);act(g)}
    else if(g.phase==='event'){
      if(g.event==='pool_cafe')seenAges.push(g.age)
      act(g,choices(g).findIndex(o=>!o.disabled))
    }else act(g,0)
  }
  assert.deepEqual(seenAges,[5])
}
mergeExtra({pool_cafe:fx.pool_cafe,night:original})
delete events.pool_cafe;Object.assign(events,realPools)
console.log(`内容扩展通过：转换规则、addons、条件选项（单亲无陈默）、池事件抽到年龄 ${JSON.stringify(drawn)}、读档不重抽`)
