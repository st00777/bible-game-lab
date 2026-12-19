const fs=require('node:fs'),assert=require('node:assert/strict');global.window=global;require('../app/chapters.js');
(async()=>{for(const c of chapters){
const url='https://rcuv.hkbs.org.hk/CUNP1/NUM/'+c.n+'/';
const txt=process.argv[2]?fs.readFileSync(process.argv[2]+'/NUM'+c.n+'.html','utf8'):await (await fetch(url)).text();
assert(txt.includes("CUNP1|新標點和合本(神)"));const verses=Object.fromEntries([...txt.matchAll(/<b>(\d+)<\/b><span>(.*?)<\/span>/gs)].map(m=>[+m[1],m[2].replace(/<[^>]+>/g,'').replace(/\s/g,'')]));
let v=c.n===6?verses[24]+verses[25]+verses[26]:verses[c.n===9?18:c.n===10?33:30];
assert.equal(v.replace(/^『|』$/g,''),c.verse.join(""));console.log(url,c.ref,'PASS')}})()
