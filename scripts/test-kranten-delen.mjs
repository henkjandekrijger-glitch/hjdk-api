import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { gedeeldArtikel, maakDeelLink, leesDeelLinks, verwijderDeelLink } from '../lib/kranten-delen.js';
import { feedBeeld, leesBronHtml } from '../lib/kranten-bron.js';

const postHeaders = {
  host: 'hnkjn.me',
  origin: 'https://hnkjn.me',
  'content-type': 'application/x-www-form-urlencoded',
  'sec-fetch-site': 'same-origin'
};

const publisherUrl = 'https://news.example/artikel';
const editorialImage = 'https://images.news.example/story.jpg';
const publishedBody = '<p>Eerste alinea van de originele tekst met genoeg woorden.</p><p>De slotzin staat hier.</p>';
function sourceHtml(availability, hasPart = []) {
  return '<meta property="og:image" content="' + editorialImage + '">' +
    '<meta property="og:description" content="Hier staat de openbare inleiding die de uitgever aan het artikel heeft meegegeven.">' +
    '<script type="application/ld+json">' + JSON.stringify({
      '@type':'NewsArticle', isAccessibleForFree:availability, hasPart, articleBody:publishedBody,
      image:{url:editorialImage, creditText:'Fotograaf'}
    }) + '</script>';
}

test('the original photograph and complete public article preserve the source and paragraph breaks', () => {
  const result = leesBronHtml(sourceHtml(true), publisherUrl);
  assert.equal(result.volledig, true);
  assert.equal(result.beeld.url, editorialImage);
  assert.equal(result.beeld.bijschrift, 'Fotograaf');
  assert.equal(result.tekst, 'Eerste alinea van de originele tekst met genoeg woorden.\n\nDe slotzin staat hier.');
  const feedImage = feedBeeld('<media:thumbnail url="https://images.news.example/thumb.jpg" width="110"/>' +
    '<media:content url="' + editorialImage + '" medium="image" width="720"/>', publisherUrl);
  assert.equal(feedImage.url, editorialImage);
});

test('a restricted publisher article supplies the preview and photograph only', () => {
  for (const markup of [sourceHtml(false), sourceHtml(true,[{isAccessibleForFree:false}])]) {
    const result = leesBronHtml(markup, publisherUrl);
    assert.equal(result.volledig, false);
    assert.equal(result.beeld.url, editorialImage);
    assert.match(result.tekst, /openbare inleiding/);
    assert.doesNotMatch(result.tekst, /slotzin/);
  }
});

test('publisher-declared free HTML supplies all article paragraphs and editorial figures', () => {
  const first = 'De eerste volledig zichtbare alinea staat in het artikel. '.repeat(4).trim();
  const liveHtml = '<script type="application/ld+json">{"@type":"NewsArticle","isAccessibleForFree":true}</script>' +
    '<article><div itemprop="articleBody"><p>' + first + '</p><p hidden>Verborgen tekst</p>' +
    '<figure><img src="https://images.news.example/first.jpg"><figcaption>Eerste foto</figcaption></figure>' +
    '<figure><img src="https://images.news.example/second.jpg"><figcaption>Tweede foto</figcaption></figure>' +
    '<h2>Een tussenkop</h2><p>Ook de korte alinea aan het eind moet meekomen.</p></div></article>';
  const result = leesBronHtml(liveHtml,publisherUrl);
  assert.equal(result.volledig,true);
  assert.equal(result.tekst,first + '\n\nEen tussenkop\n\nOok de korte alinea aan het eind moet meekomen.');
  assert.deepEqual(result.beelden.map(photo=>photo.bijschrift),['Eerste foto','Tweede foto']);
  const blocked = leesBronHtml(liveHtml.replace('<p hidden>', '<p class="premium-content" hidden>'),publisherUrl);
  assert.equal(blocked.volledig,false);
  assert.equal(blocked.tekst,'');
});
const input = {
  aanvraag: 'a'.repeat(32),
  artikel: {
    titel: '<Nieuws>',
    bron: 'Testuitgever',
    datum: Date.UTC(2026, 10, 30, 15),
    url: 'https://news.example/bericht?token=private&session=private&id=10#tekst',
    samenvatting: 'Hier staat de uitleg in eigen woorden.',
    analyse: [{ kop: 'Wat verandert er?', tekst: 'De analyse blijft bij het artikel.' }]
  },
  bericht: '<persoonlijk>',
  tekst: 'Eerste alinea.\n\nAlle woorden uit de tweede alinea.',
  magDelen: true
};

