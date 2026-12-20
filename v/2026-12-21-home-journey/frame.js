const p=new URLSearchParams(location.search), q=new URLSearchParams()
for (const [key,values] of Object.entries({v:['A','B'],day:['first','7','30','return','done','all','volume'],light:['day','night'],as:['guest','member'],pace:['full','fast','read'],size:['sm','md','lg']})) {
  if(values.includes(p.get(key)))q.set(key,p.get(key))
}
document.querySelector('iframe').src='preview.html?'+q
