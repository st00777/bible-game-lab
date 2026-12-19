// 產生 06-sample-rewrites.md 的逐章對照與經文核對表（字數由程式計，避免手抄錯）
const fs = require('fs');
const DIR = require('path').join(__dirname,'..')+'/';
const OLD = JSON.parse(fs.readFileSync(DIR + 'old-reps.json', 'utf8'));
const NEW = JSON.parse(fs.readFileSync(DIR + 'new-reps.json', 'utf8'));
const CHK = JSON.parse(fs.readFileSync(DIR + 'check-output.json', 'utf8'));
const len = s => Array.from(String(s || '').replace(/\s+/g, '')).length;
const esc = s => String(s == null ? '' : s).replace(/\|/g, '｜').replace(/\n+/g, '<br>');
const cell = s => s ? `${esc(s)}<br>**（${len(s)} 字）**` : '—';
const NAME = { GEN22: '創世記 22｜獻以撒（敘事・重雷區）', EXO15: '出埃及記 15｜海邊的歌與瑪拉（詩歌＋敘事）', LEV13: '利未記 13｜大痲瘋的察看（律法・雷區）', GEN36: '創世記 36｜以掃的後代（族譜）', ROM9: '羅馬書 9｜揀選與憐憫（書信・難神學）', REV18: '啟示錄 18｜巴比倫傾倒（異象）', JN1_3: '約翰一書 3｜神比我們的心大（書信・自責雷區）' };

