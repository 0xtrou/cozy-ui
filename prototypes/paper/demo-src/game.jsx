import React from 'react';import {createRoot} from 'react-dom/client';
import {CurrencyBar,Inventory,QuestLog,DailyReward,OrderBoard,GrowthTimer,Button,Badge} from '@0xtrou/cozy-ui';
const now=Date.now();
const E=(c)=><span style={{fontSize:'1.5em'}}>{c}</span>;
const items=[{id:'a',name:'Tạ đơn 5kg',icon:E('🏋️'),quantity:2,rarity:'rare',category:'gear'},{id:'b',name:'Chai nước',icon:E('🧴'),quantity:5,rarity:'common'},{id:'c',name:'Dây nhảy',icon:E('🪢'),rarity:'uncommon'},{id:'d',name:'Whey',icon:E('🥤'),quantity:3,rarity:'epic'},null,{id:'e',name:'Huy hiệu',icon:E('🏅'),rarity:'legendary'},null,null];
const cur={coin:{label:'Xu',icon:E('🪙')},gem:{label:'Kim cương',icon:E('💎')}};
const quests=[{id:'q1',title:'Tập squat 4×8',description:'Hoàn thành giáo án chân.',category:'Hôm nay',status:'active',objectives:[{id:'o',label:'Hiệp squat',current:3,target:4}],rewards:[{currency:'coin',amount:120}]},
{id:'q2',title:'Uống đủ nước',status:'complete',category:'Hôm nay',objectives:[{id:'o',label:'Ly nước',current:8,target:8}],rewards:[{currency:'gem',amount:5}]}];
const days=Array.from({length:7},(_,i)=>({day:i+1,reward:{currency:i===6?'gem':'coin',amount:(i+1)*20},big:i===6}));
const orders=[{id:'o1',customer:{name:'Lan'},items:[{id:'b',name:'Chai nước',icon:E('🧴'),qty:2}],reward:{currencies:{coin:80}},endsAt:now+3600e3}];
function Board({material}){return <div className="col" data-material={material}><h2>{material}</h2>
 <div style={{display:'grid',gap:16}}>
 <CurrencyBar wallet={{coin:1280,gem:42}} currencies={cur} show={['coin','gem']} addable={['gem']}/>
 <Inventory items={items} slots={8} columns={4} defaultSelected={0} title="Túi đồ" currencies={cur}/>
 <QuestLog quests={quests} currencies={cur}/>
 <DailyReward days={days} claimedDays={[1,2]} currentDay={3} canClaim currencies={cur} columns={7}/>
 <OrderBoard orders={orders} have={{b:3}} currencies={cur}/>
 <div style={{display:'flex',gap:16,alignItems:'center'}}><GrowthTimer startedAt={now-40e3} endsAt={now+60e3} variant="bar" label="Nấu bữa ăn"/><GrowthTimer startedAt={now-40e3} endsAt={now+60e3} variant="ring"/></div>
 </div></div>}
createRoot(document.getElementById('root')).render(<div className="wrap2"><Board material="plastic"/><Board material="paper"/></div>);
