import test from "node:test";
import assert from "node:assert/strict";
import {DAY,schedule,dueCards,activity,streak,searchCards} from "../src/model.mjs";
import {seed} from "../src/seed.mjs";
const now=new Date(2026,11,25,12).getTime();
test("ratings schedule review intervals without mutating the card",()=>{
  const card={interval:0,reviews:0};
  for(const [rating,delay] of [["Again",600000],["Hard",DAY],["Good",3*DAY],["Easy",7*DAY]]){
    const result=schedule(card,rating,now);assert.equal(result.due,now+delay);assert.equal(result.reviews,1);
  }
  assert.equal(card.reviews,0);assert.throws(()=>schedule(card,"Unknown",now));
});
test("subsequent reviews grow intervals",()=>assert.equal(schedule({interval:10,reviews:2},"Good",now).interval,22));
test("due queue is ordered and excludes future cards",()=>{
  const cards=[{due:now+1},{due:now},{due:now-1}];assert.deepEqual(dueCards(cards,now),[cards[2],cards[1]]);
});
test("activity and streak use local calendar days",()=>{
  const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
  const log=[{time:now},{time:now},{time:yesterday.getTime()}];
  assert.equal(streak(log,now),2);assert.deepEqual(activity(log,now,2).map(d=>d.count),[1,2]);
  assert.equal(streak([],now),0);
});
test("library search combines deck and text",()=>{
  const {cards}=seed(now);assert.equal(dueCards(cards,now).length,4);
  assert.equal(searchCards(cards,"closure","JavaScript").length,1);
  assert.equal(searchCards(cards,"closure","Python").length,0);
});
