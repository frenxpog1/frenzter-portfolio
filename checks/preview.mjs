import {build} from 'esbuild';
import {readFileSync,writeFileSync} from 'node:fs';

const {outputFiles}=await build({
  entryPoints:['src/folio/main.js'],bundle:true,format:'iife',minify:true,write:false,
  target:'es2020',legalComments:'inline'
});
const read=file=>readFileSync(file,'utf8');
const base64=file=>readFileSync(file).toString('base64');
const resume=base64('Frenzter-Padal-Resume.pdf');
// Use a blob URL because top-level data: PDF navigation is blocked in many browsers.
const prep=`{
  const bytes=Uint8Array.from(atob('${resume}'),c=>c.charCodeAt(0));
  const pdf=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  for(const link of document.querySelectorAll('a[data-resume]'))link.href=pdf;
}`;
const assets={svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
const html=read('index.html')
  .replaceAll('href="/Frenzter-Padal-Resume.pdf"','data-resume=""')
  .replace('<link rel="stylesheet" href="/src/folio/site.css">',()=>'<style>'+read('src/folio/site.css')+'</style>')
  .replace('<script type="module" src="/src/folio/main.js"></script>',()=>{
    const js=outputFiles[0].text.replaceAll('</script','<\\/script');
    return '<script>'+prep+'\n'+js+'</script>';
  })
  .replace(/(["'])\/assets\/([\w.-]+\.(woff2|svg|webp))\1/g,(_,quote,name,ext)=>
    quote+'data:'+assets[ext]+';base64,'+base64('public/assets/'+name)+quote)
  .replace('</body>',()=> '<!--\n'+read('public/assets/OFL.txt')+'\n'+read('node_modules/three/LICENSE')+'\n-->\n</body>');
if(/["']\/(assets|src|Frenzter-Padal)/.test(html))throw new Error('The standalone file still references the local project');
writeFileSync('Preview.html',html);
