// Standalone analytic reference matrix; not native 3D renderer or CCE.
const MODES=Object.freeze({"1d-line":[1,0,0],"2d-side":[.8,-.6,0],"2d-top-down":[.6,.8,0],"2d-grid":[0,1,0],"2d-isometric-world":[-.6,.8,0],"2.5d-plane":[.6,0,.8],"3d-spatial":[2/3,1/3,2/3],"3d-vertical":[0,1,0]});
function dimensionalObserve(f,v){
 const p=v.map(x=>x*f.distance),d=Math.hypot(...p),dot=p.reduce((a,x,i)=>a+x*v[i]*(f.facing?1:-1),0);
 const pos=f.wall?d/2:-3000,blocked=pos+5>0&&pos-5<d;
 return observe({...f,distance:d,facing:dot>0,wall:blocked});
}
function matrix(){
 return Object.entries(MODES).flatMap(([mode,v])=>CASES.cases.map(c=>{
  const observed=dimensionalObserve(c.input,v);
  return {mode,id:c.id,observed,passed:CASES.channels.every(k=>observed[k]===c.expected[k])};
 }));
}
if(typeof module!=="undefined")module.exports={matrix,MODES};
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 $("matrix").onclick=()=>{const results=matrix();const counts=Object.keys(MODES).map(mode=>[mode,results.filter(r=>r.mode===mode&&r.passed).length]);$("matrix-status").textContent=counts.map(([m,n])=>m+": "+n+"/16").join(" · ");let a=document.createElement("a");let url=URL.createObjectURL(new Blob([JSON.stringify({schema:"metatropolous-dimensional-qa-v1",engine:"browser-analytic-reference",results},null,2)],{type:"application/json"}));a.href=url;a.download="dimensional-qa.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
}
