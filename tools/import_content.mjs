// 把文案 JSON（格式见 yangdani-spec/TASK3.md 第五节）转成 js/data/events_extra.mjs。
// 用法：node tools/import_content.mjs [目录或json文件 ...]
//   默认读 /Users/hd/yangdani-spec/content/b*/*.json；目录不存在或为空时生成空的 extra。
//
// 字段映射（JSON 事件 -> 引擎事件，同 id 整个事件覆盖原 events.mjs 里的事件）：
//   id/title/text/addons/pool 原样；pool 为 null 时省略；pool.ages=[最小,最大]、weight=1~10。
//   选项：label/result/effect/memory/when 原样；option.extra 里的所有键（flag/lock/high/low/
//   lowMemory/next/cost/need/faceOnly...）平铺到选项上；选项顶层写的同名键也认（extra 优先）。
// 函数型 cost/need（原选项 cost 是函数，或带 need）写不进 JSON，规则：
//   对覆盖已有 id 的事件，逐个检查原选项中 cost 为函数或带 need 的“特殊项”（house 首付、work 辞职工资、
//   carer 需老人等）：
//   1. 按 label 完全相同，其次按 flag 相同，其次“同位置且 JSON 选项没写 flag”找到对应的 JSON 选项；
//   2. 找到：该 JSON 选项加 base:N，引擎合并时用原第 N 项的 cost/need 覆盖（JSON 里写的 cost 对函数项无效）；
//   3. 找不到：在原位置插入 keep:N，引擎原样保留原选项，不被覆盖。
import {readdirSync,readFileSync,writeFileSync,statSync,existsSync} from 'node:fs'
import {join,dirname,resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
import {baseEvents} from '../js/data/events.mjs'

const root=dirname(fileURLToPath(import.meta.url))
const defaultDir='/Users/hd/yangdani-spec/content'
const whenKeys=['job','city','home','partner','elders','cashMin','sex']

export function listFiles(inputs){
  const files=[]
  for(const input of inputs){
    if(!existsSync(input))continue
    if(statSync(input).isFile()){files.push(input);continue}
    for(const name of readdirSync(input).sort()){
      const p=join(input,name)
      if(statSync(p).isDirectory())files.push(...readdirSync(p).sort().filter(f=>f.endsWith('.json')).map(f=>join(p,f)))
      else if(name.endsWith('.json'))files.push(p)
    }
  }
  return files
}
const isSpecial=o=>typeof o.cost==='function'||o.need!=null

function convertOption(o,where,warn){
  const {extra={},when,label,result,effect,memory,...rest}=o
  if(!label||!result||!Array.isArray(memory)||memory.length!==3)warn(`${where} 选项缺 label/result/memory(3 项)：${label}`)
  for(const k of Object.keys(when??{}))if(!whenKeys.includes(k))warn(`${where} 选项 when 未知键 ${k}`)
  const out={label,result,effect:effect??{},memory,...rest,...extra}
  if(when)out.when=when
  return out
}
export function convertEvent(e,warn=console.warn){
  const where=e.id
  if(!e.id||!e.title||!e.text||!Array.isArray(e.options)||!e.options.length)throw Error(`${where??'?'} 缺 id/title/text/options`)
  for(const a of e.addons??[]){
    if(!a.text)warn(`${where} addon 缺 text`)
    for(const k of Object.keys(a.when??{}))if(!whenKeys.includes(k))warn(`${where} addon when 未知键 ${k}`)
  }
  const out={title:e.title,text:e.text}
  if(e.addons?.length)out.addons=e.addons
  if(e.pool){
    const {ages,weight}=e.pool
    if(!Array.isArray(ages)||ages.length!==2||!(weight>0))throw Error(`${where} pool 需要 ages:[min,max] 和 weight`)
    out.pool={ages,weight}
  }else if(!baseEvents[e.id])warn(`${where} 不是已有事件也没有 pool，游戏里不会出现`)
  let options=e.options.map(o=>convertOption(o,where,warn))
  const old=baseEvents[e.id]?.options??[]
  const stubs=[]
  old.forEach((orig,n)=>{
    if(!isSpecial(orig))return
    let at=options.findIndex(o=>o.label===orig.label&&o.base==null)
    if(at<0&&orig.flag)at=options.findIndex(o=>o.flag===orig.flag&&o.base==null)
    if(at<0&&options[n]&&!options[n].flag&&options[n].base==null)at=n
    if(at>=0){
      const {cost,...rest}=options[at]
      options[at]={...rest,...(typeof orig.cost!=='function'&&cost!=null?{cost}:{}),base:n}
    }else stubs.push([n,{keep:n}])
  })
  for(const [n,stub] of stubs)options.splice(Math.min(n,options.length),0,stub)
  out.options=options
  return out
}
// 池事件按所在批次目录（b1、b2…）加后缀，如 pool_exhibit -> pool_exhibit_b1，避免不同批次同名互相覆盖。
// 不在 bN 目录里的文件（如测试 fixtures）保持原 id。任何 id 重复都直接抛错。
export const batchOf=file=>/^b\d+$/.test(basename(dirname(file)))?basename(dirname(file)):null
export function build(inputs,warn=console.warn){
  const extra={},from={}
  for(const file of listFiles(inputs)){
    let e,out
    try{
      e=JSON.parse(readFileSync(file,'utf8'))
      out=convertEvent(e,m=>warn(`${file}: ${m}`))
    }catch(err){warn(`跳过 ${file}：${err.message}`);continue}
    const batch=batchOf(file),id=out.pool&&batch?`${e.id}_${batch}`:e.id
    if(extra[id])throw Error(`重复的 id ${id}：${from[id]} 与 ${file}`)
    extra[id]=out;from[id]=file
  }
  return extra
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2)
  let extra
  try{extra=build(args.length?args:[defaultDir])}catch(err){console.error('导入失败：'+err.message);process.exit(1)}
  const out=join(root,'../js/data/events_extra.mjs')
  writeFileSync(out,`// 由 tools/import_content.mjs 生成，不要手改。\nexport const extra = ${JSON.stringify(extra,null,2)}\n`)
  const ids=Object.keys(extra),pools=ids.filter(id=>extra[id].pool)
  console.log(`写入 ${out}：${ids.length} 个事件（覆盖 ${ids.filter(id=>baseEvents[id]).length}，池事件 ${pools.length}）`)
}
