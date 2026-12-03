// Finholdra 10.9.102: authentic Milano GEM Alphabet Class C history.
// Priority 1G: Borsa Italiana reported intraday contracts; 1S: EUR daily closes.
'use strict';
const HEAD={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
// All GEM requests are scoped to an exact ISIN and Milan ticker.
const ISIN_DEFAULT=null;
const BASE='https://www.borsaitaliana.it';
const contractsUrl=isin=>BASE+'/borsa/azioni/global-equity-market/contratti.html?isin='+encodeURIComponent(isin)+'&lang=it&page=';
const sheetUrl=isin=>BASE+'/borsa/azioni/global-equity-market/dati-completi.html?isin='+encodeURIComponent(isin)+'&lang=it';

const HEADERS={'User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)','Accept':'text/html,application/json','Accept-Language':'it-IT,it;q=0.9'};
function textify(html){return String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;|&#xA0;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();}
function price(x){const s=String(x||'').trim();return Number(s.replace(/\./g,'').replace(',','.'));}
// Europe/Rome offset, including DST. Metadata carries the actual exchange date.
function localTime(dd,mm,yyyy,hh=17,mi=30,ss=0){let year=Number(yyyy);if(year<100)year+=2000;const day=Number(dd),month=Number(mm),hour=Number(hh);if(year<2020||year>2100||day<1||day>31||month<1||month>12||hour>23)return NaN;const lastSun=(month)=>{const end=new Date(Date.UTC(year,month,0));return end.getUTCDate()-end.getUTCDay();};const summer=month>3&&month<10||month===3&&day>lastSun(3)||month===10&&day<lastSun(10);const offset=summer?2:1;return Date.UTC(year,month-1,day,hour-offset,Number(mi),Number(ss));}
function dayStamp(t){return new Date(t).toISOString().slice(0,10)}
function isGoodPoint(p){return Number.isFinite(p?.t)&&p.t>0&&p.t<Date.now()+3600000&&Number.isFinite(p?.p)&&p.p>0&&p.p<=100000;}
function unique(points){const m=new Map();for(const p of points){if(isGoodPoint(p))m.set(p.t,{t:p.t,p:p.p});}return [...m.values()].sort((a,b)=>a.t-b.t);}
async function read(url,asJson=false){const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),asJson?4700:5200);try{const r=await fetch(url,{headers:HEADERS,signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);return asJson?r.json():r.text();}finally{clearTimeout(timeout);}}
function pageDate(html,isin){const plain=textify(html);if(!plain.toUpperCase().includes(isin)||!/Global Equity Market|GEM/i.test(plain))throw Error('Identità GEM/ISIN non verificata');let m=plain.match(/Ultimo Contratto:\s*(\d{2})\/(\d{2})\/(\d{2,4})\s*(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?/i);return m?{d:m[1],m:m[2],y:m[3]}:null;}
function parseTrades(html,isin){const d=pageDate(html,isin);if(!d)return [];
 const plain=textify(html);const section=plain.split(/###?\s*Contratti|\bContratti\b\s+Numero Contratti\s*:/i).slice(-1)[0].split(/Cerca intraday per range temporale/i)[0];
 const points=[];
 // Format in rendered HTML: "Ora Prezzo Ultimo Contratto ... 15.16.54 254,55 +2,43 180 CT".
 const re=/(?:^|\s)(\d{1,2})[.:](\d{2})[.:](\d{2})\s+([0-9]{1,6}(?:[.,][0-9]{1,5})?)\s+[+\-]?[0-9]+,[0-9]+\s+\d+\s+(?:CT|BoB|BOB|BID|ASK)\b/g;
 let match;while((match=re.exec(section))){const t=localTime(d.d,d.m,d.y,match[1],match[2],match[3]),p=price(match[4]);if(isGoodPoint({t,p}))points.push({t,p});}
 // Some rows omit the Tipo field. Parsing the explicit table cells avoids guessing from the price alone.
 if(!points.length){const rows=String(html).match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[];for(const row of rows){const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>textify(m[1]));if(cells.length<2)continue;const t=cells[0].match(/^(\d{1,2})[.:](\d{2})[.:](\d{2})$/),p=cells[1].match(/^\d{1,6}(?:[.,]\d{1,5})?$/);if(!t||!p)continue;const at=localTime(d.d,d.m,d.y,t[1],t[2],t[3]),value=price(cells[1]);if(isGoodPoint({t:at,p:value}))points.push({t:at,p:value});}}
 return unique(points);
}
function parseReference(html,isin){const plain=textify(html);if(!plain.toUpperCase().includes(isin)||!/Global Equity Market/i.test(plain))return [];
 const m=plain.match(/Prezzo di riferimento\s+([\d.,]+)\s*[-–]\s*(\d{2})\/(\d{2})\/(\d{2,4})/i);
 return m?unique([{t:localTime(m[2],m[3],m[4],17,45),p:price(m[1])}]):[];
}
async function yahooDaily(symbol){const failures=[];for(const host of ['query1.finance.yahoo.com','query2.finance.yahoo.com']){try{const data=await read('https://'+host+'/v8/finance/chart/'+encodeURIComponent(symbol)+'?range=10d&interval=1d',true);const r=data?.chart?.result?.[0],quotes=r?.indicators?.quote?.[0]?.close;if(String(r?.meta?.symbol||'').toUpperCase()!==symbol||String(r?.meta?.currency||'').toUpperCase()!=='EUR'||!Array.isArray(r?.timestamp)||!Array.isArray(quotes))throw Error('Identità/valuta/serie non valida');const points=unique(r.timestamp.map((t,i)=>({t:Number(t)*1000,p:Number(quotes[i])}))).filter(p=>p.t>Date.now()-10*86400000);if(points.length>=2)return points;throw Error('Storico troppo breve');}catch(e){failures.push(e.message)}}throw Error('Yahoo daily: '+failures.join('; ').slice(0,120));}
async function intraday(isin,recent=false){const errors=[];const pages=await Promise.allSettled(Array.from({length:recent?4:26},(_,i)=>i+1).map(n=>read(contractsUrl(isin)+n).then(page=>parseTrades(page,isin))));
 let combined=[];for(const p of pages){if(p.status==='fulfilled')combined.push(...p.value);else errors.push(String(p.reason?.message||'errore'));}
 combined=unique(combined).filter(p=>p.t>Date.now()-7*86400000);
 if(combined.length<2)throw Error('Contratti Borsa insufficienti: '+errors.slice(0,2).join('; '));
 // Only the most recently traded session; a 1G chart must not connect different trading days.
 const latest=dayStamp(combined.at(-1).t);const current=combined.filter(p=>dayStamp(p.t)===latest);
 if(current.length<2)throw Error('Ultima sessione con meno di due contratti');
 return {points:current,source:'Borsa Italiana · contratti intraday GEM Milano',frequency:'intraday',session:latest,firstTradeAt:new Date(current[0].t).toISOString(),lastTradeAt:new Date(current.at(-1).t).toISOString(),samples:current.length,pagesChecked:recent?4:26};
}
async function weekly(isin,symbol){let daily=[];let source='';let errors=[];
 try{daily=await yahooDaily(symbol);source='Yahoo Finance · chiusure '+symbol+' EUR';}catch(e){errors.push(e.message)}
 // The previous reference is a dated market CLOSE, not an intraday bar.
 try{const p=parseReference(await read(sheetUrl(isin)),isin);daily=unique([...daily,...p]);if(p.length)source+=(source?' + ':'')+'Borsa Italiana · riferimento ufficiale';}catch(e){errors.push(e.message)}
 // An observed most recent contract is *not* labeled as the session close.
 try{const now=await intraday(isin,true);if(now.points.length){const last=now.points.at(-1);daily=unique([...daily,{t:last.t,p:last.p}]);source+=(source?' + ':'')+'Borsa Italiana · ultima contrattazione';}}catch(e){errors.push(e.message)}
 daily=daily.filter(p=>p.t>Date.now()-9*86400000);
 if(daily.length<2)throw Error('Storico settimanale non disponibile: '+errors.join('; ').slice(0,150));
 return {points:daily,source,frequency:'daily',session:dayStamp(daily.at(-1).t)};
}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return {statusCode:405,headers:HEAD,body:JSON.stringify({error:'Metodo non consentito'})};
 const qp=event.queryStringParameters||{};
 const range=qp.range,isin=String(qp.isin||'').trim().toUpperCase(),symbol=String(qp.symbol||'').trim().toUpperCase();
 if(!/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/.test(isin)||!/^1?[A-Z0-9]{1,14}\.MI$/.test(symbol))return {statusCode:400,headers:HEAD,body:JSON.stringify({error:'Ticker Milano o ISIN GEM non validi'})};
 if(range!=='1d'&&range!=='5d')return {statusCode:400,headers:HEAD,body:JSON.stringify({error:'Range errato'})};
 try{const data=range==='1d'?await intraday(isin,qp.recent==='1'):await weekly(isin,symbol);return{statusCode:200,headers:HEAD,body:JSON.stringify({symbol,isin,currency:'EUR',...data})};}
 catch(e){return{statusCode:503,headers:HEAD,body:JSON.stringify({error:'Storico non verificabile',details:String(e.message||e).slice(0,300)})};}
};
