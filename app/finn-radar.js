(()=>{'use strict';const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const configs={IT:{name:'Italia',suffix:'_it',currency:'EUR',home:'https://it.finance.yahoo.com/research-hub/screener/most_actives_it/',news:'Borsa italiana azioni'},US:{name:'USA',suffix:'',currency:'USD',home:'https://finance.yahoo.com/research-hub/screener/most_actives/',news:'Wall Street azioni'},ETF:{name:'ETF · Milano',suffix:'_it',currency:'EUR',home:'https://www.borsaitaliana.it/borsa/etf/scambi-rt.html',news:'ETF Borsa Italiana'}};let region='IT',mode='volume',rows=[],failed=false,req=0,newsReq=0,last='',cache={};try{cache=JSON.parse(localStorage.getItem('fh_market_radar_cache_v1'))||{}}catch{}const num=n=>typeof n==='number'&&Number.isFinite(n)?n:null;const compact=n=>num(n)===null?'—':new Intl.NumberFormat('it-IT',{notation:'compact',maximumFractionDigits:2}).format(n);const money=(n,c)=>num(n)===null?'—':new Intl.NumberFormat('it-IT',{style:'currency',currency:c,maximumFractionDigits:2}).format(n);const validUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return ''}};const time=n=>num(n)?new Date(n*1000).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Orario non disponibile';const endpoints=u=>[u,u.replace('query1.finance.yahoo.com','query2.finance.yahoo.com'),'https://api.allorigins.win/raw?url='+encodeURIComponent(u),'https://corsproxy.io/?url='+encodeURIComponent(u),'https://proxy.cors.dev/'+u];async function read(u,parse){for(const url of endpoints(u)){const c=new AbortController(),t=setTimeout(()=>c.abort(),2500);try{const r=await fetch(url,{signal:c.signal,cache:'no-store'});if(!r.ok)continue;const data=parse(await r.text());if(data&&data.length)return data}catch{}finally{clearTimeout(t)}}return []}function normalize(q,r){const c=configs[r];if(!q||typeof q.symbol!=='string'||q.currency!==c.currency||q.quoteType&&q.quoteType!==(r==='ETF'?'ETF':'EQUITY'))return null;const sym=q.symbol.toUpperCase();if((r==='IT'||r==='ETF')&&!sym.endsWith('.MI')||r==='US'&&sym.includes('.'))return null;const price=num(q.regularMarketPrice),volume=num(q.regularMarketVolume),pct=num(q.regularMarketChangePercent);if(price===null||price<=0)return null;return {symbol:sym,name:String(q.shortName||q.longName||sym),currency:c.currency,price,volume:volume!==null&&volume>=0?volume:null,pct,time:num(q.regularMarketTime)}}async function screen(r,k){const u='https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?count=25&scrIds='+encodeURIComponent(k+configs[r].suffix)+'&lang=en-US&region='+r;return read(u,t=>{const x=JSON.parse(t)?.finance?.result?.[0]?.quotes;if(!Array.isArray(x))return [];return x.map(q=>normalize(q,r)).filter(Boolean)})}const watch={US:'NVDA TSLA AAPL AMD AMZN MSFT META GOOGL GOOG PLTR F INTC SOFI BAC SNAP UBER MU AVGO ORCL NFLX JPM WMT XOM'.split(' '),ETF:'VWCE SWDA EUNL CSSPX CSPX VUAA SPY5 SXR8 EIMI IEMA XDEV RBOT XEON C3M CSH2 AGGH VAGF EUNA IUSN WSML MEUD IMEU XDEQ IWDA SMEA XDEM XESC IWMO EMIM IGLA EIMU WGLD SGLD'.split(' ').map(x=>x+'.MI')};
async function chartQuote(sym,r){const u='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(sym)+'?range=5d&interval=1d';const result=await read(u,t=>{const x=JSON.parse(t)?.chart?.result?.[0],m=x?.meta;if(!m||String(m.symbol).toUpperCase()!==sym||m.currency!==configs[r].currency||(m.instrumentType&&r!=='ETF'&&m.instrumentType!=='EQUITY'))return [];const q=x.indicators?.quote?.[0],ts=x.timestamp||[];const a=ts.map((z,i)=>({t:z,p:q?.close?.[i],v:q?.volume?.[i]})).filter(z=>Number.isFinite(z.p)&&z.p>0&&Number.isFinite(z.t));if(!a.length)return [];const last=a.at(-1),prev=a.at(-2),price=num(m.regularMarketPrice)||last.p;if(Date.now()/1000-last.t>8*86400)return [];const row=normalize({symbol:sym,currency:m.currency,quoteType:r==='ETF'?'ETF':m.instrumentType,shortName:m.shortName||m.longName||sym,regularMarketPrice:price,regularMarketVolume:num(m.regularMarketVolume)??num(last.v),regularMarketChangePercent:prev?(price/prev.p-1)*100:null,regularMarketTime:num(m.regularMarketTime)||last.t},r);return row?[row]:[]});return result[0]||null;}
async function sampleQuotes(r,id,existing=[]){const present=new Set(existing.map(x=>x.symbol)),queue=[...(watch[r]||[])].filter(x=>!present.has(x)),out=[];await Promise.all(Array.from({length:12},async()=>{while(queue.length&&id===req){const q=await chartQuote(queue.shift(),r);if(q&&!present.has(q.symbol)){present.add(q.symbol);out.push(q);if(id===req){rows=[...existing,...out];render();$('mrStatus').textContent='ETF · '+rows.length+' quotazioni verificate, aggiornamento in corso…';}}}}));return out;}
async function tvScan(r){
 const market=r==='US'?'america':'italy',columns=['name','description','close','volume','change','currency','type','exchange'];
 const filters=[{left:'type',operation:'equal',right:r==='ETF'?'fund':'stock'}];
 if(r==='ETF')filters.push({left:'exchange',operation:'equal',right:'MIL'});
 else filters.push({left:'exchange',operation:'in_range',right:['NASDAQ','NYSE','AMEX']});
 const url='https://scanner.tradingview.com/'+market+'/scan';
 const jobs=['volume','change'].flatMap(k=>k==='change'?[[k,false],[k,true]]:[[k,false]]);
 const out=await Promise.all(jobs.map(async ([k,asc])=>{const c=new AbortController(),timer=setTimeout(()=>c.abort(),8500);try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({filter:filters,columns,sort:{sortBy:k,sortOrder:asc?'asc':'desc'},range:[0,35],options:{lang:'en'}}),signal:c.signal});if(!response.ok)return [];const payload=await response.json();return (payload.data||[]).map(({s,d})=>{if(!Array.isArray(d)||!s)return null;const [sym,name,price,volume,pct,currency,type,exchange]=d;if(currency!==configs[r].currency||r==='ETF'&&(!['fund','etf'].includes(String(type).toLowerCase())||!['MIL','MILAN'].includes(String(exchange).toUpperCase()))||r==='US'&&(type!=='stock'||!['NASDAQ','NYSE','AMEX'].includes(exchange)))return null;return normalize({symbol:r==='ETF'?sym+'.MI':sym,shortName:name,currency,quoteType:r==='ETF'?'ETF':'EQUITY',regularMarketPrice:price,regularMarketVolume:volume,regularMarketChangePercent:pct,regularMarketTime:null},r)}).filter(Boolean)}catch{return []}finally{clearTimeout(timer)}}));return out.flat();}
