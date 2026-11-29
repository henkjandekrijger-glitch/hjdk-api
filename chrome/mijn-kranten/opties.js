const papers={'ad.nl':'AD','volkskrant.nl':'de Volkskrant','telegraaf.nl':'De Telegraaf','nrc.nl':'NRC','trouw.nl':'Trouw','parool.nl':'Het Parool',"nytimes.com": "The New York Times", "finance.yahoo.com": "Yahoo Finance", "zerohedge.com": "ZeroHedge", "cnn.com": "CNN", "youtube.com": "YouTube-abonnementen"};
for(const [domain,name] of Object.entries(papers)){
  const grant={origins:['https://*.'+domain+'/*']}, wrap=document.createElement('p'),b=document.createElement('button');
  let allowed=false;
  async function update(){allowed=await chrome.permissions.contains(grant);b.textContent=name+(allowed?' ontkoppelen':' koppelen');b.setAttribute('aria-pressed',String(allowed));}
  b.onclick=async()=>{const ok=allowed?await chrome.permissions.remove(grant):await chrome.permissions.request(grant);await update();document.getElementById('state').textContent=ok?name+(allowed?' is gekoppeld.':' is ontkoppeld.'):'Toestemming is niet gewijzigd.'};
  wrap.append(b);document.getElementById('papers').append(wrap);update();
}
