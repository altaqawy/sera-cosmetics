import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {storefront} from '../server.mjs';

test('Price changes are validated, committed atomically, and preserved across restarts',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'sera-test-'));
 const key=randomUUID();
 let server,base;
 async function start(password) {
  server=storefront({dataDir:dir,password});
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  base='http://127.0.0.1:'+server.address().port;
 }
 const stop=()=>new Promise(done=>server.close(done));
 t.after(async()=>{if(server?.listening)await stop();rmSync(dir,{recursive:true,force:true})});
 await start(key);
 const initial=await fetch(base+'/prices.json');
 const etag=initial.headers.get('etag'), body=await initial.json();
 assert.equal(initial.headers.get('X-Price-Editor'),'enabled');
 assert.equal(Object.keys(body.prices).length,12);
 const save=(data,version=etag,auth=key)=>fetch(base+'/api/prices',{
  method:'PUT',headers:{'content-type':'application/json','if-match':version,authorization:'Bearer '+auth},body:JSON.stringify(data)
 });
 const update=structuredClone(body);
 update.prices['flora-mist']=319.95;
 update.demo=false;
 assert.equal((await save(update,etag,'')).status,401);
 assert.equal((await save({...body,prices:{}})).status,422);
 assert.equal((await save({...body,prices:{...body.prices,balm:-1}})).status,422);
 assert.equal((await save({...body,prices:{...body.prices,balm:10.123}})).status,422);
 assert.equal((await save(update)).status,200);
 assert.equal((await save(body)).status,409);
 await stop();
 await start(key);
 const after=await fetch(base+'/prices.json');
 assert.deepEqual(await after.json(),update);
 assert.notEqual(after.headers.get('etag'),etag);
 assert.equal((await fetch(base+'/admin')).status,200);
 assert.equal((await fetch(base+'/')).status,200);
 await stop();await start('');
 assert.equal((await save(update)).status,503);
});
