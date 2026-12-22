// Desenha o video quadro a quadro num navegador invisivel e manda pro ffmpeg.
// node grava.js <pasta do projeto> <saida.mp4> [quadro inicial] [quadro final]
// node grava.js <pasta do projeto> <pasta de fotos> --quadros 10,90,300   (so tira fotos de conferencia)
const path=require('path'),fs=require('fs'),http=require('http'),cp=require('child_process');
const {abre}=require('./navegador.js');
const MOTOR=path.join(__dirname,'..','motor'),[,,proj,out,...resto]=process.argv,PROJ=path.resolve(proj);
const TP={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.ttf':'font/ttf'};
(async()=>{const sv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]),base=MOTOR;if(u.startsWith('/p/')){base=PROJ;u=u.slice(2)}const f=path.join(base,path.normalize(u));if(!f.startsWith(base)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TP[path.extname(f).toLowerCase()]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');await new Promise(r=>sv.on('listening',r));
const{b,fecha}=await abre();
const p=await b.newPage();await p.setViewport({width:1080,height:1920});p.on('pageerror',e=>console.log('erro na pagina:',e.message));
await p.goto(`http://127.0.0.1:${sv.address().port}/pagina.html`);await p.waitForFunction('window.pronto||window.erro',{timeout:120000});
const er=await p.evaluate('window.erro');if(er){console.error(er);await fecha();process.exit(1)}
const N=await p.evaluate('window.pronto'),cdp=await p.createCDPSession(),foto=async f=>{await p.evaluate(f=>Promise.resolve(seek(f)).then(()=>new Promise(r=>requestAnimationFrame(()=>r()))),f);return Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true})).data,'base64')};
if(resto[0]=='--quadros'){fs.mkdirSync(out,{recursive:true});for(const f of resto[1].split(','))fs.writeFileSync(path.join(out,String(f).padStart(5,'0')+'.jpg'),await foto(+f));console.log('fotos em',out)}
else{const ini=+(resto[0]||0),fim=Math.min(N,+(resto[1]||N));const ff=cp.spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-vf','scale=in_color_matrix=bt601:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','17','-preset','medium','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
 const t=Date.now();for(let f=ini;f<fim;f++){const d=await foto(f);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));if(f%150==0)console.log('quadro',f,'de',fim)}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('video mudo pronto em',((Date.now()-t)/1000).toFixed(0)+'s')}
await fecha();sv.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
