'use strict'
const names={NUM10:'民數記 10',LEV19:'利未記 19',NUM26:'民數記 26',ROM12:'羅馬書 12'}
const refs={
 NUM10:'1–10 銀號、11–13 收雲、14–28 次序、29–32 何巴、33–36 約櫃和呼求。兩次號聲分指 5、6 節，單吹一枝召首領見 4 節。四營順序為猶大、呂便、以法蓮、但。搬帳幕與抬聖物在 17、21 節。近一年沿用原節點說明。',
 LEV19:'2 聖潔、9–10 留田角、18 愛人如己、33–34 同住的外人與埃及經歷、35–36 公平度量。田角大小與落穗位置只作示意。',
 NUM26:'1–4 對象、9–11 可拉一家、33 女兒、51–56 人數與拈鬮、62 利未人、64–65 世代更迭。數字的分母不同，不相加。',
 ROM12:'前文羅 11:32–36，接 12:1–2 慈悲與獻上、3–8 肢體、13 待客、15 同哭、17–21 仇敵。門口遞水是想像場景，無法從畫面認定來客是仇敵。'
}
const table=rows=>'<table><thead><tr><th>內容字元</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>'+rows.map(([t,...v])=>'<tr><th>'+t+'</th>'+v.map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const data=measured.NUM10
document.querySelector('#first').innerHTML=table([...['導讀','情境','回應','默想','陪伴','完成'].map((t,i)=>[t,...data.map(m=>m.words[i])]),['全程',...data.map(m=>m.total)],['跨頁重複',...data.map(m=>m.repeat)]])
document.querySelector('#cross').innerHTML=table(Object.entries(measured).map(([k,ms])=>[names[k],...ms.map(m=>m.total)]))
for(const [k,l] of Object.entries(library)){
 const book=k.replace(/[0-9]/g,''),n=k.slice(3)
 const path='../?chapter='+k+'&amp;mode='
 document.querySelector('#chapters').insertAdjacentHTML('beforeend','<a href="'+path+'C"><img src="'+k+'.webp" width="390" height="844" loading="lazy" alt="'+l.title+'">'+names[k]+' · '+l.kind+'</a>')
 const group=(title,body)=>'<h3>'+title+'</h3><p>'+body+'</p>'
 const list=arr=>'<ol>'+arr.map(v=>'<li>'+v+'</li>').join('')+'</ol>'
 document.querySelector('#review').insertAdjacentHTML('beforeend','<details><summary>'+names[k]+' · '+l.title+'</summary><nav>'+[...'ABC'].map(m=>'<a href="'+path+m+'">'+m+' 案</a>').join('')+'<a href="https://rcuv.hkbs.org.hk/CUNP1/'+book+'/'+n+'/">CUNP1 原章</a></nav><aside>'+refs[k]+'</aside>'+group('章畫',l.alt)+group('導讀',l.intro)+list(l.panels.map(([r,t,p,alt])=>r+'　'+t+'　'+p+'（圖意 · '+alt+'）'))+(branches[k]?list(branches[k].map(pair=>pair.join('　'))):'')+group('焦點',l.focus)+group('情境',l.scene+l.q)+list(l.answers.map((a,i)=>'ABCD'[i]+'　'+a+'<br>回應　'+l.replies[i]))+group(l.reflectionTitle,l.reflection)+group('模擬陪伴',l.companion)+group('完成卡 · '+l.endRef,l.end)+group('選做回想',list(l.test.map(([t,a,b,x,r])=>t+'　'+a+' ／ '+b+'<br>核對 '+r+' 節　'+[a,b][x])))+'</details>')
}
