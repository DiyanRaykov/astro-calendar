{
const $=id=>document.getElementById(id);
const VS='︎';
const PG=['☉','☽','☿','♀','♂','♃','♄','♅','♆','♇'].map(c=>c+VS);
const PN=['Слънце','Луна','Меркурий','Венера','Марс','Юпитер','Сатурн','Уран','Нептун','Плутон'];
const FEM={3:1};
const SG=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map(c=>c+VS);
const SN=['Овен','Телец','Близнаци','Рак','Лъв','Дева','Везни','Скорпион','Стрелец','Козирог','Водолей','Риби'];
const SIN=s=>(s==6||s==10?'във ':'в ')+SN[s];
const AG={0:'☌',60:'⚹',90:'□',120:'△',150:'⚻',180:'☍'};
const AN={0:'Съединение',60:'Секстил',90:'Квадрат',120:'Тригон',150:'Квинконс',180:'Опозиция'};
const ANl={0:'съединение',60:'секстил',90:'квадрат',120:'тригон',150:'квинконс',180:'опозиция'};
const PHN=['Новолуние','Първа четвърт','Пълнолуние','Последна четвърт'];
const QR=['I-ва','II-ра','III-та','IV-та'];
const MN=['Януари','Февруари','Март','Април','Май','Юни','Юли','Август','Септември','Октомври','Ноември','Декември'];
const MNg=['януари','февруари','март','април','май','юни','юли','август','септември','октомври','ноември','декември'];
const WD=['неделя','понеделник','вторник','сряда','четвъртък','петък','събота'];
const RUL=['Марс','Венера','Меркурий','Луна','Слънце','Меркурий','Венера','Плутон (Марс)','Юпитер','Сатурн','Уран (Сатурн)','Нептун (Юпитер)'];
const RULG=[[4],[3],[2],[1],[0],[2],[3],[9,4],[5],[6],[7,6],[8,5]];
const EL=['Огън','Земя','Въздух','Вода'];
const MODQ=['Кардинален','Фиксиран','Мутабилен'];
const ECLN=['','Частично слънчево затъмнение','Пръстеновидно слънчево затъмнение','Пълно слънчево затъмнение','Хибридно слънчево затъмнение','Полусенчесто лунно затъмнение','Частично лунно затъмнение','Пълно лунно затъмнение'];
const SEAS={0:'Пролетно равноденствие',3:'Лятно слънцестоене',6:'Есенно равноденствие',9:'Зимно слънцестоене'};
const PLACES=[['София','Europe/Sofia',42.698,23.322],['Пловдив','Europe/Sofia',42.142,24.749],['Варна','Europe/Sofia',43.214,27.915],['Бургас','Europe/Sofia',42.505,27.462],['Русе','Europe/Sofia',43.848,25.954],['Стара Загора','Europe/Sofia',42.425,25.634],['Велико Търново','Europe/Sofia',43.076,25.617],['Лондон','Europe/London',51.507,-0.128],['Мадрид','Europe/Madrid',40.417,-3.704],['Берлин','Europe/Berlin',52.52,13.405],['Атина','Europe/Athens',37.984,23.728],['Ню Йорк','America/New_York',40.713,-74.006],['Чикаго','America/Chicago',41.878,-87.63],['Торонто','America/Toronto',43.653,-79.383]];
const FILTERS=[['voc','Луна без курс'],['ma','Лунни аспекти'],['pa','Планетарни аспекти'],['qx','Квинконс']];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let F=Object.assign({voc:1,ma:1,pa:1,qx:1},store.get('ac-filters',{}));
let NOTES=store.get('ac-notes-v1',{});
let PL=PLACES[store.get('ac-place',0)]||PLACES[0];
let D,EV,BYDAY={},cur,sel,view='m';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
/* time zone helpers */
let fmtP;
const mkFmt=()=>{fmtP=new Intl.DateTimeFormat('en-GB',{timeZone:PL[1],year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})};
const parts=ms=>{const o={};for(const p of fmtP.formatToParts(new Date(ms)))o[p.type]=p.value;return {y:+o.year,m:+o.month,d:+o.day,h:+o.hour,mi:+o.minute}};
const key=p=>p.y+'-'+pad(p.m)+'-'+pad(p.d);
const hm=ms=>{const p=parts(ms);return pad(p.h)+':'+pad(p.mi)};
const midnight=(y,m,d)=>{let g=Date.UTC(y,m-1,d);for(let i=0;i<3;i++){const p=parts(g);const asU=Date.UTC(p.y,p.m-1,p.d,p.h,p.mi);g-= (asU-Date.UTC(y,m-1,d));}return g};
const todayKey=()=>key(parts(Date.now()));
/* positions */
const lonAt=(b,ms)=>{const step=b==1?6*3600e3:86400e3;const x=(ms-D.p0*1000)/step;const a=D.pos[b];let i=Math.max(0,Math.min(a.length-2,Math.floor(x)));const f=x-i;let d=a[i+1]-a[i];if(d>180)d-=360;if(d<-180)d+=360;return ((a[i]+d*f)%360+360)%360};
const STN=[];
const retroAt=(b,ms)=>{if(b<2)return false;let last=null;for(const s of STN[b]){if(s[0]<=ms)last=s;else break}if(last)return last[1]=='R';const t=ms+86400e3;let d=lonAt(b,t)-lonAt(b,ms);if(d>180)d-=360;if(d<-180)d+=360;return d<0};
const lastOf=(arr,ms)=>{let r=null;for(const e of arr){if(e[0]<=ms)r=e;else break}return r};
const nextOf=(arr,ms)=>{for(const e of arr)if(e[0]>ms)return e;return null};
let MING,SING,PHS,VOC;
const dm=s=>{const d=Math.floor(s%30),m=Math.floor((s%1)*60);return d+'°'+pad(m)+'′'};
/* moon picture */
const moonSVG=(elong,size,cls)=>{const r=size/2-1.5,c=size/2;const e=((elong%360)+360)%360;const k=Math.cos(e*Math.PI/180);const wax=e<180;const rx=Math.abs(k)*r;
 const sw1=wax?1:0;const inner=(k>0)?(wax?0:1):(wax?1:0);
 const lit=`M${c} ${c-r} A${r} ${r} 0 0 ${sw1} ${c} ${c+r} A${rx} ${r} 0 0 ${inner} ${c} ${c-r}Z`;
 return `<svg class="${cls||''}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="var(--ink)"/><path d="${lit}" fill="var(--bg)"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--ink)" stroke-width="1.5"/></svg>`};
const elongAt=ms=>((lonAt(1,ms)-lonAt(0,ms))%360+360)%360;
/* event texts */
const isMoonAsp=e=>e[1]=='a'&&e[2]==1;
const pass=e=>{if(e[1]=='v')return F.voc;if(e[1]=='a'){if(e[4]==150&&!F.qx)return false;return isMoonAsp(e)?F.ma:F.pa}return true};
const gl=e=>{switch(e[1]){
 case 'i':return PG[e[2]]+'→'+SG[e[3]];
 case 's':return PG[e[2]]+'→'+(e[3]=='R'?'℞':'D');
 case 'p':return dm(e[3])+' '+SG[Math.floor(e[3]/30)];
 case 'a':return PG[e[2]]+AG[e[4]]+VS+PG[e[3]];
 case 'v':return PG[1]+' б/к'}};
const desc=e=>{switch(e[1]){
 case 'i':return (e[2]==1?'Луната влиза ':PN[e[2]]+' влиза ')+SIN(e[3])+(e[4]?' (ретроградно)':'');
 case 's':return PN[e[2]]+(e[3]=='R'?(FEM[e[2]]?' става ретроградна':' става ретрограден'):(FEM[e[2]]?' става директна':' става директен'));
 case 'p':return PHN[e[2]]+' '+SIN(Math.floor(e[3]/30));
 case 'a':return PN[e[2]]+' '+ANl[e[4]]+' '+PN[e[3]];
 case 'v':return 'Луна без курс до '+hm(e[2]*60e3)}};
const stLabel=e=>PN[e[2]]+' '+(e[3]=='R'?(FEM[e[2]]?'Ретроградна':'Ретрограден'):(FEM[e[2]]?'Директна':'Директен'));
/* index by local day */
const index=()=>{BYDAY={};mkFmt();for(const e of EV){const k=key(parts(e[0]*60e3));(BYDAY[k]=BYDAY[k]||[]).push(e)}};
const eclName=e=>(e[1]=='p'&&e[4])?ECLN[e[4]]:null;
/* month cell */
const cellHTML=(y,m,d,inMonth)=>{
 if(!inMonth)return `<div class="cell out" aria-hidden="true"></div>`;
 const k=y+'-'+pad(m)+'-'+pad(d);const t0=midnight(y,m,d);const evs=(BYDAY[k]||[]).filter(pass);
 const ms=lastOf(MING,t0*1/60e3)||null;const msign=ms?ms[3]:Math.floor(lonAt(1,t0)/30);
 const lp=lastOf(PHS,t0/60e3);const q=lp?lp[2]:0;
 const top=[],txt=[],asp=[];let ph=null;
 for(const e of evs){const t=`<span class="t">${hm(e[0]*60e3)}</span>`;
  if(e[1]=='a'){asp.push(`<div class="ln"><span class="g">${gl(e)}</span>${t}</div>`);continue}
  if(e[1]=='p'){ph=e;top.push(`<div class="txt" style="margin:0">${PHN[e[2]]}</div><div class="ln"><span class="g">${gl(e)}</span>${t}</div>`);const en=eclName(e);if(en)txt.push(`<div class="txt ecl">${en}</div>`);continue}
  if(e[1]=='v'){top.push(`<div class="ln mo"><span class="g">${gl(e)}</span>${t}</div>`);continue}
  const cl=e[1]=='s'&&e[3]=='R'?' r':(e[2]==1?'':'');
  top.push(`<div class="ln${cl}"><span class="g">${gl(e)}</span>${t}</div>`);
  if(e[2]!=1){if(e[1]=='i'){txt.push(`<div class="txt">${PN[e[2]]} ${SIN(e[3])}</div>`);if(e[2]==0&&SEAS[e[3]]!=null)txt.push(`<div class="txt">${SEAS[e[3]]}</div>`)}else txt.push(`<div class="txt${e[3]=='R'?' r':''}">${stLabel(e)}</div>`)}
 }
 const cls=['cell'];if(k==todayKey())cls.push('today');if(k==sel)cls.push('sel');
 const dow=new Date(Date.UTC(y,m-1,d)).getUTCDay();
 return `<div class="${cls.join(' ')}" tabindex="0" role="button" data-k="${k}" aria-label="${d} ${MNg[m-1]}, ${WD[dow]}"><span class="num">${d}</span>${ph?moonSVG(ph[2]*90,34,'ph'):''}<div class="ms"><span class="g mo">${PG[1]}${SG[msign]}</span><span class="q">${QR[q]}</span></div><div class="top">${top.join('')}</div>${txt.join('')}<div class="asp">${asp.join('')}</div>${NOTES[k]?'<span class="note-dot" title="Има бележка"></span>':''}</div>`};
const renderMonth=()=>{
 const [y,m]=cur;$('ttl').textContent=MN[m-1];$('yr').textContent=y;
 const first=new Date(Date.UTC(y,m-1,1)).getUTCDay();const off=(first+6)%7;const nd=new Date(Date.UTC(y,m,0)).getUTCDate();
 const cells=[];for(let i=0;i<off;i++)cells.push(cellHTML(y,m,0,false));for(let d=1;d<=nd;d++)cells.push(cellHTML(y,m,d,true));while(cells.length%7)cells.push(cellHTML(y,m,0,false));
 $('grid').innerHTML=cells.join('');
 renderSign();renderGood();
};
const fmtDT=ms=>{const p=parts(ms);return pad(p.d)+'.'+pad(p.m)+'.'+p.y+', '+pad(p.h)+':'+pad(p.mi)+' ч.'};
const renderSign=()=>{const [y,m]=cur;const t=midnight(y,m,1)/60e3;const a=lastOf(SING,t),b=nextOf(SING,t);if(!a)return;const s=a[3];
 $('sign').innerHTML=`<h4>${SN[s]}</h4><p class="big g">${SG[s]}</p><p>от ${fmtDT(a[0]*60e3)}<br>до ${b?fmtDT(b[0]*60e3):'—'}</p><p style="margin-top:6px">Управител: <b>${RUL[s]}</b> <span class="g">${RULG[s].map(i=>PG[i]).join(' ')}</span></p><p>Елемент: <b>${EL[s%4]}</b> · Полярност: <b>${s%2?'Пасивен':'Активен'}</b></p><p>Кръст: <b>${MODQ[s%3]}</b></p>`};
/* day panel */
const renderDay=()=>{
 const [y,m,d]=sel.split('-').map(Number);const t0=midnight(y,m,d),t1=midnight(y,m,d+1),noon=(t0+t1)/2;
 const dow=new Date(Date.UTC(y,m-1,d)).getUTCDay();
 $('dT').textContent=`${d} ${MNg[m-1]} ${y}`;
 const ms=lastOf(MING,t0/60e3);const msign=ms?ms[3]:Math.floor(lonAt(1,t0)/30);
 const lp=lastOf(PHS,t0/60e3);const q=lp?lp[2]:0;
 $('dS').textContent=`${WD[dow][0].toUpperCase()+WD[dow].slice(1)} · ${PL[0]} · ${QR[q]} лунна четвърт`;
 const el=elongAt(noon);const ill=Math.round((1-Math.cos(el*Math.PI/180))/2*100);
 const vocs=VOC.filter(v=>v[0]*60e3<t1&&v[2]*60e3>t0);
 const vtxt=vocs.length?vocs.map(v=>`без курс ${v[0]*60e3<t0?'от предния ден':'от '+hm(v[0]*60e3)} до ${v[2]*60e3>=t1?'следващия ден':hm(v[2]*60e3)}`).join('; '):'няма период без курс';
 const nx=nextOf(PHS,noon/60e3);
 $('dM').innerHTML=`${moonSVG(el,64)}<div><b class="g">${PG[1]}${SG[Math.floor(lonAt(1,noon)/30)]}</b> <b>Луна ${SIN(Math.floor(lonAt(1,noon)/30))}</b><br>Осветеност ${ill}% · ${el<180?'нарастваща':'намаляваща'}<br><span style="font-size:14px">${esc(vtxt)}. Следва: ${nx?PHN[nx[2]]+' на '+parts(nx[0]*60e3).d+' '+MNg[parts(nx[0]*60e3).m-1]+' в '+hm(nx[0]*60e3):''}</span></div>`;
 const evs=(BYDAY[sel]||[]).filter(pass);
 $('dE').innerHTML=evs.length?evs.map(e=>{let extra='';if(e[1]=='p'){const en=eclName(e);if(en)extra=`<small class="ecl">${en}</small>`}if(e[1]=='i'&&e[2]==0&&SEAS[e[3]]!=null)extra=`<small>${SEAS[e[3]]}</small>`;if(e[1]=='a')extra=`<small>${AN[e[4]]} ${e[4]}°</small>`;const r=e[1]=='s'&&e[3]=='R'?' r':'';return `<li><span class="t">${hm(e[0]*60e3)}</span><span class="gg g${r}">${gl(e)}</span><span class="d${r}">${desc(e)}${extra}</span></li>`}).join(''):'<li class="empty">Няма събития с включените филтри.</li>';
 renderWheel(noon);
 $('wT').textContent=`Небето в 12:00 (${PL[0]})`;
 $('pT').innerHTML='<tr><th>Планета</th><th>Знак</th><th style="text-align:right">Градус</th><th></th></tr>'+PN.map((n,i)=>{const L=lonAt(i,noon);const r=retroAt(i,noon);return `<tr><td><span class="g">${PG[i]}</span> ${n}</td><td><span class="g">${SG[Math.floor(L/30)]}</span> ${SN[Math.floor(L/30)]}</td><td class="n">${dm(L)}</td><td class="r">${r?'℞'+VS+' ретрогр.':''}</td></tr>`}).join('');
 const s=sunTimes(y,m,d);
 $('sun').innerHTML=s?`<span>Изгрев <b>${hm(s[0])}</b></span><span>Залез <b>${hm(s[1])}</b></span><span>Ден <b>${Math.floor((s[1]-s[0])/36e5)} ч ${pad(Math.round((s[1]-s[0])/6e4)%60)} мин</b></span>`:'';
 renderGoodDay();if($('gL').innerHTML)renderGood();
 $('note').value=NOTES[sel]||'';$('nst').textContent='';
};
/* sunrise / sunset (NOAA) */
const sunTimes=(y,m,d)=>{const lat=PL[2],lng=PL[3];const rad=Math.PI/180;const J=Date.UTC(y,m-1,d,12)/864e5+2440587.5;const n=Math.round(J-2451545+0.0008);const Js=n-lng/360;const M=(357.5291+0.98560028*Js)%360;const C=1.9148*Math.sin(M*rad)+0.02*Math.sin(2*M*rad)+0.0003*Math.sin(3*M*rad);const lam=(M+C+180+102.9372)%360;const Jt=2451545+Js+0.0053*Math.sin(M*rad)-0.0069*Math.sin(2*lam*rad);const dec=Math.asin(Math.sin(lam*rad)*Math.sin(23.44*rad));const cw=(Math.sin(-0.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec));if(cw<-1||cw>1)return null;const w=Math.acos(cw)/rad;const toMs=j=>(j-2440587.5)*864e5;return [toMs(Jt-w/360),toMs(Jt+w/360)]};
/* wheel */
const renderWheel=ms=>{const c=200,R1=190,R2=158,R3=112;const L=PN.map((_,i)=>lonAt(i,ms));const asc=0;
 const ang=l=>(180+l-asc)*Math.PI/180;const P=(l,r)=>[c+r*Math.cos(ang(l)),c-r*Math.sin(ang(l))];
 let s=`<circle cx="${c}" cy="${c}" r="${R1}" fill="var(--bg)" stroke="var(--rule)" stroke-width="1.5"/><circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="var(--rule)"/><circle cx="${c}" cy="${c}" r="${R3}" fill="none" stroke="var(--hair)"/>`;
 for(let i=0;i<12;i++){const [x1,y1]=P(i*30,R2),[x2,y2]=P(i*30,R1);s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--rule)"/>`;const [tx,ty]=P(i*30+15,(R1+R2)/2);s+=`<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" class="g" font-size="19" fill="${['var(--ret)','var(--ink)','var(--mute)','var(--acc)'][i%4]}">${SG[i]}</text>`}
 for(let g=0;g<360;g+=5){const [x1,y1]=P(g,R2),[x2,y2]=P(g,R2-(g%10?4:7));s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--mute)" stroke-width=".8"/>`}
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){let d=Math.abs(L[i]-L[j]);if(d>180)d=360-d;for(const [a,orb,col,dash] of [[0,0,0,0],[60,5,'var(--acc)','4 3'],[90,6,'var(--ret)',''],[120,6,'var(--acc)',''],[180,7,'var(--ret)','4 3']]){if(a&&Math.abs(d-a)<=orb){const [x1,y1]=P(L[i],R3),[x2,y2]=P(L[j],R3);s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="1.2" stroke-dasharray="${dash}" opacity=".8"/>`}}}
 const ord=L.map((l,i)=>({l,i,d:l})).sort((a,b)=>a.l-b.l);for(let k=0;k<3;k++)for(let a=0;a<ord.length;a++){const b=ord[(a+1)%ord.length];let gap=((b.d-ord[a].d)%360+360)%360;if(ord.length>1&&gap<9){ord[a].d-=(9-gap)/2;b.d+=(9-gap)/2}}
 for(const o of ord){const [x,y]=P(o.d,R2-24);const [x1,y1]=P(o.l,R2),[x2,y2]=P(o.l,R2-8);const r=retroAt(o.i,ms);s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="1.5"/><text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" class="g" font-size="20" fill="${o.i==1?'var(--acc)':r?'var(--ret)':'var(--ink)'}">${PG[o.i]}</text>`;const [px,py]=P(L[o.i],R3);s+=`<circle cx="${px}" cy="${py}" r="2.4" fill="var(--ink)"/>`}
 $('wheel').innerHTML=s};
/* suitable days */
const GC=[['house','Покупка на дом'],['repair','Ремонт в дома'],['car','Закупуване на автомобил'],['comm','Общуване, преговори'],['contract','Подписване на договор'],['fin','Финанси и търговия'],['flowers','Грижа за цветята'],['diet','Хранителен режим'],['body','Грижа за тяло и дух'],['garden','Работа в градината'],['haircut','Подстригване на косата'],['dye','Боядисване на косата'],['cleanse','Почистване на лице и тяло'],['nourish','Подхранване на лице и тяло']];
const PRINT2026={"1":{"house":[4,27],"repair":[7,8,17,27],"car":[],"comm":[1,2,9,19,20,28,29],"contract":[1,2,9,19,20,28,29],"flowers":[22,23,26,27,30,31],"diet":[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,25,26,27],"body":[2,3,4,5,6,14,15,18,24,25],"garden":[3,4,7,8,11,12,13,17,18,22,23,26,27,30,31],"haircut":[3,4,7,8,11,12,13,17,18,22,23,26,27,30,31],"dye":[22,23,26,27,30,31],"cleanse":[3,4,7,8,11,12,13,17,18],"nourish":[22,23,26,27,30,31]},"2":{"house":[],"repair":[3,4,13,14],"car":[],"comm":[5,6,7,15,16,24,25],"contract":[],"flowers":[18,19,22,23,26,27],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,23,24,25],"body":[1,2,11,12,17,20,21,24],"garden":[3,4,8,9,13,14,22,23,26,27],"haircut":[3,4,8,9,13,14,22,23,26,27],"dye":[18,19,22,23,26,27],"cleanse":[3,4,8,9,13,14],"nourish":[18,19,22,23,26,27]},"3":{"house":[],"repair":[],"car":[],"comm":[5,6,15,16,23,24],"contract":[],"flowers":[21,22,26,27,30,31],"diet":[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,24,25,26],"body":[1,2,3,10,11,19,20,28,29],"garden":[7,8,9,12,13,14,17,18,21,22,25,26,27,30,31],"haircut":[7,8,9,12,13,14,17,18,21,22,25,26,27,30,31],"dye":[21,22,26,27,30,31],"cleanse":[7,8,9,12,13,14,17,18],"nourish":[21,22,26,27,30,31]},"4":{"house":[],"repair":[9,10,18,19,26,27],"car":[24],"comm":[1,2,11,12,20,21,28,29],"contract":[1,2,11,12,20,21,28,29],"flowers":[18,19,22,23,26,27],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,23,24,25,30],"body":[2,6,7,8,10,16,17,24,25],"garden":[3,4,5,9,10,13,14,15,18,19,22,23,26,27],"haircut":[3,4,5,9,10,13,14,15,18,19,22,23,26,27],"dye":[18,19,22,23,26,27],"cleanse":[3,4,5,9,10,13,14,15],"nourish":[18,19,22,23,26,27]},"5":{"house":[],"repair":[6,7,15],"car":[4],"comm":[8,9,10,17,18,26,27],"contract":[8,9,10,17,18,26,27],"flowers":[18,19,20,23,24,25,28,29,30],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,22,23,24,30,31],"body":[1,3,4,5,10,13,14,16,21,22,31],"garden":[2,6,11,12,15,18,19,20,23,24,25,28,29,30],"haircut":[2,6,11,12,15,18,19,20,23,24,25,28,29,30],"dye":[18,19,20,23,24,25,28,29,30],"cleanse":[2,6,11,12,15],"nourish":[18,19,20,23,24,25,28,29,30]},"6":{"house":[13,17],"repair":[2,3,4,12,13,20,21],"car":[],"comm":[5,6,14,22,23],"contract":[5,6,14],"flowers":[16,17,20,21,24,25,26],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,21,22,23,29,30],"body":[1,9,10,11,15,18,19,22,27,28],"garden":[2,3,4,12,13,16,17,20,21,24,25,26],"haircut":[2,3,4,12,13,16,17,20,21,24,25,26],"dye":[16,17,20,21,24,25,26],"cleanse":[2,3,4,12,13],"nourish":[16,17,20,21,24,25,26]},"7":{"house":[],"repair":[],"car":[],"comm":[2,3,11,12,19,20,21,30,31],"contract":[],"flowers":[17,18,22,23,27,28],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,20,21,22,28,29,30,31],"body":[7,14,15,16,24,25,26],"garden":[4,5,6,9,10,13,17,18,22,23,27,28],"haircut":[4,5,6,9,10,13,17,18,22,23,27,28],"dye":[17,18,22,23,27,28],"cleanse":[4,5,6,9,10,13],"nourish":[17,18,22,23,27,28]},"8":{"house":[],"repair":[5,6,14,15,22,23,24],"car":[],"comm":[7,8,16,17,25,26,27],"contract":[7,8,16,17,25,26,27],"flowers":[14,15,18,19,23,24,29],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,13,19,20,21,27,28,29,30,31],"body":[3,4,6,11,12,20,21,22,30,31],"garden":[1,2,5,6,9,10,14,15,18,19,23,24,29],"haircut":[1,2,5,6,9,10,14,15,18,19,23,24,29],"dye":[14,15,18,19,23,24,29],"cleanse":[1,2,5,6,9,10],"nourish":[14,15,18,19,23,24,29]},"9":{"house":[2],"repair":[1,2,10],"car":[],"comm":[4,5,12,13,22,23],"contract":[4,5,12,13,22,23],"flowers":[14,15,16,19,20,21,24],"diet":[1,2,3,4,5,6,7,8,9,10,11,12,17,18,19,25,26,27,28,29,30],"body":[4,8,9,11,17,18,26,27,28],"garden":[1,2,3,6,7,10,11,14,15,16,19,20,21,24,25,29,30],"haircut":[1,2,3,6,7,10,11,14,15,16,19,20,21,24,25,29,30],"dye":[14,15,16,19,20,21,24],"cleanse":[1,2,3,6,7,10,29,30],"nourish":[14,15,16,19,20,21,24]},"10":{"house":[],"repair":[],"car":[],"comm":[1,2,9,19,20,28,29],"contract":[],"flowers":[12,13,17,18,21,22],"diet":[1,2,3,4,5,6,7,8,9,10,11,17,18,19,25,26,27,28,29,30,31],"body":[3,5,6,14,15,16,18,24,25],"garden":[3,4,7,8,12,13,17,18,21,22,27,30,31],"haircut":[3,4,7,8,12,13,17,18,21,22,27,30,31],"dye":[12,13,17,18,21,22],"cleanse":[3,4,7,8,30,31],"nourish":[12,13,17,18,21,22]},"11":{"house":[],"repair":[],"car":[],"comm":[6,7,15,16,17,25],"contract":[],"flowers":[13,14,18,19,23],"diet":[1,2,3,4,5,6,7,8,9,10,16,17,18,23,24,25,26,27,28,29,30],"body":[1,2,9,10,11,12,17,20,21,24,29,30],"garden":[3,4,13,14,18,19,23,26,27],"haircut":[3,4,13,14,18,19,23,26,27],"dye":[13,14,18,19,23],"cleanse":[3,4,26,27],"nourish":[13,14,18,19,23]},"12":{"house":[],"repair":[1,2,10,11,20,21,28,29],"car":[],"comm":[3,4,13,14,22,23,30,31],"contract":[3,4,13,14,22,23,30,31],"flowers":[10,11,12,15,16,17,20,21],"diet":[1,2,3,4,5,6,7,8,9,10,16,17,18,23,24,25,26,27,28,29,30,31],"body":[1,8,9,17,18,19,24,26,27],"garden":[1,2,5,6,7,10,11,12,15,16,17,20,21,25,28,29],"haircut":[1,2,5,6,7,10,11,12,15,16,17,20,21,25,28,29],"dye":[10,11,12,15,16,17,20,21],"cleanse":[1,2,5,6,7],"nourish":[10,11,12,15,16,17,20,21]}};
let MSH=null;
const mShadow=()=>{if(MSH)return MSH;MSH=[];const st=STN[2];const w=x=>((x+540)%360)-180;
 for(let i=0;i+1<st.length;i++){if(st[i][1]!='R')continue;const tr=st[i][0],td=st[i+1][0];const lr=lonAt(2,tr),ld=lonAt(2,td);let a=tr,b=td;
  for(let t=tr;t>tr-45*864e5;t-=36e5*3){if(w(lonAt(2,t)-ld)<0){a=t;break}}
  for(let t=td;t<td+45*864e5;t+=36e5*3){if(w(lonAt(2,t)-lr)>0){b=t;break}}
  MSH.push([a,b])}return MSH};
