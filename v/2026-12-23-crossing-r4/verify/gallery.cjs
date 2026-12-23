const fs=require('node:fs')
const result=require('../checks/result.json')
const names={C:'同日讀完兩章',D:'完走一卷',E:'舊帽與同圖王冠',F:'訪客轉登入',300:'走了 300 天',visitor:'有完成紀錄的訪客',A:'剛建角的旅人'}
const label=id=>['300','visitor'].includes(id)?names[id]:id+' · '+names[id]
const link=id=>'../journey.html?view=welcome&amp;who='+id
let n=0
function shots(entries){
 return '<div class="grid">'+entries.map(([key,caption])=>{
  if(!fs.existsSync('checks/'+key+'.jpg'))throw Error(key)
  n++
  return '<figure><figcaption>'+caption+'</figcaption><a href="'+key+'.jpg"><img loading="lazy" src="'+key+'.jpg" alt="'+caption+'，開啟原尺寸"></a></figure>'
 }).join('')+'</div>'
}
const page='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>七日同行 · 合成旅人實測</title><link rel="icon" href="data:,"><style>'+
 'body{margin:auto;padding:20px max(16px,4vw) 80px;max-width:1250px;font:17px/1.75 system-ui,sans-serif;color:#183b40;background:#fff9e9}h1,h2{font-family:serif;line-height:1.4}h2{margin-top:0}a{color:#15504e;text-underline-offset:.22em}nav{display:flex;flex-wrap:wrap;gap:6px}nav a,.play{display:inline-flex;align-items:center;box-sizing:border-box;min-height:44px;padding:6px 12px;border-radius:9px;background:#f2e7cc}.play{background:#15504e;color:#fff9e9;text-decoration:none}section{margin:32px 0;padding:20px 0 0;border-top:1px solid #c6b994}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:20px}figure{margin:12px 0;max-width:380px}img{width:100%;border-radius:8px;display:block}figcaption{margin-bottom:8px;color:#7c481d;font-weight:600}p{max-width:48em}section:target h2{color:#8c481d}nav a:hover{text-decoration-thickness:2px}section>a{margin-right:10px}</style></head><body id="top">'+
 '<a class="play" href="../journey.html">開啟無框試玩 →</a><h1>七日同行 · 旅人帶路</h1><p>第八階段｜合成玩家操作驗證</p>'+
 '<p>在切換頁點「切換到新版」。第一次可先選「我自己走走」，再從首頁「帶我走」重看。每一站可按亮起的入口或「下一個」。看到未讀紅點，請打開「求助」裡的「我的留言」。</p>'+
 '<p>Chrome 手機模擬。圖可點開看原尺寸。對照表以加長視窗擷取全表。下方只展示虛構資料，未連接正式帳號。</p>'+
 '<nav>'+result.players.map(p=>'<a href="#'+p.id+'">'+label(p.id)+'</a>').join('')+
 '<a href="#account">帳號與求助</a><a href="#large">大字與轉向</a><a href="#proof">測試紀錄</a></nav>'+
 result.players.map(({id,counts:[days,chapters,items],first})=>'<section id="'+id+'"><h2>'+label(id)+'</h2><a class="play" href="'+link(id)+'">試用這位旅人</a> <a href="#top">回目錄</a><p>對照 CC 規則 · '+days+' 天、'+chapters+' 章、'+items+' 件裝備（含初始物與稱號）。'+
 (first?'完成紀錄為空，直接提供首次靈修帶路。':id==='visitor'?'只提示這支手機的進度，回顧只介紹書卷進度。':'四處指引和略過都未改動進度。')+'</p>'+
 (first?shots([['A-first','A 切換後只見首次靈修'],['flow-new','另建新旅人'],['flow-read','直接閱讀'],['flow-reward','首次領取']]):
 shots([['card','首次改版卡'],['1','① 三種讀法'],['2','② 月曆補讀'],['3','③ 我的旅人'],['4','④ 旅程回顧'],['skip','略過後的首頁'],['again','從「帶我走」重看'],['table','新舊對照表']].map(([key,text])=>[id+'-'+key,text])))+'</section>').join('')+
 '<section><h2>同一支手機換人</h2>'+shots([['switch-1','① C 略過'],['switch-2','② E 自己的改版卡'],['switch-3','③ 訪客版'],['switch-4','④ 回到 C 不再出現']])+'</section>'+
 '<section id="account"><h2>設定、帳號與求助</h2><a href="#top">回目錄</a>'+
 shots([['welcome','切換頁'],['settings','設定與登出'],['profile','個人資料與小組'],['news','更新公告'],['visitor-home','訪客登入入口'],['login','模擬登入'],['reset-member','登入時的重置'],['reset-guest','訪客的重置'],['help','一步到求助'],['inbox','我的留言'],['calendar-detail','月曆章名與合併日'],['flow-calendar','月曆補讀'],['flow-diary','旅人 E 的日記']])+'</section>'+
 '<section><h2>設定第一屏</h2>'+shots(result.settings.map(([id,f,w,h])=>['prefs-'+id+'-'+f+'-'+w,(id==='C'?'已登入':'訪客')+' · '+w+' × '+h+' · '+(f==='lg'?'最大字':'標準字')]))+'</section>'+
 '<section id="large"><h2>最大字級 · 直向與橫向</h2><a href="#top">回目錄</a>'+
 shots([320,844].flatMap(w=>[0,1,2,3].map(i=>['size-'+w+'-'+i,(w===320?'320 × 568':'844 × 390')+' · 第 '+(i+1)+' 站'])))+'</section>'+
 '<section id="proof"><h2>測試紀錄</h2><p>無框入口建角 20 次、轉向 14 次，均未漏點。有框入口保留作 CC 對照，轉向 14 次中有 12 次漏點。真機、讀屏與自願玩家體驗仍待驗。</p>'+
 '<nav><a href="crossing.txt">第八階段回歸</a><a href="result.json">逐案結果</a><a href="flow.json">新舊玩家實點</a><a href="cc-frame.json">CC 原版檢查器</a><a href="contracts.json">資料與內容</a><a href="touch.txt">觸控原始摘要</a><a href="extra.txt">已知差異</a><a href="../">有框入口</a><a href="#top">回目錄</a></nav></section></body></html>'
fs.writeFileSync('checks/index.html',page+'\n');console.log(n+' images')
