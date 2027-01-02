"use strict";
const $=s=>document.querySelector(s), NS="http://www.w3.org/2000/svg";
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
function el(parent,tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text!=null)n.textContent=text;parent.append(n);return n}
function h(tag,text,attrs={}){const n=document.createElement(tag);if(text!=null)n.textContent=text;for(const k in attrs)n.setAttribute(k,attrs[k]);return n}
const signed=(x,d=2)=>{const t=Math.abs(x).toFixed(d);return(x<0&&+t>0?"\u2212":"")+t};

/* Hero: 100 windows per building, each worth 1% of the losses */
let intro;
const order=(()=>{const a=[...Array(100).keys()];let s=11;for(let i=99;i>0;i--){s=(s*1103515245+12345)%2147483648;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a})();
const booked={more:[0,15,100],less:[0,35,100]};
const say=["At the end of 2021, before interest rates rose, no loss of 2022 to 2024 was booked yet.",
 "By the end of 2022, the average company in the more indebted half had booked 15% of its three-year losses. In the less indebted half it was 35%.",
 "By the end of 2024 all losses were booked. The average company in the more indebted half had booked 85% of them after 2022, in the less indebted half 65%."];
for(const id of ["fm","fl"])for(let i=0;i<100;i++)$("#"+id).append(document.createElement("i"));
function street(y){for(const [id,k] of [["fm","more"],["fl","less"]]){const w=$("#"+id).children;order.forEach((pos,r)=>{w[pos].style.transitionDelay=calm?"0s":(r*6)+"ms";w[pos].classList.toggle("off",r<booked[k][y])})}}
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".seg button").forEach(o=>o.setAttribute("aria-pressed",o===b));clearTimeout(intro);street(+b.dataset.y);$("#say").textContent=say[+b.dataset.y]});
if(calm)street(1);else intro=setTimeout(street,500,1);

function table(where,head,rows){const t=h("table"),r=h("tr");head.forEach(x=>r.append(h("th",x,{scope:"col"})));const th=h("thead");th.append(r);t.append(th);const tb=h("tbody");rows.forEach(row=>{const tr=h("tr");row.forEach((x,i)=>tr.append(i?h("td",x):h("th",x,{scope:"row"})));tb.append(tr)});t.append(tb);$(where).replaceChildren(t)}
function tip(box,x,y,lines){let t=box.querySelector(".tip");if(!t){t=h("div",null,{class:"tip"});box.append(t)}t.replaceChildren();lines.forEach(([v,l],i)=>{if(i)t.append(document.createElement("br"));if(v)t.append(h("b",v)," ");t.append(l)});t.hidden=false;const w=t.offsetWidth;t.style.left=Math.max(0,Math.min(box.clientWidth-w,x-w/2))+"px";t.style.top=(y-t.offsetHeight-14)+"px"}
const untip=box=>{const t=box.querySelector(".tip");if(t)t.hidden=true};
/* Charts are redrawn at the real pixel width, so text keeps its size on phones */
function responsive(sel,draw){const box=$(sel);let last=0;new ResizeObserver(()=>{const w=box.clientWidth;if(w&&w!==last){last=w;box.replaceChildren();draw(box,w)}}).observe(box)}
function frame(box,W,H,label){return el(box,"svg",{viewBox:`0 0 ${W} ${H}`,height:H,role:"group","aria-label":label})}

function lineChart(d){return(box,W)=>{
 const H=300,L=44,R=14,T=22,B=30,x=i=>L+24+(W-L-R-48)*i/3,y=v=>H-B-(H-T-B)*v/50,s=frame(box,W,H,"Line chart: share of companies with a loss, by year and debt group");
 for(let v=0;v<=50;v+=10){el(s,"line",{x1:L,x2:W-R,y1:y(v),y2:y(v),stroke:"var(--grid)"});el(s,"text",{x:L-8,y:y(v)+5,"text-anchor":"end"},v+"%")}
 d.years.forEach((t,i)=>el(s,"text",{x:x(i),y:H-6,"text-anchor":"middle"},t));
 const cross=el(s,"line",{y1:T,y2:H-B,stroke:"var(--soft)",visibility:"hidden"});
 for(const k of ["less","more"]){el(s,"path",{d:"M"+d[k].map((v,i)=>x(i)+","+y(v)).join("L"),fill:"none",stroke:`var(--${k})`,"stroke-width":2.5,"stroke-linejoin":"round"});d[k].forEach((v,i)=>el(s,"circle",{cx:x(i),cy:y(v),r:5,fill:`var(--${k})`,stroke:"var(--panel)","stroke-width":2}))}
 [1,2].forEach(i=>["more","less"].forEach(k=>{const up=d[k][i]===Math.max(d.more[i],d.less[i]);el(s,"text",{class:"v",x:x(i),y:y(d[k][i])+(up?-12:24),"text-anchor":"middle"},Math.round(d[k][i])+"%")}));
 d.years.forEach((t,i)=>{const hit=el(s,"rect",{x:x(i)-(W-L-R-48)/6,y:T,width:(W-L-R-48)/3,height:H-T-B,fill:"transparent",tabindex:0,role:"img","aria-label":`${t}: more indebted ${d.more[i]}%, less indebted ${d.less[i]}%`});
  const on=()=>{cross.setAttribute("x1",x(i));cross.setAttribute("x2",x(i));cross.setAttribute("visibility","visible");tip(box,x(i),y(Math.max(d.more[i],d.less[i]))-14,[["",String(t)],[d.more[i].toFixed(1)+"%","more indebted"],[d.less[i].toFixed(1)+"%","less indebted"]])},off=()=>{cross.setAttribute("visibility","hidden");untip(box)};
  hit.onpointerenter=hit.onfocus=on;hit.onpointerleave=hit.onblur=off})}}

