// Finholdra 10.9.93 — Yahoo historical data proxy with faster futures fallback.
const RANGES = {
  '1d':['1d','5m'],'5d':['5d','15m'],'1mo':['1mo','1d'],
  '3mo':['3mo','1d'],'6mo':['6mo','1d'],'1y':['1y','1d'],
  'max':['10y','1wk']
};
function makeHeaders(){
  return {
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'public, max-age=180, stale-while-revalidate=300',
    'Access-Control-Allow-Origin':'*'
  };
}
async function fetchYahoo(url,symbol,currency,timeoutMs){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),timeoutMs);
  try{
    const resp=await fetch(url,{signal:controller.signal,headers:{'Accept':'application/json','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'}});
    if(!resp.ok)throw Error('HTTP '+resp.status);
    const data=await resp.json(),item=data?.chart?.result?.[0];
    if(!item||String(item.meta?.symbol||'').toUpperCase()!==symbol.toUpperCase())throw Error('Ticker storico incoerente');
    if(currency&&String(item.meta?.currency||'').toUpperCase()!==currency)throw Error('Valuta diversa dalla richiesta');
    if(!Array.isArray(item.timestamp)||!Array.isArray(item.indicators?.quote?.[0]?.close))throw Error('Serie non disponibile');
    const usable=item.timestamp.some((t,i)=>Number.isFinite(Number(t))&&Number(item.indicators.quote[0].close[i])>0);
    if(!usable)throw Error('Nessuna candela valida');
    return data;
  } finally { clearTimeout(timeout); }
}
exports.handler = async event => {
  const qp=event.queryStringParameters||{},symbol=String(qp.symbol||'').trim(),range=String(qp.range||'').trim(),currency=String(qp.currency||'').toUpperCase();
  const headers=makeHeaders();
  if(event.httpMethod!=='GET')return {statusCode:405,headers,body:JSON.stringify({error:'Method not allowed'})};
  if(!/^[A-Za-z0-9.^=\-]{1,24}$/.test(symbol)||!RANGES[range]||!/^(EUR|USD|GBP|CHF|CAD|JPY|AUD|SEK|NOK|DKK|HKD|CNY|BRL|INR)?$/.test(currency))return {statusCode:400,headers,body:JSON.stringify({error:'Richiesta non valida'})};
  const isFuture=/=F$/i.test(symbol);
  const [baseRange,baseInterval]=RANGES[range];
  const base='https://query1.finance.yahoo.com/v8/finance/chart/'+encodeURIComponent(symbol);
  const isAlphabet=String(symbol).toUpperCase()==='1GOOG.MI'&&currency==='EUR';
  const urls=isFuture&&range==='1d'
    ? [
        base+'?range=1d&interval=1m&includePrePost=true',
        base+'?range=2d&interval=1m&includePrePost=true',
        base+'?range=5d&interval=5m&includePrePost=true'
      ]
    : isAlphabet&&range==='1d'
    ? [
        base+'?range=1d&interval=5m&includePrePost=false',
        base.replace('query1.finance.yahoo.com','query2.finance.yahoo.com')+'?range=1d&interval=5m&includePrePost=false',
        base+'?range=5d&interval=5m&includePrePost=false',
        base.replace('query1.finance.yahoo.com','query2.finance.yahoo.com')+'?range=5d&interval=5m&includePrePost=false',
        base+'?range=5d&interval=15m&includePrePost=false',
        base.replace('query1.finance.yahoo.com','query2.finance.yahoo.com')+'?range=5d&interval=15m&includePrePost=false'
      ]
    : [base+'?range='+baseRange+'&interval='+baseInterval+'&includePrePost='+(isFuture?'true':'false')];
  if(isAlphabet&&range==='1d'){
    // Daily chart must contain REAL intraday bars from the correct Milan listing.
    // Query Yahoo's two chart hosts with short bounded timeouts. Never substitute
    // NASDAQ GOOG, USD conversion or a repeated last quote for an intraday graph.
    const outcomes=await Promise.allSettled(urls.map(url=>fetchYahoo(url,symbol,currency,4400)));
    const good=outcomes.filter(x=>x.status==='fulfilled').map(x=>x.value).filter(data=>{
      const r=data.chart.result[0],q=r.indicators.quote[0];
      return (r.timestamp||[]).filter((t,i)=>Number.isFinite(Number(t))&&q.close?.[i]!=null&&Number(q.close[i])>0).length>=2;
    });
    if(good.length){
      // Prefer the feed with the newest actual bar; if equal, the fuller series.
      good.sort((a,b)=>{
        const last=d=>Math.max(...d.chart.result[0].timestamp.filter(x=>Number.isFinite(Number(x))));
        return last(b)-last(a)||b.chart.result[0].timestamp.length-a.chart.result[0].timestamp.length;
      });
      return {statusCode:200,headers,body:JSON.stringify(good[0])};
    }
    const errors=outcomes.filter(x=>x.status==='rejected').map(x=>String(x.reason?.message||x.reason).slice(0,65));
    return {statusCode:502,headers,body:JSON.stringify({error:'Storico intraday GEM non disponibile',detail:errors.slice(0,3).join(' · ').slice(0,220),symbol,currency})};
  }
  const errors=[];
  for(const [idx,url] of urls.entries()){
    try{
      const data=await fetchYahoo(url,symbol,currency,idx===0?4200:5200);
      return {statusCode:200,headers,body:JSON.stringify(data)};
    }catch(e){errors.push(String(e.message||'errore').slice(0,80));}
  }
  return {statusCode:502,headers,body:JSON.stringify({error:'Fonte storica indisponibile',detail:errors.join(' · ').slice(0,220)})};
};
