// Emit a local script so the opaque-origin demo needs no fetch permission.
const fs=require('fs')
const data=JSON.parse(fs.readFileSync('art/manifest.json','utf8'))
const content="'use strict'\n// Generated from art/manifest.json by verify/build-art.cjs\nconst ART="+JSON.stringify(data)+'\n'
if(process.argv.includes('--check'))require('node:assert/strict').equal(fs.readFileSync('art-data.js','utf8'),content)
else fs.writeFileSync('art-data.js',content)