function fixture() {
  const articles = new Map(), replies = new Map(), requests = new Map();
  const kv = { async raw([verb, key, ...args]) {
    if (verb === 'ZREVRANGE') return [...articles.values()].reverse().slice(args[0], args[1] + 1).map(x => x.token);
    if (verb === 'HGET') return articles.get(key)?.[args[0]] ?? null;
    if (verb === 'HLEN') return replies.get(key)?.size ?? 0;
    if (verb === 'HVALS') return [...(replies.get(key)?.values() ?? [])];
    if (verb !== 'EVAL') assert.fail('Unexpected command ' + verb);
    const [number, articleKey, otherKey, thirdKey, ...values] = args;
    if (key.includes("'ZADD'")) {
      const [token, artikel, kaart] = values;
      if (requests.has(thirdKey)) return requests.get(thirdKey);
      requests.set(thirdKey, token);
      articles.set(articleKey, { token, artikel, kaart, request: thirdKey });
      return token;
    }
    if (key.includes("'ZREM'")) {
      assert.equal(number, '4');
      requests.delete(articles.get(articleKey)?.request);
      articles.delete(articleKey);
      replies.delete(thirdKey);
      return 1;
    }
    if (!articles.has(articleKey)) return 'missing';
    if (!replies.has(otherKey)) replies.set(otherKey, new Map());
    if (!replies.get(otherKey).has(values[0])) replies.get(otherKey).set(values[0], values[1]);
    return 'ok';
  }};
  async function visit(token, method = 'GET', body, headers = { host: 'hnkjn.me' }) {
    const result = { headers: {} };
    const res = {
      setHeader(key, value) { result.headers[key] = value; },
      status(value) { result.status = value; return res; },
      send(value) { result.body = value; return res; },
      end() { return res; }
    };
    await gedeeldArtikel(kv, { method, body, headers }, res, token);
    return result;
  }
  return { kv, visit, articles };
}

test('the share saves the complete authorised text, summary and source on its own page', async () => {
  const { kv, visit } = fixture();
  const link = await maakDeelLink(kv, input);
  assert.match(link.url, /^https:\/\/hnkjn\.me\/news\/gedeeld\/[a-f0-9]{48}$/);
  assert.deepEqual(await maakDeelLink(kv, input), link);
  const page = await visit(link.token);
  assert.equal(page.status, 200);
  assert.match(page.body, /<p class="prose">Eerste alinea\.<\/p>\n<p class="prose">Alle woorden uit de tweede alinea\.<\/p>/);
  assert.match(page.body, /&lt;Nieuws&gt;/);
  assert.match(page.body, /&lt;persoonlijk&gt;/);
  assert.match(page.body, /Hier staat de uitleg in eigen woorden\./);
  assert.match(page.body, /De analyse blijft bij het artikel\./);
  const textEnd = page.body.indexOf('Alle woorden uit de tweede alinea.');
  const responses = page.body.indexOf('id="reacties"');
  const analysis = page.body.indexOf('<details class="article-context">');
  assert.ok(textEnd < responses && responses < analysis);
  assert.match(page.body, /https:\/\/news\.example\/bericht\?id=10"/);
  assert.doesNotMatch(page.body, /session=|token=private/);
  assert.match(page.headers['X-Robots-Tag'], /noindex/);
  assert.equal(page.headers['Cache-Control'], 'private, no-store');
  assert.equal((await visit(link.token, 'GET', undefined, {host:'hjdk-api-henq.vercel.app'})).status, 404);
  assert.equal((await visit(link.token, 'HEAD')).body, undefined);
  assert.equal((await leesDeelLinks(kv)).items.length, 1);
});

test('the redirect to the private dashboard leaves shared article paths alone', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const onDomain = rule => rule.has?.some(entry => entry.type === 'host' && entry.value === 'hnkjn.me');
  const rewrite = config.rewrites.find(rule => onDomain(rule) && rule.source === '/news/gedeeld/:token');
  assert.equal(rewrite?.destination, '/api/home?op=krant-gedeeld&token=:token');
  const pattern = config.redirects.find(rule => onDomain(rule) && rule.source.startsWith('/:pad')).source;
  const fallback = new RegExp('^' + (pattern.match(/^\/:pad\((.+)\)$/)?.[1] ?? '.*') + '$');
  assert.equal(fallback.test('news/gedeeld/' + 'a'.repeat(48)), false);
  assert.equal(fallback.test('overig/pad'), true);
});

