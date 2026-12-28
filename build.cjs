// Optional portable file, no server and no package installation required.
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const asset=name=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,name)).toString('base64')
let html=read('index.html').replace('<link rel="stylesheet" href="room.css">',()=>'<style>'+read('room.css')+'</style>')
for(const js of ['art/postcard.js','story.js','room.js','voyage.js']){
 const code=read(js).replace(/art\/(room|turn|tall)\.png/g,asset)
 html=html.replace('<script src="'+js+'"></script>',()=>'<script>'+code+'</script>')
}
fs.writeFileSync(path.join(__dirname,'蓝屿.html'),html)
