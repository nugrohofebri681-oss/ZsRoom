import fs from 'node:fs';
const p=new URL('./', import.meta.url);
const src=fs.readFileSync(new URL('stop-plan.js',p));
const {planStop,validateStops}=await import('data:text/javascript;base64,'+src.toString('base64'));
const g=JSON.parse(fs.readFileSync(new URL('geometry.json',p)));
const tests=validateStops(g);const bad=[];
const speeds=[110,165];
const count=100;
const dense=[];
for(const speed of speeds)for(let phase=0;phase<12;phase++)for(let i=0;i<count;i++){
 const result=planStop(g,phase,i/count,speed);
 if(!result)bad.push({speed,phase,fraction:i/count});
 else dense.push(result);
}
function round(value){return Math.round(value*1000)/1000;}
const summary=speeds.map(speed=>{
 const x=tests.filter(t=>t.speed===speed),good=x.filter(t=>!t.fail);
 const checks=dense.filter(t=>t.speed===speed);
 return {speed,passed:good.length,checks:x.length,densePassed:checks.length,denseChecks:count*12,maxTravel:round(Math.max(...checks.map(t=>t.travel))),maxVisiblePop:round(Math.max(...checks.map(t=>t.visiblePop))),maxTimeToIdle:round(Math.max(...checks.map(t=>t.idleSec)))};
});
console.log(summary,bad);fs.writeFileSync(new URL('all-phases.json',p),JSON.stringify({summary,denseMisses:bad,tests},null,2)+'\n');
if(bad.length)process.exitCode=1;
