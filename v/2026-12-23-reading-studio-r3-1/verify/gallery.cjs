const fs=require('node:fs'),assert=require('node:assert/strict')
const data=file=>JSON.parse(fs.readFileSync('checks/'+file+'.json','utf8'))
const {result}=data('fair'),stats=data('branches'),layout=data('layout')
const names={NUM10:'民數記 10',LEV19:'利未記 19',NUM26:'民數記 26',ROM12:'羅馬書 12'}
assert.equal(stats.passed,128);assert.equal(stats.checks,64);assert.deepEqual(layout.issues,[])
const row=(k,m)=>stats.results[k+m][0]
const diff=x=>x>0?'＋'+x:String(x).replace('-','−')
const figure=(url,label)=>'<figure><a href="'+url+'.jpg"><img loading="lazy" src="'+url+'.jpg" alt="'+label+'"></a><figcaption>'+label+'</figcaption></figure>'
const gallery=Object.entries(names).map(([k,n])=>{
 const a=row(k,'A'),d=row(k,'D')
 const columns=['導讀','情境','回應','默想','陪伴','完成','合計']
 const table=['A、B','C、D','差額'].map((title,i)=>'<tr><th>'+title+'</th>'+[...a.words,a.total].map((x,j)=>{const v=[...d.words,d.total][j];return '<td>'+(i===0?x:i===1?v:diff(v-x))+'</td>'}).join('')+'</tr>').join('')
 return '<article><h2>'+n+' 章</h2><p>'+[...'ABCD'].map(m=>'<a class="choice" href="../?chapter='+k+'&amp;mode='+m+'">讀 '+m+'</a>').join('')+'</p>'+
 '<div class="pair">'+figure(k+'-C','C　插畫與圖解')+figure(k+'-D','D　純文字')+'</div>'+
 '<h3>同一路徑的字數</h3><table><thead><tr><th>案</th>'+columns.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table>'+
 '<details><summary>檢查三題與四案的原句</summary>'+result[k].map(({q,answer,ref,evidence})=>{
 assert.equal(evidence.A,evidence.B);assert.equal(evidence.C,evidence.D)
 return '<h3>'+q+'</h3><p>'+answer+'　∙　'+ref+' 節</p>'+['A','C'].map(m=>'<blockquote><strong>'+(m==='A'?'A、B':'C、D')+'</strong>　'+evidence[m]+'</blockquote>').join('')
 }).join('')+'</details></article>'
}).join('')
fs.writeFileSync('checks/index.html',`<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>四種讀法｜逐章實測</title><style>
*{box-sizing:border-box}body{margin:0;background:#fbf6e9;color:#183638;font:17px/1.75 system-ui,sans-serif}main,header div{max-width:800px;margin:auto;padding:1.3rem clamp(12px,4vw,30px)}header{background:#10333d;color:#fff8df}header a{color:#f7cf8c}
h1,h2,h3{font-family:Georgia,'Songti TC',serif;line-height:1.45}h1{margin:.35rem 0;font-size:2.15em}h3{font-size:1.12em;margin-bottom:.25em}h2{margin-bottom:.45em}p{margin:.5em 0 1em}
article{border-top:1px solid #baa98b;padding:1.1em 0 1.5em}a{color:#116357;text-underline-offset:.2em}strong{white-space:nowrap}
.choice{display:inline-block;background:#1d544e;color:#fffbee;border-radius:6px;min-width:21%;text-align:center;padding:9px 4px;text-decoration:none;margin:0 2% 0 0}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0}figcaption{font-size:.9rem;text-align:center}img{border:1px solid #ccbea5;border-radius:6px;width:100%;height:auto;max-height:480px;object-fit:cover;object-position:top}
summary{cursor:pointer;padding:.7em 0;color:#12564b;font-weight:600}blockquote{font-size:.95em;margin:1rem 0;padding:0 .85rem;border-left:3px solid #ad7934}
table{font-size:clamp(11px,3.3vw,16px);width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;text-align:right;margin:1rem 0}
td,th{padding:.4em 1px;border-bottom:1px solid #decfb2}th:first-child{text-align:left}tr:last-child td{color:#784618}
.proof img{max-height:none}.proof{margin-bottom:1rem}details p{overflow-wrap:anywhere}</style></head><body><header><div><a href="../">回試讀</a>　／　<a href="../../2026-12-23-crossing-r4/journey.html">旅人帶路</a><h1>離開西奈・四種讀法</h1>第三版修訂稿　∙　驗收紀錄</div></header><main>
<h2>分開看文字與圖</h2>
<p><strong>A 和 D</strong> 都讀純文字，看看改寫帶來什麼差別。<strong>C 和 D</strong> 共用一份修訂稿，只有 C 搭配插畫和圖解。<strong>A 和 B</strong> 用同一份舊稿，B 只加插畫。圖示下方的說明只標明插畫性質。</p>
<p>每章都先自由回想，接著是三題選擇題。可略過，也可先看收藏。下方有答案，想試讀的話先別展開。</p>
<p>獨立 AI 主編終核四章均無嚴重錯誤。四案各有 12 題能從預設文字作答。本版由未參與前稿的主編盲審，首次判定四章均無嚴重錯誤。羅 12 的安全提醒在 C、D 正文中直接可見。<a href="../NOTES.md">查看審查紀錄</a></p>
<div class="pair">${figure('start-C','C　修訂配圖')}${figure('start-D','D　修訂純文')}</div>
<article id="safety"><h2>羅馬書 12 章・經文與安全提醒</h2>
<p>依 CC 定稿，提醒接在第 18–20 節之後。下方截取預設展開段落的完整高度，點圖看原尺寸。窄螢幕可能需要向下捲動。</p>
${[320,390].map(w=>['md','lg'].map(size=>'<h3>'+w+' 寬　'+(size==='lg'?'最大字':'標準字')+'</h3><div class="pair proof">'+['C','D'].map(m=>figure('ROM12-'+m+'-'+w+'-'+size,m+' 案')).join('')+'</div>').join('')).join('')}
<details><summary>29 處新舊對照與節號</summary>${data('changes').map(([k,name,ref,before,after])=>'<h3>'+k+'　'+name+'　∙　'+ref+'</h3><p>舊　'+before+'</p><blockquote>新　'+after+'</blockquote>').join('')}</details>
<p><a href="pairs.json">逐頁比對</a>　64 組各六頁，依序為導讀、情境、回應、默想、陪伴及收藏。選擇略過時，陪伴欄雙方均空白。文字比對扣除空白與插畫提示。</p></article>
<h2>怎麼讀這些數字</h2>
<p>同一章固定選第一項並送出虛構範例。計金句、正文、節號、情境和選項、回應、默想、預寫陪伴、收尾與收藏說明。含標點，略過空白、通用操作、圖像提示和折疊內容。差額取修訂稿減原稿。</p>
<p>四章的導讀都比原稿長。羅 12 總長也增加，因為保留了勸勉的理由和具體行動。字數只描述畫面，不能判斷讀者有沒有更懂。點圖看完整畫面。</p>
${gallery}
<article><h2>領取後，先自由回想</h2><div class="pair">${figure('free','可口述或略過')}${figure('recall','三題後才揭曉')}</div><div class="pair">${figure('compare','同章四案的比較')}${figure('dark','320 像素與大字夜間')}</div>
<h2>驗收範圍</h2><p>手機尺寸模擬與桌面 Chrome，共 128 條路徑、64 組配對逐字相同、${layout.count} 次版面檢查。四案各四章的金句、兩件收藏引文共 48 欄，均與 CUNP1 整節對齊。圖片失效仍能閱讀，分卷載入失敗可以重試。</p>
<p>尚未驗證真機、LINE、讀屏或真人理解。重讀同一章會留下記憶。這次沒有對外招募、上傳回想、啟用新標準或改動正式內容。</p>
<p><a href="fair.json">逐題依據</a>　<a href="branches.json">全部路徑</a>　<a href="scripture.json">引文校對</a>　<a href="../">回到試讀</a></p></article></main></body></html>
`)
