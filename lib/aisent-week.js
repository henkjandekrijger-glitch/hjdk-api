import {createHmac, randomBytes, randomUUID, timingSafeEqual} from 'node:crypto'
import {kv} from './db.js'
import {verstuurGmail} from './mailmind.js'

const root='aisent:weekly:v1:', due=root+'due', week=7*86400000
const sign=s=>createHmac('sha256',process.env.AISENT_MONITOR_KEY).update(s).digest('hex')
const text=(s,max)=>typeof s==='string' && s.trim().length<=max ? s.trim().replace(/\s+/gu,' ') : ''
const same=(a,b)=>typeof a==='string' && typeof b==='string' && a.length===b.length && /^[a-f0-9]+$/.test(a+b) && timingSafeEqual(Buffer.from(a),Buffer.from(b))
const detailKey=id=>root+'sub:'+id
const token=(s,kind)=>s.id+'.'+sign(kind+'|'+s.id+'|'+s.nonce)
const link=(s,kind)=>'https://aisent.me/api/monitor?'+kind+'='+token(s,kind)+'&lang='+s.lang
const schedule=(id,at)=>kv.raw(['ZADD',due,at,id])
const remove=id=>kv.raw(['ZREM',due,id])
async function lock(id,run){
  const key=root+'lock:'+id,value=randomUUID()
  if(await kv.raw(['SET',key,value,'NX','EX',120])!=='OK')return {busy:true}
  try{return await run()}finally{await kv.raw(['EVAL',"if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end",1,key,value])}
}
function confirmation(s) {
  const en=s.lang==='en',url=link(s,'confirm')
  return {subject:en?'Confirm your free weekly AI check':'Bevestig je gratis wekelijkse AI-check',
    body:en?'Someone requested a free weekly AI check for this email address. Confirm here to start monitoring:\n'+url+'\n\nIf you did not request it, simply ignore this message.':'Met dit e-mailadres is een gratis wekelijkse AI-check aangevraagd. Bevestig hier dat je het rapport wilt ontvangen:\n'+url+'\n\nHeb jij dit niet aangevraagd? Dan kun je deze mail laten liggen.'}
}
async function send(s,mail,kind){
  const key=root+'delivery:'+s.id+':'+s.nonce+':'+kind
  const prev=await kv.get(key)
  if(prev?.status==='sent')return true
  if(prev?.status==='attempt')return false
  await kv.set(key,{status:'attempt',at:Date.now()},{ex:14*86400})
  try{
    const z=await verstuurGmail({aan:s.email,onderwerp:mail.subject,tekst:mail.body,stop:kind==='confirm'?undefined:link(s,'stop'),fromName:'AI Sent Me',metadata:{stroom:'aisent-week',soort:kind==='confirm'?'opt-in':'weekrapport'}})
    if(!z.ok){await kv.del([key]);return false}
    await kv.set(key,{status:'sent',id:z.id||null,at:Date.now()},{ex:14*86400})
    return true
  }catch{return false}
}
async function deliverConfirmation(s){
  if(await send(s,confirmation(s),'confirm')){s.confirmOffered=true;await kv.set(detailKey(s.id),s,{ex:7*86400});await remove(s.id)}
  else await schedule(s.id,Date.now()+3600000)
}
export async function subscribe(input){
  const email=text(input.email,254).toLowerCase(),question=text(input.question,500),company=text(input.company,220),lang=input.lang==='en'?'en':'nl'
  if(!/^[^\s@<>(),;"]+@[^\s@<>(),;"]+\.[a-z]{2,}$/i.test(email)||question.length<8)return {invalid:true}
  const id=sign(JSON.stringify([email,question,lang,company.toLowerCase()]))
  const result=await lock(id,async()=>{
    const prior=await kv.get(detailKey(id))
    if(prior?.status==='active' || prior?.status==='pending')return {accepted:true}
    const allowance=await kv.raw(['EVAL',"local n=redis.call('incr',KEYS[1]); if n==1 then redis.call('expire',KEYS[1],86400) end; return n",1,root+'confirm-limit:'+sign(email)])
    if(Number(allowance)>4)return {accepted:true}
    const s={id,nonce:randomBytes(16).toString('hex'),email,company,question,lang,referral:['chatgpt.com','chat.openai.com','perplexity.ai','claude.ai','gemini.google.com','copilot.microsoft.com','grok.com','chat.deepseek.com','chat.mistral.ai','meta.ai'].includes(input.referral)?input.referral:null,status:'pending',createdAt:Date.now()}
    await kv.set(detailKey(id),s,{ex:7*86400});await schedule(id,Date.now())
    await deliverConfirmation(s)
    return {accepted:true}
  })
  return result.busy?{accepted:true}:result
}
export async function preference(kind,key){
  const [id,check]=typeof key==='string'?key.split('.'):[]
  if(!/^[a-f0-9]{64}$/.test(id||'')||!/^[a-f0-9]{64}$/.test(check||'')||!['confirm','stop'].includes(kind))return {invalid:true}
  const outcome=await lock(id,async()=>{
    const s=await kv.get(detailKey(id))
    if(!s || !same(token(s,kind).split('.')[1],check))return {invalid:true}
    if(kind==='stop'){await kv.set(detailKey(id),{id,nonce:s.nonce,status:'stopped'},{ex:90*86400});await remove(id);return {stopped:true}}
    if(s.status==='active')return {confirmed:true}
    if(s.status!=='pending')return {invalid:true}
    if(s.email!=='henkjandekrijger+aisent-qa@gmail.com'){
      const key=sign(s.email);
      await kv.raw(['SADD',root+'confirmed-addresses',key]);
      if(s.referral)await kv.raw(['SADD',root+'confirmed-ai-referral',key]);
    }
    s.status='active';s.confirmedAt=Date.now();s.nextAt=s.confirmedAt
    await kv.set(detailKey(id),s);await schedule(id,s.nextAt);return {confirmed:true,first:true}
  })
  if(outcome.first){await deliver(id).catch(()=>{});return {confirmed:true}}
  return outcome
}
function compose(s,result){
  const en=s.lang==='en',ok=result.engines.filter(e=>e.status==='ok'),name=s.company.toLocaleLowerCase()
  const includes=e=>name && e.answer.toLocaleLowerCase().includes(name)
  const current=Object.fromEntries(ok.map(e=>[e.id,Boolean(includes(e))]))
  const previous=s.last?.mentions||{},common=Object.keys(current).filter(id=>Object.hasOwn(previous,id))
  const compare=name&&common.length ? (en?'Your business, same models last week and now: ':'Jouw bedrijfsnaam bij dezelfde modellen, vorige week en nu: ')+common.filter(id=>previous[id]).length+'/'+common.length+' → '+common.filter(id=>current[id]).length+'/'+common.length+'.\n\n' : ''
  const rows=result.engines.map(e=>{
    const status=e.status==='ok'?(name?(includes(e)?(en?' · name found':' · naam genoemd'):(en?' · name absent':' · naam ontbreekt')):''):(en?' · unavailable/incomplete':' · ontbreekt/onvolledig')
    return e.label+status+'\n'+(e.status==='ok'?e.answer.slice(0,700)+(e.answer.length>700?'…':''):'')+(e.sourceUrls?.length?'\n'+e.sourceUrls.slice(0,2).join('\n'):'')
  })
  const grade=(en?'Complete model answers: ':'Volledige modelantwoorden: ')+ok.length+'/'+result.engines.length
  return {mentions:current,subject:en?'Your weekly AI check · '+(s.company||s.question.slice(0,58)):'Je wekelijkse AI-check · '+(s.company||s.question.slice(0,58)),
    body:s.question+'\n'+result.observedAt.slice(0,10)+' · '+grade+'\n\n'+compare+rows.join('\n\n')+'\n\n'+(en?'Explore the public field test: https://aisent.me/en/field-test\nUnsubscribe: ':'Bekijk de praktijkproef: https://aisent.me/nl/praktijkproef\nAfmelden: ')+link(s,'stop')}
}
async function deliver(id){
  return lock(id,async()=>{
    const s=await kv.get(detailKey(id))
    if(!s || s.status==='stopped'){await remove(id);return 'removed'}
    if(s.status==='pending'){await deliverConfirmation(s);return 'confirmation'}
    if(s.nextAt>Date.now()){await schedule(id,s.nextAt);return 'future'}
    const r=await fetch('https://aisent.me/api/check',{method:'POST',headers:{authorization:'Bearer '+process.env.AISENT_MONITOR_KEY,'content-type':'application/json'},body:JSON.stringify({action:'scan',question:s.question,lang:s.lang}),signal:AbortSignal.timeout(54000)})
    if(!r.ok){await schedule(id,Date.now()+3600000);return 'retry'}
    const report=await r.json()
    if(!report.engines?.some(e=>e.status==='ok')){await schedule(id,Date.now()+3600000);return 'retry'}
    const mail=compose(s,report)
    if(!await send(s,mail,String(s.nextAt))){await schedule(id,Date.now()+3600000);return 'retry'}
    s.last={date:report.observedAt,mentions:mail.mentions}
    do{s.nextAt+=week}while(s.nextAt<=Date.now())
    await kv.set(detailKey(id),s);await schedule(id,s.nextAt);return 'sent'
  })
}
export async function runDue(){
  if(!process.env.AISENT_MONITOR_KEY)return {configured:false}
  const ids=await kv.raw(['ZRANGEBYSCORE',due,'-inf',Date.now(),'LIMIT',0,4])
  const [rows, proposals]=await Promise.all([
    Promise.allSettled(ids.map(deliver)),
    import('./aisent-requests.js').then(m=>m.runProposalQueue()).catch(()=>({temporarilyUnavailable:true}))
  ])
  return {due:ids.length,sent:rows.filter(r=>r.status==='fulfilled'&&r.value==='sent').length,proposals}
}

export async function monitorStats(){
  const [confirmed,recognised]=await Promise.all(['confirmed-addresses','confirmed-ai-referral'].map(x=>kv.raw(['SCARD',root+x])));
  return {since:'2026-11-30',observedAt:new Date().toISOString(),confirmedAddresses:Number(confirmed),confirmedWithRecognisedAIReferrer:Number(recognised)};
}
