// 扉页：手绘字标与《我的家》的封面画。所有笔触内嵌，离线可用。
export const title = `<svg class="title" viewBox="0 0 276 103" aria-label="养大你" role="img">
<g fill="none" stroke="currentColor" stroke-width="6.8" stroke-linejoin="round" stroke-linecap="round">
<path d="M28 19l7 9 M61 15l-9 13 M17 35Q39 32 69 30 M24 45L65 41 M12 57Q41 52 75 52 M47 32Q37 61 8 73 M51 54Q64 64 81 67 M35 66Q36 78 23 86 M55 65l1 19"/>
<path d="M98 48Q131 42 159 40 M131 16C128 48 126 68 94 84 M132 48Q146 71 166 79" stroke-width="8"/>
<path d="M197 22Q190 41 175 54 M187 44L186 83 M220 17Q216 33 205 45 M216 35L248 30L242 44 M226 45L225 81L216 76 M211 56L201 70 M238 54L249 66"/>
</g><path d="M48 98Q134 84 219 96Q165 94 133 98T48 98" fill="#ebae50"/>
<path d="M130 14Q114 13 114 2Q128 1 130 14M132 14Q134 1 150 1Q145 14 132 14" fill="#8ca05a"/>
<g transform="rotate(8 264 79)"><rect x="254" y="70" width="19" height="19" rx="5" fill="#cd6444"/><path fill="#fff5dc" d="M264 85Q254 77 260 75Q262 74 264 77Q266 73 269 76Q272 79 264 85"/></g></svg>`

