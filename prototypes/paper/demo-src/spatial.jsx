import React from 'react';import {createRoot} from 'react-dom/client';import {Canvas} from '@react-three/fiber';
import {SpatialProvider,SpatialA11yMirror,SpatialPanel,SpatialButton,SpatialGauge,SpatialSwitch} from '@0xtrou/cozy-ui/spatial';
import {SpatialPaper} from '../cozy-paper-spatial.jsx';
const q=new URLSearchParams(location.search);const m=q.get('m')||'plastic';document.documentElement.dataset.material=m;document.documentElement.dataset.palette=q.get('p')||'lotus';
const Scene=()=><>
 <SpatialPanel title="Hôm nay" subtitle="Squat 4 × 8" position={[0,0.15,0]} size={[2.4,1.6]} metrics={[{label:'Hiệp',value:'3/4'},{label:'Tạ',value:'60 kg',tone:'success'}]}/>
 <SpatialButton label="Bắt đầu tập" variant="primary" position={[-0.55,-0.95,0.05]} width={1}/>
 <SpatialButton label="Nhận thưởng" variant="reward" position={[0.65,-0.95,0.05]} width={1}/>
 <SpatialGauge label="Nhịp tim" value={128} min={60} max={200} unit="bpm" position={[1.85,0.25,0.05]} radius={0.5}/>
 <SpatialSwitch label="Âm thanh" defaultChecked position={[-1.85,0.25,0.05]}/>
</>;
const rv=q.get('rv');const wrap=(c)=>m==='paper'?<SpatialPaper progress={rv===null?undefined:+rv}>{c}</SpatialPaper>:c;
createRoot(document.getElementById('root')).render(<SpatialProvider><Canvas camera={{position:JSON.parse(q.get('cam')||'[0,0,4.6]'),fov:40}} dpr={2} gl={{preserveDrawingBuffer:true,antialias:true}}>
 <ambientLight intensity={1.1}/><directionalLight position={[2,3,4]} intensity={2.2}/>
 {wrap(<Scene/>)}</Canvas><SpatialA11yMirror/></SpatialProvider>);
