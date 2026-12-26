import {DAY,dayKey} from "./model.mjs";
export function seed(now=Date.now()){
  const entries=[
    ["JavaScript","What is a closure?","A function that retains access to its lexical environment after the outer function has returned."],
    ["JavaScript","How does const differ from let?","Both are block-scoped. A const binding cannot be reassigned."],
    ["System design","What is a load balancer?","A component that distributes incoming traffic across multiple services."],
    ["Python","What is a list comprehension?","A concise syntax for constructing a list from an iterable, optionally with a filter."],
    ["JavaScript","What does Promise.all return?","A promise that fulfills with the results of all inputs, or rejects when an input rejects."],
    ["System design","What is horizontal scaling?","Adding more instances to distribute workload."],
    ["Python","What is a generator?","An iterator that produces values lazily, commonly using yield."],
    ["System design","What is caching?","Storing frequently used results so later requests can be served faster."],
    ["JavaScript","What is event delegation?","Handling events on a common ancestor using event bubbling."],
    ["Python","What does enumerate do?","It yields index and value pairs from an iterable."]
  ];
  const cards=entries.map(([deck,front,back],i)=>({id:"seed-"+i,deck,front,back,interval:i<4?0:3,due:now+(i<4?-3600000:DAY*(i-3)),reviews:i<4?0:2}));
  const log=[];
  for(let i=1;i<=5;i++){
    const d=new Date(now);d.setDate(d.getDate()-i);
    for(let j=0;j<[0,5,8,4,7,3][i];j++)log.push({time:d.getTime(),rating:"Good",cardId:"seed-"+(j%10)});
  }
  return {cards,log};
}
