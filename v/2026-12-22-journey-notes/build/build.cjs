const path=require('path')
process.chdir(__dirname)
require('esbuild').buildSync({entryPoints:['desk.mjs'],bundle:true,format:'iife',globalName:'Desk3D',target:'es2020',outfile:'../desk.js',minify:true,nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)})
// Remove trailing shader whitespace from the bundled release.
const fs=require('node:fs'),output='../desk.js'
fs.writeFileSync(output,fs.readFileSync(output,'utf8').replace(/[ \t]+$/gm,''))
