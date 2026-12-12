import React from 'react';import {createRoot} from 'react-dom/client';import {Canvas} from '@react-three/fiber';
import {createXRStore} from '@react-three/xr';
import {SpatialProvider,SpatialPanel,SpatialButton,SpatialGauge,XR,SpatialArPlacementRig} from '@0xtrou/cozy-ui/spatial';
import {SpatialPaper} from '../cozy-paper-spatial.jsx';
const M=new URLSearchParams(location.search).get('m')||'paper';document.documentElement.dataset.material=M;document.documentElement.dataset.palette='lotus';
const store=createXRStore({emulate:{type:'metaQuest3',syntheticEnvironment:false},offerSession:false});window.__xr=store;
const Scene=()=><group position={[0,1.4,-2.2]}>
 <SpatialPanel title="Hôm nay" subtitle="Squat 4 × 8" position={[0,0.15,0]} size={[2.4,1.6]} metrics={[{label:'Hiệp',value:'3/4'}]}/>
 <SpatialButton label="Bắt đầu tập" variant="primary" position={[-0.55,-0.95,0.05]} width={1}/>
 <SpatialButton label="Nhận thưởng" variant="reward" position={[0.65,-0.95,0.05]} width={1}/>
 <SpatialGauge label="Nhịp tim" value={128} min={60} max={200} unit="bpm" position={[1.85,0.25,0.05]} radius={0.5}/>
</group>;
createRoot(document.getElementById('root')).render(<SpatialProvider><Canvas camera={{position:[0,1.4,1.2],fov:60}} gl={{preserveDrawingBuffer:true}}>
 <XR store={store}><ambientLight intensity={1.1}/><directionalLight position={[2,3,4]} intensity={2.2}/>
 <SpatialArPlacementRig>{M==='paper'?<SpatialPaper><Scene/></SpatialPaper>:<Scene/>}</SpatialArPlacementRig></XR></Canvas></SpatialProvider>);