test('a new link requires original article text and permission to share it', async () => {
  const { kv } = fixture();
  assert.equal(await maakDeelLink(kv, {...input, magDelen:false}), null);
  assert.equal(await maakDeelLink(kv, {...input, artikel:{...input.artikel, url:'javascript:alert(1)'}}), null);
  assert.equal(await maakDeelLink(kv, {...input, tekst:undefined, artikel:{...input.artikel, body:'Privétekst'}}), null);
  assert.equal(await maakDeelLink(kv, {...input, tekst:'  '}), null);
  assert.equal((await leesDeelLinks(kv)).items.length, 0);
});

test('a long original is rendered through the last paragraph', async () => {
  const { kv, visit } = fixture();
  const body = 'Dit is een alinea met voorbeeldinhoud.\n\n'.repeat(2400) + 'De laatste regel <slot>.';
  const link = await maakDeelLink(kv, {...input, tekst:body});
  const page = await visit(link.token);
  assert.match(page.body, /De laatste regel &lt;slot&gt;\./);
  assert.equal(page.body.match(/Dit is een alinea met voorbeeldinhoud\./g)?.length, 2400);
});

test('a recipient sees the selected photos and credits above the original and responses', async () => {
  const {kv,visit} = fixture();
  const card = await maakDeelLink(kv,{...input,beelden:[
    {url:'https://images.news.example/first.jpg?width=1000',alt:'Eerste foto',bijschrift:'Bron & fotograaf'},
    {url:'https://images.news.example/first.jpg?width=600'},
    {url:'https://cdn.news.example/picture?id=2',alt:'Tweede foto'},
    {url:'https://.news.example/image'},
    {url:'https://images.news.example/private.jpg?access_token=private'},
    {url:'https://127.0.0.1/image'},
    {url:'javascript:alert(1)'}
  ]});
  const page = await visit(card.token);
  assert.equal(page.status,200);
  const srcs = [...page.body.matchAll(/<img src="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(srcs,['https://images.news.example/first.jpg?width=1000','https://cdn.news.example/picture?id=2']);
  assert.match(page.body, /Bron &amp; fotograaf/);
  assert.ok(page.body.indexOf('<img src') < page.body.indexOf('Eerste alinea.'));
  assert.ok(page.body.indexOf('Eerste alinea.') < page.body.indexOf('id="reacties"'));
  assert.match(page.headers['Content-Security-Policy'],/img-src https:\/\/images\.news\.example https:\/\/cdn\.news\.example/);
});

test('previously published summary-only links still open and accept replies', async () => {
  const { kv, visit, articles } = fixture();
  const link = await maakDeelLink(kv, input);
  const saved = [...articles.values()][0];
  saved.artikel = JSON.stringify({ ...JSON.parse(saved.artikel), full:'' });
  const page = await visit(link.token);
  assert.equal(page.status, 200);
  assert.match(page.body, /Samenvatting/);
  assert.doesNotMatch(page.body, /Originele artikeltekst|Eerste alinea/);
  assert.match(page.body, /Plaats reactie/);
});

test('an anonymous reader can reply below the article and a retry saves a single reply', async () => {
  const { kv, visit } = fixture();
  const link = await maakDeelLink(kv, input);
  const initial = await visit(link.token);
  const id = initial.body.match(/name="id" value="([a-f0-9]{32})"/)[1];
  const body = new URLSearchParams({id, naam:'Lezer', reactie:'Mijn reactie <script>'}).toString();
  const otherSite = await visit(link.token, 'POST', body, { ...postHeaders, origin:'https://elsewhere.example' });
  assert.equal(otherSite.status, 403);
  const empty = await visit(link.token, 'POST', { id, reactie:'  ' }, postHeaders);
  assert.equal(empty.status, 400);
  for (let i = 0; i < 2; i++) {
    const posted = await visit(link.token, 'POST', body, postHeaders);
    assert.equal(posted.status, 303);
    assert.equal(posted.headers.Location, '/news/gedeeld/' + link.token + '#reacties');
  }
  const reloaded = await visit(link.token);
  assert.equal(reloaded.body.match(/Mijn reactie &lt;script&gt;/g)?.length, 1);
  assert.equal((await leesDeelLinks(kv)).items[0].reacties, 1);
  await verwijderDeelLink(kv, link.token);
  assert.equal((await visit(link.token)).status, 404);
  assert.equal((await visit(link.token, 'POST', body, postHeaders)).status, 404);
  assert.equal((await leesDeelLinks(kv)).items.length, 0);
});
