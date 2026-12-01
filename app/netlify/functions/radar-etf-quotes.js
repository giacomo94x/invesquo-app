// Finholdra 10.9.111 — quick verified ETF Milano batch for Finn Radar.
'use strict';
const SYMBOLS=['VWCE','SWDA','EUNL','CSSPX','CSPX','VUAA','SPY5','SXR8','EIMI','IEMA','XDEV','RBOT','XEON','C3M','CSH2','AGGH','VAGF','EUNA','IUSN','WSML','MEUD','IMEU','XDEQ','IWDA','SMEA','XDEM','XESC','IWMO','EMIM','WGLD'].map(s=>s+'.MI');
let cache={at:0,rows:[]};
async function getQuote(symbol){
  const ctrl=new AbortController();const timeout=setTimeout(()=>ctrl.abort(),2800);
  try{
    const url='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(symbol)+'?range=5d&interval=1d';
    const res=await fetch(url,{signal:ctrl.signal,headers:{'Accept':'application/json','User-Agent':'Mozilla/5.0 (Finholdra Radar)'}});
    if(!res.ok)return null;
    const item=(await res.json())?.chart?.result?.[0],m=item?.meta;
    if(!m||String(m.symbol||'').toUpperCase()!==symbol||m.currency!=='EUR'||m.instrumentType&&m.instrumentType!=='ETF'&&m.instrumentType!=='MUTUALFUND')return null;
    const quote=item.indicators?.quote?.[0]||{},ts=item.timestamp||[];
    const close=ts.map((t,i)=>({t,p:quote.close?.[i]})).filter(q=>Number.isFinite(q.t)&&Number.isFinite(q.p)&&q.p>0);
    if(!close.length||Date.now()/1000-close.at(-1).t>8*86400)return null;
    const price=Number(m.regularMarketPrice)||close.at(-1).p;
    if(!Number.isFinite(price)||price<=0)return null;
    const prev=close.at(-2)?.p||m.chartPreviousClose||m.previousClose;
    return {symbol,currency:'EUR',quoteType:'ETF',shortName:String(m.shortName||m.longName||symbol).slice(0,100),regularMarketPrice:price,regularMarketVolume:Number.isFinite(m.regularMarketVolume)?m.regularMarketVolume:null,regularMarketChangePercent:Number.isFinite(prev)&&prev>0?(price/prev-1)*100:null,regularMarketTime:Number.isFinite(m.regularMarketTime)?m.regularMarketTime:close.at(-1).t};
  }catch{return null;}finally{clearTimeout(timeout);}
}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return {statusCode:405,body:'Method not allowed'};
 if(Date.now()-cache.at<45000&&cache.rows.length>=4)return {statusCode:200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public,max-age=20'},body:JSON.stringify({rows:cache.rows,source:'Yahoo Finance · Milano · EUR',cached:true})};
 let idx=0;const out=[];
 await Promise.all(Array.from({length:12},async()=>{while(idx<SYMBOLS.length){const symbol=SYMBOLS[idx++];const q=await getQuote(symbol);if(q)out.push(q);}}));
 if(out.length)cache={at:Date.now(),rows:out};
 return {statusCode:200,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public,max-age=20'},body:JSON.stringify({rows:out,source:'Yahoo Finance · Milano · EUR',sample:true})};
};
