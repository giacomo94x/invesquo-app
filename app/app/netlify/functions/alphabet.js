// Quotazione verificata Alphabet Classe C, Borsa Italiana GEM, in EUR.
// Usa soltanto 1GOOG.MI: GOOG USA o 1GOOGL.MI sono strumenti differenti.
'use strict';
const {ok,fail}=require('../lib/market-data');
const SYMBOL='1GOOG.MI', ISIN='US02079K1079';
const SOURCES=['query1.finance.yahoo.com','query2.finance.yahoo.com'];
async function get(host,range,interval){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
  const url=`https://${host}/v8/finance/chart/${encodeURIComponent(SYMBOL)}?range=${range}&interval=${interval}&includePrePost=false`;
  const res=await fetch(url,{signal:controller.signal,headers:{'Accept':'application/json','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'}});
  if(!res.ok)throw Error('Yahoo HTTP '+res.status);
  const payload=await res.json(),r=payload?.chart?.result?.[0],m=r?.meta;
  if(String(m?.symbol||'').toUpperCase()!==SYMBOL || String(m?.currency||'').toUpperCase()!=='EUR')throw Error('Identità o valuta non corrispondenti');
  const times=Array.isArray(r?.timestamp)?r.timestamp:[];
  const closes=r?.indicators?.quote?.[0]?.close||[];
  const lastCandles=times.map((ts,i)=>({ts:Number(ts),price:Number(closes[i])})).filter(x=>x.ts>0&&x.price>0);
  let value=Number(m.regularMarketPrice),ts=Number(m.regularMarketTime);
  const candle=lastCandles.at(-1);
  if(!(value>0&&ts>0&&Number.isFinite(ts)) && candle){value=candle.price;ts=candle.ts;}
  // When metadata is delayed relative to the latest *verified* candle, prefer the latter.
  if(candle&&candle.ts>ts+60){value=candle.price;ts=candle.ts;}
  if(!(value>0&&ts>0)||ts*1000>Date.now()+3600000||Date.now()-ts*1000>8*86400000)throw Error('Prezzo non verificabile o troppo vecchio');
  return {symbol:'1GOOG',isin:ISIN,price:value,asOf:new Date(ts*1000).toISOString(),currency:'EUR',delayed:true,source:'Yahoo Finance · Alphabet Classe C Milano (EUR) · differita'};
 }finally{clearTimeout(timer)}
}
exports.handler=async event=>{
 if(event.httpMethod && event.httpMethod!=='GET')return fail('Metodo non consentito',405);
 const errors=[];
 for(const host of SOURCES){
  for(const [range,interval] of [['5d','1d'],['1mo','1d']]){
   try{return ok(await get(host,range,interval));}catch(e){errors.push(String(e.message||e));}
  }
 }
 return fail('Alphabet Milano non disponibile: '+errors.slice(-2).join(' · ').slice(0,160),503);
};