// 每章改動理由（手寫）
const R = {
  GEN22: {
    intro: '舊版前段回望十章路程、後段重講整個故事；新版只講一次故事，補上「燔祭」白話（盤點：未解釋），保留判準 3「經文沒有說」與反向風險句。超 120 的 24 字是必要說明（budgetNote）。',
    focus: '指向錨點 22:7-8。',
    scene: '舊版 225 字重講十章歷史與 22:7-8 對話（與 intro 重複）；新版只留一個畫面：第三天、兩人同行、玩家在後面幾步。不寫刀。',
    q: '題意不變（缺最後一塊時像哪一種），刪掉重述以撒問話的前半。',
    choices: '**四格原樣不動**（文字與字母都不變）——舊玩家日記的「你的選擇」不受影響，新舊統計可合併。',
    responses: '舊版四則全部以「今天……」功課收尾（盤點型態 E 代表章）。新版每則＝接住＋一句經文觀察；A、D 給「不用做」出口，B「如果想」，C 留一個可帶走的問題；A、B 各帶一個完整經句。',
    reflection: '舊版 432 字：前段是神學說明（移到 hard），後段問「回頭看才看見被預備」並要玩家「寫下你在等的那隻羊」——錨在 22:14 結果面，違反 tone-guide:353。新版只問「還看不見結果、但還在走的路」。',
    other: 'guide.hard 新增兩點（判準 3；反向風險＋求助句，求助句待主編確認）。裝備、金句不動。'
  },
  EXO15: {
    intro: '舊版夾了 15:1-18 歌詞內容與 25 節的話；新版只講事件順序（歌→三天→瑪拉→樹→以琳）。',
    focus: '從「22 到 24 節」收窄到接縫：21→22。',
    scene: '舊版重講米利暗與三天（與 intro 重複），且寫「鼓還在手上」（經文沒寫）；新版一個畫面，不加經文沒有的細節。',
    q: '舊 q／四格／回應**原樣保留在物件裡**，只給舊紀錄回看與已完成者重看；新玩家改玩排序。',
    responses: '同上（不顯示給新玩家）。',
    interact: '新增排序 6 幕。理由：詩歌章被敘事化成「你有沒有落差感」處境題是盤點指出的問題；排序讓玩家自己把鼓聲排在三天找不著水的正前方。doneText 只給一句經文觀察，不加功課。',
    reflection: '舊版 376 字，前段重講整章（違反欄位分工 12/11），後段才是問題；新版只留問題「你現在最渴的是什麼」（舊版本來就有，保留）。',
    other: 'hard 第 3 點改寫：舊版引 25 節後半時把原文的分號改成句號（嚴格驗證 WARN_PUNCT_EDGE）；新版改寫成 26 節條件句的閱讀提醒（比照判準 1：不把疾病讀成做錯事的結果）。hard 前兩點、outline、裝備、金句不動。'
  },
  LEV13: {
    intro: '刪「最常出現的一個動作」等重複描述；保留章末獨居營外（經文全給）。大痲瘋不加引號（是詞，不是引句）。',
    focus: '從 1-8 節收窄到 5-6 節。',
    scene: '舊版連寫兩次「再等七天」、引「原來是癬」半句；新版一個畫面，停在「先關鎖七天」。',
    q: '題意不變（被人一眼定論），刪去重述與半句引文。',
    choices: '**四格原樣不動**（A、C、D 超 24 字，但凍結欄位不為字數改字）。',
    responses: 'A 刪「下次你心裡要對一個人下結論之前」功課；B 刪 43 章共用的「今天什麼都不用做，只在心裡記一句」模板，改用 13:40 整節收尾；C、D 保留接住的語氣，刪結尾指定的一句話。',
    reflection: '舊版 324 字，第一段重講整章與禮儀身分（hard 第 3 點已有）；新版只留舊版第二段的第一個問題。',
    other: 'hard、outline、裝備、金句都不動。這章示範「最小修訂」：只動回應與默想。'
  },
  GEN36: {
    intro: '舊版 intro 與 scene、reflection 三處都重講「以掃不是承受應許的兒子」；新版照族譜配方以「這份名單在回答：……」收尾。',
    focus: '沿用。',
    scene: '舊版 154 字幾乎是 intro 的重述；新版一個畫面：以掃的隊伍往西珥山，雅各在身後。',
    q: '換成族譜配方的短觀察（重複句／名單裡的一件事／例外／讀不下去）。舊題「配角」被族譜配方第 5 條點名為 GEN36 用過的角度。',
    choices: '**四格意義改變**：舊為「配角」的四種感受，新為四種讀名單的觀察 → 舊版必須封存，統計不可合併。',
    responses: '依配方：第一句只說經文在哪一節寫了什麼，不評價玩家的發現；≤60 字。舊版 A「今天可以試著把這句話說完整一點」、B「只讀到第8節就好」等軟性功課移除。',
    reflection: '舊版 285 字重講整章；新版從名單回答的事（兄弟分開）出發，只問「有沒有一段分開你還沒替它下結論」。標題改「容不下」（36:7）。',
    other: '**這是本批最值得討論的一章**：舊題被盤點評為「把名單轉成人話的好例子」，新題更忠於配方但少了人話的溫度。若 James 覺得舊題好，可改走 LEV13 的最小修訂（只改默想），不必換四格。'
  },
  ROM9: {
    intro: '舊版「最艱難的神學討論」「殘酷的問題」是替讀者預設感受（tone-guide 通則 :15 不寫「這章很難」）；新版給脈絡：保羅的痛心、揀選照憐憫、窯匠的出場順序。**比舊版長 31 字**，是必要脈絡。',
    focus: '指向 14-21，不再說「神的主權和你對公平的感受之間的張力」這種術語。',
    scene: '舊版是論述（「問題不在公平，而是在祂的美意」——替經文下結論）；新版是羅馬家中念信的一個畫面。',
    q: '舊題「這個問題觸及神的主權和我們的自由意志，你怎麼看待這個張力？」是神學論述（盤點型態 C）；新題白話：讀到「不在乎努力、只在乎憐憫」你在哪個位置。',
    choices: '**四格意義改變**：舊為四種神學立場的長句（29–36 字、句號結尾）；新為四種位置（10–18 字），「還沒辦法」格放 B，示範不固定在 D。',
    responses: '刪回應 C「這是一種成熟的信仰姿態」（3.0 5.2 實例）與三處「你願不願意」；每則改帶一句本章原文。',
    reflection: '舊版「你願意把那個地方帶到窯匠面前，問問祂的目的是什麼？」暗示有標準答案；新版只問「有沒有一個關於神的問題還放著沒有答案」。',
    other: '金句 9:21→9:16（錨點節；舊金句「窰」字形與 CUNP1「窯」不符）；baseItem.desc 勘誤「什麼→甚麼」；outline 改寫（刪未解釋的「彌賽亞」）；hard 新增 4 點（揀選、9:13 出處、各宗派不同、窯匠不是不准問）。'
  },
  REV18: {
    intro: '舊版 70 字太短，沒講到磨石與天上歡喜；新版照章順序講一次（106 字）。',
    focus: '刪「這是保護，不是趕逐」的說明（移到 doneText 用經文順序說）。',
    scene: '舊版「你的生活裡可能也有一座城……你心裡其實知道該離開，卻一直沒有走」把玩家放進被審判的城；新版讓玩家跟著約翰遠遠看。',
    q: '舊 q／四格／回應**原樣保留在物件裡**（舊紀錄回看用）；新玩家改玩配對。舊題四格全是「有」（違反立場配額）。',
    responses: '同上（不顯示給新玩家）。',
    interact: '新增配對 4 組（誰↔說了／做了什麼），讓玩家自己看見四個聲音裡只有一個對神的民說話。全部轉述，不加引號（可用的完整句都超過 16 字）。',
    reflection: '舊版要玩家「先寫下它的名字，和你願意跨出的第一小步」（盤點型態 E）；新版問「有沒有聽過一個叫你離開、後來才知道是在保護你的聲音」。',
    other: 'hard 新增 3 點（巴比倫是象徵、13 節貨物清單最後是人口、審判段不推算時間）。'
  },
  JN1_3: {
    intro: '刪「讓人安心的身分」「還安慰那些容易自責的人」等替讀者定調的話；照章順序：身分→罪與相愛→心責備時神比心大。',
    focus: '舊版 84 字，最後一句「你會不會常常對自己比對別人更嚴厲？」先替玩家設定自責；新版只指向 18-20 節。',
    scene: '舊版 152 字是講道（「很多真心想愛的人反而最容易自責」）；新版一個畫面：念信的人讀完 18 節沒有停，接著念 20 節。',
    q: '舊題先列「不夠愛，不夠好，不夠付出」再問自責（盤點：全卷羞愧虧欠最高）；新題只問停在 18 節還是 20 節。',
    choices: '**四格意義改變**：舊為四種自責程度（軟弱光譜 3 格，超配額）；新為停在哪一節，軟弱光譜 2 格，有「我還好」格（A）。',
    responses: '舊版每則都替玩家準備一句要說的話（「今天可以練習一句話就好」）；新版每則只接住＋一節原文，C 給「今天不用說服自己」。',
    reflection: '舊版 239 字重講整章、最後「你願不願意試著把這句話放在那個聲音旁邊」；新版只問「你的心最近對你說得最多的是哪一句話？不一定是責備。」',
    other: 'outline 4-10 照 tone-guide:92 寫「方向，不是無瑕的紀錄」；hard 新增 3 點（含求助句，待主編確認）。金句仍 3:18（錨點 3:20 已是 bonus 裝備）。'
  }
};
const ONE = {
  GEN22: '四格原樣，回應從「今天去做一件事」改成接住＋一句經文；默想從 432 字的神學說明改成一個問題，說明移進收合區。',
  EXO15: '詩歌章不再硬套「你有沒有落差感」，改成排序，讓玩家自己摸到「鼓聲的下一節就是三天沒水」；舊四格留著給舊日記。',
  LEV13: '最小修訂：四格、難處說明、裝備都不動，只拿掉回應裡的模板句和功課、默想刪掉重講的背景。',
  GEN36: '照族譜配方把「你是不是配角」換成「名單裡哪一處讓你停下來」；四格意義改變，要封存舊版——這章要不要換請您定。',
  ROM9: '刪掉「成熟的信仰姿態」和三個「你願不願意」，題目從神學論述改白話，補上揀選的說明（導讀反而變長）。',
  REV18: '不再問「你心裡知道該離開的那座城」，改成配對，讓玩家看見整章只有一個聲音是對神的民說的；舊四格留著給舊日記。',
  JN1_3: '題目不再先列「不夠愛、不夠好、不夠付出」，改問讀到 18 節還是 20 節停下來；四格從四種自責程度改成四種讀法。'
};
const TYPE = { GEN22: 'Ⅰ 四格原樣', LEV13: 'Ⅰ 四格原樣', EXO15: 'Ⅲ 改互動、舊四格保留', REV18: 'Ⅲ 改互動、舊四格保留', GEN36: 'Ⅱ 四格意義改變', ROM9: 'Ⅱ 四格意義改變', JN1_3: 'Ⅱ 四格意義改變' };
const ORDER = ['GEN22', 'EXO15', 'LEV13', 'GEN36', 'ROM9', 'REV18', 'JN1_3'];