function barChart(d){return(box,W)=>{
 const H=290,L=44,R=8,T=24,B=50,y=v=>H-B-(H-T-B)*v/100,slot=(W-L-R)/5,s=frame(box,W,H,"Bar chart: average lateness in five debt groups");
 for(let v=0;v<=100;v+=25){el(s,"line",{x1:L,x2:W-R,y1:y(v),y2:y(v),stroke:"var(--grid)"});el(s,"text",{x:L-8,y:y(v)+5,"text-anchor":"end"},v+"%")}
 d.lateness.forEach((v,i)=>{const c=L+slot*(i+.5),w=24,t=y(v),b=y(0);
  const bar=el(s,"path",{d:`M${c-w/2},${b}V${t+4}q0,-4 4,-4h${w-8}q4,0 4,4V${b}z`,fill:"var(--more)"});
  el(s,"text",{class:"v",x:c,y:t-8,"text-anchor":"middle"},Math.round(v)+"%");el(s,"text",{x:c,y:H-B+20,"text-anchor":"middle"},Math.round(d.debt[i])+"%");
  const hit=el(s,"rect",{x:c-slot/2,y:T,width:slot,height:H-T-B,fill:"transparent",tabindex:0,role:"img","aria-label":`Average debt ${d.debt[i]}% of assets: ${v}% of losses after 2022, ${d.companies[i]} companies`});
  hit.onpointerenter=hit.onfocus=()=>{bar.setAttribute("opacity",.8);tip(box,c,t-14,[[v.toFixed(1)+"%","of losses after 2022"],[d.debt[i].toFixed(1)+"%","average debt"],[String(d.companies[i]),"companies"]])};
  hit.onpointerleave=hit.onblur=()=>{bar.removeAttribute("opacity");untip(box)}});
 el(s,"text",{x:L+(W-L-R)/2,y:H-6,"text-anchor":"middle"},W<420?"Average debt, % of 2021 assets":"Average debt of the group, share of 2021 assets")}}

const why=["Real estate codes 6500 to 6599 and 6798, active and inactive companies.","By headquarters, not by place of incorporation.","2021 is the starting point. Losses can fall in 2022, 2023 or 2024.","Adding up losses across years only makes sense in one currency.","Without them there is no debt ratio.","A missing year could hide a loss.","Needed to control for how hard the market hit each company.","IFRS lets companies carry buildings at market value. Under cost accounting, falls in value show up less directly.","Without a real loss, its timing has no meaning."];
function funnel(j){j.forEach(([name,n],i)=>{const li=h("li");li.append(h("span",name));const b=h("span",n.toLocaleString("en-US"),{class:"bar"});b.style.setProperty("--w",n/j[0][1]);li.append(b,h("small",why[i]));$("#funnel").append(li)})}
function checks(c){const lo=-.2,hi=.8,p=v=>(v-lo)/(hi-lo)*100;c.forEach(([name,n,e,a,b],i)=>{const tr=h("tr",null,i?{}:{class:"main"});tr.append(h("th",name,{scope:"row"}),h("td",n,{class:"n"}),h("td",signed(e),{class:"e"}));
 const td=h("td",null,{class:"r"}),s=el(td,"svg",{role:"img","aria-label":`Range from ${signed(a)} to ${signed(b)}`}),clear=a>0;
 el(s,"line",{x1:p(0)+"%",x2:p(0)+"%",y1:-8,y2:34,class:"zero",stroke:"var(--soft)","stroke-dasharray":"4 3"});
 el(s,"line",{x1:p(a)+"%",x2:p(b)+"%",y1:13,y2:13,stroke:"var(--more)","stroke-width":2.5});
 el(s,"circle",{cx:p(e)+"%",cy:13,r:5.5,fill:clear?"var(--more)":"var(--panel)",stroke:"var(--more)","stroke-width":2.5});
 el(s,"title",{},`${signed(a)} to ${signed(b)}`);tr.append(td);$("#checks").append(tr)})
 const tr=h("tr",null,{"aria-hidden":"true"}),td=h("td",null,{class:"r"}),s=el(td,"svg");[0,.2,.4,.6].forEach(v=>el(s,"text",{x:p(v)+"%",y:17,"text-anchor":"middle",fill:"var(--soft)","font-size":14},v?v.toFixed(1):"0"));tr.append(h("th",""),h("td",""),h("td",""),td);$("#checks").append(tr)}

