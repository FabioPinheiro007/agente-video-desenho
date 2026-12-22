// Desenha o quarto e a mesa em 3D por codigo e guarda os quadros em <projeto>/_cenario.
// node cenario.js <pasta do projeto>      So redesenha se mudar estilo, cores ou o proprio cenario.
const path=require('path'),fs=require('fs'),http=require('http'),cr=require('crypto');
const {abre}=require('./navegador.js'),MOTOR=path.join(__dirname,'..','motor'),PROJ=path.resolve(process.argv[2]);
const J=JSON.parse(fs.readFileSync(path.join(PROJ,'projeto_pronto.json'))),C=J.cenario||{},px=C.estilo=='pixel',D=path.join(PROJ,'_cenario'),NQ=60;
const marca=cr.createHash('md5').update(JSON.stringify(C)+!!J.manha+fs.readFileSync(path.join(MOTOR,'cena3d.js'))).digest('hex'),arq=path.join(D,'marca.txt');
if(fs.existsSync(arq)&&fs.readFileSync(arq,'utf8')==marca){console.log('cenario 3D: ja desenhado');process.exit(0)}
(async()=>{fs.mkdirSync(D,{recursive:true});const sv=http.createServer((q,r)=>{const f=path.join(MOTOR,path.basename(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(d)})}).listen(0,'127.0.0.1');await new Promise(r=>sv.on('listening',r));
const{b,fecha}=await abre(),t0=Date.now();const faz=async(cena,lista)=>{const p=await b.newPage();await p.goto(`http://127.0.0.1:${sv.address().port}/cena3d.html`);
 await p.evaluate((cena,C,px)=>{const c=document.getElementById('c');c.width=px?312:1248;c.height=px?416:1664;window.D=cena3d(c,{cena,estilo:C.estilo,cores:C.cores});window.Q=(t,m)=>{D(t,m);return c.toDataURL(px?'image/png':'image/jpeg',.93)}},cena,C,px);
 for(const[n,t,m]of lista){const u=await p.evaluate((t,m)=>Q(t,m),t,m);fs.writeFileSync(path.join(D,`${cena}_${n}.${px?'png':'jpg'}`),Buffer.from(u.split(',')[1],'base64'))}await p.close()};
const L=l=>[...Array(NQ)].map((_,i)=>[l+'_'+String(i).padStart(3,'0'),i*4/NQ,l=='m'?1:0]);
await faz('mesa',[['n_000',0,0],...(J.manha?[['m_000',0,1]]:[])]);await faz('quarto',[...L('n'),...(J.manha?L('m'):[])]);
fs.writeFileSync(arq,marca);console.log('cenario 3D pronto em',((Date.now()-t0)/1000).toFixed(0)+'s');await fecha();sv.close();process.exit(0)})().catch(e=>{console.error(e.message||e);process.exit(1)});
