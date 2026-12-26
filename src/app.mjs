import {schedule,dueCards,activity,streak,searchCards,dayKey} from "./model.mjs";
import {seed} from "./seed.mjs";
const $=id=>document.getElementById(id),key="recall-studio-v1";
let data=seed(),page="overview",revealed=false,current=null,query="",deck="All";
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.cards)&&Array.isArray(saved.log))data=saved;}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data));}catch{$("crumb").textContent="Storage unavailable";}}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function button(txt,cls,fn){const b=el("button",cls,txt);b.onclick=fn;return b;}
function go(p){page=p;revealed=false;current=null;document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("selected",b.dataset.page===p));$("crumb").textContent="Workspace / "+({overview:"Overview",review:"Study session",library:"Card library",insights:"Insights"}[p]);render();}
document.querySelectorAll("#nav button").forEach(b=>b.onclick=()=>go(b.dataset.page));
function heading(k,title,sub){const h=el("div","heading");h.append(el("div","kicker",k),el("h1","",title),el("p","muted",sub));return h;}
function panel(title,sub){const p=el("section","panel");p.append(el("h2","",title),el("p","muted",sub));return p;}
function chart(days){
  const wrap=el("div","chart"),max=Math.max(1,...days.map(d=>d.count));
  for(const d of days){const col=el("div","column");col.append(el("span","number",d.count));const track=el("div","chart-track"),bar=el("div","chart-bar");bar.style.height=(d.count/max*100)+"%";track.append(bar);col.append(track,el("span","day",d.label));wrap.append(col);}return wrap;
}
function overview(root){
  const due=dueCards(data.cards).length,today=data.log.filter(r=>dayKey(r.time)===dayKey(Date.now())).length;
  root.append(heading("LEARNING WORKSPACE","Your study dashboard","A clearer view of your learning rhythm."));
  const hero=el("section","hero"),copy=el("div","hero-copy");
  copy.append(el("div","hero-tag","DAILY PRACTICE"),el("h2","",due?due+" cards ready to review":"You're all caught up"),el("p","","Build lasting recall with short, focused study sessions."),button(due?"Start studying →":"Explore library","light",()=>go(due?"review":"library")));
  const art=el("div","orbit");art.append(el("div","ring r1"),el("div","ring r2"),el("div","ring r3"),el("div","orb-core","✳"),el("div","orb-dot"));
  hero.append(copy,art);root.append(hero);
  const stats=el("div","stats");
  for(const [icon,label,value,note] of [["▤","Total cards",data.cards.length,"Across "+new Set(data.cards.map(c=>c.deck)).size+" decks"],["◈","Study streak",streak(data.log)+" days","Consecutive study days"],["✓","Reviewed today",today,"Your daily activity"]]){
    const c=el("article","stat");c.append(el("div","stat-icon",icon),el("div","stat-label",label),el("strong","",value),el("small","muted",note));stats.append(c);
  }root.append(stats);
  const grid=el("div","lower-grid"),activityPanel=panel("Study activity","Reviews over the last 7 days");activityPanel.append(chart(activity(data.log)));grid.append(activityPanel);
  const decks=panel("Your decks","Cards organized by subject");
  for(const name of [...new Set(data.cards.map(c=>c.deck))].sort()){
    const row=el("div","deck-row"),n=data.cards.filter(c=>c.deck===name).length;
    row.append(el("span","deck-icon","▤"),el("b","",name),el("span","muted",n+" cards"));decks.append(row);
  }grid.append(decks);root.append(grid);
}
function review(root){
  root.append(heading("FOCUSED PRACTICE","Study session","Recall the answer before revealing it."));
  const queue=dueCards(data.cards);
  if(!queue.length){const p=panel("Session complete","No cards are due right now. Return later for your next review.");p.append(button("Back to overview","primary",()=>go("overview")));root.append(p);return;}
  if(!current||!queue.some(c=>c.id===current.id))current=queue[0];
  const card=el("section","study-card");card.append(el("div","kicker",current.deck.toUpperCase()+" · "+queue.length+" DUE"),el("h2","question",current.front));
  if(revealed){card.append(el("div","answer",current.back),el("p","muted","How well did you remember?"));
    const actions=el("div","ratings");
    for(const [rating,note] of [["Again","10 min"],["Hard","≥ 1 day"],["Good","≥ 3 days"],["Easy","≥ 7 days"]]){
      actions.append(button(rating+" · "+note,"rate "+rating,()=>{
        const now=Date.now(),updated=schedule(current,rating,now);
        data.cards=data.cards.map(c=>c.id===current.id?updated:c);data.log.push({time:now,rating,cardId:current.id});save();current=null;revealed=false;render();
      }));
    }card.append(actions);
  }else card.append(button("Reveal answer","primary",()=>{revealed=true;render();}));
  root.append(card);
}
function library(root){
  const head=el("div","page-head");head.append(heading("YOUR COLLECTION","Card library","Browse and manage your flashcards."),button("+ New card","primary",()=>$("editor").showModal()));root.append(head);
  const controls=el("div","controls"),search=el("input");search.placeholder="Search cards…";search.value=query;search.setAttribute("aria-label","Search cards");
  const select=el("select");select.setAttribute("aria-label","Filter by deck");
  for(const name of ["All",...new Set(data.cards.map(c=>c.deck))])select.add(new Option(name,name));
  select.value=deck;controls.append(search,select);root.append(controls);
  const list=el("div","card-list");root.append(list);
  function draw(){list.replaceChildren();const found=searchCards(data.cards,query,deck);
    if(!found.length)list.append(el("p","muted","No matching cards."));
    for(const c of found){const item=el("article","library-card");item.append(el("div","kicker",c.deck.toUpperCase()),el("h2","",c.front),el("p","muted",c.back),el("small","muted","Reviews: "+c.reviews+" · "+(c.due<=Date.now()?"Due now":"Due "+new Date(c.due).toLocaleDateString())));list.append(item);}
  }
  search.oninput=()=>{query=search.value;draw();};select.onchange=()=>{deck=select.value;draw();};draw();
}
function insights(root){
  root.append(heading("LEARNING ANALYTICS","Insights","Review your recent study patterns."));
  const stats=el("div","stats");for(const [label,n] of [["Total reviews",data.log.length],["Current streak",streak(data.log)+" days"],["Cards studied",data.cards.filter(c=>c.reviews>0).length]]){
    const s=el("article","stat");s.append(el("div","stat-label",label),el("strong","",n));stats.append(s);
  }root.append(stats);
  const p=panel("Review history","Daily reviews over the last 14 days");p.append(chart(activity(data.log,Date.now(),14)));root.append(p);
  const r=panel("Review ratings","All recorded sessions");
  for(const name of ["Again","Hard","Good","Easy"]){const row=el("div","deck-row");row.append(el("b","",name),el("span","muted",data.log.filter(l=>l.rating===name).length));r.append(row);}root.append(r);
}
function render(){const root=$("content");root.replaceChildren();({overview,review,library,insights}[page])(root);}
$("cancel").onclick=()=>$("editor").close();
$("card-form").onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),front=f.get("front").trim(),back=f.get("back").trim(),name=f.get("deck").trim();
  if(!front||!back||!name)return;
  data.cards.push({id:crypto.randomUUID(),deck:name,front,back,due:Date.now(),interval:0,reviews:0});save();e.target.reset();$("editor").close();deck="All";query="";go("library");
};
render();
