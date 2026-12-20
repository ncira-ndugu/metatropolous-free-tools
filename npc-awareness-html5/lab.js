// Original independent reference model; no commercial engine code or telemetry.
// A single evaluation produces both the legacy observation and its causal explanation.
function evaluateEvidence(f) {
  const observed = Object.fromEntries(CASES.channels.map(k=>[k,"unknown"]));
  const reasons = {};
  const set = (k,value,reason)=>{observed[k]=value;reasons[k]=reason;};
  const fmt=n=>Number(n.toFixed(3)).toString();
  if(!f.authorized){
    for(const k of CASES.channels)set(k,"unknown","Evidence access denied; no authorized conclusion.");
    return {observed,reasons};
  }
  set("awareness",f.mission_done?"yes":"no",f.mission_done
    ?"The authorized mission-completion state is recorded as complete. This is separate from perception."
    :"No mission completion is recorded. Detecting or touching the source does not complete the mission.");
  if(!f.available){
    for(const k of CASES.channels.filter(k=>k!=="awareness"))set(k,"unknown","Source unavailable; current sensory evidence cannot be evaluated.");
    return {observed,reasons};
  }
  const d=f.distance,contact=d<=20;
  const sightBlocks=[];
  if(d>240)sightBlocks.push("distance "+fmt(d)+" exceeds sight range 240");
  if(!f.facing)sightBlocks.push("Scout faces away");
  if(f.light<.25)sightBlocks.push("light "+fmt(f.light)+" is below 0.25");
  if(f.wall)sightBlocks.push("wall blocks line of sight");
  set("sight",sightBlocks.length?"no":"yes",sightBlocks.length
    ?sightBlocks.join("; ")+"."
    :"Within sight range (240), facing source, enough light and no wall.");
  set("sound",f.emission>0?"yes":"no",f.emission>0
    ?"Source emits sound (strength "+fmt(f.emission)+"); emission alone does not establish hearing."
    :"Source emission is zero or below; no sound is emitted.");
  if(!f.hear_allowed)set("hearing","unknown","Hearing evidence access denied, even if the source emits sound.");
  else {
    const strength=f.emission/(1+d/60)*(f.wall?.2:1);
    const hears=strength>=.30;
    set("hearing",hears?"yes":"no","Modeled signal "+fmt(strength)+(hears?" meets":" is below")+" hearing threshold 0.30"+(f.wall?"; wall attenuates the signal":"")+".");
  }
  const odor=f.odor/(1+d/65)*(f.downwind?1:.2)*(f.wall?.2:1),smells=odor>=.25;
  set("smell",smells?"yes":"no","Modeled odor "+fmt(odor)+(smells?" meets":" is below")+" smell threshold 0.25"+(!f.downwind?"; upwind attenuation":"")+(f.wall?"; wall attenuation":"")+".");
  set("touch",contact?"yes":"no","Distance "+fmt(d)+(contact?" is within":" exceeds")+" modeled contact range 20.");
  const sampleBlocks=[];
  if(!contact)sampleBlocks.push("no current contact");
  if(!f.sampled)sampleBlocks.push("no authorized sample");
  if(f.sample_actor!=="Scout")sampleBlocks.push("sample belongs to another actor");
  if(f.sample_revision!==f.material_revision)sampleBlocks.push("sample revision is stale");
  set("taste",sampleBlocks.length?"unknown":"sweet",sampleBlocks.length
    ?sampleBlocks.join("; ")+". Taste remains unknown, not false."
    :"Current contact and authorized Scout sample match the material revision; modeled taste is sweet.");
  return {observed,reasons};
}
function observe(f){return evaluateEvidence(f).observed;}
function runCase(c){const observed=observe(c.input);return {id:c.id,observed,passed:CASES.channels.every(k=>observed[k]===c.expected[k])};}
if(typeof module!=="undefined")module.exports={observe,runCase,evaluateEvidence};
if(typeof document!=="undefined"){
const $=id=>document.getElementById(id),sel=$("scenario"),canvas=$("arena"),ctx=canvas.getContext("2d");
let state={},results=[],custom=false;
const names={sight:"Sight",sound:"Sound emitted",hearing:"Hearing",touch:"Touch",smell:"Smell",taste:"Taste",awareness:"Mission goal achieved"};
const flags=["wall","facing","light","emission","downwind","sampled","authorized","available","mission_done"];
for(const c of CASES.cases){const op=document.createElement("option");op.value=c.id;op.textContent=c.name;sel.append(op);}
const selected=()=>CASES.cases.find(c=>c.id===sel.value);
function updateControls(){ $("distance").value=state.distance;$("dist").textContent=state.distance;for(const k of flags)$(k).checked=!!state[k]&&(k!=="light"||state.light>=.25); }
function clearSuite(){results=[];$("summary").textContent="Live observation — run the selected fixture to score it.";$("results").textContent="No result for the current selection yet.";$("download").disabled=true;}
function load(){state={...selected().input};custom=false;clearSuite();updateControls();display();}
function line(x,y,a,b,color,width=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
function label(t,x,y,color="#dbe9ee"){ctx.fillStyle=color;ctx.font="bold 14px system-ui";ctx.fillText(t,x,y);}
const modeSelect=$("layout-mode"),orbit=$("orbit");
const descriptions={
 "1d-line":"Only one world axis: contact and obstruction occur along a line.",
 "2d-side":"Side view: the source is above and ahead on a two-axis plane.",
 "2d-top-down":"Overhead view: direction and obstacles on the ground plane.",
 "2d-grid":"Cardinal-axis geometry on a grid; not turn-based movement.",
 "2d-isometric-world":"Isometric projection of two world axes; no grid-turn simulation.",
 "2.5d-plane":"World geometry on a plane inside 3D space.",
 "3d-spatial":"Three independent world coordinates with an orbitable projection.",
 "3d-vertical":"3D vertical separation; orbit the camera to inspect height."
};
function draw(o){
 const mode=modeSelect.value,v=MODES[mode],is3=mode.startsWith("3")||mode.startsWith("2.5"),iso=mode==="2d-isometric-world",top=mode==="2d-top-down"||mode==="2d-grid";
 $("layout-explanation").textContent=descriptions[mode]+(is3||iso?" Browser geometry projection; analytic reference, not native physics.":" Analytic reference.");
 $("orbit-control").hidden=!is3; orbit.disabled=!is3;
 const angle=Number(orbit.value)*Math.PI/180, ca=Math.cos(angle),sa=Math.sin(angle);
 const px=[...v],source=px.map(x=>x*state.distance),mid=source.map(x=>x/2);
 const scale=0.54, origin=[320,156];
 function project(p){
  let [x,y,z]=p;
  if(is3){const h=x*ca-z*sa,depth=x*sa+z*ca;return [origin[0]+scale*h,origin[1]-scale*(y*.88+depth*.47)];}
  if(iso)return [origin[0]+scale*(x-y)*.82,origin[1]+scale*(x+y)*.42];
  return [origin[0]+scale*x,origin[1]+scale*y];
 }
 function path(points,color,width=1,close=false,fill=null){ctx.beginPath();for(let i=0;i<points.length;i++){const q=project(points[i]);if(!i)ctx.moveTo(...q);else ctx.lineTo(...q);}if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
 ctx.clearRect(0,0,640,305);ctx.fillStyle=state.light>=.25?"#102630":"#091318";ctx.fillRect(0,0,640,305);
 if(mode==="1d-line"){path([[-420,0,0],[420,0,0]],"#42636c",2);for(let i=-400;i<=400;i+=50){const [x,y]=project([i,0,0]);line(x,y-7,x,y+7,"#42636c",1);if(i%100===0)label(String(i),x-9,y+23,"#799fa9");}}
 else if(is3){for(let i=-400;i<=400;i+=50){path([[i,0,-400],[i,0,400]],"#24434d");path([[-400,0,i],[400,0,i]],"#24434d");}path([[0,0,0],[0,220,0]],"#7297a8",2);label("Y",...project([0,230,0]),"#96bac5");path([[0,0,0],[300,0,0]],"#a36767",2);label("X",...project([310,0,0]));path([[0,0,0],[0,0,300]],"#6e9dcd",2);label("Z",...project([0,0,310]));}
 else{for(let i=-450;i<=450;i+=50){path([[i,-250,0],[i,250,0]],"#24434d");path([[-450,i,0],[450,i,0]],"#24434d");}if(!top&&!iso)path([[-450,190,0],[450,190,0]],"#61777e",2);}
 const a=project([0,0,0]),b=project(source),dir=state.facing?1:-1,tip=v.map(x=>x*64*dir);
 if(is3&&state.available){path([source,[source[0],0,source[2]]],"#9aaab4",1);circle(...project([source[0],0,source[2]]),3,"#9aaab4");}
 if(state.wall){
  const perpendicular=is3?(Math.abs(v[1])>.9?[1,0,0]:[-v[2],0,v[0]]):[-v[1],v[0],0],n=Math.hypot(...perpendicular),u=perpendicular.map(x=>x*85/n);
  if(is3){const w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]].map(x=>x*.8);const corner=(i,j)=>mid.map((m,k)=>m+i*u[k]+j*w[k]);path([corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)],"#a2adb1",2,true,"#657985af");}
  else {path([mid.map((m,k)=>m-u[k]),mid.map((m,k)=>m+u[k])],"#8298a4",9);}
  const m=project(mid);label("Wall",m[0]-42,m[1]-12);
 }
 if(state.available){if(state.emission>0){ctx.strokeStyle="#e4d58b70";ctx.lineWidth=1.5;for(let r of [24,37,50]){ctx.beginPath();ctx.ellipse(...b,r,is3||iso?r*.55:r,0,0,Math.PI*2);ctx.stroke();}}path([[0,0,0],source],o.sight==="yes"?"#c4fa8d":o.sight==="unknown"?"#87a5ac":"#c96d5b",2);circle(...b,10,"#edae55");label("Source",Math.max(9,Math.min(b[0]+12,565)),Math.max(36,Math.min(b[1]-15,274)));}
 circle(...a,12,"#6398dd");path([[0,0,0],tip],"#f3f6f0",3);label("Scout",a[0]-21,a[1]+35);
 label("SIGHT: "+o.sight.toUpperCase(),18,25,o.sight==="yes"?"#d3ff9a":"#f1c29f");label("Distance: "+state.distance+"  |  Layout: "+mode,18,286);
}
function display(){const {observed:o,reasons}=evaluateEvidence(dimensionalInput(state,MODES[modeSelect.value]));draw(o);$("channels").replaceChildren();for(const k of CASES.channels){let row=document.createElement("div");row.className="status"+(k==="awareness"?" goal-status":"");let a=document.createElement("span");a.textContent=names[k];let b=document.createElement("strong");b.className=o[k]==="sweet"?"yes":o[k];b.textContent=o[k].toUpperCase();let reason=document.createElement("span");reason.className="reason";reason.textContent=reasons[k];row.append(a,b,reason);$("channels").append(row);}$("dist").textContent=state.distance;if(custom)$("summary").textContent="Custom condition — live reference output; reset to score the selected fixture.";}
modeSelect.addEventListener("change",()=>{clearSuite();display();});orbit.addEventListener("input",display);sel.addEventListener("change",load);$("reset").addEventListener("click",load);
$("distance").addEventListener("input",()=>{state.distance=Number($("distance").value);custom=true;clearSuite();display();});
for(const k of flags)$(k).addEventListener("change",()=>{state[k]=k==="light"?($(k).checked?1:.1):k==="emission"?($(k).checked?1:0):$(k).checked;custom=true;clearSuite();display();});
function modeRun(c){const observed=dimensionalObserve(c.input,MODES[modeSelect.value]);return {mode:modeSelect.value,id:c.id,observed,passed:CASES.channels.every(k=>observed[k]===c.expected[k])};}
function show(r){results=r;const passed=r.filter(x=>x.passed).length;$("summary").textContent=`${passed}/${r.length} fixture checks passed (reference model · ${modeSelect.value})`;$("results").replaceChildren();for(const x of r){let row=document.createElement("div");row.textContent=(x.passed?"PASS · ":"FAIL · ")+x.id;row.className=x.passed?"yes":"no";$("results").append(row);}$("download").disabled=false;}
$("run").onclick=()=>{load();show([modeRun(selected())]);};$("all").onclick=()=>show(CASES.cases.map(modeRun));
$("download").onclick=()=>{const blob=new Blob([JSON.stringify({schema:"metatropolous-npc-qa-results-v1",engine:"public-browser-reference",results},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="npc-awareness-results.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);};
load();
}
