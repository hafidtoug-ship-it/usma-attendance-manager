import {generateVapid,sendPush} from './webpush.ts';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json','cache-control':'no-store'}});
const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
async function rpc(name,args){
  if(!url||!service)throw Error('configuration');
  const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:service,authorization:'Bearer '+service,'content-type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(15000)});
  if(!res.ok){const err=new Error('rpc');(err as any).status=res.status;try{const data=await res.json();(err as any).code=typeof data.code==='string'?data.code:null;}catch{}throw err;}
  return res.json();
}
Deno.serve(async req=>{
  if(req.method!=='POST')return json({ok:false},405);
  const token=req.headers.get('x-coachpro-push-token')||'';
  if(!/^[a-f0-9]{64}$/.test(token))return json({ok:false},401);
  let stage='start';
  try{
    if(await rpc('coachpro_push_worker_start',{p_token:token})!==true)return json({ok:false},401);
    stage='keys';
    let keys=await rpc('coachpro_push_worker_keys',{p_token:token});
    if(!keys?.public_key||!keys?.private_jwk){
      stage='generate';
      const created=await generateVapid();
      stage='key-init';
      await rpc('coachpro_push_worker_init_text',{p_token:token,p_public_key:created.public_key,p_private_text:JSON.stringify(created.private_jwk)});
      stage='keys-reload';
      keys=await rpc('coachpro_push_worker_keys',{p_token:token});
    }
    if(!keys?.public_key||!keys?.private_jwk)throw Error('keys');
    stage='batch';
    const batch=await rpc('coachpro_push_worker_batch',{p_token:token});
    if(!Array.isArray(batch)||batch.length>30)throw Error('batch');
    let sent=0,failed=0,expired=0;
    for(let i=0;i<batch.length;i+=6){
      await Promise.all(batch.slice(i,i+6).map(async d=>{
        let result=503;
        try{result=await sendPush(d,keys);}catch{}
        try{
          const done=await rpc('coachpro_push_worker_finish',{p_token:token,p_id:d.id,p_lease:d.lease,p_status:result});
          if(!done){failed++;return;}
          if(result>=200&&result<300)sent++;else if(result===404||result===410)expired++;else failed++;
        }catch{failed++;}
      }));
    }
    return json({ok:true,claimed:batch.length,sent,failed,expired});
  }catch(e){
    // Never expose tokens, subscriber endpoints, keys or raw provider errors.
    return json({ok:false,stage,rpc_status:Number((e as any)?.status)||null,error_class:e instanceof Error?e.name:'Error',rpc_code:(e as any)?.code||null},(e as any)?.status===401||(e as any)?.status===403?401:503);
  }
});
