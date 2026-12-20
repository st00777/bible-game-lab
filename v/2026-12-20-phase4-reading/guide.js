const q=new URLSearchParams(location.search)
const chapters={num:'民數記 26',rom:'羅馬書 12',col:'歌羅西書 3'}
const size=['1','2'].includes(q.get('size'))?q.get('size'):'0'
document.documentElement.dataset.large=size
const href=(k,v)=>'./?case='+k+'&v='+v+'&size='+size
document.querySelector('#return').href=href(Object.hasOwn(chapters,q.get('case'))?q.get('case'):'num',q.get('v')==='A'?'A':'B')
document.querySelector('#links').innerHTML=Object.entries(chapters).map(([key,label])=>'<h2>'+label+'</h2><div class="versions"><a href="'+href(key,'A')+'">A　純文字</a><a href="'+href(key,'B')+'">B　圖文</a></div>').join('')
