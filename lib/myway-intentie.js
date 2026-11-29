import model from './myway-intentiemodel.js';

// This is only a hint to the generator. It cannot set a card, recipient, consent or location.
export function bedoelingTermen(text) {
  const words = String(text || '').slice(0, 2400).toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss')
    .match(/[a-z]+/g) || [];
  const terms = new Set();
  for (const [i, word] of words.entries()) {
    if (word.length > 1) terms.add(word);
    if (i > 0) terms.add(words[i - 1] + ' ' + word);
  }
  return terms;
}

export function beoordeelBedoeling(text, parameters = model) {
  const scores = parameters.bias.map(value => value / 100);
  let evidence = 0;
  for (const term of bedoelingTermen(text)) {
    if (!Object.hasOwn(parameters.weights, term)) continue;
    const weights = parameters.weights[term];
    if (Math.max(...weights) - Math.min(...weights) >= 20) evidence++;
    for (let i = 0; i < scores.length; i++) scores[i] += weights[i] / 100;
  }
  const order = scores.map((value, i) => ({value, i})).sort((a,b) => b.value - a.value);
  const margin = order[0].value - order[1].value;
  return {label:parameters.labels[order[0].i], margin, evidence};
}

export function bedoelingHint(text, parameters = model) {
  const input = String(text || '').trim();
  if (input.split(/\s+/u).length < 5) return '';
  // Negated or combined roles need the full conversation. Do not bias that decision.
  if (/\b(?:not (?:looking for|offering|selling|buying)|(?:zoek|bied|verkoop) (?:geen|niet)|(?:suche|biete|verkaufe) (?:kein\w*|nicht))\b/iu.test(input)) return '';
  if (/\b(?:sell|verkopen|verkaufen)\b.{0,80}\b(?:buy|kopen|kaufen)\b|\b(?:buy|kopen|kaufen)\b.{0,80}\b(?:sell|verkopen|verkaufen)\b/iu.test(input)) return '';
  const r = beoordeelBedoeling(input, parameters);
  return r.evidence >= 2 && r.margin >= parameters.margin ? r.label : '';
}
