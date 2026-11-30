// Finholdra · Alphabet C Milano (ISIN US02079K1079) historic candles.
// This endpoint never substitutes Nasdaq GOOG/USD quotes or recreates intraday prices.
'use strict';
const HEAD={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, max-age=60'};
const PAIR='1122334'; // investing.com Milan listing used by the original working Alphabet adapter
const PAGE='https://it.investing.com/equities/google-inc-c-historical-data?cid='+PAIR;
const num=x=>Number(String(x??'').replace(/\s/g,'').replace(/\./g,'').replace(',','.'));
function asMs(x){if(typeof x==='number')return x<1e11?x*1000:x;const t=Date.parse(x);return Number.isFinite(t)?t:NaN;}
function valid(p){return p&&Number.isFinite(p.t)&&p.t>0&&p.t<=Date.now()+3600000&&Number.isFinite(p.p)&&p.p>80&&p.p<1000;}
function normalize(raw){
 const data=Array.isArray(raw)?raw:Array.isArray(raw?.data)?raw.data:Array.isArray(raw?.result)?raw.result:[];
 return data.map(r=>{
  if(Array.isArray(r)) { // Investing chart: timestamp,open,high,low,close (or timestamp,price)
   const t=asMs(r[0]), o=Number(r[1]), h=Number(r[2]), l=Number(r[3]), c=Number(r[4]),p=Number.isFinite(c)&&c>0?c:o;
   return {t,p,...(Number.isFinite(o)&&Number.isFinite(h)&&Number.isFinite(l)&&h>=Math.max(o,p)&&l<=Math.min(o,p)?{o,h,l,c:p}:{})};
  }
  const t=asMs(r.date??r.time??r.timestamp),p=Number(r.price_close??r.close??r.value??r.price),o=Number(r.price_open??r.open),h=Number(r.price_high??r.high),l=Number(r.price_low??r.low);
  return {t,p,...(Number.isFinite(o)&&Number.isFinite(h)&&Number.isFinite(l)&&h>=Math.max(o,p)&&l<=Math.min(o,p)?{o,h,l,c:p}:{})};
 }).filter(valid).sort((a,b)=>a.t-b.t).filter((p,i,arr)=>i===0||p.t!==arr[i-1].t);
}
function parseDaily(html){
 const raw=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ');
 if(!/Milano/i.test(raw)||!/Valuta\s+in\s+EUR/i.test(raw)||!/Alphabet\s+Inc\s+Class\s+C/i.test(raw))throw Error('Identità o valuta della pagina non verificata');
 const part=raw.split(/Cronologia Dati|Historical Data/i).pop();
 const pattern=/(\d{2})\.(\d{2})\.(20\d{2})\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)/g;
 const points=[];let m;
 while((m=pattern.exec(part))){
  const [_,dd,mm,yyyy,close,open,high,low]=m;
  // Daily observations are conventionally placed at session end: the source supplies a date, not the execution time.
  const t=Date.parse(`${yyyy}-${mm}-${dd}T17:30:00+01:00`),p=num(close),o=num(open),h=num(high),l=num(low);
  if(valid({t,p})&&h>=Math.max(o,p)&&l<=Math.min(o,p))points.push({t,p,o,h,l,c:p,daily:true});
 }
 return points.sort((a,b)=>a.t-b.t).filter((p,i,arr)=>i===0||p.t!==arr[i-1].t);
}
async function request(url,accept){
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),7500);
 try{
  const r=await fetch(url,{signal:c.signal,headers:{'Accept':accept,'Accept-Language':'it-IT,it;q=0.9','Referer':'https://it.investing.com/','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'}});
  if(!r.ok)throw Error('HTTP '+r.status);
  return accept.includes('json')?await r.json():await r.text();
 }finally{clearTimeout(timer)}
}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return {statusCode:405,headers:HEAD,body:JSON.stringify({error:'Metodo non consentito'})};
 const range=event.queryStringParameters?.range;
 if(range!=='1d'&&range!=='5d')return {statusCode:400,headers:HEAD,body:JSON.stringify({error:'Range non valido'})};
 const attempts=range==='1d'?[['P1D','PT1M'],['P1D','PT5M']]:[['P1W','PT15M'],['P1W','PT1H'],['P1W','P1D']];
 const errors=[];
 for(const [period,interval] of attempts){
  try{
   const url=`https://api.investing.com/api/financialdata/${PAIR}/historical/chart?period=${period}&interval=${interval}&pointscount=160`;
   const data=await request(url,'application/json');const points=normalize(data);
   const maxAge=range==='1d'?2*86400000:9*86400000;
   const recent=points.filter(p=>p.t>Date.now()-maxAge);
   if(recent.length>=2){return {statusCode:200,headers:HEAD,body:JSON.stringify({symbol:'1GOOG.MI',isin:'US02079K1079',currency:'EUR',points:recent,source:'Investing.com · Alphabet Classe C · Milano EUR',frequency:interval==='P1D'?'daily':'intraday',verifiedIdentity:'investing-milan-pair'})};}
   throw Error('Serie mancante o non recente');
  }catch(e){errors.push(String(e.message).slice(0,65));}
 }
 if(range==='5d'){
  try{
   const points=parseDaily(await request(PAGE,'text/html,application/xhtml+xml'));
   const recent=points.filter(p=>p.t>Date.now()-9*86400000);
   if(recent.length>=2)return {statusCode:200,headers:HEAD,body:JSON.stringify({symbol:'1GOOG.MI',isin:'US02079K1079',currency:'EUR',points:recent,source:'Investing.com · Alphabet Classe C · Milano EUR',frequency:'daily',verifiedIdentity:'investing-milan-page'})};
   errors.push('Storico giornaliero insufficiente');
  }catch(e){errors.push('Pagina Milano: '+String(e.message).slice(0,70));}
 }
 return {statusCode:503,headers:HEAD,body:JSON.stringify({error:'Storico Alphabet Milano non disponibile',detail:errors.slice(0,4).join(' · ')})};
};
