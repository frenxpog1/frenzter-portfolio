import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';

const {outputFiles}=await build({
  entryPoints:['src/folio/main.js'],bundle:true,format:'iife',minify:true,write:false,
  target:'es2020',legalComments:'inline'
});
const read=file=>readFileSync(file,'utf8');
const base64=file=>readFileSync(file).toString('base64');
const archive=process.argv.includes('--archive');
const name=archive?'Open-Portfolio.html':'Preview.html';

// The GitHub download opens over file://. A classic script and embedded fonts
// avoid cross-origin requests. The PDF stays a normal link to the root file.
const href=archive?'href="./Frenzter-Padal-Resume.pdf"':'data-resume=""';
const prep=archive?'':`{
  const bytes=Uint8Array.from(atob('${base64('Frenzter-Padal-Resume.pdf')}'),c=>c.charCodeAt(0));
  const pdf=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  for(const link of document.querySelectorAll('a[data-resume]'))link.href=pdf;
}`;
const assets={svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
const html=read('index.html')
  .replaceAll('href="/Frenzter-Padal-Resume.pdf"',href)
  .replace('<link rel="stylesheet" href="/src/folio/site.css">',()=>'<style>'+read('src/folio/site.css')+'</style>')
  .replace('<script type="module" src="/src/folio/main.js"></script>',()=>{
    const js=outputFiles[0].text.replaceAll('</script','<\\/script');
    return '<script>'+prep+'\n'+js+'</script>';
  })
  .replace(/(["'])\/assets\/([\w.-]+\.(woff2|svg|webp))\1/g,(_,quote,file,ext)=>{
    const src='public/assets/'+file;
    const value=archive && ext==='webp'?'./'+src:'data:'+assets[ext]+';base64,'+base64(src);
    return quote+value+quote;
  })
  .replace('</body>',()=> '<!--\n'+read('public/assets/OFL.txt')+'\n'+read('node_modules/three/LICENSE')+'\n-->\n</body>');
assert.doesNotMatch(html,/["']\/(assets|src|Frenzter-Padal)/);
if(archive){
  assert.equal(html.split(href).length,3);
  assert.doesNotMatch(html,/JVBERi0|data:application\/pdf|data-resume=/);
}
if(process.argv.includes('--check'))assert.ok(read(name)===html,'Regenerate the download with npm run build:archive');
else writeFileSync(name,html);
