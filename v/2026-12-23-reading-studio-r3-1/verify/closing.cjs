const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const visible=JSON.parse(fs.readFileSync('checks/evidence.json','utf8'))
const library=vm.runInNewContext(fs.readFileSync('lessons.js','utf8')+';library')
const must={
 NUM10:['在西奈山下安營將近一年','在自己的地','打仗','得蒙紀念','節期和月朔','獻燔祭與平安祭時也要吹號'],
 LEV19:['孝敬父母','守安息日','不可偏向虛無的神','不可為自己鑄造神像','不可拾取','愛他如己'],
 NUM26:['地開口吞了大坍、亞比蘭','他們和可拉一同死亡','可拉的眾子沒有死亡，這裡沒寫原因'],
 ROM12:['這樣事奉是理所當然的','我們成為一身，互相聯絡作肢體','若是能行，總要盡力與眾人和睦（18 節）。','不要自己伸冤','聽憑主怒','伸冤在我，我必報應。','安全提醒','如果有人正在傷害你，請先保護自己，找牧者或信任的人幫忙。']
}
for(const [k,words] of Object.entries(must)){
 for(const m of 'CD')for(const t of words)assert(visible[k+m].includes(t),k+m+' '+t)
 assert(library[k].replies.every(t=>!/[？?]$/.test(t)))
}
for(const m of 'CD')assert.equal(visible['ROM12'+m].split('如果有人正在傷害你').length,2)
assert.equal(library.NUM10.replies[3].includes('第 33 節'),true)
assert.equal(library.LEV19.replies[3].includes('愛他如己'),false)
assert.equal(library.ROM12.q,'這一刻，你心裡先冒出哪個念頭？')
assert.equal(library.ROM12.reflection,'想到自己的身體，你想怎麼向神禱告？')
console.log('C/D default text, safety note and 16 responses checked')
