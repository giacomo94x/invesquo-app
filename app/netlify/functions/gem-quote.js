// Finholdra GEM quote — Borsa Italiana, exact GEM ISIN and EUR, no conversion.
'use strict';
const HEAD={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
function textify(html){return String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;|&#xA0;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();}
function price(x){const s=String(x||'').trim();return Number(s.replace(/\./g,'').replace(',','.'));}
function atRome(dd,mm,yyyy,hh,mi,ss=0){let year=Number(yyyy);if(year<100)year+=2000;const day=Number(dd),month=Number(mm),hour=Number(hh);if(year<2020||year>2100||day<1||day>31||month<1||month>12||hour>23)return NaN;const lastSun=m=>{const end=new Date(Date.UTC(year,m,0));return end.getUTCDate()-end.getUTCDay();};const summer=month>3&&month<10||month===3&&day>lastSun(3)||month===10&&day<lastSun(10);return Date.UTC(year,month-1,day,hour-(summer?2:1),Number(mi),Number(ss));}
async function fetchPage(url){const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500);try{const r=await fetch(url,{headers:{'Accept':'text/html','Accept-Language':'it-IT,it;q=0.9','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'},signal:ctrl.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.text();}finally{clearTimeout(timer)}}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return{statusCode:405,headers:HEAD,body:JSON.stringify({error:'Metodo non consentito'})};
 const q=event.queryStringParameters||{},isin=String(q.isin||'').toUpperCase(),symbol=String(q.symbol||'').toUpperCase();
 if(!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)||!/^1?[A-Z0-9]{1,14}\.MI$/.test(symbol))return{statusCode:400,headers:HEAD,body:JSON.stringify({error:'ISIN o ticker non validi'})};
 try{
  const url='https://www.borsaitaliana.it/borsa/azioni/scheda/'+encodeURIComponent(isin)+'-BGEM.html';
  const html=await fetchPage(url),plain=textify(html);
  if(!plain.toUpperCase().includes(isin)||!/Global Equity Market|GEM/i.test(plain))throw Error('Identità ISIN/GEM non verificata');
  const head=plain.slice(0,2500),clock=plain.match(/Ultimo Contratto:\s*(\d{2})\/(\d{2})\/(\d{2,4})\s*(?:[·-]\s*)?(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?/i);
  const matches=[...head.matchAll(/([\d.,]+)\s*([+\-−]?\d{1,3}[,.]\d{1,3})\s*%/g)].map(m=>({p:price(m[1]),offset:m.index})).filter(x=>x.p>0&&x.p<100000);
  if(!clock||!matches.length)throw Error('Prezzo o orario contratto assente');
  const value=matches[0].p,stamp=atRome(clock[1],clock[2],clock[3],clock[4],clock[5],clock[6]);
  if(!Number.isFinite(stamp)||stamp>Date.now()+3600000||Date.now()-stamp>7*86400000)throw Error('Quotazione non recente');
  return{statusCode:200,headers:HEAD,body:JSON.stringify({symbol,isin,currency:'EUR',price:value,asOf:new Date(stamp).toISOString(),source:'Borsa Italiana · GEM Milano',delayed:true})};
 }catch(e){return{statusCode:503,headers:HEAD,body:JSON.stringify({error:'GEM non verificabile: '+String(e.message).slice(0,140)})}}
};
