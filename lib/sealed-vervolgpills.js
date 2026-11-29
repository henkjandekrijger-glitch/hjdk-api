// Geaggregeerde voorspelling voor de vervolgvragen. Sessietekst blijft buiten deze tellers.
import { createHash } from 'node:crypto';
import { onbekend } from './sealed-vragen.js';

const id = value => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 24);
const norm = text => String(text).normalize('NFKC').toLowerCase().replace(/[.!?]+$/u, '').replace(/\s+/gu, ' ').trim();
const ttl = 60 * 86400;
const geldigId = k => typeof k === 'string' && /^[a-z][a-z0-9-]{1,39}$/.test(k);

// Deduplicatie en alle tellers van één gebeurtenis worden samen geschreven.
const telScript = `
if not redis.call('SET',KEYS[1],'1','NX','EX',604800) then return 0 end
for i=2,#ARGV,2 do
  local key=KEYS[tonumber(ARGV[i])]
  redis.call('HINCRBY',key,ARGV[i+1],1)
  redis.call('EXPIRE',key,ARGV[1])
end
return 1`;

function profiel(s) {
  return 'gw:pills:v1:' + id([s.taal, s.intake?.usecase || s.kaart?.soort, s.kaart?.richting]);
}

async function leesTellers(kv, sleutel, velden) {
  const data = await kv.raw(['HMGET', sleutel, ...velden]).catch(() => null);
  return Array.isArray(data) ? data : [];
}

export async function typSignalen(kv, s, plan) {
  const velden = [...new Set(plan.nog_nodig || [])].slice(0, 8);
  if (!velden.length) return [];
  const veldenMetMeting = velden.flatMap(v => ['antwoord:' + v, 'typen:' + v]);
  const data = await leesTellers(kv, profiel(s), veldenMetMeting);
  return velden.filter((v, i) => Number(data[2*i]) >= 8 && Number(data[2*i+1]) / Number(data[2*i]) >= 0.4);
}

async function telKeuzes(kv, sid, kaart, event, breed, perOptie) {
  const dag = new Date().toISOString().slice(0,10);
  const keys = ['gw:pills:once:' + sid + ':' + kaart.beurt + ':' + (['geklikt','getypt'].includes(event) ? 'antwoord' : event), 'gw:stat:' + dag, kaart.profiel, kaart.algemeen, kaart.context];
  const args = [ttl, 2, 'pills_' + event, ...breed.flatMap(v => [3,v])];
  for (const veld of perOptie) args.push(4,veld,5,veld);
  await kv.raw(['EVAL',telScript,keys.length,...keys,...args]).catch(() => {});
}

