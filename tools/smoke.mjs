// 无浏览器时的模板/控制器冒烟检查。只模拟页面用到的 DOM 接口，不测布局。
import assert from 'node:assert/strict'
import {defaults} from '../js/data/profile.mjs'
const storage=new Map(),listeners={}
const main={addEventListener:(k,fn)=>listeners[k]=fn}
const modal={showModal(){this.open=true},close(){this.open=false}}
globalThis.document={querySelector:k=>k==='main'?main:modal,addEventListener:main.addEventListener}
globalThis.window={scrollTo(){}}
globalThis.FormData=class {constructor(){return Object.entries(defaults)}}
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const state=()=>JSON.parse(storage.get('yangdani.story.1'))
const validate=()=>{
  const visible=main.innerHTML.replace(/<[^>]+>/g,'')
  assert(!/undefined|NaN|\{\w+\}|\[object Object\]/.test(visible),visible)
  assert(!/信任值|压抑值|亲密度|控制欲|自主性|安全感/.test(visible),visible)
}
function click(action,i,v){
  const html=modal.open?modal.innerHTML:main.innerHTML
  const buttons=[...html.matchAll(/<button [^>]+>/g)].map(m=>m[0])
  const b=buttons.find(str=>str.includes(`data-do="${action}"`)&&(i==null||str.includes(`data-i="${i}"`))&&(v==null||str.includes(`data-v="${v}"`)))
  assert(b&&!b.includes('disabled'),`${action} ${i} on ${main.className}`)
  listeners.click({target:{closest:()=>({dataset:{do:action,i,v}})}})
  validate()
}
await import('../js/app.mjs')
let reloads=0,repairs=0
for(let j=0;j<3;j++){
  if(j){click('menu');click('restart')}
  click('new');listeners.submit({preventDefault(){}});click('wish',j)
  let steps=0
  while(main.className!=='share'){
    assert(++steps<120)
    const {phase,event,plan}=state()
    assert.equal(phase,main.className)
    if(phase==='plan'){
      click('move',0,-1)
      await import(`../js/app.mjs?reload=${++reloads}`)
      assert.equal(main.className,'home');click('continue')
      assert.equal(state().plan[0],plan[0]-1)
      click('move',2,1);click('next')
    }else if(['quiz','event','repair'].includes(phase)){
      if(phase==='repair'){
        const {fix}=state(),visible=main.innerHTML.replace(/<[^>]+>/g,'')
        repairs++
        for(const label of fix.labels)assert(visible.includes(label),label)
      }
      if(phase==='event'&&state().index===0&&state().age===-1){
        const g=state();assert.equal(g.cash,g.book.opening)
        assert(main.innerHTML.includes(`存款 ¥${g.cash.toLocaleString('zh-CN')}`))
      }
      const list=[...main.innerHTML.matchAll(/<button [^>]*data-do="choose" data-i="(\d)"([^>]*)>/g)].filter(m=>!m[2].includes('disabled')).map(m=>+m[1])
      const target={visit:[0,2,1],time:[3,1,2]}[event]?.[j]
      click('choose',list.includes(target)?target:list[j%list.length])
    }else click('next')
  }
  assert(main.innerHTML.includes('截图'))
  click('read');click('menu');click('home');click('continue');assert.equal(main.className,'ending')
  console.log(`第 ${j+1} 局：${steps} 次推进，结局和存档可重读`)
}
console.log(`模拟刷新并继续 ${reloads} 次，补救页 ${repairs} 次`)
