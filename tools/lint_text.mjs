// 文本体检：node tools/lint_text.mjs
// 1. 未知 {变量}  2. 写死性别的“他/她”（只列出，不改）  3. 单亲时的「陈默」/{partner}
// 4. 选项 label 超 15 字  5. 事件正文 + addons 全部拼接后的最长前 5
// 严重问题（未知变量、单亲出现陈默）退出码 1；他/她和超长只列出。
import {events} from '../js/data/events.mjs'
import {people} from '../js/data/people.mjs'

const known=new Set([...Object.keys(people),'ta','friend','kid','kid2','who','short'])
const items=[] // {id,kind,where,text,when}
for(const [id,e] of Object.entries(events)){
  items.push({id,kind:'title',text:e.title},{id,kind:'text',text:e.text})
  ;(e.addons??[]).forEach((a,n)=>items.push({id,kind:`addon${n}`,text:a.text,when:a.when}))
  e.options.forEach((o,n)=>{
    const w=`opt${n}`,when=o.when
    items.push({id,kind:`${w}.label`,text:o.label??'',when},{id,kind:`${w}.result`,text:o.result??'',when})
    ;(o.memory??[]).forEach((m,k)=>items.push({id,kind:`${w}.memory${k}`,text:m,when}))
    ;(o.lowMemory??[]).forEach((m,k)=>items.push({id,kind:`${w}.lowMemory${k}`,text:m,when}))
  })
}
let bad=0
// 1. 未知变量
for(const it of items){
  for(const [,k] of it.text.matchAll(/\{(\w+)\}/g))if(!known.has(k)){bad++;console.log(`未知变量 {${k}}  ${it.id}.${it.kind}：${it.text}`)}
  const rest=it.text.replace(/\{\w+\}/g,'')
  if(/[{}]/.test(rest)){bad++;console.log(`残留花括号  ${it.id}.${it.kind}：${it.text}`)}
}
// 3. 单亲：能在 partner=3 时显示、却含「陈默」或 {partner} 的文本
const single=w=>!w?.partner||[].concat(w.partner).includes(3)
for(const it of items)if(single(it.when)&&(/陈默|\{partner\}/.test(it.text))){bad++;console.log(`单亲会出现伴侣  ${it.id}.${it.kind}：${it.text}`)}
console.log(`[变量/单亲] 检查 ${items.length} 段文本，问题 ${bad} 处`)
// 2. 他/她
const gender=/[他她]/,skip=/其他|他人|吉他|他乡|他们|别的他/g
const hits=items.map(it=>({...it,t:it.text.replace(skip,'')})).filter(it=>gender.test(it.t)).map(it=>{
  const i=it.text.replace(skip,s=>'□'.repeat(s.length)).search(/[他她]/)
  return `${it.id}.${it.kind}  …${it.text.slice(Math.max(0,i-12),i+14)}…`
})
console.log(`\n[他/她] ${hits.length} 处（请人工判断是否指妈妈/固定人物）`)
hits.forEach(h=>console.log('  '+h))
// 4. label 长度
const long=items.filter(it=>/\.label$/.test(it.kind)&&it.text.replace(/\{\w+\}/g,m=>m==='{partner}'?'陈默':m==='{elder}'?'婆婆':m==='{ta}'?'她':m==='{coworker}'?'许姐':m==='{bestie}'?'小敏':'同学').length>15)
console.log(`\n[选项超 15 字] ${long.length} 个`)
long.forEach(it=>console.log(`  ${it.id}.${it.kind}（${it.text.length}字）${it.text}`))
// 5. 正文 + 全部 addons 拼接后的最大长度
const sizes=Object.entries(events).map(([id,e])=>[id,(e.text+(e.addons??[]).map(a=>a.text).join('')).replace(/\{\w+\}/g,'陈默').length,e.text.length,(e.addons??[]).length])
  .sort((a,b)=>b[1]-a[1]).slice(0,5)
console.log('\n[正文+全部 addons 拼接最长 Top5]（仅作上限参考，实际只显示满足条件的）')
sizes.forEach(([id,n,t,a])=>console.log(`  ${id}  ${n} 字（正文 ${t} + ${a} 条 addons）`))
process.exit(bad?1:0)