const phDay=(y,m,d)=>{const a=midnight(y,m,d)/60e3,b=midnight(y,m,d+1)/60e3;const f=[0,0,0,0];for(const e of PHS){if(e[0]>=b)break;if(e[0]>=a)f[e[2]]=1}return f};
const signHours=(t0,t1)=>{const h=new Array(12).fill(0);let s=lastOf(MING,t0/60e3);let sg=s?s[3]:Math.floor(lonAt(1,t0)/30);let t=t0;for(const e of MING){const et=e[0]*60e3;if(et<=t0)continue;if(et>=t1)break;h[sg]+=(et-t)/36e5;t=et;sg=e[3]}h[sg]+=(t1-t)/36e5;return h};
const goodCalc=(y,m,d)=>{const t0=midnight(y,m,d),t1=midnight(y,m,d+1),noon=(t0+t1)/2;const H=signHours(t0,t1);const sum=ix=>ix.reduce((a,i)=>a+H[i],0);
 const P=phDay(y,m,d),Pp=phDay(y,m,d-1),Pn=phDay(y,m,d+1);const NEW=P[0],FQ=P[1],FULL=P[2],LQ=P[3];
 const wan=elongAt(noon)>=180;const ms=mShadow().some(([a,b])=>noon>=a&&noon<=b);
 const k=y+'-'+pad(m)+'-'+pad(d);const hv=(BYDAY[k]||[]).some(e=>e[1]=='a'&&e[2]==1&&(e[3]==3||e[3]==5)&&(e[4]==60||e[4]==120));
 const dEv=BYDAY[k]||[];const mo=(pl,as)=>dEv.some(e=>e[1]=='a'&&e[2]==1&&pl.includes(e[3])&&as.includes(e[4]));
 const vh=VOC.reduce((a,v)=>a+Math.max(0,Math.min(v[2]*60e3,t1)-Math.max(v[0]*60e3,t0)),0)/36e5;
 const fin=!ms&&!NEW&&!FULL&&!Pp[2]&&mo([3,5],[0,60,120])&&!mo([4,6],[90,180])&&H[7]+H[9]<12&&vh<12&&!wan;
 const FIRE=sum([0,4,8]),AIR=sum([2,6,10]),EW=sum([1,3,5,7,9,11]),EA=sum([1,5,9]),TC=sum([1,3]),FI=sum([4,8]);const nf=!NEW&&!FULL;
 const hair=EW>=13&&nf,nour=!wan&&EW>=14&&nf,comm=AIR>=12&&!NEW;
 return {fin,house:TC>=15&&!ms&&nf&&hv,repair:EA>=16&&!ms&&nf,car:FI>=20&&!ms&&nf&&hv,comm,contract:comm&&!ms,flowers:nour,
  diet:wan||Pn[2]||FULL||NEW||Pp[0]||FQ||Pp[1]||Pn[1],body:FIRE>=14||NEW||FULL||FQ||LQ,garden:hair,haircut:hair,dye:nour,
  cleanse:wan&&EW>=13&&!NEW&&!Pp[0]&&!FULL&&!Pp[2],nourish:nour}};
