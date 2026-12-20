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
function load(){state={...selected().input};custom=false;updateControls();display();}
function line(x,y,a,b,color,width=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
function label(t,x,y,color="#dbe9ee"){ctx.fillStyle=color;ctx.font="bold 14px system-ui";ctx.fillText(t,x,y);}
function draw(o){ctx.clearRect(0,0,640,305);ctx.fillStyle=state.light>=.25?"#102630":"#091318";ctx.fillRect(0,0,640,305);
for(let x=0;x<640;x+=32)line(x,0,x,305,"#1b3841",1);for(let y=0;y<305;y+=32)line(0,y,640,y,"#1b3841",1);
const ax=105,ay=155,bx=ax+state.distance*1.1,by=155;
ctx.fillStyle=state.facing?"#69b0aa1b":"#69b0aa23";ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+(state.facing?240:-240),ay-110);ctx.lineTo(ax+(state.facing?240:-240),ay+110);ctx.closePath();ctx.fill();
if(state.available){if(state.emission>0){ctx.strokeStyle="#e4d58b70";ctx.lineWidth=2;for(let r of [29,43,58]){ctx.beginPath();ctx.arc(bx,by,r,0,Math.PI*2);ctx.stroke();}}circle(bx,by,13,"#edae55");label("Source",Math.min(bx+18,560),by+40);}
if(state.wall){ctx.fillStyle="#607481";ctx.fillRect((ax+bx)/2-6,70,12,170);label("Wall",(ax+bx)/2-20,58);}
line(ax,ay,bx,by,o.sight==="yes"?"#c4fa8d":"#c96d5b",2);
circle(ax,ay,15,"#6398dd");line(ax,ay,ax+(state.facing?30:-30),ay,"#f3f6f0",3);label("Scout",ax-20,ay+44);
label("SIGHT: "+o.sight.toUpperCase(),20,26,o.sight==="yes"?"#d3ff9a":"#f1c29f");label("Distance: "+state.distance,20,282);}
function display(){const {observed:o,reasons}=evaluateEvidence(state);draw(o);$("channels").replaceChildren();for(const k of CASES.channels){let row=document.createElement("div");row.className="status"+(k==="awareness"?" goal-status":"");let a=document.createElement("span");a.textContent=names[k];let b=document.createElement("strong");b.className=o[k]==="sweet"?"yes":o[k];b.textContent=o[k].toUpperCase();let reason=document.createElement("span");reason.className="reason";reason.textContent=reasons[k];row.append(a,b,reason);$("channels").append(row);}$("dist").textContent=state.distance;if(custom)$("summary").textContent="Custom condition — live reference output; reset to score the selected fixture.";}
sel.addEventListener("change",load);$("reset").addEventListener("click",load);
$("distance").addEventListener("input",()=>{state.distance=Number($("distance").value);custom=true;display();});
for(const k of flags)$(k).addEventListener("change",()=>{state[k]=k==="light"?($(k).checked?1:.1):k==="emission"?($(k).checked?1:0):$(k).checked;custom=true;display();});
function show(r){results=r;const passed=r.filter(x=>x.passed).length;$("summary").textContent=`${passed}/${r.length} fixture checks passed (reference model)`;$("results").replaceChildren();for(const x of r){let row=document.createElement("div");row.textContent=(x.passed?"PASS · ":"FAIL · ")+x.id;row.className=x.passed?"yes":"no";$("results").append(row);}$("download").disabled=false;}
$("run").onclick=()=>{load();show([runCase(selected())]);};$("all").onclick=()=>show(CASES.cases.map(runCase));
$("download").onclick=()=>{const blob=new Blob([JSON.stringify({schema:"metatropolous-npc-qa-results-v1",engine:"public-browser-reference",results},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="npc-awareness-results.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);};
load();
}