export async function voorspelPills(kv, sid, s, antwoord, vorigeKeuze, aiAntwoord) {
  const labels = [...new Set(antwoord.pills || [])];
  if (!antwoord.vraag || labels.length < 2) return null;
  const veld = antwoord.veld || antwoord.sleutel;
  const groep = profiel(s);
  const algemeen = groep + ':' + id(veld);
  const context = algemeen + ':' + id(vorigeKeuze);
  const aiIds = aiAntwoord?.pill_ids;
  const gebruikIds = Array.isArray(aiIds) && aiIds.length === labels.length &&
    aiAntwoord?.pills?.length === labels.length && labels.every((label,i) => label === aiAntwoord.pills[i]) &&
    aiIds.every(geldigId) && new Set(aiIds).size === aiIds.length;
  const opties = labels.map((label, index) => ({label, index, code:id(gebruikIds ? aiIds[index] : norm(label))}));
  const velden = opties.flatMap(o => ['aan:' + o.code, 'tik:' + o.code, 'goed:' + o.code, 'gemist:' + o.code]);
  const [pool, pad] = await Promise.all([algemeen,context].map(key =>
    leesTellers(kv,key,velden)));
  for (const o of opties) {
    const i = o.index * 4;
    // De modelvolgorde is de startverdeling. Een specifiek pad krijgt bij voldoende
    // voorbeelden voorrang. Trek dit pad uit de algemene telling om dubbeltellen te voorkomen.
    const prior = (labels.length - o.index) / (labels.length * (labels.length + 1) / 2);
    const elders = [0,1,2,3].map(j => Math.max(0, Number(pool[i+j] || 0) - Number(pad[i+j] || 0)));
    const gemist = elders[3] >= 3 ? elders[3] : 0;
    const lokaalGemist = Number(pad[i+3]) >= 3 ? Number(pad[i+3]) : 0;
    const basis = (12 * prior + 0.65 * elders[1] + 0.35 * elders[2] + gemist) / (12 + elders[0] + gemist);
    o.score = (12 * basis + 0.65 * Number(pad[i+1] || 0) + 0.35 * Number(pad[i+2] || 0) + lokaalGemist) / (12 + Number(pad[i] || 0) + lokaalGemist);
  }
  opties.sort((a,b) => Number(onbekend(a.label)) - Number(onbekend(b.label)) || b.score - a.score || a.index - b.index);
  const aantal = opties.filter(o => !onbekend(o.label)).length;
  if (!s.proef && aantal > 1 && Math.random() < 0.1) {
    const i = 1 + Math.floor(Math.random() * (aantal - 1));
    [opties[0],opties[i]] = [opties[i],opties[0]];
  }
  antwoord.pills = opties.map(o => o.label);
  const kaart = {profiel:groep, algemeen, context, beurt:s.totaal, veld, codes:opties.map(o => o.code)};
  if (!s.proef) await telKeuzes(kv, sid, kaart, 'aangeboden', [], kaart.codes.map(k => 'aan:' + k));
  return kaart;
}

export async function telPillAntwoord(kv, sid, s, keuze, tekst) {
  const kaart = s.pillVraag;
  const labels = s.laatste?.pills || [];
  const gekozen = [...new Set(keuze)].filter(label => labels.includes(label));
  const vorigeVeld = s.veld || 'start';
  if (!kaart) return [vorigeVeld, s.totaal ? gekozen.map(norm).sort() : keuze.map(norm).sort()];
  delete s.pillVraag;
  const indices = gekozen.map(label => labels.indexOf(label));
  const codes = indices.map(i => kaart.codes[i]);
  const getypt = !!tekst || !indices.length;
  if (!s.proef) {
    const velden = ['antwoord:' + kaart.veld];
    if (getypt) velden.push('typen:' + kaart.veld);
    await telKeuzes(kv, sid, kaart, getypt ? 'getypt' : 'geklikt', velden, [
      ...codes.map(k => 'tik:' + k), ...indices.map(i => 'positie:' + (i+1))
    ]);
    s.pillSpoor = (s.pillSpoor || []).filter(x => x.kaart.veld !== kaart.veld);
    if (codes.length) s.pillSpoor.push({kaart,codes});
  }
  return [vorigeVeld, codes.length ? codes.sort() : 'tekst'];
}

export async function telGemistePill(kv, sid, kaart, modelId) {
  if (!kaart || !geldigId(modelId)) return;
  const code = id(modelId);
  if (!kaart.codes.includes(code)) await telKeuzes(kv, sid, kaart, 'gemiste_optie', [], ['gemist:' + code]);
}

export async function telBevestigdePills(kv, sid, s) {
  if (s.pillVanafStart) {
    const key = 'gw:stat:' + new Date().toISOString().slice(0,10);
    const veld = s.getypt ? 'pills_concept_met_typen' : 'pills_concept_zonder_typen';
    await kv.raw(['EVAL',telScript,2,'gw:pills:concept:' + sid,key,ttl,2,veld]).catch(() => {});
  }
  await Promise.all((s.pillSpoor || []).map(({kaart,codes}) =>
    telKeuzes(kv, sid, kaart, 'bij_bevestigd_concept', [], codes.map(k => 'goed:' + k))));
}
