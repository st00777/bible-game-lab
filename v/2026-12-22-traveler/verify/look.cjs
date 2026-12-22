require('./common.cjs')(async({go,snap,wait,ev,l,tap,click,sleep})=>{
 for(const [name,q] of Object.entries({first:'?guide=off',home:'?day=100',wear:'?day=100&view=wear',growth:'?view=growth&day=300',gallery:'?view=gallery&scene=LEV19&day=100',desk:'?v=A&day=100',compare:'?view=compare&day=100',trial:'?day=30&view=wear',profile:'?day=100&view=traveler'})){
  await go(q);await snap('six-'+name)
  if(name==='wear'){await tap('framing');await snap('six-portrait')}
 }
}).catch(e=>{console.error(e);process.exitCode=1})
