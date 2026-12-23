const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
const local=rq=>/^(::1|(::ffff:)?127\.)/.test(rq.socket.remoteAddress||'');
http.createServer((rq,rs)=>{
  const fail=c=>{rs.writeHead(c);rs.end(String(c));};
  // Screenshot upload for development: from this computer only, plain names only.
  if(rq.method==='POST'&&rq.url.startsWith('/shot')){
    const name=(new URL(rq.url,'http://x')).searchParams.get('n')||'shot';
    if(!local(rq)||!/^[\w-]+$/.test(name)){fail(403);return;}
    let b='';rq.on('data',c=>b+=c);rq.on('end',()=>{
      fs.writeFileSync(path.join(root,'_'+name+'.png'),Buffer.from(b.replace(/^data:image\/png;base64,/,''),'base64'));
      rs.writeHead(200);rs.end('ok');
    });return;
  }
  // Only the two simulator pages: other devices on the network can reach this server.
  const pages={'/':'IGS-3D-Training-Simulator.html','/tr':'IGS-3D-Egitim-Simulatoru.html','/tr/':'IGS-3D-Egitim-Simulatoru.html'};
  const p=rq.url.split('?')[0];
  const file=pages[p]||Object.values(pages).find(f=>'/'+f===p);
  if(!file){fail(404);return;}
  fs.readFile(path.join(root,file),(e,d)=>{
    if(e){fail(404);return;}
    rs.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    rs.end(d);
  });
}).listen(8733,()=>console.log('http://localhost:8733  (Turkish edition: /tr)'));
