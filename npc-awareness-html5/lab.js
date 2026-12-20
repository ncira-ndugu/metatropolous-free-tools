// Original independent reference model; no commercial engine code or telemetry.
function observe(f) {
  const unknown = Object.fromEntries(CASES.channels.map(k=>[k,"unknown"]));
  if(!f.authorized)return unknown;
  let o={...unknown,awareness:f.mission_done?"yes":"no"};
  if(!f.available)return o;
  const d=f.distance,contact=d<=20;
  return {...o,sight:d<=240&&f.facing&&f.light>=.25&&!f.wall?"yes":"no",
    sound:f.emission>0?"yes":"no",
    hearing:!f.hear_allowed?"unknown":f.emission/(1+d/60)*(f.wall?.2:1)>=.30?"yes":"no",
    smell:f.odor/(1+d/65)*(f.downwind?1:.2)*(f.wall?.2:1)>=.25?"yes":"no",
    touch:contact?"yes":"no",
    taste:contact&&f.sampled&&f.sample_actor==="Scout"&&f.sample_revision===f.material_revision?"sweet":"unknown"};
}
function runCase(c){const observed=observe(c.input);return {id:c.id,observed,passed:CASES.channels.every(k=>observed[k]===c.expected[k])};}
if(typeof module!=="undefined")module.exports={observe,runCase};
if(typeof document!=="undefined"){
const $=id=>document.getElementById(id),sel=$("scenario"),canvas=$("arena"),ctx=canvas.getContext("2d");
let state={},results=[],custom=false;
const names={sight:"Sight",sound:"Sound emitted",hearing:"Hearing",touch:"Touch",smell:"Smell",taste:"Taste",awareness:"Awareness (goal)"};
const flags=["wall","facing","light","emission","downwind","sampled","authorized","available"];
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
function display(){const o=observe(state);draw(o);$("channels").replaceChildren();for(const k of CASES.channels){let row=document.createElement("div");row.className="status";let a=document.createElement("span");a.textContent=names[k];let b=document.createElement("strong");b.className=o[k]==="sweet"?"yes":o[k];b.textContent=o[k].toUpperCase();row.append(a,b);$("channels").append(row);}$("dist").textContent=state.distance;if(custom)$("summary").textContent="Custom condition — live reference output; reset to score the selected fixture.";}
sel.addEventListener("change",load);$("reset").addEventListener("click",load);
$("distance").addEventListener("input",()=>{state.distance=Number($("distance").value);custom=true;display();});
for(const k of flags)$(k).addEventListener("change",()=>{state[k]=k==="light"?($(k).checked?1:.1):k==="emission"?($(k).checked?1:0):$(k).checked;custom=true;display();});
function show(r){results=r;const passed=r.filter(x=>x.passed).length;$("summary").textContent=`${passed}/${r.length} fixture checks passed (reference model)`;$("results").replaceChildren();for(const x of r){let row=document.createElement("div");row.textContent=(x.passed?"PASS · ":"FAIL · ")+x.id;row.className=x.passed?"yes":"no";$("results").append(row);}$("download").disabled=false;}
$("run").onclick=()=>{load();show([runCase(selected())]);};$("all").onclick=()=>show(CASES.cases.map(runCase));
$("download").onclick=()=>{const blob=new Blob([JSON.stringify({schema:"metatropolous-npc-qa-results-v1",engine:"public-browser-reference",results},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="npc-awareness-results.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);};
load();
}