let officialETF=[];
async function borsaETF(){return read(configs.ETF.home,t=>{const doc=new DOMParser().parseFromString(t,'text/html'),out=[];for(const table of doc.querySelectorAll('table')){const head=table.querySelector('tr')?.textContent||'';if(!/denominazione/i.test(head)||!/controvalore/i.test(head))continue;for(const tr of table.querySelectorAll('tr')){const cells=tr.querySelectorAll('td');if(cells.length<3)continue;const a=cells[0].querySelector('a'),name=cells[0].textContent.trim(),value=Number(cells[2].textContent.trim().replace(/\./g,'').replace(',','.'));if(name&&Number.isFinite(value)&&value>0)out.push({name,value,link:a?validUrl(new URL(a.getAttribute('href'),configs.ETF.home).href):''})}}return out;});}
function showOfficialETF(){if(region!=='ETF'||mode!=='value'||!officialETF.length)return false;$('mrRows').innerHTML='<p class="sub">Controvalore pubblicato da Borsa Italiana (orario non verificato).</p><table class="mr-source-table">'+officialETF.map((x,i)=>`<tr><td>${i+1}</td><td>${x.link?`<a target="_blank" rel="noopener noreferrer" href="${esc(x.link)}">${esc(x.name)}</a>`:esc(x.name)}</td><td style="text-align:right">${money(x.value,'EUR')}</td></tr>`).join('')+'</table>';return true;}
function externalQuotePanel(){const syms=region==='US'?['NASDAQ:NVDA','NASDAQ:TSLA','NASDAQ:AAPL','NASDAQ:AMD','NASDAQ:MSFT','NASDAQ:AMZN','NASDAQ:META','NASDAQ:GOOGL','NASDAQ:PLTR','NYSE:F']:['MIL:VWCE','MIL:SWDA','MIL:CSSPX','MIL:VUAA','MIL:XEON','MIL:XDEV','MIL:RBOT'];const host=document.createElement('div');host.className='tradingview-widget-container';const inner=document.createElement('div');inner.className='tradingview-widget-container__widget';host.appendChild(inner);const script=document.createElement('script');script.src='https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js';script.async=true;script.textContent=JSON.stringify({width:'100%',height:480,symbolsGroups:[{name:region==='US'?'USA · selezione':'ETF · Milano · selezione',symbols:syms.map(name=>({name}))}],showSymbolLogo:true,isTransparent:true,colorTheme:['modern','light'].includes(document.body.dataset.theme)?'light':'dark',locale:'it'});host.appendChild(script);$('mrRows').appendChild(host);}
const sortrows=(rs,m)=>rs.filter(x=>m==='volume'||m==='value'?(region==='ETF'||x.volume!==null):x.pct!==null&&(m==='up'?x.pct>0:x.pct<0)).sort((a,b)=>m==='volume'?((b.volume??-1)-(a.volume??-1)):m==='value'?(((b.volume??-1)*b.price)-((a.volume??-1)*a.price)):m==='up'?b.pct-a.pct:a.pct-b.pct);function render(){const c=configs[region],list=sortrows(rows,mode).slice(0,12),v=sortrows(rows,'volume')[0],p=sortrows(rows,'up')[0];$('mrSummary').innerHTML=[['📡 Titoli',rows.length||'—'],['🔥 Volume leader',v?.symbol||'—'],['🚀 Miglior rialzo',p?('+'+p.pct.toFixed(2)+'%'):'—']].map(([k,x])=>`<div class="mr-tile"><small>${esc(k)}</small><b>${esc(x)}</b></div>`).join('');$('mrRows').innerHTML=list.length?list.map((x,i)=>{const metric=mode==='volume'?x.volume:mode==='value'?x.volume===null?null:x.volume*x.price:Math.abs(x.pct),top=list[0],max=mode==='volume'?top.volume:mode==='value'?top.volume===null?null:top.volume*top.price:Math.abs(top.pct);return `<article class="mr-row" role="button" tabindex="0" data-radar-chart="${esc(x.symbol)}" aria-label="Apri grafico ${esc(x.name)} ${esc(x.symbol)}"><div class="mr-rank">${x.volume===null&&(mode==='volume'||mode==='value')?'·':(['🥇','🥈','🥉'][i]||i+1)}</div><div><h3>${esc(x.symbol)} · ${esc(x.name)}</h3><p>${compact(x.volume)} scambiati · ${compact(x.volume===null?null:x.volume*x.price)} ${esc(c.currency)} stimati</p><p>${esc(time(x.time))}</p><div class="mr-bar"><i style="width:${max>0&&metric!==null?Math.min(100,100*metric/max):0}%"></i></div></div><div class="mr-right"><b>${money(x.price,x.currency)}</b><div style="color:${x.pct===null?'var(--muted)':x.pct>=0?'#28b58d':'#e76c75'}">${x.pct===null?'—':(x.pct>0?'+':'')+x.pct.toFixed(2)+'%'}</div><button class="btn" data-news="${esc(x.symbol)}">🗞️ Notizie</button></div></article>`}).join(''):'<div class="mr-empty">🔎 Nessun dato disponibile per questa classifica. Consulta la fonte direttamente qui sotto.</div>';$('mrLinks').innerHTML=`<a href="${c.home}" target="_blank" rel="noopener noreferrer">📊 ${region==='ETF'?'Borsa Italiana':'Yahoo Finanza'} · ${c.name} ↗</a>`+(region==='IT'?'<a href="https://www.borsaitaliana.it/borsa/documenti/statistiche/dati-del-giorno.html" target="_blank" rel="noopener noreferrer">🏛️ Borsa Italiana · volumi e controvalore ufficiale ↗</a>':'');if(region==='US')$('mrLinks').insertAdjacentHTML('beforeend','<a href="https://www.tradingview.com/markets/stocks-usa/market-movers-active/" target="_blank" rel="noopener noreferrer">TradingView · azioni USA più scambiate ↗</a>');if(!showOfficialETF()&&failed&&region!=='IT'&&!rows.length)externalQuotePanel();}
async function refresh(force=false){
 const r=region,id=++req,old=cache[r];failed=false;officialETF=[];
 rows=Array.isArray(old?.rows)?old.rows.filter(x=>x&&x.symbol&&Number.isFinite(x.price)):[];
 render();
 if(old&&Date.now()-old.at<300000&&!force&&(r!=='ETF'||rows.length>=12)){
  $('mrStatus').textContent=(old.source||'Mercati')+' · '+(old.sample?'selezione monitorata · ':'')+'dati salvati alle '+new Date(old.at).toLocaleTimeString('it-IT');return;
 }
 $('mrStatus').textContent='🔎 Finn sta recuperando quotazioni e classifiche verificate…';
 // ETF quick start: candidate quotes begin immediately, without awaiting official site or screeners.
 // Progressive rendering lets the user see each confirmed additional ETF as it arrives.
 const quickETF=r==='ETF'?sampleQuotes(r,id,rows):null;
 if(r==='ETF'){
  // Server-side batch bypasses browser CORS; never show unverifiable prices.
  fetch('/.netlify/functions/radar-etf-quotes',{cache:'no-store'}).then(x=>x.ok?x.json():null).then(data=>{
   if(id!==req||!Array.isArray(data?.rows))return;
   const bySymbol=new Map(rows.map(q=>[q.symbol,q]));
   for(const q of data.rows){const item=normalize(q,'ETF');if(item)bySymbol.set(item.symbol,item);}
   rows=[...bySymbol.values()];render();
   if(rows.length){cache.ETF={rows,at:Date.now(),sample:true,source:'Yahoo Finance · selezione ETF Milano'};
    try{localStorage.setItem('fh_market_radar_cache_v1',JSON.stringify(cache));}catch(_){}
    $('mrStatus').textContent='ETF Milano · '+rows.length+' strumenti verificati · selezione monitorata';}
  }).catch(()=>{});
 }
 const officialJob=r==='ETF'?borsaETF():Promise.resolve([]);
 const [results,tv]=await Promise.all([
  r==='ETF'?Promise.resolve([]):Promise.all(['most_actives','day_gainers','day_losers'].map(k=>screen(r,k))),
  r==='IT'?Promise.resolve([]):tvScan(r)
 ]);
 if(id!==req)return;
 if(r!=='ETF')officialETF=[];
 else officialJob.then(list=>{if(id===req){officialETF=list;if(mode==='value')render();}}).catch(()=>{});
 const map=new Map();
 for(const a of results)for(const q of a)if(!map.has(q.symbol))map.set(q.symbol,q);
 // Merge screeners without dropping candidates when either one returns only a few results.
 for(const q of tv)if(!map.has(q.symbol))map.set(q.symbol,q);
 let sample=false,source=results.flat().length&&tv.length?'Yahoo Finance + TradingView':tv.length?'TradingView':'Yahoo Finance';
 if((r==='ETF'&&map.size<12)||(!map.size&&watch[r])){
  sample=true;
  const verified=r==='ETF'?await quickETF:await sampleQuotes(r,id,[...map.values()]);
  if(id!==req)return;
  for(const q of verified)if(!map.has(q.symbol))map.set(q.symbol,q);
  source=(tv.length?'TradingView + ':'')+'Yahoo Finance';
 }
 if(id!==req)return;
 if(map.size){
  const combined=new Map((r==='ETF'?rows:[]).map(q=>[q.symbol,q]));
  for(const q of map.values())combined.set(q.symbol,q);
  rows=[...combined.values()];cache[r]={rows,at:Date.now(),sample,source};
  try{localStorage.setItem('fh_market_radar_cache_v1',JSON.stringify(cache))}catch{}
  $('mrStatus').textContent=source+' · '+rows.length+' '+(r==='ETF'?'ETF con quotazioni disponibili':'titoli')+' · '+(sample?'selezione verificata, non classifica completa di mercato · ':'')+'recupero '+new Date().toLocaleTimeString('it-IT');
 }else{
  rows=Array.isArray(old?.rows)?old.rows:[];
  failed=!rows.length;
  $('mrStatus').textContent=rows.length?'Fonte non raggiungibile: risultati salvati precedentemente':'Classifica non raggiungibile: nessun dato verificabile. Consulta la fonte ufficiale.';
 }
 render();
 if(!last&&rows.length)news(sortrows(rows,'volume')[0]?.name||rows[0].name);
}

