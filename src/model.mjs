export const DAY=86400000;
export function schedule(card, rating, now=Date.now()){
  if(!["Again","Hard","Good","Easy"].includes(rating)) throw new Error("Unknown rating");
  const previous=card.interval||0;
  const interval=rating==="Again"?0:rating==="Hard"?Math.max(1,Math.round(previous*1.2)):
    rating==="Good"?Math.max(3,Math.round(previous*2.2)):Math.max(7,Math.round(previous*3));
  const due=now+(rating==="Again"?600000:interval*DAY);
  return {...card,interval,due,reviews:(card.reviews||0)+1,lastReviewed:now};
}
export function dueCards(cards,now=Date.now()){return cards.filter(c=>c.due<=now).sort((a,b)=>a.due-b.due);}
export function dayKey(time){const d=new Date(time);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
export function activity(log,now=Date.now(),days=7){
  const end=new Date(now);end.setHours(12,0,0,0);
  return Array.from({length:days},(_,i)=>{
    const d=new Date(end);d.setDate(d.getDate()-(days-1-i));
    return {date:dayKey(d),label:d.toLocaleDateString("en",{weekday:"short"}),count:log.filter(r=>dayKey(r.time)===dayKey(d)).length};
  });
}
export function streak(log,now=Date.now()){
  const dates=new Set(log.map(r=>dayKey(r.time)));
  const d=new Date(now);d.setHours(12,0,0,0);
  if(!dates.has(dayKey(d)))d.setDate(d.getDate()-1);
  let n=0;while(dates.has(dayKey(d))){n++;d.setDate(d.getDate()-1);}return n;
}
export function searchCards(cards,query="",deck="All"){
  const q=query.toLowerCase().trim();
  return cards.filter(c=>(deck==="All"||c.deck===deck)&&(!q||[c.front,c.back,c.deck].some(s=>s.toLowerCase().includes(q))));
}