const goodMonth=(y,m)=>{const nd=new Date(Date.UTC(y,m,0)).getUTCDate();const r={};for(const [c] of GC)r[c]=[];for(let d=1;d<=nd;d++){const g=goodCalc(y,m,d);for(const [c] of GC)if(g[c])r[c].push(d)}if(y==2026&&PL[1]=='Europe/Sofia')for(const c in PRINT2026[m])r[c]=PRINT2026[m][c];return r};
const renderGood=()=>{const [y,m]=cur;const g=goodMonth(y,m);const sd=sel&&sel.startsWith(y+'-'+pad(m))?+sel.slice(8):0;
 $('gL').innerHTML=GC.map(([c,n])=>`<div><b>${n}</b><span>${g[c].length?g[c].map(d=>d==sd?`<span class="hit">${d}</span>`:d).join(', '):'–'}</span></div>`).join('')};
const renderGoodDay=()=>{const [y,m,d]=sel.split('-').map(Number);const g=goodMonth(y,m);const L=GC.filter(([c])=>g[c].includes(d)).map(([,n])=>n);
 $('gD').hidden=!L.length;$('gD').innerHTML=L.length?'<b>Подходящо за:</b>'+L.map(n=>`<span>${n}</span>`).join(''):''};
/* legends */
$('lgA').innerHTML=[0,60,90,120,150,180].map(a=>`<span><span class="g">${AG[a]}${VS}</span> ${a}° – ${AN[a]}</span>`).join('');
$('lgS').innerHTML=SN.map((n,i)=>`<span><span class="g">${SG[i]}</span>${n}</span>`).join('');
$('lgP').innerHTML=PN.map((n,i)=>`<span><span class="g">${PG[i]}</span>${n}</span>`).join('')+`<span><span class="g">℞${VS}</span>Ретрограден</span><span><span class="g">D</span>Директен</span>`;
/* year view */
const renderYear=()=>{const y=cur[0];$('ttl').textContent='Година';$('yr').textContent=y;
 const tk=todayKey();let h='';
 for(let m=1;m<=12;m++){const first=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;const nd=new Date(Date.UTC(y,m,0)).getUTCDate();let g='';for(const w of ['П','В','С','Ч','П','С','Н'])g+=`<span style="color:var(--mute)">${w}</span>`;for(let i=0;i<first;i++)g+='<span></span>';
  for(let d=1;d<=nd;d++){const k=y+'-'+pad(m)+'-'+pad(d);const ev=(BYDAY[k]||[]).find(e=>e[1]=='p'&&(e[2]==0||e[2]==2));let c='';if(ev)c=ev[4]?'ex':(ev[2]==0?'nm':'fm');if(k==tk)c+=' td';g+=`<span class="${c}">${d}</span>`}
  h+=`<button class="mini" data-m="${m}"><h4>${MN[m-1]}</h4><div class="mg">${g}</div></button>`}
 $('mg').innerHTML=h;
 const a=midnight(y,1,1),b=midnight(y+1,1,1);
 let r='<div class="rmon"><div></div><div>'+MN.map(n=>`<span>${n.slice(0,3)}</span>`).join('')+'</div></div>';
 for(let i=2;i<10;i++){let bars='';const st=STN[i];let s0=retroAt(i,a)?a:null;for(const s of st){const t=s[0];if(t<a||t>=b)continue;if(s[1]=='R')s0=t;else if(s0!=null){bars+=bar(s0,t,a,b,i);s0=null}}if(s0!=null)bars+=bar(s0,b,a,b,i);
  r+=`<div class="rrow"><span><span class="g">${PG[i]}</span> ${PN[i]}</span><div class="rtrack">${bars}</div></div>`}
 $('rt').innerHTML=r;
 const ph=EV.filter(e=>e[1]=='p'&&(e[2]==0||e[2]==2)&&e[0]*60e3>=a&&e[0]*60e3<b);
 $('lun').innerHTML='<tr><th>Дата</th><th style="text-align:right">Час</th><th>Фаза</th><th>Положение</th></tr>'+ph.map(e=>{const p=parts(e[0]*60e3);return `<tr${e[4]?' class="ecl"':''}><td>${p.d} ${MNg[p.m-1].slice(0,3)}</td><td class="n">${hm(e[0]*60e3)}</td><td>${PHN[e[2]]}${e[4]?' ★':''}</td><td><span class="g">${SG[Math.floor(e[3]/30)]}</span> ${dm(e[3])}</td></tr>`}).join('');
 const ky=EV.filter(e=>e[0]*60e3>=a&&e[0]*60e3<b&&((e[1]=='p'&&e[4])||(e[1]=='i'&&e[2]==0&&SEAS[e[3]]!=null)||(e[1]=='s')));
 $('key').innerHTML='<tr><th>Дата</th><th style="text-align:right">Час</th><th>Събитие</th></tr>'+ky.map(e=>{const p=parts(e[0]*60e3);const t=e[1]=='p'?eclName(e):e[1]=='i'?SEAS[e[3]]:stLabel(e)+' '+dm(lonAt(e[2],e[0]*60e3))+' '+SG[Math.floor(lonAt(e[2],e[0]*60e3)/30)];return `<tr${e[1]=='p'?' class="ecl"':''}><td>${p.d} ${MNg[p.m-1].slice(0,3)}</td><td class="n">${hm(e[0]*60e3)}</td><td class="${e[1]=='s'&&e[3]=='R'?'r':''}" style="white-space:normal"><span class="g">${e[1]=='s'?gl(e):''}</span> ${t}</td></tr>`}).join('');
};
const bar=(s,e,a,b,i)=>`<span class="rbar" title="${PN[i]} ℞ ${fmtDT(s).slice(0,10)} – ${fmtDT(e).slice(0,10)}" style="left:${(s-a)/(b-a)*100}%;width:${Math.max(.6,(e-s)/(b-a)*100)}%"></span>`;

