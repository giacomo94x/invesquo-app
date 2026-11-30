// Prezzo ufficiale verificato di BTP Valore Insieme MOT, non prezzo ipotetico.
'use strict';
const {ok,fail,validIsin}=require('../lib/market-data');
const ISIN='IT0005735227';
function plaintext(html){return String(html||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ');}
function parse(html){
 const txt=plaintext(html);
 if(!txt.includes(ISIN)||!/Btp Valore Insieme Oc Oct31 Eur/i.test(txt)||!/Prezzo ufficiale/i.test(txt))throw Error('Scheda MOT e ISIN non corrispondenti');
 const priceMatch=txt.match(/Prezzo ufficiale\s*[:|]?\s*(\d{2,3}[,.]\d{1,6})/i);
 const dateMatch=txt.match(/Data Pr Ufficiale\s*[:|]?\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/i);
 if(!priceMatch||!dateMatch)throw Error('Prezzo ufficiale o data assenti');
 const price=Number(priceMatch[1].replace(',','.'));
 const yyyy=Number(dateMatch[3])<100?2000+Number(dateMatch[3]):Number(dateMatch[3]);
 const mm=Number(dateMatch[2]),dd=Number(dateMatch[1]);
 const date=new Date(Date.UTC(yyyy,mm-1,dd,12));
 if(date.getUTCFullYear()!==yyyy||date.getUTCMonth()!==mm-1||date.getUTCDate()!==dd)throw Error('Data ufficiale non valida');
 if(!(price>40&&price<170))throw Error('Prezzo MOT fuori intervallo plausibile');
 if(date.getTime()>Date.now()+86400000||Date.now()-date.getTime()>8*86400000)throw Error('Prezzo ufficiale datato: '+date.toISOString().slice(0,10));
 return {isin:ISIN,price,currency:'EUR',priceDate:date.toISOString().slice(0,10),priceType:'official-close',source:'Borsa Italiana · MOT · prezzo ufficiale',delayed:true};
}
exports.handler=async event=>{
 if(event.httpMethod&&event.httpMethod!=='GET')return fail('Metodo non consentito',405);
 const isin=String(event.queryStringParameters?.isin||'').toUpperCase();
 if(!validIsin(isin))return fail('ISIN non valido',400);
 if(isin!==ISIN)return fail('Recupero ufficiale non configurato per '+isin,503);
 const url='https://www.borsaitaliana.it/borsa/obbligazioni/mot/btp/scheda/'+ISIN+'-MOTX.html?lang=it';
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),8000);
 try{
  const r=await fetch(url,{signal:c.signal,headers:{'Accept':'text/html','User-Agent':'Mozilla/5.0 (compatible; Finholdra/1.0)'}});
  if(!r.ok)throw Error('Fonte MOT HTTP '+r.status);
  return ok(parse(await r.text()));
 }catch(e){return fail('Quotazione MOT non verificabile: '+String(e.message).slice(0,120),503)}
 finally{clearTimeout(timer)}
};
