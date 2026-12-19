// Read the four public source files only. Never run the legacy application.
const fs=require('fs'),vm=require('vm'),path=require('path')
const read=file=>fs.readFileSync(path.join(process.argv[2],file),'utf8')
const output=(file,data)=>fs.writeFileSync('app/'+file,data)
const schedules=read('schedule.js'), source=read('content.js')
const ctx=vm.createContext({console})
const model=vm.runInContext(schedules+'\n'+source+'\n;({BOOKS,CHAPTERS,BOOK_INTRO,CHARACTERS,BIBLE_LINKS,AI_FALLBACK_TEXT})',ctx)
output('schedule.js',schedules)
output('content.js',Object.entries(model).map(([key,value])=>'const '+key+' = '+JSON.stringify(value)+';').join('\n')+'\n'+source.slice(source.indexOf('function validateContent()'),source.indexOf('// dev 環境'))+'\nconst CONTENT_CHECK = validateContent();\n')
for (let file of ['core.js','shared/feedback-schema.js']){
 output(path.basename(file),read(file).replace(/^\s*\/\/.*$/gm,'').replace(/ +\/\/[^\n]+$/gm,''))
}
const app=read('app.js')
const ach=app.slice(app.indexOf('const ACHIEVEMENTS = ['),app.indexOf('// Local unlocked state')).replace(/,verse:'.*?',verseRef:'.*?'/g,'').replace("!!localStorage.getItem('has_submitted_feedback')","!!state.feedback")
output('achievements.js','function awardsFor(state, cachedStats){\n const completedCount=()=>Object.keys(state.completed).length,devotionDays=()=>totalDevotionDays(state.completed),itemCount=()=>state.items.length,booksCompleted=()=>BOOKS.filter(b=>bookProgress(b,state.completed).complete).length\n'+ach+'return ACHIEVEMENTS\n}\n')