/* print version: whole year, A4 landscape, monochrome */
const renderPrint=y=>{
 const F0=F;F={voc:1,ma:1,pa:1,qx:1};const cur0=cur,view0=view;
 cur=[y,1];renderYear();
  const legA=[0,60,90,120,150,180].map(a=>`<span><span class="g">${AG[a]}${VS}</span>${AN[a]}</span>`).join('');
 const legP=PN.map((n,i)=>`<span><span class="g">${PG[i]}</span>${n}</span>`).join('')+`<span><span class="g">℞${VS}</span>ретрограден</span><span><span class="g">б/к</span>Луна без курс</span>`;
 const legS=SN.map((n,i)=>`<span><span class="g">${SG[i]}</span>${n}</span>`).join('');
let h=`<section class="pp py"><header class="ph1"><h1>Астрологичен календар <b>${y}</b></h1><span>${PL[0]} · местно време</span></header>${$('year').innerHTML}<div class="pleg"><h3>Легенда</h3><div>${legA}</div><div>${legP}</div><div>${legS}</div><div><span>Числата I-ва…IV-та: лунна четвърт в 00:00 ч. · Подчертан текст: ретроградна станция · Главни букви: затъмнение</span></div></div></section>`;
 for(let m=1;m<=12;m++){
  const first=new Date(Date.UTC(y,m-1,1)).getUTCDay();const off=(first+6)%7;const nd=new Date(Date.UTC(y,m,0)).getUTCDate();
  const cells=[];for(let i=0;i<off;i++)cells.push(cellHTML(y,m,0,false));for(let d=1;d<=nd;d++)cells.push(cellHTML(y,m,d,true));while(cells.length%7)cells.push(cellHTML(y,m,0,false));
  const a=midnight(y,m,1)/60e3,b=midnight(y,m+1,1)/60e3;
  const sn=SING.filter(e=>e[0]>=a&&e[0]<b);const s0=lastOf(SING,a);
  const sun=[s0,...sn].filter(Boolean).map(e=>`<span><span class="g">${PG[0]}${SG[e[3]]}</span> ${SN[e[3]]}${e[0]>=a?' от '+parts(e[0]*60e3).d+' '+MNg[m-1].slice(0,3)+', '+hm(e[0]*60e3):''} · ${EL[e[3]%4]}, упр. ${RUL[e[3]]}</span>`).join('');
  const g=goodMonth(y,m);
  const good=GC.map(([c,n])=>`<div><b>${n}</b><span>${g[c].length?g[c].join(', '):'–'}</span></div>`).join('');
  h+=`<section class="pp pm"><header class="ph1"><h1>${MN[m-1]} <b>${y}</b></h1><div class="psun">${sun}</div></header>
<div class="pdow">${['Понеделник','Вторник','Сряда','Четвъртък','Петък','Събота','Неделя'].map(w=>`<div>${w}</div>`).join('')}</div>
<div class="pgrid r${cells.length/7}">${cells.join('')}</div>
<div class="pgood"><h3>Подходящи дни</h3><div class="pgl">${good}</div></div>
</section>`}
 $('printRoot').innerHTML=h;for(const t of document.querySelectorAll('#printRoot .top>.txt[style]')){const n=t.nextElementSibling;if(n&&n.classList.contains('ln')){const g=n.querySelector('.g');g.insertAdjacentHTML('afterbegin',`<span class="pl">${({'Първа четвърт':'Първа четв.','Последна четвърт':'Посл. четв.'})[t.textContent]||t.textContent}</span>`);t.remove()}}F=F0;cur=cur0;view=view0;
};
const fitCells=()=>{for(const c of document.querySelectorAll('#printRoot .cell:not(.out)')){if(c.scrollHeight<=c.clientHeight+1)continue;
 for(const [cols,lh] of [[2,1.18],[3,1.18],[3,1.04]]){const a=c.querySelector('.asp');if(a)a.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;c.style.lineHeight=lh;let f=cols==2?7.4:7;while(f>=5.4){c.style.fontSize=f+'pt';if(c.scrollHeight<=c.clientHeight+1)break;f-=.2}if(c.scrollHeight<=c.clientHeight+1)break}}};
