import webpush from 'npm:web-push@3.6.7';
const env=(k:string)=>Deno.env.get(k)||'';
const url=env('SUPABASE_URL'),service=env('SUPABASE_SERVICE_ROLE_KEY'),secret=env('REP_CRON_SECRET');
const publicKey=env('REP_VAPID_PUBLIC'),privateKey=env('REP_VAPID_PRIVATE'),subject=env('REP_VAPID_SUBJECT');
async function rpc(name:string,body:unknown={}){const r=await fetch(`${url}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:service,Authorization:`Bearer ${service}`,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error(`RPC ${name}: ${r.status}`);return r.status===204?null:await r.json();}
function validEndpoint(s:string){try{const u=new URL(s);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&(u.hostname==='push.apple.com'||u.hostname.endsWith('.push.apple.com')||u.hostname==='fcm.googleapis.com'||u.hostname==='updates.push.services.mozilla.com');}catch{return false;}}
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 if(!secret||req.headers.get('x-rep-cron-secret')!==secret)return new Response('Unauthorized',{status:401});
 if(!url||!service||!publicKey||!privateKey||!subject)return new Response('Server not configured',{status:503});
 try{
 webpush.setVapidDetails(subject,publicKey,privateKey);
 const rows=await rpc('rep_claim_push');let sent=0,failed=0;
 // Limit concurrent requests; never log subscription endpoints or keys.
 for(let i=0;i<rows.length;i+=10)await Promise.all(rows.slice(i,i+10).map(async (row:any)=>{
 let status='Geaccepteerd door pushdienst',expired=false;
 try{if(!validEndpoint(row.subscription.endpoint))throw Error('Unsupported provider');await webpush.sendNotification(row.subscription,JSON.stringify({type:'reminder'}),{TTL:600,urgency:'normal',timeout:8000});sent++;}
 catch(e:any){failed++;expired=e?.statusCode===404||e?.statusCode===410;status='Verzending mislukt'+(Number.isInteger(e?.statusCode)?` (${e.statusCode})`:'');}
 try{await rpc('rep_finish_push',{p_user:row.user_id,p_device:row.device_id,p_attempt:row.attempt_id,p_status:status,p_expired:expired});}catch{console.error('Could not update push status');}
 }));
 return Response.json({claimed:rows.length,sent,failed});
 }catch{console.error('Reminder job failed');return new Response('Job failed',{status:500});}
});
