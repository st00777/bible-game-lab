const path=require('path'),fs=require('fs'),{buildSync}=require('esbuild')
process.chdir(path.resolve(__dirname,'..'))
buildSync({entryPoints:['tools/desk.js'],bundle:true,format:'iife',globalName:'Desk3D',target:'es2020',outfile:'app/desk.js',minify:true,nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)})
if(fs.existsSync('tools/record.js'))buildSync({entryPoints:['tools/record.js'],bundle:true,format:'iife',globalName:'Capture',target:'es2020',outfile:'tools/capture.bundle.js',minify:true,nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)})

buildSync({entryPoints:[require.resolve('qrcode')],bundle:true,platform:'node',outfile:'tools/qr.bundle.cjs',minify:true,nodePaths:(process.env.NODE_PATH||'').split(path.delimiter).filter(Boolean)})
