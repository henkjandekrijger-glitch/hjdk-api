// An edge points from an action to the exact dated work that it requires.
const key=(project,dag,id)=>project+'|'+dag+'|'+id;
const done=w=>w?.status==='klaar'&&!!w.bewijs&&!!w.geleverd;
export function werkvolgorde(plannen,sturing={}){
 const nodes=new Map(),after=new Map();
 for(const p of plannen){
  if(!p?.dag||!p.project)continue;
  for(const w of p.werk||[]){
   const id=key(p.project,p.dag,w.id);
   const deps=[...(w.afhankelijkVan||[]).map(id=>({project:p.project,dag:p.dag,id})),...(w.voorwaarden||[])];
   const before=new Set(deps.map(d=>key(d.project,d.dag,d.id)));
   nodes.set(id,{project:p.project,dag:p.dag,w,before,labels:new Map(deps.map(d=>[key(d.project,d.dag,d.id),d.titel||d.id]))});
   for(const d of before){if(!after.has(d))after.set(d,new Set());after.get(d).add(id)}
  }
 }
 const label=(target,project)=>{const n=nodes.get(target);return (n.project!==project?n.project+' · ':'')+(n.w.titel||n.w.wat)};
 const higher=id=>{const n=nodes.get(id);return sturing[n.project]?.['plan:'+n.dag+':'+n.w.id]?.sturing?.wens==='eerder'};
 const result=new Map();
 for(const [id,n] of nodes){
  const pending=[...n.before].filter(d=>!done(nodes.get(d)?.w));
  const next=[...(after.get(id)||[])].filter(d=>!done(nodes.get(d).w));
  const downstream=new Set(),stack=[...next];
  while(stack.length){const d=stack.pop();if(downstream.has(d)||d===id)continue;downstream.add(d);for(const s of after.get(d)||[])if(!done(nodes.get(s).w))stack.push(s)}
  const visited=new Set(),ancestors=[...pending];
  let cycle=false;
  while(ancestors.length){const d=ancestors.pop();if(d===id)cycle=true;if(visited.has(d))continue;visited.add(d);for(const k of nodes.get(d)?.before||[])if(!done(nodes.get(k)?.w))ancestors.push(k)}
  result.set(id,{wachtOp:pending.map(d=>nodes.has(d)?label(d,n.project):n.labels.get(d)+' (bewijs ontbreekt)'),
   directVrij:next.filter(d=>[...nodes.get(d).before].every(v=>v===id||done(nodes.get(v)?.w))).map(d=>label(d,n.project)),
   kritiekMoment:next.filter(d=>[...nodes.get(d).before].every(v=>v===id||done(nodes.get(v)?.w))).map(d=>nodes.get(d).w.beslisVoor||nodes.get(d).w.begin).filter(Boolean).sort()[0]||null,
   maaktVrij:next.map(d=>label(d,n.project)),vervolgstappen:downstream.size,wachtniveau:visited.size,
   voorrangVia:[...downstream].filter(higher).map(d=>label(d,n.project)),cyclus:cycle});
 }
 return (project,dag,id)=>result.get(key(project,dag,id))||{};
}

// Only read additional plan days explicitly referenced by the current work.
export async function metVoorgangers(kv,plannen){
 const all=new Map(plannen.map(p=>[p.project+'|'+p.dag,p]));
 const queue=[...plannen];
 for(let i=0;i<queue.length;i++){
  const refs=(queue[i].werk||[]).flatMap(w=>w.voorwaarden||[]);
  await Promise.all(refs.map(async d=>{
   const id=d.project+'|'+d.dag;
   if(all.has(id))return;
   all.set(id,null);
   const raw=await kv.raw(['HGET','mm:doelo:plan:v1:'+d.dag,d.project]);
   if(!raw)return;
   const plan=typeof raw==='string'?JSON.parse(raw):raw;
   const p={...plan,project:d.project};all.set(id,p);queue.push(p);
  }));
 }
 return [...all.values()].filter(Boolean);
}
