import {timingSafeEqual} from 'node:crypto'
import {requestProposal} from './aisent-requests.js'
import {subscribe,preference,monitorStats} from './aisent-week.js'
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const key=process.env.AISENT_MONITOR_KEY,provided=req.headers.authorization||''
  if(!key || provided.length!==key.length+7 || !/^[\x20-\x7e]*$/.test(provided) || !timingSafeEqual(Buffer.from(provided),Buffer.from('Bearer '+key)))return res.status(403).json({error:'Forbidden'})
  if(req.method!=='POST')return res.status(405).json({error:'POST required'})
  try{
    const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{}
    const result=b.action==='request'?await requestProposal(b):b.action==='stand'?await monitorStats():b.action==='subscribe'?await subscribe(b):await preference(b.action,b.token)
    return res.status(result.invalid?400:result.busy?409:200).json(result)
  }catch{return res.status(503).json({error:'Temporarily unavailable'})}
}
