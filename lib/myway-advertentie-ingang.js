// Two local Clickmind campaigns share eight themes. A click chooses a question;
// only an answer supplied in the chat becomes part of the visitor's request.
const supplier = {
  antwoordVeld: 'onderwerp',
  vraag: 'What do you need a local supplier for?', pills: ['Packaging', 'Custom parts', 'Materials'],
  volgende: 'What quantity do you need?', keuzes: ['A sample', 'A small batch', 'A regular supply'], veld: 'omvang'
};
const deadline = {
  antwoordVeld: 'termijn',
  vraag: 'When does your order need to arrive?', pills: ['This week', 'Next week', 'My dates are flexible'],
  volgende: 'What needs to arrive?', keuzes: ['Packaging', 'Parts', 'Materials'], veld: 'onderwerp'
};
const terms = {
  antwoordVeld: 'eisen',
  vraag: 'What must a supplier get right?', pills: ['A firm delivery date', 'A maximum price', 'A technical specification'],
  volgende: 'What are you buying?', keuzes: ['A product', 'Custom parts', 'A service'], veld: 'onderwerp'
};
const packaging = {
  antwoordVeld: 'omvang',
  vraag: 'How many printed packs do you need?', pills: ['Under 100', '100–499', '500 or more'],
  volgende: 'What kind of packaging do you need printed?', keuzes: ['Boxes', 'Bags', 'Sleeves'], veld: 'onderwerp'
};
const part = {
  antwoordVeld: 'onderwerp',
  vraag: 'What part do you need made?', pills: ['A metal part', 'A plastic part', 'A prototype'],
  volgende: 'What can you share about the part?', keuzes: ['Dimensions', 'A drawing', 'The job it has to do'], veld: 'eisen'
};
const offer = {
  antwoordVeld: 'onderwerp',
  vraag: 'What can a local buyer order from you?', pills: ['Finished products', 'Custom manufacturing', 'A service'],
  volgende: 'What would a buyer receive in their first order?', keuzes: ['A sample', 'A production run', 'A completed job'], veld: 'onderwerp'
};
const capacity = {
  antwoordVeld: 'termijn',
  vraag: 'When can you take on new work?', pills: ['This week', 'Next week', 'In two to four weeks'],
  volgende: 'What work can you take on?', keuzes: ['Manufacturing', 'Assembly', 'Project work'], veld: 'onderwerp'
};
const stock = {
  antwoordVeld: 'onderwerp',
  vraag: 'What stock do you have ready to ship?', pills: ['Finished goods', 'Components', 'Raw materials'],
  volgende: 'What quantity could a buyer take?', keuzes: ['A sample order', 'A small batch', 'The entire lot'], veld: 'omvang'
};
const project = {
  antwoordVeld: 'werk',
  vraag: 'Which local projects would you take on?', pills: ['Installation', 'Design work', 'Manufacturing'],
  volgende: 'When could you start a project?', keuzes: ['This week', 'Next week', 'After this month'], veld: 'termijn'
};
export const lokaleThemas = {
  12205961: { eerste: 27846537, vragen: [supplier, deadline, packaging, part, offer, capacity, stock, project] },
  12209496: { eerste: 27851478, vragen: [supplier, terms, packaging, part, offer, capacity, stock, project] }
};

// Kept self-contained so the page and event collector run exactly the same allocation.
export function kiesAdvertentieIngang(bron, taal, catalogus, proefArm = '') {
  if (taal !== 'en' || !bron?.localBusiness || !Object.hasOwn(catalogus, bron.campaign)) return null;
  const reeks = catalogus[bron.campaign];
  if (!/^\d+$/.test(bron.creative)) return null;
  const index = Number(bron.creative) - reeks.eerste;
  const vraag = reeks.vragen[index];
  if (!vraag) return null;
  let arm;
  if (proefArm === 'algemeen' || proefArm === 'advertentie') {
    arm = proefArm;
  } else {
    if (bron.utm !== 'propeller/localbrief' || !/^[A-Za-z0-9_-]{8,180}$/.test(bron.click || '')) return null;
    let hash = 2166136261;
    for (const teken of bron.click) hash = Math.imul(hash ^ teken.charCodeAt(0), 16777619);
    arm = ((hash ^ (hash >>> 16)) & 1) === 0 ? 'algemeen' : 'advertentie';
  }
  return { arm, vraag, aanbod: index >= 4 };
}
