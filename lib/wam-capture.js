// A real mailbox proof inside WAM's already-authorized regular mail. Never sends mail itself.
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {recordCaptureEvent} from './todayin-capture.js';
export function wamCaptureMetadata(input={},now=Date.now(),language='nl'){
 const mid=String(input.cm_mid||input.mid||''),site=String(input.cm_modal||input.site||''),arm=String(input.cm_arm||input.arm||'');
 const attributed=site==='wmn'&&/^[a-f0-9]{12}$/.test(mid)&&/^[a-z0-9-]{1,20}$/.test(arm);
 return {eventId:randomBytes(16).toString('hex'),cohortAt:new Date(now).toISOString(),confirmToken:randomBytes(24).toString('hex'),mid:attributed?mid:'',arm:attributed?arm:'',lang:['en','de'].includes(language)?language:'nl'};
}
export function wamCaptureLink(id,record){return record?.capture&&!record.capture.confirmedAt?'https://wearemany.now/api/wam?op=dconfirmcapture&id='+id+'&token='+record.capture.confirmToken:'';}
export async function recordWamCapture(record,event,db,now=Date.now(),learner){
 if(!record?.capture)return {ok:true,tracked:false};
 const c=record.capture,at=new Date(now).toISOString();
 const payload={ok:true,site:'wmn',edition:'wam',lang:c.lang||'nl',eventId:c.eventId,cohortAt:c.cohortAt,mid:c.mid||'',arm:c.arm||'',event,verifiedBy:event==='confirmed'?(c.verifiedBy==='google-verified'?'google-verified':'email-token'):event==='stopped'?'unsubscribe':'stored',...(event==='confirmed'?{confirmedAt:c.confirmedAt||at}:event==='stopped'?{stoppedAt:at}:{})};
 if(event!=='requested')await recordCaptureEvent({kv:db,event:{...payload,event:'requested',verifiedBy:'stored',confirmedAt:undefined,stoppedAt:undefined},now,modalUitkomst:learner||(async(...args)=>(await import('./modal.js')).modalUitkomst(...args))});
 const r=await recordCaptureEvent({kv:db,event:payload,now,modalUitkomst:learner||(async(...args)=>(await import('./modal.js')).modalUitkomst(...args))});
 return {ok:r.body.ok,status:r.status,...r.body};
}
function validProof(record,token){const expected=record?.capture?.confirmToken||'';return /^[a-f0-9]{48}$/.test(token||'')&&expected.length===token.length&&timingSafeEqual(Buffer.from(expected),Buffer.from(token));}
export async function confirmWamCapture({method,id,token,origin,db,now=Date.now(),learner}={}){
 if(!/^[a-f0-9]{24}$/.test(id||''))return {status:400,ok:false};
 const key='wmn:volg:r:'+id,record=await db.get(key);
 if(!record||!validProof(record,token))return {status:400,ok:false};
 if(method==='GET')return {status:200,ok:true,form:true};
 if(method!=='POST'||!['https://wearemany.now','https://www.wearemany.now'].includes(origin))return {status:403,ok:false};
 const before=JSON.stringify(record);if(!record.capture.confirmedAt)record.capture.confirmedAt=new Date(now).toISOString();
 const updated=await db.raw(['EVAL',"if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end; redis.call('SET',KEYS[1],ARGV[2],'KEEPTTL'); return 1",1,key,before,JSON.stringify(record)]);
 if(Number(updated)!==1)return {status:409,ok:false};
 const result=await recordWamCapture(record,'confirmed',db,now,learner);
 return {status:result.ok?200:503,ok:result.ok};
}
export function wamCapturePage({id='',token='',ok=false,form=false}={}){
 const body=form?'<h1>Bevestig je WAM-inschrijving</h1><p>Bevestig dat dit jouw e-mailadres is. Je keuze voor de bestaande weekupdate en dossiermails blijft gelden.</p><form method="post" action="/api/wam?op=dconfirmcapture"><input type="hidden" name="id" value="'+id+'"><input type="hidden" name="token" value="'+token+'"><button type="submit">Ja, dit is mijn e-mailadres</button></form>':ok?'<h1>Je e-mailadres is bevestigd.</h1><p>Je blijft de gekozen WAM-updates ontvangen. Afmelden kan via de link in iedere mail.</p>':'<h1>Bevestigen is nog niet gelukt.</h1><p>Gebruik de link in je WAM-mail en probeer opnieuw.</p>';
 return '<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>WAM-inschrijving bevestigen</title><style>body{font:18px/1.6 system-ui,sans-serif;max-width:620px;margin:40px auto;padding:20px;color:#111;background:#fff}h1{font-size:30px;line-height:1.2}button{font:inherit;background:#111;color:#fff;border:0;border-radius:999px;padding:12px 20px;cursor:pointer}a{color:inherit}</style></head><body><p>We Are Many</p>'+body+'<p><a href="https://wearemany.now/">Lees de dossiers</a></p></body></html>';
}
