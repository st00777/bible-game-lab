import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {create} from './desk.js'
export async function record(n,glb){
 document.body.innerHTML='<div id="record" style="width:1120px;height:800px;position:relative"></div>'
 let desk=await create(document.getElementById('record'),window.chapters.find(c=>c.n===n),k=>'art/'+k+'.webp',{record:true})
 const {renderer,cam,scene}=desk;cam.name='Fixed';scene.add(cam);let data
 if(glb){
   const exporter=new GLTFExporter()
   scene.traverse(x=>{if(x.name.startsWith('Gobo'))x.visible=false});const bytes=await exporter.parseAsync(scene,{binary:true,maxTextureSize:1024})
   scene.traverse(x=>{if(x.name.startsWith('Gobo'))x.visible=true});const reader=new FileReader();data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([bytes]))})
 }
 window.recordFrame=t=>{desk.render(t);return renderer.domElement.toDataURL('image/webp',.865).split(',')[1]}
 window.desk=desk;return {glb:data,tri:renderer.info.render.triangles,calls:renderer.info.render.calls}
}
