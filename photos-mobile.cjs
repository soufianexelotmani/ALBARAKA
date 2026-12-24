// Facultatif : régénérer les aperçus après modification des JPEG.
const sharp=require('sharp')
const fs=require('node:fs')
async function generate(){
 for(const file of require('./data.json').flatMap(f=>f.appartements.flatMap(a=>a.photos))){
  if(!file.endsWith('.jpeg'))continue
  const dest=file.replace('.jpeg','-mobile.avif')
  const info=await sharp(file).rotate().resize({width:800,withoutEnlargement:true}).avif({quality:54}).toFile(dest)
  console.log(dest,fs.statSync(file).size,info.size)
 }
}
generate().catch(e=>{console.error(e);process.exitCode=1})