const doPrint=async()=>{const y=cur[0];renderPrint(y);document.body.classList.add('printing');await document.fonts.ready;fitCells();document.body.classList.remove('printing');const t=document.title;document.title='Астрологичен календар '+y;setTimeout(()=>{window.print();document.title=t;go()},50)};
$('pr').onclick=doPrint;
/* navigation */
const MINY=2021,MAXY=2037;
const go=()=>{document.body.classList.toggle('yv',view=='y');$('vm').setAttribute('aria-pressed',view=='m');$('vy').setAttribute('aria-pressed',view=='y');
 if(view=='y')renderYear();else{renderMonth();renderDay()}
 const h=view=='y'?'y-'+cur[0]:'m-'+cur[0]+'-'+pad(cur[1]);if(location.hash.slice(1)!=h)history.replaceState(null,'','#'+h);
 $('ysel').value=cur[0];
 $('prev').disabled=view=='y'?cur[0]<=MINY:(cur[0]==MINY&&cur[1]==1);$('next').disabled=view=='y'?cur[0]>=MAXY:(cur[0]==MAXY&&cur[1]==12)};
const step=n=>{if(view=='y'){cur=[Math.min(MAXY,Math.max(MINY,cur[0]+n)),cur[1]]}else{let [y,m]=cur;m+=n;if(m<1){m=12;y--}if(m>12){m=1;y++}if(y<MINY||y>MAXY)return;cur=[y,m];const tk=todayKey();sel=tk.startsWith(y+'-'+pad(m))?tk:y+'-'+pad(m)+'-01'}go()};
const fromHash=()=>{const h=location.hash.slice(1);let mm=h.match(/^m-(\d{4})-(\d{2})$/),yy=h.match(/^y-(\d{4})$/);
 if(mm&&+mm[1]>=MINY&&+mm[1]<=MAXY){view='m';cur=[+mm[1],+mm[2]];const tk=todayKey();sel=tk.startsWith(mm[1]+'-'+mm[2])?tk:mm[1]+'-'+mm[2]+'-01';return true}
 if(yy&&+yy[1]>=MINY&&+yy[1]<=MAXY){view='y';cur=[+yy[1],1];return true}return false};
