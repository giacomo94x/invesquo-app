// Finholdra 10.9.97 — Alphabet Classe C, GEM Milano, EUR (1GOOG.MI).
// Yahoo sometimes returns stale meta.regularMarketPrice/Time while actual chart
// candles are newer. Use the newest verified real observation, never stale metadata.
'use strict';
const {ok,fail}=require('../lib/market-data');
const SYMBOL='1GOOG.MI',ISIN='US02079K1079';
async function chart(range,interval){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6500);
 try{
  const url='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(SYMBOL)+'?range='+range+'&interval='+interval+'&includePrePost=false';
  const response=await fetch(url,{signal:controller.signal,headers:{'Accept':'application/json','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'}});
  if(!response.ok)throw Error('Yahoo HTTP '+response.status);
  const d=await response.json(),r=d?.chart?.result?.[0],m=r?.meta;
  if(!m||String(m.symbol||'').toUpperCase()!==SYMBOL||String(m.currency||'').toUpperCase()!=='EUR')throw Error('Identità GEM Milano / EUR non verificata');
  const dates=r.timestamp||[],quotes=r.indicators?.quote?.[0]?.close||[];
  const records=dates.map((t,i)=>({t:Number(t),price:Number(quotes[i])})).filter(x=>Number.isFinite(x.t)&&x.t>0&&Number.isFinite(x.price)&&x.price>0&&x.t*1000<=Date.now()+3600000);
  records.sort((a,b)=>a.t-b.t);
  // The Yahoo daily candle timestamp may mark the market opening, not its close.
  const latest=records.at(-1),metaPrice=Number(m.regularMarketPrice),metaTime=Number(m.regularMarketTime);
  const metaValid=Number.isFinite(metaTime)&&metaTime>0&&Number.isFinite(metaPrice)&&metaPrice>0&&metaTime*1000<=Date.now()+3600000;
  const observation=latest&&(!metaValid||latest.t>=metaTime-3600)?{...latest,kind:'candela'}:metaValid?{t:metaTime,price:metaPrice,kind:'quotazione'}:latest?{...latest,kind:'candela'}:null;
  if(!observation||Date.now()-observation.t*1000>7*86400000)throw Error('Nessuna quotazione verificabile negli ultimi 7 giorni');
  return {...observation,records:records.length,range,interval};
 }finally{clearTimeout(timeout)}
}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return fail('Metodo non consentito',405);
 const errors=[];
 for(const [range,interval] of [['1d','5m'],['5d','15m'],['5d','1d'],['1mo','1d']]){
  try{
   const q=await chart(range,interval);
   return ok({symbol:'1GOOG',isin:ISIN,price:q.price,asOf:new Date(q.t*1000).toISOString(),currency:'EUR',delayed:true,
    source:'Yahoo Finance · Alphabet Classe C · GEM Milano · '+(q.kind==='candela'?'ultima candela disponibile':'ultima quotazione')});
  }catch(e){errors.push(String(e.message||e).slice(0,90))}
 }
 return fail('Alphabet Milano non disponibile: '+errors.join(' | ').slice(0,240));
};