/* Aggregated results of the final notebook, run on the licensed data. No values of single companies. */
const d={"journey":[["Downloaded, worldwide",2935],["Headquarters in Europe",712],["Fiscal years 2021 to 2024",686],["Same reporting currency in all years",682],["Assets and debt available for 2021",572],["Profit and interest available for 2022, 2023 and 2024",498],["Share price in December 2021 and December 2022",435],["Reports under IFRS",350],["Total loss 2022 to 2024 above 2% of 2021 assets",146]],"loss_by_year":{"years":[2021,2022,2023,2024],"more":[9.1,15.4,42.3,18.3],"less":[7.4,28.0,35.4,18.9],"companies_per_group":175},"debt_fifths":{"companies":[30,29,29,29,29],"debt":[13.0,27.8,37.4,45.0,66.4],"lateness":[61.7,61.0,77.7,83.6,88.4]},"halves":{"more":{"companies":68,"lateness":85.1},"less":{"companies":78,"lateness":65.1}},"lumpiness":{"all_in_2022":12.3,"in_between":36.3,"all_later":51.4},"checks":[["Main model",142,0.15,-0.08,0.39],["Yes or no: all losses after 2022",142,0.27,-0.15,0.69],["Net profit instead of profit before interest",175,0.17,-0.06,0.39],["December year-ends only",109,0.38,0.04,0.71],["Without Spain",134,0.14,-0.09,0.37],["Local accounting rules included",158,0.13,-0.07,0.33],["Loss above 1% of assets",161,0.16,-0.07,0.39],["Loss above 5% of assets",98,0.08,-0.13,0.28],["Extreme values pulled in",142,0.37,0.05,0.69],["Without the most indebted company",141,0.4,0.08,0.71],["Building owners only",87,0.08,-0.15,0.3]]};
{
 funnel(d.journey);checks(d.checks);
 responsive("#c1",lineChart(d.loss_by_year));responsive("#c2",barChart(d.debt_fifths));
 const l=d.loss_by_year,f=d.debt_fifths;
 table("#t1",["Fiscal year","More indebted half","Less indebted half"],l.years.map((t,i)=>[t,l.more[i].toFixed(1)+"%",l.less[i].toFixed(1)+"%"]));
 table("#t2",["Average debt","Average lateness","Companies"],f.debt.map((t,i)=>[t.toFixed(1)+"%",f.lateness[i].toFixed(1)+"%",f.companies[i]]));
}

/* Try it: made-up companies, same regression as the notebook (country effects, robust errors) */
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function invent(seed,n,beta,extra){const u=rng(seed),z=()=>Math.sqrt(-2*Math.log(1-u()))*Math.cos(2*Math.PI*u()),out=[];
 for(let i=0;i<n;i++){const c=Math.floor(u()*8),debt=Math.min(.9,Math.max(0,.37+.16*z())),price=Math.min(.7,Math.max(-.95,-.27+.28*z())),size=7+2.4*z(),e=.45*z();
  out.push({c,debt,price,size,late:Math.min(1,Math.max(0,.62+(c-3.5)*.05+beta*(debt-.37)+e))})}
 if(extra)out.push({c:0,debt:1.8,price:-.1,size:8,late:.3});return out}
function inverse3(m){const [[a,b,c],[d,e,f],[g,i,j]]=m,D=a*(e*j-f*i)-b*(d*j-f*g)+c*(d*i-e*g);return[[e*j-f*i,c*i-b*j,b*f-c*e],[f*g-d*j,a*j-c*g,c*d-a*f],[d*i-e*g,b*g-a*i,a*e-b*d]].map(r=>r.map(v=>v/D))}
function estimate(rows){const keys=["debt","price","size","late"],G={};rows.forEach(r=>{const g=G[r.c]??={n:0,s:[0,0,0,0]};g.n++;keys.forEach((k,i)=>g.s[i]+=r[k])});
 const use=rows.filter(r=>G[r.c].n>1),groups=Object.values(G).filter(g=>g.n>1).length,D=use.map(r=>keys.map((k,i)=>r[k]-G[r.c].s[i]/G[r.c].n));
 const A=[0,1,2].map(i=>[0,1,2].map(j=>D.reduce((s,d)=>s+d[i]*d[j],0))),inv=inverse3(A),xy=[0,1,2].map(i=>D.reduce((s,d)=>s+d[i]*d[3],0)),b=inv.map(r=>r.reduce((s,v,j)=>s+v*xy[j],0));
 const M=[[0,0,0],[0,0,0],[0,0,0]];D.forEach(d=>{const e=d[3]-b[0]*d[0]-b[1]*d[1]-b[2]*d[2];for(let i=0;i<3;i++)for(let j=0;j<3;j++)M[i][j]+=e*e*d[i]*d[j]});
 let v=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)v+=inv[0][i]*M[i][j]*inv[j][0];const n=use.length;return{b:b[0],se:Math.sqrt(v*n/(n-3-groups)),n}}