const start=()=>{const PM=location.hash.match(/^#print-(\d{4})$/);const pm=PM;
 MING=EV.filter(e=>e[1]=='i'&&e[2]==1);SING=EV.filter(e=>e[1]=='i'&&e[2]==0);PHS=EV.filter(e=>e[1]=='p');VOC=EV.filter(e=>e[1]=='v');
 for(let i=0;i<10;i++)STN[i]=EV.filter(e=>e[1]=='s'&&e[2]==i).map(e=>[e[0]*60e3,e[3]]);
 index();
 if(!fromHash()){const p=parts(Date.now());if(p.y<MINY||p.y>MAXY){const yy=p.y<MINY?MINY:MAXY;cur=[yy,1];sel=yy+'-01-01'}else{cur=[p.y,p.m];sel=todayKey()}}
 $('load').hidden=true;$('month').hidden=false;go();if(PM){cur=[+pm[1],1];renderPrint(+pm[1]);document.body.classList.add('printing');document.fonts.ready.then(fitCells)}};
$('place').innerHTML=PLACES.map((p,i)=>`<option value="${i}"${p==PL?' selected':''}>${p[0]}</option>`).join('');
$('place').onchange=e=>{PL=PLACES[+e.target.value];store.set('ac-place',+e.target.value);index();go()};
$('chips').insertAdjacentHTML('beforeend',FILTERS.map(([k,n])=>`<button data-f="${k}" aria-pressed="${!!F[k]}">${n}</button>`).join(''));
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.f;F[k]=F[k]?0:1;b.setAttribute('aria-pressed',!!F[k]);store.set('ac-filters',F);go()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('today').onclick=()=>{const p=parts(Date.now());if(p.y<MINY||p.y>MAXY)return;cur=[p.y,p.m];sel=todayKey();view='m';go();$('grid').querySelector('.today')?.scrollIntoView({block:'nearest'})};
$('vm').onclick=()=>{view='m';if(!sel.startsWith(cur[0]+'-'))sel=cur[0]+'-'+pad(cur[1])+'-01';go()};$('vy').onclick=()=>{view='y';go()};
const pick=el=>{if(!el||!el.dataset.k)return;sel=el.dataset.k;for(const c of $('grid').querySelectorAll('.sel'))c.classList.remove('sel');el.classList.add('sel');renderDay();if(innerWidth<1000)$('day').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
$('grid').onclick=e=>pick(e.target.closest('.cell'));
$('grid').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();pick(e.target.closest('.cell'))}};
$('mg').onclick=e=>{const b=e.target.closest('.mini');if(!b)return;cur=[cur[0],+b.dataset.m];sel=cur[0]+'-'+pad(cur[1])+'-01';const tk=todayKey();if(tk.startsWith(cur[0]+'-'+pad(cur[1])))sel=tk;view='m';go();scrollTo(0,0)};
let nt;$('note').oninput=e=>{clearTimeout(nt);const k=sel,v=e.target.value;nt=setTimeout(()=>{if(v.trim())NOTES[k]=v;else delete NOTES[k];store.set('ac-notes-v1',NOTES);$('nst').textContent='Запазено';const c=$('grid').querySelector(`[data-k="${k}"]`);if(c&&!!c.querySelector('.note-dot')!=!!NOTES[k])renderMonth()},400)};
$('ncopy').onclick=async()=>{const txt=Object.keys(NOTES).sort().map(k=>k+': '+NOTES[k]).join('\n');try{await navigator.clipboard.writeText(txt||'(няма бележки)');$('nst').textContent='Копирано'}catch(e){$('nst').textContent='Копирането не беше разрешено'}};
addEventListener('hashchange',()=>{if(fromHash())go()});
$('ysel').innerHTML=Array.from({length:MAXY-MINY+1},(_,i)=>`<option value="${MINY+i}">${MINY+i}</option>`).join('');
$('ysel').onchange=e=>{const y=+e.target.value;cur=[y,cur[1]];if(view=='m'){const tk=todayKey();sel=tk.startsWith(y+'-'+pad(cur[1]))?tk:y+'-'+pad(cur[1])+'-01'}go()};
if(window.ASTRO_DATA){D=window.ASTRO_DATA;EV=D.ev;start()}else $('load').textContent='Липсва файлът js/data.js – той трябва да е в папка js до index.html.';
}
