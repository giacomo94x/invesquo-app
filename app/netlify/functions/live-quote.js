// Market quotes: unchanged market unit and verified Yahoo symbol, no fabrication.
'use strict';
const {ok,fail,cleanSymbol,validSymbol,yahooChart,lastQuote}=require('../lib/market-data');
exports.handler=async event=>{
 if(event.httpMethod && event.httpMethod!=='GET')return fail('Metodo non consentito',405);
 const q=event.queryStringParameters||{},symbol=cleanSymbol(q.symbol),currency=String(q.currency||'').toUpperCase();
 if(!validSymbol(symbol)||currency&&!/^[A-Z]{3}$/.test(currency))return fail('Ticker/valuta non validi',400);
 try{const r=await yahooChart(symbol,'1d','1m').catch(()=>yahooChart(symbol,'5d','1d')),metaItem=lastQuote(r);
  const times=r.timestamp||[],candles=r.indicators?.quote?.[0]?.close||[];
  const recent=times.map((ts,i)=>({t:Number(ts)*1000,p:Number(candles[i])}))
    .filter(x=>Number.isFinite(x.t)&&x.t>0&&x.t<=Date.now()+15000&&Number.isFinite(x.p)&&x.p>0)
    .sort((a,b)=>a.t-b.t).at(-1);
  const metaAt=Date.parse(metaItem.asOf);
  const useCandle=recent&&recent.t>metaAt+1000;
  const item=useCandle?{...metaItem,price:recent.p,asOf:new Date(recent.t).toISOString(),source:'Yahoo Finance · ultimo prezzo intraday disponibile'}:metaItem;
  if(currency&&item.currency!==currency)return fail('Valuta fonte diversa dalla valuta richiesta',422);
  return {...ok({symbol:String(r.meta.symbol),...item}),headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, max-age=0'}};
 }catch(e){return fail('Quotazione non disponibile: '+String(e.message).slice(0,120))}
};