function flower(x,y,r,color){
  return `<g transform="translate(${x} ${y}) scale(${r})"><path d="M0 1l2 14M1 11l-5-4" fill="none" stroke="#799156" stroke-width="1.5"/>${[0,72,144,216,288].map(a=>`<ellipse cy="-3" ry="3.6" rx="2.1" fill="${color}" transform="rotate(${a})"/>`).join('')}<circle r="2.4" fill="#edac41"/></g>`
}
function field(){
  let marks=''
  for(let i=0;i<150;i++){
    const x=i*137%436,y=252+(i*89%81)
    if(x>117&&x<320||y<275&&x>86&&x<344)continue
    marks+=`<path stroke="${['#f9e8a0','#909e49','#fdf1cd','#79905b'][i%4]}" opacity=".7" stroke-width="2.5" d="M${x} ${y}l${i%10-4} -${i%7+1}"/>`
  }
  return marks+Array.from({length:42},(_,i)=>flower(i%2?12+i*79%120:316+i*73%116,262+i*43%68,.42+i%5*.15,['#fffdf3','#ec7750','#ffcc58','#fff9e3','#fff9ee'][i%5])).join('')
}
export const coverArt=`<svg class="land" viewBox="0 0 430 356" role="img" aria-label="我的家 · 牵着小手，走在开满花的回家路上">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#c6e3d9" stop-opacity="0"/><stop offset=".45" stop-color="#c7e2db"/><stop offset="1" stop-color="#fff1cc"/></linearGradient>
 <linearGradient id="leaf" x2="0.25" y2="1"><stop stop-color="#e3d16a"/><stop offset=".7" stop-color="#9db360"/><stop offset="1" stop-color="#73985d"/></linearGradient>
 <filter id="pigment"><feTurbulence baseFrequency=".49" numOctaves="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter>
 <g id="tree"><path fill="#739875" d="M0 4Q-31 3 -20 -35T1 -72Q18 -69 23 -34T0 4"/><path stroke="#777455" d="M0 17L-1 -44M0 -15L12 -28" stroke-width="3"/></g>
</defs>
<g filter="url(#pigment)" stroke-linecap="round" stroke-linejoin="round">
<path fill="url(#sky)" d="M0 0H430V252H0z"/>
<circle cx="298" cy="79" r="35" fill="#ffe3a0" opacity=".6"/><circle cx="298" cy="79" r="30" fill="#ffca69"/>
<path fill="#fffbef" d="M86 104q-1-15 16-17q10-28 40-12q12 8 14 16q24-4 33 10q-41 7-103 3M311 95q9-12 21-10q16-37 47-16q9 4 12 16q17-3 26 8z"/>
<path fill="none" stroke="#697e6a" stroke-width="2.3" d="M193 65q6-1 10 4q3-9 11-11 M228 48q5 0 8 4q4-7 9-7 M222 82q6 0 8 4q2-6 10-7"/>
<path fill="#abc9ab" d="M0 148Q88 123 153 160Q189 143 228 157Q288 119 330 132Q393 111 444 125V254H0"/>
<path fill="#8bb093" d="M-5 162Q39 144 89 164Q147 144 246 193Q315 138 444 154V244H-5"/>
<path fill="#ccd582" d="M-5 184Q147 167 267 200Q365 165 450 168V264H0"/>
<g transform="translate(355 181)">
<use href="#tree" transform="translate(39 -13) scale(.82)"/><use href="#tree" transform="translate(63 -7) scale(1.1)"/>
<use href="#tree" transform="translate(-62 6) scale(.54)"/><path fill="#ad6a48" d="M-14-64H-3V-29H-14z"/>
<path fill="#e8bb78" d="M-48 -20H4V7H-48z"/><path fill="#fff2c8" d="M-5 -28L15 -55L39 -29V8H-5Z"/>
<path fill="#c8613f" d="M-56 -23L-32 -53L16 -56L-6 -23Z"/><path d="M-9-23L15-56L44-24" fill="none" stroke="#a95236" stroke-width="5"/>
<path fill="#7b624c" d="M9 6V-15H21V6M-37-16H-23V-4H-37z"/><circle cx="15" cy="-33" r="5" fill="#72928a"/>
<path stroke="#ffdeb0" d="M-30-16V-5M-37-10H-24"/>
</g>
<path fill="#adc166" d="M0 225Q149 211 309 184Q394 181 450 160V318H0Z"/>
<path fill="#819e55" d="M438 192q-19-25-35-6q-13-8-18 7q-10-9-21 7l72 8M280 197q15-29 32-10q15-13 27 4Z"/>
<path fill="#e6ce71" d="M0 198Q112 186 263 225Q393 195 445 200V333H0Z"/>
<path fill="none" stroke="#ffedac" stroke-width="3" d="M60 209l45-1m191 18l104-14m-52 17l54-6"/>
<path fill="#fff0ba" d="M367 188Q287 204 299 209Q322 221 288 230T253 244Q173 268 315 323H105Q130 272 230 237Q242 231 274 225Q310 219 284 211Q270 203 367 188"/>
<path fill="#777b4c" d="M-12 235Q31 184 21 122L-15 56L32 92L49 155Q72 141 91 87L104 84Q93 134 50 175Q41 208 76 237Z"/>
<path fill="url(#leaf)" d="M-12 4Q16 -5 38 21Q74 7 83 44Q116 37 127 78Q151 79 146 105Q135 128 108 122Q93 152 72 129Q46 139 39 124Q25 150 -12 136Z"/>
<path fill="#7d9e52" opacity=".72" d="M0 62Q20 60 31 87Q57 77 68 102Q96 93 106 111Q130 98 144 106Q140 121 109 123Q90 149 74 129Q53 140 39 124Q18 155 0 134"/>
${Array.from({length:48},(_,i)=>`<ellipse fill="${['#e6d96d','#658e55','#b3bc50'][i%3]}" opacity=".68" rx="5" ry="2.6" transform="translate(${i*53%115} ${48+(i*77%65)+(i*53%115)/5}) rotate(${i%2?28:-34})"/>`).join('')}
<path fill="#92ae62" d="M0 204Q32 184 56 220Q93 204 126 242L173 258L111 322H0M430 205Q368 217 335 250L265 268L333 336H430"/>
<path fill="#b7c568" d="M0 257Q75 218 176 261L100 340H-9M439 244Q370 220 260 273L320 341H440"/>
<g fill="#b69058" opacity=".33"><ellipse cx="185" cy="290" rx="39" ry="6"/><ellipse cx="256" cy="288" rx="25" ry="5"/></g>
<!-- 牵手的人物，从脚到发梢 -->
<g stroke="#df9c78" stroke-width="9" fill="none"><path d="M176 248l-5 37M197 248l4 31M245 262l-4 22M260 265l7 17"/></g>
<path stroke="#614937" stroke-width="9" d="M172 287l-6 1M201 279l-1 6M240 286l-4 1M266 282l5 2"/>
<path fill="#b75036" d="M168 191L201 187Q206 218 223 257Q201 270 149 254Z"/>
<path fill="#df6742" d="M173 193H201L208 257Q180 265 143 251Q160 235 173 193"/>
<path fill="#f68650" d="M175 213L174 253L161 250Z"/>
<path stroke="#efaf7d" fill="none" stroke-width="9" d="M159 189l-9 28M209 184l19 33l15 6"/>
<path fill="#fff2ce" d="M175 148Q151 154 145 203L159 209L170 183L165 207Q184 214 205 205L200 179L215 208L227 201Q209 149 197 149Z"/>
<path fill="#e7be8d" d="M164 203L175 171L172 197L198 206Q184 209 164 203"/>
<path stroke="#945435" stroke-width="4" fill="none" d="M199 151L165 218"/><rect fill="#ac683a" x="140" y="209" width="34" height="27" rx="8" transform="rotate(12 157 220)"/><path fill="#c7834a" d="M143 207l33 6Q160 237 143 207"/>
<circle cx="185" cy="126" r="26" fill="#efaf7d"/>
<path fill="#51382e" d="M211 124Q202 121 201 142Q192 155 165 151Q144 126 162 108Q169 94 191 98Q211 99 211 124"/>
<circle cx="167" cy="96" r="15" fill="#50352c"/><path fill="none" d="M153 106Q142 88 163 87M175 104Q160 111 161 126" stroke="#855539" stroke-width="3"/>
<path fill="#c9593c" d="M162 143Q173 151 197 143L199 154Q172 163 163 151Q132 173 112 157Q133 156 143 147Z"/>
<path fill="#f6ae32" d="M238 223L227 210L219 219L236 237L232 258L270 254L268 235L277 245L284 238Q267 209 252 213Z"/>
<path fill="#416f70" d="M235 266L235 237L240 232L237 215L243 214L247 232L259 231L260 215L265 216L265 235L271 265L255 269L252 262L249 269Z"/>
<rect x="246" y="240" width="13" height="10" rx="3" fill="#608e88"/>
<circle cx="251" cy="199" r="20" fill="#efae73"/>
<path fill="#50382d" d="M235 211Q241 226 268 213Q281 194 269 184Q259 174 245 181Q223 182 235 211"/>
<path fill="#ed9830" d="M221 200L230 190Q236 166 260 177Q271 181 274 194Z"/>
<path stroke="#ffcb54" stroke-width="5" d="M224 198L275 194"/>
<path stroke="#e5a16f" stroke-width="7" d="M281 242l6 10"/>
${field()}
</g></svg>`

