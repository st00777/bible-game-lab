const fs=require('fs'),vm=require('vm')
module.exports=(extra=[],env={})=>{
 const ctx=vm.createContext({console:{log(){},warn(){},error:console.error},...env})
 ctx.window=ctx;ctx.self=ctx
 for(const file of ['schedule','content','core','feedback-schema','achievements',...extra])vm.runInContext(fs.readFileSync('app/'+file+'.js','utf8'),ctx,{filename:file})
 ctx.run=code=>vm.runInContext(code,ctx)
 if(extra.includes("ledger"))Object.assign(ctx,ctx.run("({fresh,entitled,booksDone})"))
 return ctx
}