async function news(q){
 q=String(q||'').trim().slice(0,100);
 if(q.length<2){$('mrNews').innerHTML='<div class="mr-empty">Scrivi almeno due caratteri o seleziona un titolo dalla classifica.</div>';return;}
 last=q;const id=++newsReq;
 $('mrSearch').value=q;
 $('mrNewsTitle').textContent='Notizie · '+q;
 $('mrNews').innerHTML='<p class="sub">🔎 Ricerca articoli su '+esc(q)+'…</p>';
 const links=`<div class="fh-radar-sources"><a href="https://news.google.com/search?q=${encodeURIComponent(q)}&hl=it&gl=IT&ceid=IT:it" target="_blank" rel="noopener noreferrer">🗞️ Apri Google News ↗</a><a href="https://it.finance.yahoo.com/lookup/?s=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">📊 Cerca su Yahoo Finanza ↗</a></div>`;
 let items=[];let source='';
 try{
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),14000);
  try{
   const response=await fetch('/.netlify/functions/market-news?q='+encodeURIComponent(q),{signal:controller.signal,cache:'no-store'});
   if(response.ok){const data=await response.json();if(Array.isArray(data.articles)){items=data.articles;source=data.source||'RSS notizie';}}
  }finally{clearTimeout(timeout);}
 }catch(_){}
 // Direct retrieval as an optional fallback when hosting without Netlify functions.
 if(!items.length){
  try{
   const u='https://news.google.com/rss/search?q='+encodeURIComponent(q+' when:7d')+'&hl=it&gl=IT&ceid=IT:it';
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3500);
   try{const response=await fetch(u,{signal:controller.signal});if(response.ok){const txt=await response.text();const d=new DOMParser().parseFromString(txt,'application/xml');items=[...d.querySelectorAll('item')].slice(0,10).map(n=>({title:n.querySelector('title')?.textContent||'',url:validUrl(n.querySelector('link')?.textContent),source:n.querySelector('source')?.textContent||'',date:n.querySelector('pubDate')?.textContent||''})).filter(n=>n.title&&n.url);source='Google News';}}finally{clearTimeout(timer);}
  }catch(_){}
 }
 if(id!==newsReq)return;
 const valid=items.filter(n=>n&&n.title&&validUrl(n.url));
 $('mrNews').innerHTML=(valid.length?'<p class="sub">'+valid.length+' articoli recuperati · '+esc(source)+'</p>'+valid.map(n=>`<article class="mr-news-item"><a href="${esc(validUrl(n.url))}" target="_blank" rel="noopener noreferrer">${esc(n.title)} ↗</a><p>${esc(n.source||source)}${n.date&&Number.isFinite(Date.parse(n.date))?' · '+esc(new Date(n.date).toLocaleString('it-IT')):''}</p></article>`).join(''):'<div class="mr-empty">🗞️ Nessun articolo verificabile recuperato per «'+esc(q)+'». Puoi aprire la ricerca direttamente presso il fornitore.</div>')+links;
}
$('mrRegions').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(!b)return;region=b.dataset.region;last='';++newsReq;$('mrNews').innerHTML='';$('mrRegions').querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));refresh();news(configs[region].news)});$('mrModes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;mode=b.dataset.mode;$('mrModes').querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b));render()});function openRankingChart(symbol){
 const item=rows.find(x=>x.symbol===symbol);if(!item)return;
 const preview={symbol:item.symbol,shortname:item.name,longname:item.name,quoteType:region==='ETF'?'ETF':'EQUITY',currency:item.currency||configs[region].currency,regularMarketPrice:item.price,exchange:region==='US'?'NMS':'MIL',exchDisp:region==='ETF'?'Borsa Italiana · ETF':region==='IT'?'Borsa Italiana · Milano':'USA'};
 if(typeof window.finholdraRadarViewQuote==='function')window.finholdraRadarViewQuote(preview);
 else if(typeof window.openAssetDetail==='function'){
  const id='finholdra-radar-'+item.symbol;window.finholdraPreviewAsset={id,symbol:item.symbol,name:item.name,cat:region==='ETF'?'ETF':'Azioni',currency:item.currency,q:0,pmc:0,p:item.price,finholdraWatchOnly:true};window.openAssetDetail(id);
 }
}
$('mrRows').addEventListener('click',e=>{const b=e.target.closest('[data-news]');if(b){e.stopPropagation();const q=rows.find(x=>x.symbol===b.dataset.news);news(q?.name||b.dataset.news);$('mrNewsTitle').scrollIntoView({block:'nearest',behavior:'smooth'});return;}const row=e.target.closest('[data-radar-chart]');if(row)openRankingChart(row.dataset.radarChart)});
$('mrRows').addEventListener('keydown',e=>{const row=e.target.closest('[data-radar-chart]');if(row&&(e.key==='Enter'||e.key===' ')){if(e.target.closest('[data-news]'))return;e.preventDefault();openRankingChart(row.dataset.radarChart)}});$('mrRefresh').onclick=()=>{refresh(true);news(last||configs[region].news)};$('mrSearchBtn').onclick=()=>news($('mrSearch').value);$('mrSearch').addEventListener('keydown',e=>{if(e.key==='Enter')news(e.target.value)});window.finnRadarOpen=()=>{refresh();if(!last)news(configs[region].news)};render();})();