// 同一张纸上的蜡笔笔触：稍微错位的复线、颜料颗粒和不规则的边缘。
export function drawing(s){
  const {age,c}=s
  const early=age<2, warm=c.trust>=48&&c.stress<61
  const size=.55+c.close*.0065, kidSize=age<0?.35:Math.min(.95,.42+age*.045)
  const mx=Math.max(62,Math.min(138,115+(c.close-50)*2.5))
  const kx=Math.min(219,Math.max(mx+34*(size+kidSize),200+(52-c.safe)*.85))
  const black='#755140',green='#81aa59',red='#d96a4a',blue='#599bba',gold='#efae37'
  const line=(d,color=black,w=3,fill='none')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" fill="${fill}"/>`
  const dot=(x,y,r,col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`
  const sun=Array.from({length:10},(_,i)=>`<g transform="rotate(${i*36} 53 37)">${line('M53 16v-7',gold)}</g>`).join('')
  function person(x,z,mom){
    const smile=mom?s.energy>25&&s.self>30:warm
    const shirt=mom?red:blue
    return `<g transform="translate(${x} 163) scale(${z})">
    ${line('M-12-36L-14-3L-22 0M11-36L14-2L20 0')}
    ${line('M-7-64L-34-48M7-64L34-48')}
    ${line(mom?'M-7-74L-24-29L22-30L10-74Z':'M-15-73L-18-29L16-28L14-74Z',shirt,4,mom?'#f8bd8d':'#b3d8d3')}
    ${line('M-7-51l6 6 9-10','#fff7d7',5)}
    ${dot(0,-93,23,'#ffe7b7')}${line('M0-116C-32-118-30-70 2-70C34-71 30-120 0-116')}
    ${line(mom?'M-24-82Q-26-109-6-114Q25-117 26-83M-13-112Q-7-95 17-101':'M-21-102l7-15 6 9 9-15 5 12 11-4 6 13',black,6)}
    ${mom?dot(-19,-117,10,black):''}${dot(-9,-94,2.7,black)}${dot(9,-94,2.7,black)}
    ${line(smile?'M-8-84Q1-74 9-84':'M-6-80Q0-88 7-81',red,2.6)}
    ${!mom&&s.sex==='女'?line('M14-110l-7-7v12l17-11v11z',red,3,red):''}</g>`
  }
  const art=`${dot(53,37,16,gold)}${sun}
    ${line('M104 36Q110 19 124 27Q139 6 151 28Q175 26 175 38Z',blue)}
    ${line('M253 155V86H326V155Z',gold,4,'#ffebae')}
    ${line('M239 85L288 44L338 87Z',red,4,'#eea07a')}
    ${line('M261 97h20v20h-21zM271 98v18M263 107h18M295 155v-33h19v33',blue)}
    ${line('M12 166Q50 159 91 166T185 166T347 164M24 171l56-2M212 173l101-3',green,4)}
    ${flower(42,143,1.4,red)}${flower(227,151,1,gold)}${person(mx,size,true)}
    ${age<0?line('M178 91q-20 -25 -25 -4q0 11 25 29q29 -29 20 -34q-11 -10 -20 9',red,3,'#fac0a3'):person(kx,kidSize,false)}
    ${age>=0&&c.close>=54&&c.safe>=49?line(`M${mx+size*34} ${163-size*48}L${kx-kidSize*34} ${163-kidSize*48}`):''}
    ${age===18?line(`M${kx+31} 161v-28h25v28z m7-29v-9h9v9`,green):''}`
  return `<svg class="drawing" viewBox="0 0 360 186" role="img" aria-label="蜡笔画，我的家">
    <defs><filter id="wax"><feTurbulence baseFrequency=".2" numOctaves="3" seed="${age+2}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${early?9:5}" xChannelSelector="R" yChannelSelector="G"/></filter>
    <g id="sketch" stroke-linecap="round" stroke-linejoin="round">${art}</g></defs>
    <g filter="url(#wax)"><use href="#sketch" opacity=".85"/><use href="#sketch" x="2" y="1" opacity=".38"/></g></svg>`
}
export const newborn=`<svg class="baby" viewBox="0 0 250 240" aria-hidden="true">
<circle cx="125" cy="121" r="106" fill="#f9dea7"/><g transform="rotate(21 125 121)">
<rect x="63" y="23" rx="64" width="124" height="201" fill="#fffbee"/><circle cx="125" cy="90" r="50" fill="#ffd4ab"/>
<path fill="#694837" d="M78 75Q90 26 144 42Q129 64 110 62L113 54Q105 67 78 75"/>
<g stroke="#784a37" stroke-linecap="round" stroke-width="3" fill="none"><path d="M99 91q7 7 14-1M136 91q6 7 14-1M121 105q5 5 9 0"/></g>
<circle cx="95" cy="102" r="7" fill="#f4a489"/><circle cx="155" cy="102" r="7" fill="#f4a489"/>
<path fill="#a8c7a7" d="M63 110Q164 134 178 191Q124 265 63 173Z"/><path fill="#80ac97" d="M187 111Q93 148 83 205Q148 257 187 170Z"/>
<path d="M133 181q-18-13-10-18q7-4 10 4q4-8 10-4q8 5-10 18" fill="#fff6d2"/></g></svg>`