let seed=7126,sample=[],fit;
function drawLab(box,W){const H=320,L=48,R=12,T=14,B=48,max=$("#out").checked?2:1,x=v=>L+(W-L-R)*v/max,y=v=>H-B-(H-T-B)*v,s=frame(box,W,H,"");s.setAttribute("role","img");s.setAttribute("aria-label",`Scatter of ${sample.length} made-up companies: lateness against debt, with the estimated line`);
 for(let v=0;v<=1;v+=.25){el(s,"line",{x1:L,x2:W-R,y1:y(v),y2:y(v),stroke:"var(--grid)"});el(s,"text",{x:L-8,y:y(v)+5,"text-anchor":"end"},v*100+"%")}
 for(let v=0;v<=max;v+=max>1?.5:.25)el(s,"text",{x:x(v),y:H-B+20,"text-anchor":"middle"},Math.round(v*100)+"%");
 el(s,"text",{x:L+(W-L-R)/2,y:H-6,"text-anchor":"middle"},"Debt, share of assets (made up)");
 sample.forEach(r=>{const big=r.debt>1;el(s,"circle",{cx:x(r.debt),cy:y(r.late),r:big?7:4,fill:big?"var(--less)":"var(--soft)","fill-opacity":big?1:.45,stroke:"var(--panel)","stroke-width":big?2:0})});
 const md=sample.reduce((a,r)=>a+r.debt,0)/sample.length,ml=sample.reduce((a,r)=>a+r.late,0)/sample.length,f=v=>ml+fit.b*(v-md);let x0=0,x1=max;if(fit.b>0){x0=Math.max(x0,md-ml/fit.b);x1=Math.min(x1,md+(1-ml)/fit.b)}else if(fit.b<0){x0=Math.max(x0,md+(1-ml)/fit.b);x1=Math.min(x1,md-ml/fit.b)}
 el(s,"line",{x1:x(x0),y1:y(f(x0)),x2:x(x1),y2:y(f(x1)),stroke:"var(--more)","stroke-width":3,"stroke-linecap":"round"})}
function many(beta,n){const share=x=>{let c=0;for(let k=1;k<=200;k++){const f=estimate(invent(k*97,n,beta,x));if(f.b-2*f.se>0)c++}return Math.round(c/2)+"%"};$("#many").textContent=`Across 200 random draws with these settings, the link looks clear in ${share(false)} of the draws without the extra company and in ${share(true)} with it.`;$("#status").textContent=$("#res").textContent+" "+$("#many").textContent}
let wait;function lab(){const beta=+$("#b").value,n=+$("#n").value;$("#o-b").textContent=beta.toFixed(2);$("#o-n").textContent=n;sample=invent(seed,n,beta,$("#out").checked);fit=estimate(sample);const a=fit.b-2*fit.se,b=fit.b+2*fit.se;
 $("#res").replaceChildren(h("strong",`Estimated effect: ${signed(fit.b)}`),`, plausible range ${signed(a)} to ${signed(b)}. `,a>0?"The range excludes zero, so the link looks clear.":b<0?"The range is below zero, so the sign is wrong.":"The range includes zero, so the link is not proven.");
 clearTimeout(wait);wait=setTimeout(many,400,beta,n);
 const box=$("#c3");box.replaceChildren();if(box.clientWidth)drawLab(box,box.clientWidth)}
["b","n","out"].forEach(i=>$("#"+i).addEventListener("input",lab));$("#draw").onclick=()=>{seed=Math.floor(Math.random()*1e9);lab()};
/* Browsers put old slider positions back after Back or Reload, so read them again then */
addEventListener("pageshow",()=>setTimeout(lab,0));
lab();let lw=0;new ResizeObserver(()=>{const w=$("#c3").clientWidth;if(w!==lw){lw=w;$("#c3").replaceChildren();drawLab($("#c3"),w)}}).observe($("#c3"));

document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".tip").forEach(t=>t.hidden=true)});
