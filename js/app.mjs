import {create,restore,act,choices,eventText,repairScene,move,onLeave,budget,highlights} from './engine.mjs'
import {questions,years,fields,defaults,chapterEnds} from './data/profile.mjs'
import {events,price} from './data/events.mjs'
import {text,echo,yearLine,selfNote,fastStory,relations,paths,fastAges} from './data/story.mjs'
import {title,coverArt,drawing,newborn} from './art.mjs'
const main=document.querySelector('main'),modal=document.querySelector('dialog')
const key='yangdani.story.1'
let s,screen='home',draft={...defaults},offline=false
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved?.version===1)s=restore(saved)
}catch{offline=true}
function save(){
  try{localStorage.setItem(key,JSON.stringify(s));offline=false}catch{offline=true}
}
const icon=(name)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${{
  book:'<path d="M12 6Q7 2 2 5v14q5-3 10 1q5-4 10-1V5q-5-3-10 1v14"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6 6-6-6 6-6"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
  note:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.6"/><ellipse cx="17" cy="16" rx="3" ry="2.6"/>',
  mute:'<path d="M9 11v6M9 5l11-2v12M9 9l11-2M3 3l18 18"/><ellipse cx="6" cy="18" rx="3" ry="2.6"/>',
  sprout:'<path d="M12 20v-7Q10 5 2 6q1 9 10 8Q13 4 22 4q-1 9-10 10"/>',
  heart:'<path d="M12 21C-8 7 7 0 12 7C17 0 32 7 12 21Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  save:'<path d="M5 3h14v18l-7-5-7 5z"/>'
}[name]}</svg>`
let audio,timer
function music(){
  if(timer){clearInterval(timer);timer=null;audio.suspend();return}
  audio??=new AudioContext();audio.resume()
  let beat=0
  const notes=[0,7,12,16,14,12,7,4,-3,4,9,12,11,7,4,2,-5,2,7,11,12,7,4,2,0,4,7,9,7,4,2,4]
  function play(){
    const t=audio.currentTime,osc=audio.createOscillator(),vol=audio.createGain()
    osc.frequency.value=261.63*2**(notes[beat++%notes.length]/12)
    vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.048,t+.06);vol.gain.exponentialRampToValueAtTime(.0001,t+2.6)
    osc.connect(vol).connect(audio.destination);osc.start();osc.stop(t+2.7)
  }
  play();timer=setInterval(play,540)
}
const musicButton=()=>`<button class="circle" data-do="music" aria-label="${timer?'关闭':'开启'}音乐">${icon(timer?'note':'mute')}</button>`
const age=n=>n<0?'怀孕期':`${n} 岁`
const money=n=>`¥${n.toLocaleString('zh-CN')}`
const t=line=>text(s,line)
const paragraph=line=>line?`<p>${t(line)}</p>`:''
const heading=(tag,name)=>`<div class="tag">${tag}</div><h1>${name}</h1>`
const button=(name,action='next',disabled=false)=>`<button class="primary" data-do="${action}" ${disabled?'disabled':''}>${name}${icon('arrow')}</button>`
const link=(name,action)=>`<button class="link" data-do="${action}">${name}</button>`
const next=(name='翻到下一页',disabled=false)=>`<footer>${button(name,'next',disabled)}</footer>`
const option=(label,i,why='')=>`<button class="option" data-do="choose" data-i="${i}" ${why?'disabled':''}><i>${'ABCDEF'[i]}</i><span>${t(label)}${why?`<small>${why}</small>`:''}</span></button>`
const stamp=()=>s.phase==='quiz'?'生活小事':s.phase==='birth'?'初次见面':s.age>=18&&s.phase!=='fast'?'离家那天':age(s.age)
function home(){
  return `<header><span class="series">${icon('book')} 成长手记</span>${musicButton()}</header>
    <div class="wordmark">${title}<p>从第一次心跳，到第一次远行。</p></div>
    <div class="landscape">${coverArt}</div>
    <section class="start">${s?button('继续游戏','continue')+link('重新开始','restart'):button('开始游戏','new')}
    <div class="fine">${s?icon('save')+' 上次写到 · '+stamp():icon('clock')+' 约 20–30 分钟'}<b>·</b>${offline?'无法保存进度':'本地自动存档'}</div></section>`
}
function field(k){
  const [label,items]=fields[k]
  return `<label>${label}<select name="${k}">${items.map((v,i)=>`<option value="${i}" ${draft[k]===i?'selected':''}>${v}</option>`).join('')}</select></label>`
}
function input(k,label,max,step){
  return `<label>${label}<input type="number" inputmode="${step<1?'decimal':'numeric'}" required min="0" step="${step}" max="${max}" name="${k}" value="${draft[k]}"></label>`
}
function profile(){
  return `${heading('落笔之前　01 / 02','我们的家')}<p class="muted">你将以妈妈的身份，写下这段故事。</p>
    <form><div class="grid">${field('city')+field('home')+field('partner')+field('elders')+field('job')+input('income','你的月收入（元）',999999,1)+input('savings','家庭存款（万元）',99999,.01)}</div>
    <footer><button class="primary" type="submit">写下期待 ${icon('arrow')}</button></footer></form>`
}
function wishes(){
  return `${heading('落笔之前　02 / 02','给未来的孩子')}<p>如果只能写下一句期待，你会写什么？<br>十八年后，我们再一起读。</p><div class="options wishes">${fields.wish[1].map((v,i)=>`<button data-do="wish" data-i="${i}" class="option">${icon('heart')}${v}</button>`).join('')}</div>`
}
function quiz(){
  const [q,items]=questions[s.quiz]
  return `${heading(`生活小事　0${s.quiz+1} / 06`,'换作是你呢？')}<div class="prose">${paragraph(q)}</div><div class="options">${items.map(([v],i)=>option(v,i)).join('')}</div>`
}
const item=(label,value)=>`<div class="row"><span>${label}</span><strong>${value}</strong></div>`
function plan(){
  const b=budget(s),left=6-s.plan.reduce((a,b)=>a+b),year=years[s.age+1]
  const names=['陪伴','上班','留给自己']
  const adjust=(i,v)=>`<button class="adjust" data-do="move" data-i="${i}" data-v="${v}" aria-label="${v<0?'减少':'增加'}${names[i]}" ${i===1&&onLeave(s)||(v<0?!s.plan[i]:!left||s.plan[i]>=5)?'disabled':''}>${v<0?'−':'＋'}</button>`
  return `${heading('年初规划 · '+age(s.age),year[1])}${paragraph(year[2])}
  <div class="planner"><div class="sub">分配六份精力 <span>${left?`还剩 ${left} 份`:'先减一份，再加到别处'}</span></div>
    ${s.plan.map((n,i)=>`<div class="row"><span>${names[i]}</span><div class="pips">${[0,1,2,3,4].map(j=>`<b class="${j<n?'full':''}"></b>`).join('')}</div>${adjust(i,-1)}<strong>${n}</strong>${adjust(i,1)}</div>`).join('')}
  </div>
  <div class="ledger">${item('预计家庭年收入',money(b.pay+b.support))}${item('预计固定开支',money(b.total))}
    <details><summary>查看预算明细</summary>${item('工资 · 上班三份为全薪',money(b.pay))}${item('家人收入与补贴',money(b.support))}${item('住房与日常',money(b.bills))}${item('育儿与医疗',money(b.baby))}${item('照护费用',money(b.help))}</details></div>
    ${onLeave(s)?'<small>今年暂停工作，明年可以重新上班。</small>':''}
    ${s.cash+b.pay+b.support-b.total<b.total/4?'<small class="warn">预计结余不足三个月开支，透支会让你更累。</small>':''}
    ${next('开始这一年',left!==0)}`
}
function story(){
  const e=events[s.event],extra=echo(s)
  return `${heading(s.event==='visit'||['castle','time','after'].includes(s.event)?'同学来家里玩':s.index===years[s.age+1][3].length-1&&chapterEnds.includes(s.age)?'章末抉择':'日常片段',e.title)}<div class="prose">${paragraph(eventText(s))}</div>
    ${extra?`<aside>${t(extra)}</aside>`:''}${s.event==='work'?'<aside>辞职会少领三个月工资，宝宝出生这一年也将暂停工作。</aside>':''}${s.event==='house'?`<aside>置换首付 ${money(price(s))} · 不含后续月供</aside>`:''}
    <div class="options">${choices(s).map((o,i)=>option(o.label,i,o.disabled)).join('')}</div>`
}
function repair(){
  const {title,labels,reason,options}=repairScene(s)
  const recap=labels
    ?paragraph(`刚才，你想选「${labels.join('」或「')}」。${reason}`)+paragraph(`最后，你选了「${s.selected}」。${s.result}`)
    :paragraph('你在原地站了一会儿。屋子里安静下来，刚才没顾上的那一点心思，又冒了出来。')
  return `${heading('再给自己一次机会',title??'刚才，没能如愿')}<div class="prose">${recap}</div><div class="options">${options.map(([name],i)=>option(name,i)).join('')}</div>`
}
function review(){
  const b=s.book
  return `${heading('岁末 · '+age(s.age),'这一年，留在纸上')}<figure>${drawing(s)}<figcaption>《我的家》 · ${s.age<2?'妈妈代笔':age(s.age)}</figcaption></figure>
    <blockquote>${t(yearLine(s))}</blockquote><aside>${selfNote(s)}</aside>
    <div class="ledger">${item('实际收入',money(b.wage+b.support))}${item('实际开支',money(b.total+b.extra))}
    <details><summary>比预算多花 ${money(b.extra)}</summary>${item('年初存款',money(b.opening))}${item('生活与照护',money(b.bills+b.help))}${item('育儿与医疗',money(b.baby))}${b.extras.map(([k,n])=>item(k,money(n))).join('')}</details>
    ${item(s.cash<0?'年末欠款':'年末存款',money(Math.abs(s.cash)))}</div>${next(chapterEnds.includes(s.age)?'收好这一章':'迎接下一年')}`
}
function chapter(){
  return `${heading(years[s.age+1][0]+' · 章末',s.age<0?'后来，孩子听你说……':t('这一章，{ta}记住了……'))}
    ${highlights(s).map(m=>`<section class="memory"><small>${age(m.age)} · ${m.tag}</small><p>${m.child}</p></section>`).join('')}${next(s.age<0?'去见宝宝':s.age===6?'一转眼，长大了':'翻开下一章')}`
}
function fast(){
  const [name,...body]=fastStory(s),r=s.reports.at(-1)
  return `${heading('岁月快进　0'+(s.fast+1)+' / 05',name)}<div class="prose">${body.map(paragraph).join('')}</div>
    ${r.age===s.age?`<section class="report"><div class="sub">${s.age===18?'高考折算':'学期'}成绩单</div>${item('综合分',r.score+' / 100')}${item('班级排名',`${r.rank} / ${r.size}`)}</section>`:''}
    ${next(s.fast===4?'离家那天':fastAges[s.fast+1]+' 岁')}`
}
function ending(){
  const e=s.end
  return `${heading('终章 · 十八岁','离家那天')}${[paths[e.path],relations[e.level],['你的晚年',e.late]].map(([label,line])=>`<h2>${label}</h2>${paragraph(line)}`).join('')}<aside>你当初写下：「${s.wish}」${paragraph(e.contrast)}</aside>${next('我们记得的，原来不一样')}`
}
function compare(){
  return heading('终章 · 两个人的回忆','同一天，两种记忆')+s.end.memories.map(m=>`<section class="memory"><small>${age(m.age)} · ${events[m.id].title}</small><h3>你以为</h3>${paragraph(m.mother)}<h3>${t('{ta}记得')}</h3>${paragraph(m.child)}</section>`).join('')+next('拆开离家的信')
}
function letter(){
  return `${heading('终章 · 离家的信','压在枕头下的信封')}<div class="stationery">${s.end.letter.map(paragraph).join('')}<p class="signed">你的${s.sex==='女'?'女儿':'儿子'}</p></div><h2 class="center">其实你是一个${s.end.mom}的妈妈。</h2>${next('最后一张《我的家》')}`
}
function share(){
  const e=s.end
  return `<section class="share">${title}<div class="tag">最后一张《我的家》 · 十八岁</div>${drawing(s)}<h2>我是一个${e.mom}的妈妈</h2><p>${paths[e.path][0]}　·　${relations[e.level][0]}</p><blockquote>“${e.memories[2].child}”</blockquote><small>写于离家那天　${icon('heart')}</small></section><div class="center"><small>可以截图收藏这张成长卡</small>${link('重读结局','read')}${link('重新开始','restart')}</div>`
}
const pages={profile,wishes,quiz,plan,event:story,review,chapter,fast,ending,compare,letter,share,
  birth:()=>`<section class="birth">${newborn}${heading('凌晨 04:26 · 初次见面',`是个${s.sex}孩！`)}${paragraph('你好呀，小家伙。')}${paragraph('护士把{ta}放在你胸前。两颗心脏隔着薄薄一层布，第一次在外面碰了面。')}</section>${next(t('轻轻抱住{ta}'))}`,
  result:()=>`<div class="reflection">${icon('sprout')}<small>${s.selected}</small>${paragraph(s.result)}</div>${next(s.fix?'等一等……':'继续')}`,
  repair}
function render(keep=false){
  const id=screen==='play'?s.phase:screen
  main.className=id
  if(id==='home')main.innerHTML=home()
  else{
    const meta=screen!=='play'?'家庭档案':id==='quiz'?'认识自己':id==='birth'?'出生那天':s.age<=6?years[s.age+1][0]+' · '+age(s.age):stamp()
    const hud=['plan','event','review','result','repair'].includes(id)
    main.innerHTML=`<header><button class="circle" data-do="${screen==='play'?'menu':'back'}" aria-label="${screen==='play'?'菜单':'返回'}">${icon(screen==='play'?'menu':'back')}</button><span>${meta}</span>${musicButton()}</header>
      ${offline?'<small class="warn">当前浏览器无法保存进度</small>':''}
      ${hud?`<div class="hud"><span>${icon('sprout')} 精力 ${Math.round(s.energy)}</span><span>${s.cash<0?'欠款':'存款'} ${money(Math.abs(s.cash))}</span></div>`:''}
      <article class="${keep?'':'enter'}">${pages[id]()}</article>`
  }
  if(!keep)window.scrollTo(0,0)
}
function popup(confirm){
  modal.innerHTML=confirm?`<h2>重新开始？</h2><p>写下新期待后，会覆盖这一本成长手记。</p>${button('填写新档案','new')}${link('取消','close')}`:`<h2>成长手记</h2><p>${offline?'无法自动存档':'进度已保存在本机'} · ${stamp()}</p>${button('继续游戏','close')}${link('回到封面','home')}${link('重新开始','restart')}`
  if(!modal.open)modal.showModal()
}
main.addEventListener('submit',e=>{
  e.preventDefault()
  for(const [key,v] of new FormData(e.target))draft[key]=Number(v)
  screen='wishes';render()
})
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]')
  if(!el||el.disabled)return
  const action=el.dataset.do,i=Number(el.dataset.i)
  if(action==='music'){music();el.outerHTML=musicButton();return}
  if(action==='menu'||action==='restart')return popup(action==='restart')
  modal.close()
  switch(action){
    case 'close':return
    case 'home':screen='home';break
    case 'new':screen='profile';draft={...defaults};break
    case 'back':screen=screen==='wishes'?'profile':'home';break
    case 'wish':s=create({...draft,wish:i});screen='play';save();break
    case 'continue':screen='play';break
    case 'move':move(s,i,Number(el.dataset.v));save();return render(true)
    case 'read':s.phase='ending';save();break
    case 'choose':case 'next':act(s,i);save();break
  }
  render()
})
render()
