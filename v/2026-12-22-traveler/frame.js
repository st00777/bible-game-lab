const p=new URLSearchParams(location.search), q=new URLSearchParams()
for (const [key,values] of Object.entries({v:['A','B'],view:['wear','growth','gallery','compare','traveler'],scene:['GEN37','NUM26','LEV19','ROM12','PSA23','EXO14','NUM9','NUM20','NUM21'],guide:['on','off','index','art','gear','people','path','reward','today'],chapter:['NUM9','NUM20','NUM21','NUM26'],day:['first','7','30','100','300','book','return','done','all','volume'],light:['day','night'],as:['guest','member'],pace:['full','fast','read'],size:['sm','md','lg']})) {
  if(values.includes(p.get(key)))q.set(key,p.get(key))
}
document.querySelector('iframe').src='preview.html?'+q
