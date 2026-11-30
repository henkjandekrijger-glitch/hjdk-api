// Select one answerable decision from the generator's open match plan.
import voorbeelden from './myway-geleerde-keuzes.js';
// No taxonomy of industries and no lookup of benchmark topics or examples.
const norm = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const contact = /\b(?:your (?:e ?mail address|phone number)|(?:je|uw) (?:e ?mailadres|telefoonnummer)|(?:deine?|ihre?) (?:e ?mail adresse|telefonnummer))\b/i;
export const vraagtContactadres = question => contact.test(norm(question));
const conjunction = /\s(?:en|én|and|und)\s/iu;
const nextQuestion = /\b(?:en|én|and|und)\s+(?:wat|welk\w*|waar\w*|hoe\w*|wanneer|wie|how|what|which|when|where|who|welch\w*|wann|wo|was|wie)\b/iu;
const uncertain = /^(?:anders|overig|other|something else|sonstiges|anderes|not sure.*|weet ik.*niet.*|wei[ßs]+ ich.*nicht.*)$/iu;
const concrete = pills => new Set((pills || []).map(norm).filter(p=>p && !uncertain.test(p)));

function vreemdePills(v, field, criteria) {
  const mine=concrete(field?.pills);
  const selected=concrete(v.pills);
  const bad=new Set();
  for(const other of criteria) {
    if(other.id===field?.id) continue;
    const foreign=concrete(other.pills);
    const matches=[...selected].filter(p=>foreign.has(p));
    if(!matches.length || matches.length===selected.size)continue;
    for(const p of matches)if(mine.size && !mine.has(p))bad.add(p);
    // When both model copies contain the same mixture, two distinctive answers
    // that belong together elsewhere are stronger evidence than a lone shared word.
    if(matches.length>=2 && selected.size-matches.length>=2 &&
      other.groep!==field?.groep && !matches.every(p=>/^(small|medium|large|klein|groot|mittel|groß|yes|no|ja|nee|nein)$/iu.test(p))) {
      for(const p of matches)bad.add(p);
    }
  }
  return bad;
}

function bruikbaar(v, field, criteria) {
  const question = String(v.vraag || '').trim();
  if (!question.endsWith('?') || question.split('?').length !== 2 || vraagtContactadres(question) || nextQuestion.test(question)) return false;
  const labels = (v.pills || []).map(norm);
  if (labels.length < 2 || labels.length > 6 || new Set(labels).size !== labels.length || labels.includes('')) return false;
  if (v.pills.some(p=>p.length > 52 || p.trim().split(/\s+/u).length>7)) return false;
  const wording = ' '+norm(question)+' ';
  if(vreemdePills(v,field,criteria).size)return false;
  const namesTwo = conjunction.test(question) && field && wording.includes(' '+norm(field.label)+' ');
  for(const other of criteria) {
    if(other.id===field?.id) continue;
    const label=norm(other.label);
    if(namesTwo && label.length>=3 && label!==norm(field.label) && wording.includes(' '+label+' ')) return false;
  }
  return true;
}

function step(field, question=field.vraag, pills=field.pills) {
  return {veld:field.id,sleutel:field.id,vraag:question,pills:[...pills],meer:pills.length>1 && field.meer===true,klaar:false,waarom:field.waarom||''};
}
function openQuestion(label,lang) {
  return ({
    en:'What should we know about “'+label+'”?',
    nl:'Wat past voor jou bij ‘'+label+'’?',
    de:'Was ist dir bei „'+label+'“ wichtig?'
  })[lang];
}

export function verbeterPlanVraag(a, s, taal, mist) {
  const criteria = Object.values(s.intake?.criteria || {});
  if (!criteria.length) return null;
  const id = a?.veld || a?.sleutel;
  const field = criteria.find(c=>c.id===id);
  const answered = key=>!!s.feiten?.[key] || (s.gevraagd||[]).includes(key) || (s.onbekend||[]).includes(key);
  const available = criteria.filter(c=>c.nodig && !answered(c.id));
  if(a && !mist.length && field && (answered(field.id) || !field.nodig)) {
    return {vraag:'',pills:[],veld:'',sleutel:'',klaar:true,meer:false,waarom:''};
  }
  if(a && !answered(id) && (!field || field.nodig || !available.length) && bruikbaar(a,field,criteria)) return null;
  available.sort((x,y)=>Number(y.id===id)-Number(x.id===id) || Number(y.hard)-Number(x.hard) || y.prioriteit-x.prioriteit);
  for(const c of available) {
    if(bruikbaar(c,c,criteria))return step(c);
    if(!a || c.id!==id) continue;
    const q=String(a.vraag||'').trim();
    const [first, second, ...tail]=q.split('?');
    const rest=second?.trim();
    // Drop a second already-resolved decision only when it matches an independent
    // criterion. Never split a normal either/or choice on conjunction alone.
    const removeSecond=rest && tail.length===1 && !tail[0].trim() &&
      criteria.some(other=>other.id!==id && answered(other.id) && norm(other.vraag)===norm(rest));
    const question=removeSecond?first.trim()+'?':q;
    const foreign=vreemdePills(a,c,criteria);
    const pills=(a.pills||[]).filter(p=>!foreign.has(norm(p)));
    if((removeSecond||foreign.size) && bruikbaar({vraag:question,pills},c,criteria))return step(c,question,pills);
  }
  // As a last resort, reuse an independently reviewed set of suggestions for
  // the same language and decision. The visitor always supplies the actual fact.
  for(const c of available){
    const geleerd=voorbeelden[[taal,c.groep,String(c.label || '').trim().toLowerCase()].join('|')];
    if(!geleerd || vraagtContactadres(c.vraag || c.label))continue;
    const [vraag,pills]=geleerd, voorbeeld={...c,vraag,pills};
    if(bruikbaar(voorbeeld,voorbeeld,criteria))return step(c,vraag,pills);
  }
  // The generator may supply an indispensable criterion with no suitable buttons.
  // Let the visitor type the answer. Invented buttons would become false preferences.
  const c = available.find(c=>c.label && c.label.length<=65 && !/[?!]/u.test(c.label) && !contact.test(norm(c.vraag)) && !contact.test(norm('your '+c.label)) && !/(?:e[- ]?mail(?:adres|adresse| address)|telefoonnummer|phone number|telefonnummer)/iu.test(c.label));
  if(c && taal && (!a || field || !bruikbaar(a,field,criteria))) {
    return step(c,openQuestion(c.label,taal),[]);
  }
  return null;
}
