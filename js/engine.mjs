import {jobs,fields,questions,years,chapterEnds} from './data/profile.mjs'
import {events,locks,chain,repair,repairByLock,castleMemory,lostWage} from './data/events.mjs'
import {fastAges,momNames,closing,text} from './data/story.mjs'

const clamp = n=>Math.min(100,Math.max(0,n))
// 存档携带随机序列的位置；读档、重绘、开支预览不会重掷。
function roll(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
}
export function create(profile,seed=Math.random()*2**32){
  return {version:1,profile:{...profile},seed:seed>>>0,wish:fields.wish[1][profile.wish],
    phase:'quiz',quiz:0,parent:Object.fromEntries(Object.keys(momNames).map(k=>[k,50])),
    age:-1,energy:76,self:60,cash:Math.round(profile.savings*10000),friend:0,
    memories:[],flags:{},reports:[],plan:[2,3,1],careSum:0,
    c:{safe:50,auto:50,rule:48,worth:53,trust:50,joy:52,stress:38,close:50,authority:48,
      learn:56,habit:50,health:55,social:51,art:44}}
}
function birth(s){
  s.sex=roll(s)<0.5?'女':'男'
  const trait=()=>Math.floor(roll(s)*100)+1
  s.temper={sensitive:trait(),active:trait(),focus:trait(),intense:trait()}
  const {focus,active,intense}=s.temper
  apply(s,{learn:(focus-35)*0.4,habit:(focus-45)*0.25,health:(active-50)*0.25,
    social:(active-45)*0.28,stress:(intense-50)*0.24,art:(trait()-50)*0.2})
  s.phase='birth'
}
export function apply(s,delta){
  for(const [key,raw] of Object.entries(delta)){
    let v=raw
    if(key==='energy'||key==='self') {s[key]=clamp(s[key]+v); continue}
    if(s.temper?.sensitive>70 && ((key==='stress'&&v>0)||(key==='worth'&&v<0))) v+=Math.sign(v)
    if(s.age>=0&&s.age<=3&&key==='safe')v*=2
    if(s.age>=3&&s.age<=6&&key==='rule')v*=1.5
    if(s.age>=12&&s.age<=16){
      if(key==='trust'||key==='auto')v*=2
      if(key==='authority')v/=2
    }
    s.c[key]=clamp(s.c[key]+v)
  }
}
export function onLeave(s){return (s.age===0&&s.flags.quit)||(s.age===1&&s.flags.own)}
export function budget(s){
  const {age,profile:p,plan:[,work]}=s
  const scale=[1.6,1.22,1,0.78,0.62][p.city]
  const bills=Math.round((44000+[24000,0,40000][p.home])*scale)
  const baby=[7800,23500,15200,10600,18000,18000,16500,8200][age+1]
  const help=Number(s.flags.nanny&&age===1?48000:0)+(p.elders===2?12000:0)
  const support=[60000,46000,90000,0][p.partner]+(p.elders===1?12000:0)
  const pay=onLeave(s)?0:Math.round(p.income*12*work/3)
  return {bills,baby,help,support,pay,total:bills+baby+help}
}
function startYear(s){
  s.age++; s.phase='plan';s.plan=onLeave(s)?[4,0,2]:[2,3,1]
  if(s.age===5){
    const pick=roll(s)*(s.parent.face>60?120:100)
    s.friend=pick<50?0:pick<80?1:2
  }
}
export function move(s,index,step){
  if(s.phase!=='plan'||![0,1,2].includes(index)||![-1,1].includes(step)||index===1&&onLeave(s))return
  if(s.plan[index]+step<0||s.plan[index]+step>5||step>0&&s.plan.reduce((a,b)=>a+b)>=6)return
  s.plan[index]+=step
}
// 辞职少领的工资已从 wage 扣除；对账从年初余额算起，不再扣一次。
function projectedCash(s){
  const b=s.book
  return b?.opening==null?s.cash:b.opening+b.wage+b.support-b.total-b.extra
}
export function restore(s){
  // 旧存档年初已入账，年中读档时只保留事件扣款。
  if(['event','result','repair'].includes(s.phase)&&s.book?.opening!=null){
    s.cash=s.book.opening-s.book.extra-(s.age===-1&&s.flags.quit?lostWage(s):0)
  }
  return s
}
function planYear(s){
  if(s.plan.reduce((a,b)=>a+b)!==6)throw Error('尚有精力未分配')
  const [care,work,rest]=s.plan, p=s.profile,j=jobs[p.job], b=budget(s)
  const wage=Math.round(b.pay*(1+(roll(s)-0.5)*(5-j.stability)*0.14))
  s.book={...b,wage,opening:s.cash,extras:[],extra:0}
  const help=[5,-4,-1,-6][p.partner]+[4,0,-4,0][p.elders]
  const pressure=(j.hours/12-j.flex/2)*work
  apply(s,{energy:6+rest*8-care*4-pressure+help-(projectedCash(s)<0?6:0),self:rest*4+work-7-care})
  if(s.age>=0){
    s.careSum+=care
    const present=care-2
    apply(s,{safe:present,trust:present+(s.energy<25?-1:0),close:present*1.5,joy:present,
      stress:(s.energy<25?1:0)+(care===0?2:0)+(s.parent.control>65?0.5:0),
      learn:care/2,habit:care/3,auto:care>=4?-0.5:0.5,authority:s.parent.control>55?1:0,
      health:rest>=2?1:0})
    if(work){apply(s,j.bonus);apply(s,j.cost)}
  }
  s.index=0
  openEvent(s,years[s.age+1][3][s.index])
}
function openEvent(s,id){s.event=id;s.phase='event'}
function lockReason(s,o){
  const p=s.parent
  if(o.need==='elders'&&s.profile.elders!==0)return locks.elders
  if(o.need==='cash'&&projectedCash(s)<o.cost(s))return locks.cash
  if(!o.lock)return ''
  const blocked={soft:s.energy<30||p.stable<36||p.empathy<38,
    wait:p.patience<42||s.energy<24||p.control>70,
    face:p.face>61||s.energy<22, quiet:p.anxiety>55&&s.energy<46}
  return blocked[o.lock]?locks[o.lock]:''
}
// 通用条件：job(职业名)/city/home/partner/elders 为“属于数组”，cashMin 为可用存款下限，sex 为 "男"/"女"。
// 多个键同时满足才算匹配；没有 when 视为匹配。addons、选项、事件池共用。
export function match(s,when){
  if(!when)return true
  const p=s.profile,has=(list,v)=>[].concat(list).includes(v)
  return Object.entries(when).every(([k,v])=>{
    switch(k){
      case 'job':return has(v,jobs[p.job].name)
      case 'city':case 'home':case 'partner':case 'elders':return has(v,p[k])
      case 'cashMin':return projectedCash(s)>=v
      case 'sex':return s.sex===v
      default:throw Error('未知条件 '+k)
    }
  })
}
// 正文 = 事件正文 + 满足条件的 addons（依次拼接）。
export function eventText(s){
  const e=events[s.event]
  return e.text+(e.addons??[]).filter(a=>match(s,a.when)).map(a=>a.text).join('')
}
// 不满足 when 的选项直接隐藏，所以 choose 的 index 对应的是过滤后的列表。
export function choices(s){
  return events[s.event].options.filter(o=>(!o.faceOnly||s.parent.face>60)&&match(s,o.when))
    .map(o=>({...o,disabled:lockReason(s,o)}))
}
// 每年抽 1 个池事件（位置见 advanceEvent），按年龄和 when 加权抽 1 个池事件；不重复。抽签结果记进存档（poolAge/poolUsed）。
function drawPool(s){
  s.poolUsed??=[]
  const list=Object.entries(events).filter(([id,e])=>e.pool&&!s.poolUsed.includes(id)
    &&s.age>=e.pool.ages[0]&&s.age<=e.pool.ages[1]&&match(s,e.when)&&events[id].options.some(o=>match(s,o.when)))
  if(!list.length)return null
  let hit=roll(s)*list.reduce((a,[,e])=>a+e.pool.weight,0)
  const [id]=list.find(([,e])=>(hit-=e.pool.weight)<0)??list.at(-1)
  s.poolUsed.push(id)
  return id
}
export function repairScene(s){
  const {event,lock,labels}=s.fix||{}
  // 旧存档的 fix 只有 true，没有当时的选项快照。
  if(!events[event]||!locks[lock]||!labels?.length)return {options:repair}
  return {title:events[event].title,labels,reason:locks[lock],options:repairByLock[lock]??repair}
}
function choose(s,index){
  const list=choices(s),o=list[index], f=s.flags
  if(!o||o.disabled)throw Error('不可选')
  const blocked=list.filter(x=>x.disabled&&x.lock)
  s.fix=blocked.length?{event:s.event,lock:blocked[0].lock,labels:blocked.map(x=>text(s,x.label))}:false
  const high=s.c.trust>=50
  apply(s,o.effect);apply(s,(high?o.high:o.low)??{})
  if(o.flag) f[o.flag]=(f[o.flag]||0)+1
  if(o.flag==='asked'&&s.temper.sensitive>70)apply(s,{trust:1})
  if(o.flag==='sent'&&!high)f.disliked=1
  if(s.event==='trip'&&f.promise&&!f.beach)apply(s,{trust:-3,stress:2})
  if(o.cost){
    const cost=Math.round(typeof o.cost==='function'?o.cost(s):o.cost)
    if(o.flag==='quit'){s.book.wage-=cost}else{
      s.book.extras.push([events[s.event].title,cost]);s.book.extra+=cost
    }
    s.cash-=cost
  }
  let memory=!high&&o.lowMemory?o.lowMemory:o.memory
  if(o.flag==='dinner'&&f.guard)memory=castleMemory
  const [tag,mother,child]=memory.map(line=>text(s,line))
  s.memories.push({age:s.age,id:s.event,tag,mother,child})
  s.result=text(s,o.result);s.selected=text(s,o.label)
  s.follow=o.next||chain[s.event]||null
  s.phase='result'
}
// 池事件每年最多一个。章末年插在最后一个固定事件之前（章末抉择仍是本章最后一幕）；其他年份放在最后。
// 抽签在打开池事件时才发生，结果记进存档；池事件不占 s.index，读档后接着走原来的固定事件。
function advanceEvent(s){
  const list=years[s.age+1][3]
  let id=s.follow
  if(!id){
    const next=s.index+1
    if(next<list.length&&chapterEnds.includes(s.age)&&next===list.length-1&&s.poolAge!==s.age){
      s.poolAge=s.age
      const pool=drawPool(s)
      if(pool)return openEvent(s,pool)
    }
    if(next<list.length){s.index=next;id=list[next]}
  }
  if(id)return openEvent(s,id)
  if(s.poolAge!==s.age){
    s.poolAge=s.age
    const pool=drawPool(s)
    if(pool)return openEvent(s,pool)
  }
  s.cash=projectedCash(s);s.phase='review'
}
export function highlights(s){
  const from=[-1,0,1,3][chapterEnds.indexOf(s.age)]
  const all=s.memories.filter(m=>m.age>=from)
  if(all.length<=3)return all
  return [all[0],all[Math.floor(all.length/2)],all.at(-1)]
}
function report(s){
  const c=s.c, elite=s.flags.school, rural=!elite&&s.profile.city===4
  const quality=elite?92:rural?52:70, size=elite?40:45
  const tutor=(s.profile.job===0?1.3:1)*Math.min(100,30*s.careSum/7)*(c.trust+c.close-60)/60
  const state=clamp(c.joy+45-c.stress-(s.cash<0?5:0)-(s.fast===0&&elite?6:0))
  const score=Math.round(clamp(c.learn*0.35+c.habit*0.25+tutor*0.1+state*0.2+quality*0.1+roll(s)*16-8))
  // 同班分数为三次均匀波动的和，按该校竞争水平平移。
  let rank=1
  for(let i=1;i<size;i++)if((elite?73:rural?51:57)+(roll(s)+roll(s)+roll(s)-1.5)*24>score)rank++
  if(rank<=size/3)apply(s,{worth:2,habit:2})
  if(rank>size*2/3)apply(s,{worth:-3,stress:2})
  s.reports.push({age:s.age,rank,size,score})
}
export function childType(c){return 4*(c.safe>=52)+2*(c.auto>=54)+(c.rule>=53)}
function fastForward(s,n){
  s.phase='fast';s.fast=n;s.age=fastAges[n]
  if(n===0)s.type=childType(s.c)
  const c=s.c
  if(n===1||n===2){
    apply(s,{auto:2,trust:c.trust>=50?1:-1,authority:-4,stress:c.authority>55&&c.trust<50?3:0})
  }
  if(n===2&&c.stress>60)apply(s,{trust:-2,close:-3})
  if([0,1,4].includes(n)){
    apply(s,{learn:c.habit>=55?3:1,habit:c.rule>=53?2:0})
    report(s)
  }
}
export function bond(c){return c.trust*0.45+c.close*0.3+c.safe*0.15+c.joy*0.1-(c.stress-45)*0.32}
function finish(s){
  const {c,flags:f,memories:ms}=s
  const level=[40,48,54,61].filter(x=>bond(c)>=x).length
  const score=s.reports.at(-1).score
  const path=score>=78?0:c.art>=56?1:score>=61?c.social>=55?2:3:c.health>=68?6:c.social>=58?4:c.habit>=59?5:7
  const key=Object.keys(momNames).sort((a,b)=>s.parent[b]-s.parent[a])[0]
  const by=id=>ms.find(m=>m.id===id)
  const memories=[by(f.fridge?'word':f.walk?'night':'steps'),by(f.promise?'trip':f.fish?'gate':'pencil'),by(f.disliked||f.dinner?'time':f.silent||!by('time')?'visit':'homework')]
  s.end={level,path,mom:momNames[key],memories,...closing(s,level,path,memories)}
  s.phase='ending'
}
export function act(s,index){
  switch(s.phase){
    case 'quiz':{
      if(s.quiz===5)s.origin=index
      const delta=questions[s.quiz++][1][index][1]
      for(const key in delta)s.parent[key]+=delta[key]
      if(s.quiz===questions.length)s.phase='plan'
      break
    }
    case 'plan':planYear(s);break
    case 'event':choose(s,index);break
    case 'result':if(s.fix)s.phase='repair';else advanceEvent(s);break
    case 'repair':{
      const {options}=repairScene(s),pick=options[index]
      if(!pick)throw Error('不可选')
      const [label,result,effect]=pick
      apply(s,effect??repair[index][2])
      s.selected=text(s,label);s.result=text(s,result);s.fix=false;s.phase='result';break
    }
    case 'review':if(chapterEnds.includes(s.age))s.phase='chapter';else startYear(s);break
    case 'chapter':if(s.age===-1)birth(s);else if(s.age===6)fastForward(s,0);else startYear(s);break
    case 'birth':startYear(s);break
    case 'fast':if(s.fast===fastAges.length-1)finish(s);else fastForward(s,s.fast+1);break
    case 'ending':s.phase='compare';break
    case 'compare':s.phase='letter';break
    case 'letter':s.phase='share';break
    default:throw Error('未知阶段 '+s.phase)
  }
}
