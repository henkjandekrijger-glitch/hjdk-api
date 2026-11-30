import {createHmac,randomUUID} from 'node:crypto'
import {kv} from './db.js'
import {verstuurGmail} from './mailmind.js'

const prefix='aisent:requests:v1:'
const queue=prefix+'pending'
const term=30*86400
const plans={focus:'Focus',reach:'Scale'}
const emailPattern=/^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z]{2,}$/i

function parse(input){
  if(!Object.hasOwn(plans,input.plan)||!['monthly','yearly'].includes(input.billing))return null
  const email=typeof input.email==='string'?input.email.trim().toLowerCase():''
  const note=typeof input.note==='string'?input.note.trim():''
  if(!emailPattern.test(email)||email.length>254||note.length>430||typeof input.website!=='string'||input.website.length>250)return null
  try{
    const url=new URL(input.website)
    if(!['https:','http:'].includes(url.protocol)||url.username||url.password||!url.hostname.includes('.'))return null
    url.hash=''
    url.search=''
    return {website:url.href,email,note,plan:input.plan,billing:input.billing,lang:input.lang==='en'?'en':'nl'}
  }catch{return null}
}

async function deliver(id){
  const key=prefix+'item:'+id,lock=prefix+'lock:'+id,owner=randomUUID()
  if(await kv.raw(['SET',lock,owner,'NX','EX',90])!=='OK')return false
  try{
    const request=await kv.get(key)
    if(!request||request.notifiedAt){await kv.raw(['ZREM',queue,id]);return false}
    // Internal notification only. Customer-supplied addresses are never recipients here.
    const subject='AI Sent Me · voorstel '+plans[request.plan]+' · '+new URL(request.website).hostname
    const body=[
      'Via het prijsformulier is een voorstel aangevraagd. Facturering start pas na akkoord van de klant.',
      'Website: '+request.website,'Antwoordadres: '+request.email,
      'Pakket: '+plans[request.plan]+' / '+(request.billing==='yearly'?'jaarlijks':'maandelijks'),
      'Taal: '+request.lang,request.note?'Toelichting: '+request.note:'',
      'Ontvangen: '+request.createdAt
    ].filter(Boolean).join('\n')
    const sent=await verstuurGmail({aan:'henkjandekrijger+aisent-leads@gmail.com',onderwerp:subject,tekst:body,fromName:'AI Sent Me',metadata:{stroom:'aisent-week',soort:'betaalde-aanvraag',ref:id}})
    if(!sent.ok){
      const category=sent.vol?'quota':sent.status?'transport-'+sent.status:sent.fout?.startsWith('geblokkeerd')?'suppressed':'mailbox'
      console.warn('AI Sent Me proposal email queued:',category)
      await kv.raw(['ZADD',queue,Date.now()+3600000,id])
      return false
    }
    await kv.set(key,{...request,notifiedAt:new Date().toISOString()},{ex:term})
    await kv.raw(['ZREM',queue,id])
    return true
  }finally{
    await kv.raw(['EVAL',"if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end",1,lock,owner])
  }
}

export async function requestProposal(input){
  const record=parse(input)
  if(!record)return {invalid:true}
  const id=createHmac('sha256',process.env.AISENT_MONITOR_KEY)
    .update(JSON.stringify([new Date().toISOString().slice(0,10),record.email,record.website,record.plan,record.billing])).digest('hex')
  const createdAt=new Date().toISOString()
  await kv.raw(['EVAL',"if redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2],'NX') then redis.call('ZADD',KEYS[2],ARGV[3],ARGV[4]); return 1 else return 0 end",
    2,prefix+'item:'+id,queue,JSON.stringify({...record,createdAt}),term,Date.now(),id])
  await deliver(id).catch(()=>console.warn('AI Sent Me proposal email will retry'))
  return {accepted:true}
}

export async function runProposalQueue(){
  const ids=await kv.raw(['ZRANGEBYSCORE',queue,'-inf',Date.now(),'LIMIT',0,4])
  const results=await Promise.allSettled(ids.map(deliver))
  return {due:ids.length,notified:results.filter(r=>r.status==='fulfilled'&&r.value).length}
}
