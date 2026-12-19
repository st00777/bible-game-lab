module.exports=async({p,browser,act,shot})=>{try{
p.setDefaultTimeout(4500);await shot('home');await act('begin');await p.waitForSelector('#desk[data-engine=live]');await shot('desk');await p.locator('#scrub').fill('510');await shot('mid',200);await act('turn');await p.waitForSelector('#page');await shot('reader')
await act('bless:1');await act('look:1');await shot('reveal',1000);await act('finish');await shot('end',960);await act('equip:6');await act('home');await shot('pin');await act('journal');await shot('journal')
}finally{await browser.close()}}
