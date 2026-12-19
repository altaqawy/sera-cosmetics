import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {join,extname,resolve} from 'node:path';
import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs';
import {createHash,timingSafeEqual} from 'node:crypto';

const root=fileURLToPath(new URL('.',import.meta.url));
const types={'.css':'text/css','.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
const expected=Object.keys(JSON.parse(readFileSync(join(root,'prices.json'),'utf8')).prices);
const digest=value=>createHash('sha256').update(value).digest();
const version=buf=>'"'+digest(buf).toString('hex')+'"';
function valid(data){
 return typeof data?.demo==='boolean'&&data.prices&&Object.keys(data.prices).length===expected.length&&expected.every(id=>{
  const n=data.prices[id];
  return Number.isFinite(n)&&n>0&&n<=999999&&Math.abs(n*100-Math.round(n*100))<1e-6;
 });
}

export function storefront({password=process.env.SERA_ADMIN_PASSWORD||'',dataDir=process.env.SERA_DATA_DIR||join(root,'.runtime')}={}){
 const attempts=new Map(),managed=password.length>=12, location=join(dataDir,'prices.json');
 const readPrices=()=>readFileSync(existsSync(location)?location:join(root,'prices.json'));
 return createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  function response(code,body='',type='.json'){
   res.statusCode=code;
   res.setHeader('Content-Type',types[type]+(['.html','.css','.js','.json'].includes(type)?'; charset=utf-8':''));
   res.end(req.method==='HEAD'?undefined:body);
  }
  function send(code,object){response(code,JSON.stringify(object))}
  try {
   const {pathname:path}=new URL(req.url,'http://localhost');
   if(path==='/api/prices'&&req.method==='PUT'){
    res.setHeader('Cache-Control','no-store');
    if(!managed)return send(503,{error:'editor_off'});
    if(req.headers['content-type']!=='application/json'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return send(403,{error:'invalid_request'});
    const ip=req.socket.remoteAddress,now=Date.now();
    const tries=attempts.get(ip)||{n:0,until:now+60000};
    if(tries.until<=now){tries.n=0;tries.until=now+60000}
    if(tries.n>=10)return send(429,{error:'slow_down'});
    if(!timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+encodeURIComponent(password)))){
     tries.n++;attempts.set(ip,tries);
     if(attempts.size>1000)for(const [key,value] of attempts)if(value.until<=now)attempts.delete(key);
     return send(401,{error:'denied'});
    }
    attempts.delete(ip);
    let raw='';
    for await(const chunk of req){raw+=chunk;if(raw.length>8192)return send(413,{error:'too_large'})}
    let update;
    try{update=JSON.parse(raw)}catch{return send(400,{error:'invalid_json'})}
    if(!valid(update))return send(422,{error:'invalid_prices'});
    if(req.headers['if-match']!==version(readPrices()))return send(409,{error:'conflict'});
    const payload=JSON.stringify({demo:update.demo,prices:Object.fromEntries(expected.map(k=>[k,update.prices[k]]))},null,2)+'\n';
    mkdirSync(dataDir,{recursive:true});
    writeFileSync(location+'.tmp',payload,{mode:0o600});
    renameSync(location+'.tmp',location);
    res.setHeader('ETag',version(payload));
    return response(200,payload);
   }
   if(!['GET','HEAD'].includes(req.method))return send(405,{error:'method'});
   if(path==='/prices.json'){
    const bytes=readPrices();
    res.setHeader('ETag',version(bytes));
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Price-Editor',managed?'enabled':'disabled');
    return response(200,bytes);
   }
   if(path==='/admin/'){res.writeHead(302,{Location:'/admin'});return res.end()}
   const file=path==='/'?'index.html':path==='/admin'?'admin.html':path.slice(1);
   if(!/^(?:(?:index|admin)\.html|(?:admin|store|catalog)\.js|(?:admin|style)\.css|images\/[a-z0-9-]+\.(?:jpg|webp|svg)|fonts\/[a-z]+\.woff2)$/.test(file))return send(404,{error:'not_found'});
   res.setHeader('Cache-Control',file.includes('/')?'public, max-age=86400':'no-cache');
   return response(200,readFileSync(join(root,file)),extname(file));
  }catch(error){send(error.code==='ENOENT'?404:500,{error:'unavailable'})}
 });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||3000);
 storefront().listen(port,process.env.HOST||'0.0.0.0',()=>console.log('SERA ready on port '+port));
}
