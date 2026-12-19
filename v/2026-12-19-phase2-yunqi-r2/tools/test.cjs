const {chromium}=require("playwright"),path=require('node:path');
const base=process.env.URL||'http://127.0.0.1:7893/'
async function setup(){const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking']});const context=await browser.newContext({viewport:{width:1360,height:840}});const p=await context.newPage()
p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,150))})
if(process.argv[2]!=='online')await p.goto(base);const shot=async(n,t=580)=>{await p.waitForTimeout(t);await p.screenshot({path:path.resolve(__dirname,'../checks/'+n+'.jpg'),quality:89})};const act=a=>p.locator('[data-act="'+a+'"]').first().click({timeout:4000});return {browser,p,shot,act}}
module.exports={setup};
if(require.main===module){
const name=process.argv[2]||'accept'
if(!['accept','study','render','mobile','inspect','polish','online','capture'].includes(name))throw Error('choose accept, study, render, mobile or inspect')
setup().then(require('./'+name+'.cjs'))
}