let md = '';
// 一頁表
md += '| 章 | 改了什麼、為什麼（一句） | 必看字數 舊→新<br>（600 口徑，不含金句） | 含金句 | 修訂類型 | rev |\n|---|---|---|---|---|---|\n';
for (const k of ORDER) { const c = CHK.counts[k]; md += `| ${k} | ${ONE[k]} | ${c.old.seenAvg} → **${c.new.seenAvg}** | ${c.old.withVerseAvg} → ${c.new.withVerseAvg} | ${TYPE[k]} | 0 → 1 |\n`; }
const so = ORDER.reduce((a, k) => a + CHK.counts[k].old.seenAvg, 0), sn = ORDER.reduce((a, k) => a + CHK.counts[k].new.seenAvg, 0);
md += `| 合計 | | ${so} → **${sn}**（−${Math.round((1 - sn / so) * 100)}%） | | | |\n`;
fs.writeFileSync((process.env.TMPDIR||'/tmp')+'/rw-part-onepage.md', md);

// 逐章
let body = '';
ORDER.forEach((k, i) => {
  const o = OLD[k], n = NEW[k], r = R[k], c = CHK.counts[k];
  body += `\n## ${4 + i}. ${k}｜${NAME[k]}\n\n`;
  body += `- 排程：${{ ROM9: '2026-04-26', JN1_3: '2026-08-03', REV18: '2026-08-25', GEN22: '2026-09-18', GEN36: '2026-09-30', EXO15: '2026-10-27', LEV13: '2026-12-01' }[k]}（已過）｜設計單：\`samples/design-sheets/${k}.md\`\n`;
  body += `- 理解目標：**${n.understandingGoal.one}**（錨點 ${n.understandingGoal.anchor}）\n`;
  body += `- 文體／配方：${n.genre}／${n.recipe}\n`;
  body += `- 必看字數（600 口徑，回應取平均／取最長）：舊 ${c.old.seenAvg}／${c.old.seenMax} → 新 **${c.new.seenAvg}**／${c.new.seenMax}\n`;
  body += `- 版本：rev 0 → **rev 1**｜${n.revNote.reason}\n\n`;
  body += `### 導讀與場景\n\n| 欄位 | 舊 | 新 | 改動理由 |\n|---|---|---|---|\n`;
  body += `| intro | ${cell(o.guide.intro)} | ${cell(n.guide.intro)} | ${esc(r.intro)} |\n`;
  body += `| focus | ${cell(o.guide.focus)} | ${cell(n.guide.focus)} | ${esc(r.focus)} |\n`;
  body += `| scene | ${cell(o.scene)} | ${cell(n.scene)} | ${esc(r.scene)} |\n`;
  if (o.verse !== n.verse) body += `| 金句 | ${cell(o.verse + ' ' + o.verseRef)} | ${cell(n.verse + ' ' + n.verseRef)} | 見下方「其他」 |\n`;
  body += '\n';
  if (n.interact && !o.interact) {
    body += `### 情境題 → 互動（新玩家看到的）\n\n舊玩家看到的題目、四格與回應**原封不動留在物件裡**（見第 2 章），新玩家改玩下面的${n.interact.kind === 'order' ? '排序' : '配對'}。\n\n`;
    body += `| | 舊（四選一，保留給舊紀錄） | 新（${n.interact.kind}） |\n|---|---|---|\n`;
    body += `| 題目／提示 | ${cell(o.q)} | ${cell(n.interact.prompt)} |\n`;
    const its = n.interact.items ? n.interact.items.map(x => `${x.text}（${x.ref}）`) : n.interact.pairs.map(p => `${p.l} ↔ ${p.r}（${p.ref}）`);
    for (let j = 0; j < Math.max(4, its.length); j++) { const oc = o.choices[j]; body += `| ${j < 4 ? '選項 ' + 'ABCD'[j] + '／' : ''}第 ${j + 1} ${n.interact.kind === 'order' ? '幕' : '組'} | ${oc ? cell(oc.text) : '—'} | ${its[j] ? esc(its[j]) + `（${len(its[j].replace(/（[^）]*）$/, '').replace(' ↔ ', ''))} 字）` : '—'} |\n`; }
    body += `| 回應 A／提示 hint | ${cell(o.responses.A)} | ${cell(n.interact.hint)} |\n`;
    body += `| 回應 B／完成語 doneText | ${cell(o.responses.B)} | ${cell(n.interact.doneText)} |\n`;
    body += `| 回應 C／跳過語 skipText | ${cell(o.responses.C)} | ${cell(n.interact.skipText)} |\n`;
    body += `| 回應 D | ${cell(o.responses.D)} | （新玩家不看四則回應） |\n`;
    body += `\n- 題目：${esc(r.q)}\n- 互動：${esc(r.interact)}\n\n`;
  } else {
    body += `### 情境題\n\n| | 舊 | 新 |\n|---|---|---|\n`;
    body += `| 題目 q | ${cell(o.q)} | ${cell(n.q)} |\n`;
    for (let j = 0; j < 4; j++) { const kk = 'ABCD'[j]; body += `| 選項 ${kk} | ${cell(o.choices[j].text)} | ${o.choices[j].text === n.choices[j].text ? '（原樣）' : cell(n.choices[j].text)} |\n`; }
    for (const kk of 'ABCD') body += `| 回應 ${kk} | ${cell(o.responses[kk])} | ${cell(n.responses[kk])} |\n`;
    body += `\n- 題目：${esc(r.q)}\n- 四格：${esc(r.choices)}\n- 回應：${esc(r.responses)}\n\n`;
  }
  body += `### 默想\n\n| | 舊 | 新 |\n|---|---|---|\n| 標題 | ${esc(o.reflectionTitle)} | ${n.reflectionTitle === o.reflectionTitle ? '（原樣）' : esc(n.reflectionTitle)} |\n| 引導 | ${cell(o.reflection)} | ${cell(n.reflection)} |\n\n- ${esc(r.reflection)}\n\n`;
  const oh = [].concat(o.guide.hard || []), nh = [].concat(n.guide.hard || []);
  if (JSON.stringify(oh) !== JSON.stringify(nh)) {
    body += `### 收合區 hard（展開層，不計必看字數）\n\n| 舊 | 新 |\n|---|---|\n| ${oh.length ? oh.map(esc).join('<br>・') : '（無）'} | ${nh.map(esc).join('<br>・')} |\n\n`;
  }
  if (JSON.stringify(o.guide.outline) !== JSON.stringify(n.guide.outline)) {
    body += `### 大綱 outline（展開層）\n\n| 段 | 舊 | 新 |\n|---|---|---|\n`;
    n.guide.outline.forEach((x, j) => { const ox = o.guide.outline[j] || {}; body += `| ${x.nodes} | ${esc(ox.text || '—')} | ${ox.text === x.text ? '（原樣）' : esc(x.text)} |\n`; });
    body += '\n';
  }
  body += `### 其他\n\n- ${esc(r.other)}\n- 裝備：${o.baseItem.emoji} ${o.baseItem.name}（${o.baseItem.slot}）／${o.bonusItem.emoji} ${o.bonusItem.name}（${o.bonusItem.slot}）——名稱、emoji、部位**不動**${o.baseItem.desc !== n.baseItem.desc ? `；baseItem.desc 勘誤：${esc(o.baseItem.desc)} → ${esc(n.baseItem.desc)}` : '；desc 不動'}。\n`;
  body += `- 視覺（設計單）：${esc(n.visual.one)}。${esc(n.visual.composition)} 不畫：${esc(n.visual.noDraw)}。\n`;
  if (n.budgetNote) body += `- 字量超標說明（budgetNote）：${esc(n.budgetNote)}\n`;
});
fs.writeFileSync((process.env.TMPDIR||'/tmp')+'/rw-part-chapters.md', body);

// 經文核對表
let v = '| # | 章 | 欄位 | 宣稱出處 | 引文 | 判定 | 實際位置 | 新寫／沿用 |\n|---|---|---|---|---|---|---|---|\n';
CHK.scripture.forEach((x, i) => { v += `| ${i + 1} | ${x.key} | ${x.field} | ${esc(x.ref)} | ${esc(x.quote.length > 36 ? x.quote.slice(0, 36) + '…' : x.quote)} | ${x.verdict} | ${x.found || '—'} | ${x.isNew ? '新' : '沿用'} |\n`; });
fs.writeFileSync((process.env.TMPDIR||'/tmp')+'/rw-part-verify.md', v);
const tally = {}; CHK.scripture.forEach(x => { const t = (x.isNew ? '新' : '沿用') + ':' + x.verdict; tally[t] = (tally[t] || 0) + 1; });
console.log(JSON.stringify(tally), so, sn);
