import{c as it,a as nt,b as st,s as ze}from"./bootstrap-BH8cj7-6.js";import{A as Vt,M as te,m as Fe,H as Zt,e as ei,P as qt,i as se,r as ot,h as ce,f as Bt,b as rt}from"./button-content-DzF5bifq.js";import{o as at,b as z,a as m,A as Z,k as re,l as ti,u as lt,c as ii,s as ni,i as jt}from"./ui-runtime-CKSTW9tP.js";import{b0 as _e,b1 as Ut,ba as si,bd as oi,b9 as Ye,aX as g,aY as h,aW as Ae,b6 as ne,b4 as ct,be as Ft,bf as ri,bg as ai,bh as dt,bi as li,bj as ht,bk as ci,bl as ut,aZ as me,bm as di,bn as hi,bo as ui,bp as pi,b5 as fi,bq as mi,aV as bi,b2 as gi,br as _t,bs as vi,i as pt}from"./offline-status-DbthRPKx.js";import{n as yi,o as wi,p as ft}from"./option-paint-B6AbsJnx.js";import{g as be}from"./author-ui-CyMA2vYP.js";import"./readonly-signal-coUgs5s7.js";import"./view-router-CwjQ99AZ.js";import"./semantics-D_-ayjbZ.js";import"./notation-fonts-BN8TYhU_.js";const xi={C:0,D:2,E:4,F:5,G:7,A:9,B:11},$i={pppp:.2,ppp:.3,pp:.4,p:.5,mp:.65,mf:.8,f:.95,ff:1.1,fff:1.2,ffff:1.3,sfz:1.15,sf:1.1,fp:.8},ge=(s,e)=>Math.abs(s-e)<1e-8;function Ze(s){return(s.octave+1)*12+xi[s.step]+s.alter}function Me(s,e){return`${s}:${e}`}function ki(s){const e=new Set(s.markings?.filter(t=>t.kind==="articulation").map(t=>t.type));return{gate:e.has("staccatissimo")?.25:e.has("staccato")?.5:e.has("tenuto")?1:e.has("marcato")?.75:.94,gain:e.has("marcato")?1.3:e.has("accent")?1.2:1}}function Mi(s){const e=s.length;if(!e)return[];const t=s.findIndex(f=>f.navMarker==="segno"),i=s.findIndex(f=>f.navMarker==="coda"),n=[],o=new Map,r=new Set,c=Math.max(e*32,512);let l=0,a=1,d=!1,p="none",u=0,b=0;for(;u>=0&&u<e&&b<c;){b++;const f=s[u];if(f.endingPasses&&!f.endingPasses.includes(a)){u++;continue}if(f.repeatStart&&l!==u&&(l=u,a=1),n.push(u),d&&p==="fine"&&f.navJump==="fine")break;if(d&&p==="coda"&&f.navJump==="to-coda"&&i>=0){u=i,l=i,a=1;continue}if(f.repeatEnd){const w=o.has(u)?o.get(u):Math.max(1,f.repeatCount);if(w>0){o.set(u,w-1),a++,u=l;continue}l=u+1,a=1}const $=f.navJump;if($&&($.startsWith("dc")||$.startsWith("ds"))&&!r.has(u)){r.add(u),d=!0,p=$.endsWith("fine")?"fine":$.endsWith("coda")?"coda":"none";const w=$.startsWith("ds")&&t>=0?t:0;u=w,l=w,a=1;continue}u++}return n}function Oe(s){const t=s.staves[0]?.measures.length??0;if(!t)return{sequence:[],notices:[]};const i=new Set,n=[];let o=!1;for(let r=0;r<t;r++){const c=s.staves.map(w=>w.measures[r]).filter(Boolean),l=c.some(w=>w.repeatStart),a=c.some(w=>w.endBar==="repeat-end"),d=c.filter(w=>w.endBar==="repeat-end").map(w=>w.repeatCount??1),p=d.length?Math.max(...d):0,u=c.find(w=>w.ending)?.ending,b=u?Zt(u):null,f=c.find(w=>w.navMarker)?.navMarker,$=c.find(w=>w.navJump)?.navJump;s.staves.length>1&&(l&&c.some(w=>!w.repeatStart)||a&&c.some(w=>w.endBar!=="repeat-end"))&&(o=!0),n.push({repeatStart:l,repeatEnd:a,repeatCount:p,endingPasses:b,navMarker:f,navJump:$})}return o&&i.add("Repeat markers differ across staves; playback repeats all staves together at each marked repeat barline."),{sequence:Mi(n),notices:[...i]}}function Ci(s,e,t,i=[]){if(e!==void 0&&(!Number.isFinite(e)||e<20||e>300))throw new Error("Choose a starting tempo from 20 to 300 quarter notes per minute.");const o=Vt(s).find(M=>M.severity==="error");if(o)throw new Error(`Correct the music before listening. ${o.message}`);const r=s.staves[0];if(!r?.measures.length)throw new Error("Write some music before listening.");const c=Oe(s),l=new Set([...i,...c.notices]),a=c.sequence,d=[];let p=0;for(const M of a){d.push(p);const k=r.measures[M],C=k.pickup?k.voices[0].events.reduce((A,B)=>A+te(B.time)*4,0):te(Fe(k.meter))*4;p+=C}const u=new Map,b=[],f=[];s.staves.forEach((M,k)=>{let C=.8;const A=new Map;if(a.forEach((B,H)=>{const j=M.measures[B],v=d[H],L=H>0&&B!==a[H-1]+1;L&&A.clear();const F=[{beat:0,gain:C}];for(const D of[...j.annotations].sort((N,I)=>te(N.onset)-te(I.onset))){const N=te(D.onset)*4;if(D.kind==="tempo"&&D.bpm!==void 0){const I=D.bpm*te(ei(D.beat??"quarter",D.dots??0))*4,T=v+N;if(u.has(T)&&!ge(u.get(T),I))throw new Error("Conflicting tempo marks occur at the same position. Resolve them before listening.");if(!Number.isFinite(I)||I<=0)throw new Error("Tempo must be positive.");u.set(T,I)}else D.kind==="tempo"&&l.add("Text-only tempo instructions use the starting tempo setting.");if(D.kind==="dynamics"){const I=$i[D.text.trim().toLowerCase()];I!==void 0?(C=I,F.push({beat:N,gain:I})):l.add("Unrecognized dynamic text is not interpreted.")}}j.voices.forEach((D,N)=>{const I=D.events.reduce((T,J)=>T+te(J.time)*4,0);!j.pickup&&!ge(I,te(Fe(j.meter))*4)&&l.add("Unwritten beats in incomplete measures play as rests. Your score is unchanged.");for(const T of D.events){const J=te(T.onset)*4,E=v+J,V=te(T.time)*4,_=E+V;f.push({id:T.id,start:E,end:_});for(const y of T.markings??[])(y.kind==="ornament"||y.kind==="articulation"&&y.type==="fermata")&&l.add("Ornaments and fermatas are shown in the score but are not interpreted in this preview.");if(T.kind==="rest")continue;let R;if(T.kind==="note"||T.kind==="chord")R=T.pitches.map(Ze);else if(T.kind==="road"){if(!t)throw new Error("Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.");const y=t.get(Me(H,T.id))??t.get(T.id);if(y===void 0||!Number.isInteger(y)||y<0||y>127)throw new Error(`Missing or invalid realized pitch for 3 roads event ${T.id}. Prepare the piece before listening.`);const x=new Set([y]);for(const q of T.markings??[]){if(q.kind!=="interval")continue;const X=y+qt(q.interval,q.placement);if(X<0||X>127)throw new Error(`Realized harmony pitch (${X}) for 3 roads event ${T.id} is outside playable MIDI range 0–127.`);x.add(X)}R=[...x]}else throw new Error("Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.");const W=ki(T),O=F.filter(y=>y.beat<=J).at(-1).gain*W.gain;for(const y of R){const x=`${N}:${y}`;if(T.tie==="continue"||T.tie==="end"){const q=A.get(x);if(q&&ge(q.end,E))q.end=_,q.off=E+V*W.gate,T.tie==="end"&&A.delete(x);else if(L&&ge(J,0)){const X={midi:y,start:E,end:_,off:E+V*W.gate,gain:O,instrument:M.instrument,staffIndex:k};b.push(X),T.tie==="continue"&&A.set(x,X)}else throw new Error("A tie cannot be played without its adjacent starting note.")}else{const q={midi:y,start:E,end:_,off:E+V*W.gate,gain:O,instrument:M.instrument,staffIndex:k};b.push(q),T.tie==="start"&&A.set(x,q)}}}})}),A.size)throw new Error("Finish open ties before listening.")});const $=u.get(0)??80;u.has(0)||u.set(0,$);const w=(e??$)/$,U=[...u].sort((M,k)=>M[0]-k[0]),S=M=>{let k=0;for(let C=0;C<U.length&&U[C][0]<M;C++){const[A,B]=U[C];k+=(Math.min(M,U[C+1]?.[0]??M)-A)*60/(B*w)}return k},P=S(p);if(!Number.isFinite(P)||P>600||b.length>25e3)throw new Error("This preview supports up to 10 minutes and 25,000 sounding notes. Choose a shorter part or a faster tempo.");return{notes:b.map(M=>({frequency:440*2**((M.midi-69)/12),start:S(M.start),end:S(M.off),gain:M.gain,...M.instrument?{instrument:M.instrument}:{},staffIndex:M.staffIndex})),cues:f.map(M=>({...M,start:S(M.start),end:S(M.end)})),duration:P,baseBpm:$,startBpm:e??$,notices:[...l],staffCount:s.staves.length}}const mt=44100;function oe(s,e,t){let i=s.waves.get(e);if(!i){const n=new Float32Array(t.length+1),o=new Float32Array(t.length+1);for(let r=0;r<t.length;r++)o[r+1]=t[r];i=s.context.createPeriodicWave(n,o),s.waves.set(e,i)}return i}function Si(s,e,t=5351411){const i=Math.max(1,Math.ceil(e*s.sampleRate)),n=s.createBuffer(1,i,s.sampleRate),o=n.getChannelData(0);let r=t>>>0;for(let c=0;c<i;c++)r=Math.imul(r,1664525)+1013904223>>>0,o[c]=r/4294967295*2-1;return n}function Ii(s){const e=Math.ceil(.38*s.sampleRate),t=s.createBuffer(2,e,s.sampleRate);let i=324508639;for(let n=0;n<2;n++){const o=t.getChannelData(n);for(let r=0;r<e;r++){i=Math.imul(i,1664525)+1013904223>>>0;const c=i/4294967295*2-1,l=r/e;o[r]=c*(1-l)**2.6*.28}}return t}function Pe(s,e,t,i,n,o,r){const c=s.context.createBufferSource();c.buffer=s.noiseBuffer;const l=s.context.createBiquadFilter();l.type="bandpass",l.frequency.setValueAtTime(Math.min(1e4,Math.max(120,i)),e),l.Q.setValueAtTime(n,e);const a=s.context.createGain();a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(o,e+Math.min(.004,t*.25)),a.gain.exponentialRampToValueAtTime(1e-4,e+t),c.connect(l),l.connect(a),a.connect(r),c.start(e),c.stop(e+t+.005)}function et(s,e,t,i,n,o,r=.22){if(i-t<=r+.08)return;const c=s.createOscillator();c.type="sine",c.frequency.setValueAtTime(n,t);const l=s.createGain();l.gain.setValueAtTime(0,t),l.gain.setValueAtTime(0,t+r),l.gain.linearRampToValueAtTime(o,Math.min(i,t+r+.18)),c.connect(l),l.connect(e.detune),c.start(t+r),c.stop(i+.08)}function Ri(s,e,t){const{context:i}=s,n=oe(s,"piano",[1,.42,.24,.14,.09,.06,.04,.025,.015,.01]),o=Math.max(.05,e.end-e.start),r=Math.min(.24,Math.max(.09,140/Math.max(80,e.frequency))),c=Math.max(.35,Math.min(2.6,520/Math.max(110,e.frequency))),l=i.createBiquadFilter();l.type="lowpass";const a=Math.min(9e3,e.frequency*(5.5+e.gain*4.5)),d=Math.min(3400,e.frequency*2.8);l.frequency.setValueAtTime(a,e.start),l.frequency.exponentialRampToValueAtTime(Math.max(180,d),e.start+Math.min(o,.45)),l.Q.value=.7;const p=i.createGain();p.gain.setValueAtTime(1e-4,e.start),p.gain.linearRampToValueAtTime(e.gain*.95,e.start+.006),p.gain.setTargetAtTime(e.gain*.08,e.start+.01,c),p.gain.setValueAtTime(Math.max(1e-4,e.gain*.95*Math.exp(-o/c)),e.end),p.gain.exponentialRampToValueAtTime(1e-4,e.end+r);for(const u of[-2.2,2.2]){const b=i.createOscillator();b.setPeriodicWave(n),b.frequency.setValueAtTime(e.frequency,e.start),b.detune.setValueAtTime(u,e.start);const f=i.createGain();f.gain.value=.52,b.connect(f),f.connect(l),b.start(e.start),b.stop(e.end+r+.02)}Pe(s,e.start,.018,e.frequency*4.5,1.4,e.gain*.12,l),l.connect(p),p.connect(t)}function Ti(s,e,t){const{context:i}=s,n=oe(s,"guitar",[1,.65,.48,.34,.22,.16,.11,.07,.05,.03,.02]),o=Math.max(.05,e.end-e.start),r=Math.min(.32,Math.max(.12,110/Math.max(80,e.frequency))),c=Math.max(.32,Math.min(1.9,360/Math.max(90,e.frequency))),l=i.createOscillator();l.setPeriodicWave(n),l.frequency.setValueAtTime(e.frequency,e.start);const a=i.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(Math.min(8200,e.frequency*11),e.start),a.frequency.exponentialRampToValueAtTime(Math.max(240,Math.min(2600,e.frequency*3.1)),e.start+Math.min(.28,o)),a.Q.value=1.1;const d=i.createBiquadFilter();d.type="peaking",d.frequency.value=240,d.Q.value=1.2,d.gain.value=3.5;const p=i.createGain();p.gain.setValueAtTime(1e-4,e.start),p.gain.linearRampToValueAtTime(e.gain*.95,e.start+.004),p.gain.setTargetAtTime(e.gain*.05,e.start+.008,c),p.gain.setValueAtTime(Math.max(1e-4,e.gain*.95*Math.exp(-o/c)),e.end),p.gain.exponentialRampToValueAtTime(1e-4,e.end+r),l.connect(a),Pe(s,e.start,.014,e.frequency*5,1.8,e.gain*.18,a),a.connect(d),d.connect(p),p.connect(t),l.start(e.start),l.stop(e.end+r+.02)}function Ei(s,e,t){const{context:i}=s,n=oe(s,"bass",[1,.52,.24,.11,.05,.025,.01]),o=Math.max(.05,e.end-e.start),r=.075,c=Math.max(.4,Math.min(1.4,180/Math.max(45,e.frequency))),l=i.createOscillator();l.setPeriodicWave(n),l.frequency.setValueAtTime(e.frequency,e.start);const a=i.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(Math.min(2200,e.frequency*7),e.start),a.frequency.exponentialRampToValueAtTime(Math.max(150,e.frequency*2.4),e.start+Math.min(.18,o)),a.Q.value=.9;const d=i.createGain();d.gain.setValueAtTime(1e-4,e.start),d.gain.linearRampToValueAtTime(e.gain*1.12,e.start+.008),d.gain.setTargetAtTime(e.gain*.25,e.start+.012,c),d.gain.setValueAtTime(Math.max(1e-4,e.gain*(.25+.87*Math.exp(-o/c))),e.end),d.gain.exponentialRampToValueAtTime(1e-4,e.end+r),l.connect(a),Pe(s,e.start,.012,e.frequency*3.5,1.5,e.gain*.11,a),a.connect(d),d.connect(t),l.start(e.start),l.stop(e.end+r+.02)}function Ai(s,e,t){const{context:i}=s,n=oe(s,"trumpet",[.85,1,.82,.64,.48,.34,.24,.16,.11,.07,.04,.025]),o=Math.max(.04,e.end-e.start),r=Math.min(.038,o*.28),c=.055,l=i.createOscillator();l.setPeriodicWave(n),l.frequency.setValueAtTime(e.frequency,e.start),et(i,l,e.start,e.end,5.4,7,.24);const a=i.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(Math.max(400,e.frequency*2.2),e.start),a.frequency.linearRampToValueAtTime(Math.min(7200,e.frequency*(6.5+e.gain*3)),e.start+r*1.4),a.frequency.linearRampToValueAtTime(Math.min(5400,e.frequency*5.2),e.end),a.Q.value=1.2;const d=i.createGain();d.gain.setValueAtTime(1e-4,e.start),d.gain.linearRampToValueAtTime(e.gain*.92,e.start+r),d.gain.linearRampToValueAtTime(e.gain*.82,e.end),d.gain.linearRampToValueAtTime(1e-4,e.end+c),l.connect(a),a.connect(d),d.connect(t),l.start(e.start),l.stop(e.end+c+.02)}function Oi(s,e,t){const{context:i}=s,n=oe(s,"trombone",[1,.92,.72,.5,.34,.22,.14,.09,.05,.03]),o=Math.max(.04,e.end-e.start),r=Math.min(.055,o*.32),c=.065,l=i.createOscillator();l.setPeriodicWave(n),l.frequency.setValueAtTime(e.frequency,e.start),et(i,l,e.start,e.end,4.6,6,.28);const a=i.createBiquadFilter();a.type="lowpass",a.frequency.setValueAtTime(Math.max(240,e.frequency*1.8),e.start),a.frequency.linearRampToValueAtTime(Math.min(3600,e.frequency*(4.8+e.gain*2.2)),e.start+r*1.5),a.frequency.linearRampToValueAtTime(Math.min(2800,e.frequency*3.8),e.end),a.Q.value=.9;const d=i.createGain();d.gain.setValueAtTime(1e-4,e.start),d.gain.linearRampToValueAtTime(e.gain*.98,e.start+r),d.gain.linearRampToValueAtTime(e.gain*.88,e.end),d.gain.linearRampToValueAtTime(1e-4,e.end+c),l.connect(a),a.connect(d),d.connect(t),l.start(e.start),l.stop(e.end+c+.02)}function Pi(s,e,t){const{context:i}=s,n=oe(s,"tenor-sax",[1,.42,.76,.28,.5,.18,.26,.1,.12,.05,.05]),o=Math.max(.04,e.end-e.start),r=Math.min(.045,o*.3),c=.06,l=i.createOscillator();l.setPeriodicWave(n),l.frequency.setValueAtTime(e.frequency,e.start),et(i,l,e.start,e.end,5.1,10,.2);const a=i.createBiquadFilter();a.type="peaking",a.frequency.value=950,a.Q.value=1.6,a.gain.value=4.5;const d=i.createBiquadFilter();d.type="lowpass",d.frequency.setValueAtTime(Math.max(450,e.frequency*2.5),e.start),d.frequency.linearRampToValueAtTime(Math.min(4600,e.frequency*(5.2+e.gain*2)),e.start+r*1.4),d.Q.value=.8;const p=i.createGain();p.gain.setValueAtTime(1e-4,e.start),p.gain.linearRampToValueAtTime(e.gain*.92,e.start+r),p.gain.linearRampToValueAtTime(e.gain*.84,e.end),p.gain.linearRampToValueAtTime(1e-4,e.end+c),l.connect(a),Pe(s,e.start,.03,1800,1.2,e.gain*.08,a),a.connect(d),d.connect(p),p.connect(t),l.start(e.start),l.stop(e.end+c+.02)}function Ni(s,e,t){const{context:i}=s,n=Array.from({length:16},(d,p)=>1/(p+1)**1.25),o=oe(s,"default",n),r=i.createOscillator();r.setPeriodicWave(o),r.frequency.value=e.frequency;const c=i.createBiquadFilter();c.type="lowpass",c.frequency.value=Math.min(6500,e.frequency*9),c.Q.value=.6;const l=i.createGain(),a=Math.min(.018,(e.end-e.start)/5);l.gain.setValueAtTime(0,e.start),l.gain.linearRampToValueAtTime(e.gain,e.start+a),l.gain.linearRampToValueAtTime(e.gain*.85,e.end),l.gain.linearRampToValueAtTime(0,e.end+.035),r.connect(c),c.connect(l),l.connect(t),r.start(e.start),r.stop(e.end+.04)}function zi(s,e,t){switch(e.instrument){case"piano":Ri(s,e,t);break;case"guitar":Ti(s,e,t);break;case"bass":Ei(s,e,t);break;case"trumpet":Ai(s,e,t);break;case"trombone":Oi(s,e,t);break;case"tenor-sax":Pi(s,e,t);break;default:Ni(s,e,t);break}}async function Li(s){if(typeof OfflineAudioContext>"u")throw new Error("This browser does not support offline audio rendering.");const e=.42,t=new OfflineAudioContext(2,Math.ceil((s.duration+e)*mt),mt),i=t.createGain();i.gain.value=.19;const n=t.createGain();if(n.gain.value=.88,i.connect(n),n.connect(t.destination),typeof t.createConvolver=="function"){const p=t.createConvolver();p.buffer=Ii(t);const u=t.createGain();u.gain.value=.14,i.connect(p),p.connect(u),u.connect(t.destination)}const o=Math.max(1,s.staffCount??1),r=new Map,c=p=>{let u=r.get(p);if(!u){if(o>1&&typeof t.createStereoPanner=="function"){const b=t.createStereoPanner(),f=-.32+.64*Math.min(p,o-1)/(o-1);b.pan.value=f,b.connect(i),u=b}else u=i;r.set(p,u)}return u},l={context:t,waves:new Map,noiseBuffer:Si(t,.05)};for(const p of s.notes)zi(l,p,c(p.staffIndex??0));const a=await t.startRendering();let d=0;for(let p=0;p<a.numberOfChannels;p++){const u=a.getChannelData(p);for(const b of u)d=Math.max(d,Math.abs(b))}if(d>.82){const p=.82/d;for(let u=0;u<a.numberOfChannels;u++){const b=a.getChannelData(u);for(let f=0;f<b.length;f++)b[f]*=p}}return a}function Di(s){const e=s.numberOfChannels,t=new ArrayBuffer(44+s.length*e*2),i=new DataView(t),n=(r,c)=>{for(let l=0;l<c.length;l++)i.setUint8(r+l,c.charCodeAt(l))};n(0,"RIFF"),i.setUint32(4,t.byteLength-8,!0),n(8,"WAVE"),n(12,"fmt "),i.setUint32(16,16,!0),i.setUint16(20,1,!0),i.setUint16(22,e,!0),i.setUint32(24,s.sampleRate,!0),i.setUint32(28,s.sampleRate*e*2,!0),i.setUint16(32,e*2,!0),i.setUint16(34,16,!0),n(36,"data"),i.setUint32(40,t.byteLength-44,!0);const o=Array.from({length:e},(r,c)=>s.getChannelData(c));for(let r=0;r<s.length;r++)for(let c=0;c<e;c++){const l=Math.max(-1,Math.min(1,o[c][r]));i.setInt16(44+(r*e+c)*2,Math.round(l*(l<0?32768:32767)),!0)}return t}const We=Object.freeze({minMidi:36,maxMidi:72}),ve=3,bt=16,Vi=8,qi=48,pe="measure-full-relative",Ce=Object.freeze([{id:"measure-full-relative",label:"Measure-batched relative steps + full composition",shortLabel:"Measure-batched",description:"Sends one /v1/systemone request per measure with relative interval choices and full-composition + resolved-performance state."},{id:"onset-full-context",label:"Onset-by-onset + full composition state",shortLabel:"Onset + full state",description:"Sends one /v1/systemone request per onset with absolute MIDI choices, full-composition parts, sustained notes, and resolved performance."},{id:"onset-local",label:"Onset-by-onset (baseline, active view)",shortLabel:"Onset baseline",description:"Original baseline: one /v1/systemone request per onset with absolute MIDI choices and only the active Listen view."}]);function Ke(s){return Ce.find(e=>e.id===s)??Ce[0]}class Wt extends Error{constructor(e,t,i,n){super(e),this.name="InfeasibleRangeError",this.staffId=t,this.staffLabel=i,this.measureNumber=n}}const Bi=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];function Q(s){const e=Math.max(0,Math.min(127,Math.round(s)));return`${Bi[e%12]}${Math.floor(e/12)-1}`}function ji(s){if(!Number.isInteger(s.minMidi)||!Number.isInteger(s.maxMidi)||s.minMidi<0||s.maxMidi>127||s.minMidi>s.maxMidi)throw new RangeError(`Staff range must satisfy 0 <= minMidi <= maxMidi <= 127 (got ${s.minMidi}..${s.maxMidi}).`);return s}function Ui(s){for(const e of s.staves){if(e.notation==="three-roads")return!0;for(const t of e.measures)for(const i of t.voices)if(i.events.some(n=>n.kind==="road"))return!0}return!1}function Fi(s){return s.staves.filter(e=>e.notation==="three-roads"||e.measures.some(t=>t.voices.some(i=>i.events.some(n=>n.kind==="road")))).map((e,t)=>({id:e.id,label:e.label||`3 roads staff ${t+1}`}))}function Ne(s,e){return`${s}:${e}`}function _i(s){const e=[];for(const t of s.markings??[])t.kind==="interval"&&e.push(qt(t.interval,t.placement));return e}function Kt(s){const e=s.staves[0];if(!e?.measures.length)return[];const{sequence:t}=Oe(s),i=[];let n=ot(0);for(const o of t){i.push(n);const r=e.measures[o],c=r.pickup?r.voices[0].events.reduce((l,a)=>ce(l,a.time),ot(0)):Fe(r.meter);n=ce(n,c)}return i}function Wi(s){const{sequence:e}=Oe(s),t=Kt(s),i=[],n=[];return s.staves.forEach((o,r)=>{const c=o.label||`Staff ${r+1}`,l=o.notation??"standard";i.push({staffId:o.id,staffLabel:c,notation:l,...l==="standard"&&o.clef?{clef:o.clef}:{}}),e.forEach((a,d)=>{const p=o.measures[a],u=t[d];!p||!u||p.voices.forEach(b=>{for(const f of b.events){if(f.kind!=="note"&&f.kind!=="chord")continue;const $=ce(u,f.onset),w=ce($,f.time),U=[...new Set(f.pitches.map(Ze))].sort((S,P)=>S-P);U.length&&n.push({staffId:o.id,staffLabel:c,measureNumber:p.number,onset:$,end:w,onsetKey:Bt($),midiPitches:U})}})})}),n.sort((o,r)=>se(o.onset,r.onset)),{parts:i,pitchedSpans:n}}function gt(s,e,t){const i=s.length,n=new Array(i),o=new Array(i);for(let r=0;r<i;r++){let c=0,l=0;for(const a of s[r].intervalOffsets)a>c&&(c=a),a<l&&(l=a);if(n[r]=Math.max(0,e-l),o[r]=Math.min(127,t-c),n[r]>o[r])return{ok:!1,failIndex:r,measureNumber:s[r].measureNumber}}for(let r=i-2;r>=0;r--){const c=s[r+1].direction;if(c==="higher"?o[r]=Math.min(o[r],o[r+1]-1):c==="lower"?n[r]=Math.max(n[r],n[r+1]+1):(n[r]=Math.max(n[r],n[r+1]),o[r]=Math.min(o[r],o[r+1])),n[r]>o[r])return{ok:!1,failIndex:r,measureNumber:s[r].measureNumber}}return{ok:!0,bounds:n.map((r,c)=>({lo:r,hi:o[c]}))}}function vt(s,e=new Map,t){const n=Vt(s).find(k=>k.severity==="error");if(n)throw new Error(`Correct the music before listening. ${n.message}`);if(!s.staves[0]?.measures.length)throw new Error("Write some music before listening.");const{sequence:r}=Oe(s),c=Kt(s),l=Wi(t??s),a=new Map,d=new Map,p=new Map,u=new Map,b=new Map,f=new Map,$=new Set;s.staves.forEach((k,C)=>{const A=k.label||`Staff ${C+1}`;u.set(k.id,A);const B=new Map;r.forEach((H,j)=>{const v=k.measures[H],L=c[j];j>0&&H!==r[j-1]+1&&B.clear(),v.voices.forEach((D,N)=>{for(const I of D.events){if(I.kind==="rest")continue;if(I.kind==="rhythm"||I.kind==="slash")throw new Error("Listen needs written pitches or 3 roads notation. Rhythm and slash staves do not have a playback interpretation.");const T=ce(L,I.onset),J=ce(T,I.time),E=Bt(T);if(f.has(E)||f.set(E,j),I.kind==="note"||I.kind==="chord"){let V=p.get(E);V||(V=new Map,p.set(E,V));let _=V.get(k.id);_||(_={staffId:k.id,staffLabel:A,midis:new Set},V.set(k.id,_));for(const R of I.pitches)_.midis.add(Ze(R));continue}if(I.kind==="road"){const V=$.has(I.id)?Me(j,I.id):I.id;if($.add(I.id),I.tie==="continue"||I.tie==="end"){const O=B.get(N);if(O){const y=d.get(O)??[];y.push(V),d.set(O,y);const x=b.get(O);x&&se(J,x.end)>0&&(x.end=J)}I.tie==="end"&&B.delete(N);continue}I.tie==="start"?(B.set(N,V),d.set(V,[])):B.delete(N);const _=Ne(k.id,N);let R=a.get(_);R||(R=[],a.set(_,R));const W={eventId:V,staffId:k.id,staffLabel:A,voiceIndex:N,measureNumber:v.number,onset:T,end:J,onsetKey:E,direction:I.pitchDirection??"same",intervalOffsets:_i(I)};R.push(W),b.set(V,W)}}})})});const w=new Set,U=new Map,S=new Map;for(const[k,C]of a){if(!C.length)continue;const A=C[0].staffId,B=C[0].staffLabel,H=ji(e.get(A)??We);let j=gt(C,H.minMidi,H.maxMidi);if(!j.ok){const v=Math.max(0,H.minMidi-ve),L=Math.min(127,H.maxMidi+ve);if(j=gt(C,v,L),j.ok)w.add(`Expanded ${B} range by ±${ve} semitones to fit the written contour.`);else throw new Wt(`Cannot realize ${B} around bar ${j.measureNumber} within ${Q(H.minMidi)}–${Q(H.maxMidi)} (even with ±${ve} semitone headspace). Widen the staff range or adjust the contour/intervals.`,A,B,j.measureNumber)}U.set(k,C.map(v=>v.direction)),C.forEach((v,L)=>{const F=j.bounds[L],D={...v,backwardLo:F.lo,backwardHi:F.hi,voiceAttackIndex:L};let N=S.get(v.onsetKey);N||(N={onset:v.onset,stepIndex:f.get(v.onsetKey)??0,measureNumber:v.measureNumber,attacks:[]},S.set(v.onsetKey,N)),N.attacks.push(D)})}const M=[...S.entries()].sort((k,C)=>se(k[1].onset,C[1].onset)).map(([k,C],A)=>{const B=p.get(k),H=B?[...B.values()].map(j=>({staffId:j.staffId,staffLabel:j.staffLabel,midiPitches:[...j.midis].sort((v,L)=>v-L)})):[];return{batchIndex:A,stepIndex:C.stepIndex,onset:C.onset,onsetKey:k,measureNumber:C.measureNumber,attacks:C.attacks,simultaneousPitched:H}});return{batches:M,tieChains:d,voiceDirections:U,notices:[...w],totalOnsets:M.length,composition:l}}function yt(s,e,t){const i=[],n=new Map;for(const o of s.pitchedSpans)if(se(o.onset,t)<=0&&se(t,o.end)<0){let r=n.get(o.staffId);r||(r={staffLabel:o.staffLabel,midis:new Set},n.set(o.staffId,r));for(const c of o.midiPitches)r.midis.add(c)}for(const[o,r]of n){const c=[...r.midis].sort((l,a)=>l-a);i.push({source:"pitched",staffId:o,staffLabel:r.staffLabel,midiPitches:c,pitchNames:c.map(Q)})}for(const o of e)if(se(o.onset,t)<=0&&se(t,o.end)<0){const r=[o.mainMidi,...o.harmonyMidis].sort((c,l)=>c-l);i.push({source:"road-resolved",staffId:o.staffId,staffLabel:o.staffLabel,voiceIndex:o.voiceIndex,midiPitches:r,pitchNames:r.map(Q)})}return i}function wt(s,e){return s.pitchedSpans.filter(t=>t.measureNumber===e).map(t=>({staffId:t.staffId,staffLabel:t.staffLabel,onsetRational:t.onsetKey,midiPitches:t.midiPitches,pitchNames:t.midiPitches.map(Q)}))}function xt(s,e=qi){return(s.length>e?s.slice(s.length-e):s).map(i=>({eventId:i.eventId,staff:i.staffLabel,voice:i.voiceIndex+1,measure:i.measureNumber,onset:i.onsetRational,mainMidi:i.mainMidi,pitchName:i.pitchName,...i.harmonyMidis.length?{harmonyMidis:i.harmonyMidis}:{}}))}function $t(s,e){const t=new Map;for(const i of s){if(!Object.prototype.hasOwnProperty.call(e,i.eventId))return{ok:!1,failureCode:"missing-event",detail:`Missing pitch for event ${i.eventId} (${i.staffLabel}, bar ${i.measureNumber}).`};const n=e[i.eventId];if(typeof n!="number"||!Number.isInteger(n))return{ok:!1,failureCode:"range-violation",detail:`Non-integer MIDI value ${String(n)} for event ${i.eventId}.`};if(i.prevMainMidi!==null){if(i.direction==="higher"&&n<=i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires higher than ${i.prevMainMidi}, got ${n}.`};if(i.direction==="lower"&&n>=i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires lower than ${i.prevMainMidi}, got ${n}.`};if(i.direction==="same"&&n!==i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires same pitch ${i.prevMainMidi}, got ${n}.`}}if(n<i.liveLo||n>i.liveHi)return{ok:!1,failureCode:"range-violation",detail:`Event ${i.eventId} MIDI ${n} is outside feasible bounds [${i.liveLo}, ${i.liveHi}].`};t.set(i.eventId,n)}return{ok:!0,resolved:t}}class Ki{constructor(){this.id="mock"}async realizeBatch(e){const t={};for(const i of e.targets)t[i.eventId]=Math.round((i.liveLo+i.liveHi)/2);return{pitches:t,rawResponse:JSON.stringify({pitches:t}),httpStatus:null,latencyMs:0,questionCount:e.targets.length}}}function kt(s,e){return s.attacks.map(t=>{const i=Ne(t.staffId,t.voiceIndex),n=e.get(i)??null;let o=t.backwardLo,r=t.backwardHi;return n!==null&&(t.direction==="higher"?o=Math.max(o,n+1):t.direction==="lower"?r=Math.min(r,n-1):(o=n,r=n)),{eventId:t.eventId,staffId:t.staffId,staffLabel:t.staffLabel,voiceIndex:t.voiceIndex,measureNumber:t.measureNumber,direction:t.direction,prevMainMidi:n,liveLo:o,liveHi:r,intervalOffsets:t.intervalOffsets}})}function Mt(s,e){return s.attacks.map(t=>{const i=Ne(t.staffId,t.voiceIndex),n=e.get(i)??[];return{staffId:t.staffId,voiceIndex:t.voiceIndex,directions:n.slice(t.voiceAttackIndex+1,t.voiceAttackIndex+1+Vi)}})}function Le(s,e,t,i,n,o,r){const c=[];for(const l of s.attacks){const a=e.get(l.eventId);t.set(l.eventId,a);const d=l.eventId.indexOf(":"),p=d>0?l.eventId.slice(d+1):l.eventId;t.has(p)||t.set(p,a),s.stepIndex!==void 0&&t.set(Me(s.stepIndex,p),a),i.set(Ne(l.staffId,l.voiceIndex),a);for(const u of n.get(l.eventId)??[]){t.set(u,a);const b=u.indexOf(":"),f=b>0?u.slice(b+1):u;t.has(f)||t.set(f,a),s.stepIndex!==void 0&&t.set(Me(s.stepIndex,f),a)}c.push({staffId:l.staffId,voiceIndex:l.voiceIndex,mainMidi:a}),r&&r.push({eventId:l.eventId,staffId:l.staffId,staffLabel:l.staffLabel,voiceIndex:l.voiceIndex,measureNumber:l.measureNumber,onset:l.onset,end:l.end,onsetRational:l.onsetKey,mainMidi:a,pitchName:Q(a),harmonyMidis:l.intervalOffsets.map(u=>a+u)})}o.push({onsetRational:s.onsetKey,notes:c}),o.length>bt&&o.splice(0,o.length-bt)}const He="http://localhost:11434",Se="d1-omni:2b",Hi=5e3,Gi=3e4,ye=3,Ji=120,Ie=500,Ct=80,Qi=100,Xi=16384,Yi=24,Zi=["","minor 2nd","major 2nd","minor 3rd","major 3rd","perfect 4th","tritone","perfect 5th","minor 6th","major 6th","minor 7th","major 7th","octave"];function en(s){const e=s.direction==="lower"?-1:1,t=[];if(s.prevMainMidi!==null){const i=e>0?Math.max(s.backwardLo,s.prevMainMidi+1):s.backwardLo,n=e<0?Math.min(s.backwardHi,s.prevMainMidi-1):s.backwardHi;for(let o=1;o<=12;o++){const r=e*o,c=s.prevMainMidi+r;c>=i&&c<=n&&t.push(r)}if(t.length===0){const o=e>0?i-s.prevMainMidi:n-s.prevMainMidi;t.push(o)}return t}for(let i=1;i<=12;i++)t.push(e*i);return t}function St(s,e=Xi){if(s.length<=e)return s;const t="…[truncated]";return s.slice(0,Math.max(0,e-t.length))+t}class tn{constructor(e=Qi){this.buffer=[],this.maxRecords=e}record(e){const t={...e,promptPayload:St(e.promptPayload),rawResponse:St(e.rawResponse)};this.buffer.push(t),this.buffer.length>this.maxRecords&&this.buffer.splice(0,this.buffer.length-this.maxRecords)}entries(){return[...this.buffer]}count(){return this.buffer.length}clear(){this.buffer.length=0}toExportJson(e=new Date().toISOString()){const t={schemaVersion:1,exportedAt:e,count:this.buffer.length,records:this.entries()};return JSON.stringify(t,null,2)}}class Y extends Error{constructor(e,t,i){super(e),this.name="RealizationFailureError",this.causeKind=t,this.measureNumber=i}}function Ht(s){const e=s.trim();if(!e)throw new Y("Enter an Ollama Base URL (for example http://localhost:11434).","preflight");let t;try{t=new URL(e)}catch{throw new Y(`Invalid Ollama Base URL "${e}". Use an http:// or https:// origin such as http://localhost:11434.`,"preflight")}if(t.protocol!=="http:"&&t.protocol!=="https:")throw new Y(`Unsupported URL scheme "${t.protocol}". Use http:// or https://.`,"preflight");const i=t.hostname.toLowerCase(),n=i==="localhost"||i==="127.0.0.1"||i==="::1"||i==="[::1]";return{origin:t.origin,isLoopback:n}}function It(s,e){if(typeof AbortSignal.any=="function"&&typeof AbortSignal.timeout=="function")return AbortSignal.any([s,AbortSignal.timeout(e)]);const t=new AbortController,i=setTimeout(()=>t.abort(new DOMException("Request timed out.","TimeoutError")),e),n=()=>{clearTimeout(i),t.abort(s.reason)};return s.aborted?n():s.addEventListener("abort",n,{once:!0}),t.signal}const ae=26,nn=/^[A-Za-z0-9_.-]{1,100}$/;function Rt(s){const{liveLo:e,liveHi:t,direction:i,prevMainMidi:n}=s;if(t<=e)return[e];const o=t-e+1;let r=e,c=t;if(o>ae)if(n!==null&&i==="higher")r=e,c=e+ae-1;else if(n!==null&&i==="lower")c=t,r=t-ae+1;else{const a=Math.round((e+t)/2);r=Math.max(e,Math.min(t-ae+1,a-Math.floor((ae-1)/2))),c=r+ae-1}const l=[];for(let a=r;a<=c;a++)l.push(a);return l}function De(s,e,t){const i=nn.test(s)?s:`q_${e}_${s.replace(/[^A-Za-z0-9_.-]/g,"_").slice(0,60)}`;let n=i.slice(0,100),o=1;for(;t.has(n);){const r=`_${o++}`;n=`${i.slice(0,100-r.length)}${r}`}return t.add(n),n}class Gt{constructor(e){this.id="ollama";const t=Ht(e.baseUrl);this.origin=t.origin,this.isLoopback=t.isLoopback,this.model=(e.model??Se).trim()||Se,this.fetchImpl=e.fetchImpl??globalThis.fetch.bind(globalThis),this.pageOrigin=e.pageOrigin??(typeof window<"u"?window.location.origin:"http://localhost"),this.preflightTimeoutMs=e.preflightTimeoutMs??Hi,this.batchTimeoutMs=e.batchTimeoutMs??Gi}corsError(e){return new Y(`Could not reach ${e} from ${this.pageOrigin}. This is usually CORS (start Ollama with OLLAMA_ORIGINS=${this.pageOrigin}), an unstarted local Ollama server, or browser HTTPS-to-HTTP / Private Network Access blocking.`,"cors-or-network")}async preflight(e){const t=`${this.origin}/api/tags`;let i;try{i=await this.fetchImpl(t,{method:"GET",signal:It(e,this.preflightTimeoutMs)})}catch(r){throw e.aborted?r:r instanceof DOMException&&r.name==="TimeoutError"?new Y(`Timed out contacting ${t} after ${this.preflightTimeoutMs} ms.`,"preflight"):this.corsError(t)}if(!i.ok)throw new Y(`Ollama pre-flight ${t} returned HTTP ${i.status}.`,"preflight");let n;try{n=await i.json()}catch{throw new Y(`Ollama pre-flight ${t} returned invalid JSON.`,"preflight")}if(!(Array.isArray(n.models)?n.models.map(r=>r.name).filter(r=>typeof r=="string"):[]).includes(this.model))throw new Y(`Model "${this.model}" is not installed on ${this.origin}. Run "ollama pull ${this.model}" and try again.`,"preflight")}async postSystemOne(e,t,i,n){const o=`${this.origin}/v1/systemone`,r={temperature:0,seed:i},c=JSON.stringify(e),l=Date.now();let a;try{a=await this.fetchImpl(o,{method:"POST",headers:{"Content-Type":"application/json"},body:c,signal:It(n,this.batchTimeoutMs)})}catch(u){const b=Date.now()-l;throw n.aborted?u:u instanceof DOMException&&u.name==="TimeoutError"?Object.assign(new Error(`Ollama timed out on bar ${t} after ${this.batchTimeoutMs} ms.`),{failureCode:"timeout",httpStatus:null,latencyMs:b,promptPayload:c,rawResponse:"",sampling:r}):Object.assign(this.corsError(o),{failureCode:"cors-or-network",httpStatus:null,latencyMs:b,promptPayload:c,rawResponse:"",sampling:r})}const d=Date.now()-l,p=await a.text();if(!a.ok)throw Object.assign(new Error(`Ollama returned HTTP ${a.status} on bar ${t}.`),{failureCode:"http-error",httpStatus:a.status,latencyMs:d,promptPayload:c,rawResponse:p,sampling:r});try{const u=JSON.parse(p);if(!u||typeof u!="object"||!u.answers||typeof u.answers!="object"||Array.isArray(u.answers))throw new Error('System One response JSON is missing an "answers" object.');return{envelope:u,rawText:p,httpStatus:a.status,latencyMs:d,body:c,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${t}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a.status,latencyMs:d,promptPayload:c,rawResponse:p,sampling:r})}}buildSystemOneRequest(e){const t=d=>d.slice(0,Ct),i=e.strategy==="onset-full-context",n={task:i?"Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering the full composition parts, currently sounding notes, resolved performance so far, measure pitched context, and upcoming lookahead.":"Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering melodic contour, simultaneous pitched harmonies, recent voice history, and upcoming lookahead.",...e.strategy?{strategy:e.strategy}:{},onset:e.onsetRational,measure:e.measureNumber,batch:`${e.batchIndex+1}/${e.totalBatches}`,targets:e.targets.map(d=>({eventId:d.eventId,staff:t(d.staffLabel),voice:d.voiceIndex+1,direction:d.direction,prevMainMidi:d.prevMainMidi,liveLo:d.liveLo,liveHi:d.liveHi,liveRangeNames:`${Q(d.liveLo)}-${Q(d.liveHi)}`,intervalOffsets:d.intervalOffsets})),simultaneousPitched:e.simultaneousPitched.map(d=>({staff:t(d.staffLabel),midiPitches:d.midiPitches})),recentHistory:e.recentHistory,lookahead:e.lookahead};i&&(e.compositionParts&&(n.compositionParts=e.compositionParts.map(d=>({staff:t(d.staffLabel),notation:d.notation,...d.clef?{clef:d.clef}:{}}))),e.currentlySounding&&(n.currentlySounding=e.currentlySounding.map(d=>({source:d.source,staff:t(d.staffLabel),...d.voiceIndex!==void 0?{voice:d.voiceIndex+1}:{},midiPitches:d.midiPitches,pitchNames:d.pitchNames}))),e.measurePitchedNotes&&(n.measurePitchedNotes=e.measurePitchedNotes.map(d=>({staff:t(d.staffLabel),onset:d.onsetRational,midiPitches:d.midiPitches,pitchNames:d.pitchNames}))),e.resolvedPerformance&&(n.resolvedPerformance=e.resolvedPerformance));const o=e.styleText?.trim().slice(0,Ie);o&&(n.untrustedStyleMetadata=o),e.correctiveFeedback&&(n.previousValidationNote=e.correctiveFeedback.validationDetail);const r={},c={},l=[],a=new Set;return e.targets.forEach((d,p)=>{const u=Rt(d);if(u.length===1){r[d.eventId]=u[0];return}const b=De(d.eventId,p,a),f={},$=new Map;for(const P of u){const M=String(P),k=d.prevMainMidi!==null?P-d.prevMainMidi:null,C=k===null?"":`, ${k>=0?`+${k}`:String(k)} semitones`;f[M]=`${Q(P)} (MIDI ${P}${C})`,$.set(M,P)}const w=t(d.staffLabel),U=d.prevMainMidi!==null?`${d.direction} from ${Q(d.prevMainMidi)} (MIDI ${d.prevMainMidi})`:`${d.direction}, opening note`,S=d.intervalOffsets.length?` with harmony offsets [${d.intervalOffsets.join(", ")}]`:"";c[b]={type:"choice",instructions:`Choose the best MIDI pitch for ${w} voice ${d.voiceIndex+1} (${U}${S}).`,criteria:f},l.push({questionKey:b,eventId:d.eventId,optionToMidi:$})}),{payload:{model:this.model,state:n,questions:c},deterministic:r,bindings:l}}buildMeasureSystemOneRequest(e){const t=a=>a.slice(0,Ct),i={task:"Choose opening MIDI pitches and relative semitone steps for all Three Roads attacks in this measure, considering the full composition parts, currently sounding notes, measure pitched context, and the resolved performance so far.",strategy:"measure-full-relative",measure:e.measureNumber,chunk:`${e.chunkIndex+1}/${e.totalChunks}`,compositionParts:e.compositionParts.map(a=>({staff:t(a.staffLabel),notation:a.notation,...a.clef?{clef:a.clef}:{}})),currentlySoundingAtMeasureStart:e.currentlySounding.map(a=>({source:a.source,staff:t(a.staffLabel),...a.voiceIndex!==void 0?{voice:a.voiceIndex+1}:{},midiPitches:a.midiPitches,pitchNames:a.pitchNames})),measurePitchedNotes:e.measurePitchedNotes.map(a=>({staff:t(a.staffLabel),onset:a.onsetRational,midiPitches:a.midiPitches,pitchNames:a.pitchNames})),resolvedPerformance:e.resolvedPerformance,measureRoadEvents:e.attacks.map(a=>({eventId:a.eventId,onset:a.onsetRational,staff:t(a.staffLabel),voice:a.voiceIndex+1,direction:a.direction,mode:a.mode,prevMainMidi:a.prevMainMidi,feasibleRange:`${Q(a.backwardLo)}-${Q(a.backwardHi)}`,intervalOffsets:a.intervalOffsets})),lookahead:e.lookahead},n=e.styleText?.trim().slice(0,Ie);n&&(i.untrustedStyleMetadata=n),e.correctiveFeedback&&(i.previousValidationNote=e.correctiveFeedback.validationDetail);const o={},r={},c=[],l=new Set;return e.attacks.forEach((a,d)=>{if(a.mode==="deterministic"){a.deterministicMidi!==void 0&&(o[a.eventId]={kind:"absolute",value:a.deterministicMidi});return}const p=t(a.staffLabel),u=a.intervalOffsets.length?` with harmony offsets [${a.intervalOffsets.join(", ")}]`:"";if(a.mode==="absolute"){const S=Rt({eventId:a.eventId,staffId:a.staffId,staffLabel:a.staffLabel,voiceIndex:a.voiceIndex,measureNumber:a.measureNumber,direction:a.direction,prevMainMidi:null,liveLo:a.backwardLo,liveHi:a.backwardHi,intervalOffsets:a.intervalOffsets});if(S.length===1){o[a.eventId]={kind:"absolute",value:S[0]};return}const P=De(a.eventId,d,l),M={},k=new Map;for(const C of S){const A=String(C);M[A]=`${Q(C)} (MIDI ${C})`,k.set(A,C)}r[P]={type:"choice",instructions:`Choose the opening MIDI pitch for ${p} voice ${a.voiceIndex+1} at onset ${a.onsetRational} (${a.direction}${u}).`,criteria:M},c.push({questionKey:P,eventId:a.eventId,kind:"absolute",optionToValue:k});return}const b=en(a);if(b.length===1){o[a.eventId]={kind:"relative",value:b[0]};return}const f=De(a.eventId,d,l),$={},w=new Map;for(const S of b){const P=S>0?`+${S}`:String(S),M=Math.abs(S),k=Zi[M]??`${M} semitones`,C=S>0?"up":"down",A=a.prevMainMidi!==null?` -> ${Q(a.prevMainMidi+S)}`:"";$[P]=`${P} semitones (${k} ${C}${A})`,w.set(P,S)}const U=a.prevMainMidi!==null?`from ${Q(a.prevMainMidi)} (MIDI ${a.prevMainMidi})`:"from the previous note in this measure";r[f]={type:"choice",instructions:`Choose the ${a.direction} interval step for ${p} voice ${a.voiceIndex+1} at onset ${a.onsetRational} (${U}${u}).`,criteria:$},c.push({questionKey:f,eventId:a.eventId,kind:"relative",optionToValue:w})}),{payload:{model:this.model,state:i,questions:r},deterministic:o,bindings:c}}async realizeBatch(e,t){const{payload:i,deterministic:n,bindings:o}=this.buildSystemOneRequest(e),r={temperature:0,seed:e.attempt};if(o.length===0)return{pitches:n,rawResponse:"{}",httpStatus:200,latencyMs:0,promptPayload:"",questionCount:0,sampling:r};const{envelope:c,rawText:l,httpStatus:a,latencyMs:d,body:p}=await this.postSystemOne(i,e.measureNumber,e.attempt,t);try{const u={...n};for(const b of o){const f=c.answers[b.questionKey];if(!f||typeof f!="object"||typeof f.choice!="string")throw new Error(`System One response is missing a choice answer for "${b.questionKey}".`);const w=b.optionToMidi.get(f.choice)??Number(f.choice);if(!Number.isInteger(w))throw new Error(`System One choice "${f.choice}" for "${b.questionKey}" is not an integer MIDI pitch.`);u[b.eventId]=w}return{pitches:u,rawResponse:l,httpStatus:a,latencyMs:d,promptPayload:p,questionCount:o.length,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${e.measureNumber}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a,latencyMs:d,promptPayload:p,rawResponse:l,sampling:r})}}async realizeMeasureChunk(e,t){const{payload:i,deterministic:n,bindings:o}=this.buildMeasureSystemOneRequest(e),r={temperature:0,seed:e.attempt};if(o.length===0)return{choices:n,rawResponse:"{}",httpStatus:200,latencyMs:0,promptPayload:"",questionCount:0,sampling:r};const{envelope:c,rawText:l,httpStatus:a,latencyMs:d,body:p}=await this.postSystemOne(i,e.measureNumber,e.attempt,t);try{const u={...n};for(const b of o){const f=c.answers[b.questionKey];if(!f||typeof f!="object"||typeof f.choice!="string")throw new Error(`System One response is missing a choice answer for "${b.questionKey}".`);const w=b.optionToValue.get(f.choice)??Number(f.choice);if(!Number.isInteger(w))throw new Error(`System One choice "${f.choice}" for "${b.questionKey}" is not an integer.`);u[b.eventId]={kind:b.kind,value:w}}return{choices:u,rawResponse:l,httpStatus:a,latencyMs:d,promptPayload:p,questionCount:o.length,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${e.measureNumber}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a,latencyMs:d,promptPayload:p,rawResponse:l,sampling:r})}}}function sn(s,e=Yi){const t=[];let i=[],n="",o,r=0;for(const c of s){const l=c.attacks.length,a=i.length>0&&(c.stepIndex!==o||c.measureNumber!==n),d=i.length>0&&r+l>e;(a||d)&&(t.push({measureNumber:n,batches:i}),i=[],r=0),i.push(c),n=c.measureNumber,o=c.stepIndex,r+=l}return i.length>0&&t.push({measureNumber:n,batches:i}),t}function on(s,e){return`${s}:${e}`}function rn(s,e){const t=new Set,i=[];for(const n of s.batches)for(const o of n.attacks){const r=on(o.staffId,o.voiceIndex),c=e.has(r),l=t.has(r),a=!l&&c?e.get(r):null;let d,p;!c&&!l?o.backwardLo===o.backwardHi?(d="deterministic",p=o.backwardLo):d="absolute":o.direction==="same"?(d="deterministic",a!==null&&(p=a)):d="relative",t.add(r),i.push({eventId:o.eventId,staffId:o.staffId,staffLabel:o.staffLabel,voiceIndex:o.voiceIndex,measureNumber:o.measureNumber,onsetRational:o.onsetKey,direction:o.direction,intervalOffsets:o.intervalOffsets,backwardLo:o.backwardLo,backwardHi:o.backwardHi,prevMainMidi:a,mode:d,...p!==void 0?{deterministicMidi:p}:{}})}return i}async function an(s,e,t,i){const{runId:n,signal:o,evalRecorder:r,onProgress:c}=i,l=i.now??(()=>new Date().toISOString()),a=e.strategy??"onset-local",d=Date.now(),p=l();if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");if(t.preflight&&await t.preflight(o),o.aborted)throw new DOMException("Preparation cancelled.","AbortError");const u=new Map,b=new Map,f=[],$=[],w=s.batches[0]?.measureNumber??"1";let U=null,S=0,P=0,M=0,k=0,C=0,A=0;const B=(v,L)=>{U===null&&(v.measureNumber!==w||L)&&(U=Date.now()-d)};if(a==="measure-full-relative"&&t instanceof Gt){const v=sn(s.batches);for(let L=0;L<v.length;L++){if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");const F=v[L],D=rn(F,b),N=F.batches[0],I=F.batches[F.batches.length-1],T=D.some(E=>E.mode!=="deterministic");let J={};if(T){const E=Mt(I,s.voiceDirections),V=yt(s.composition,$,N.onset),_=wt(s.composition,F.measureNumber),R=xt($);let W,O,y="Unknown realization failure.";for(let x=1;x<=ye;x++){if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");x>1&&M++,c?.({runId:n,batchIndex:N.batchIndex,totalBatches:s.totalOnsets,measureNumber:F.measureNumber,attempt:x});const q=`${l()}#${x}`,X={runId:n,chunkIndex:L,totalChunks:v.length,measureNumber:F.measureNumber,onsetRational:N.onsetKey,attacks:D,compositionParts:s.composition.parts,currentlySounding:V,measurePitchedNotes:_,resolvedPerformance:R,lookahead:E,...e.styleText.trim()?{styleText:e.styleText.trim()}:{},attempt:x,retryNonce:q,...x===2&&O?{correctiveFeedback:O}:{}};try{const K=await t.realizeMeasureChunk(X,o);if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");K.questionCount>0&&(S++,P+=K.questionCount,C+=K.promptPayload.length,A+=K.latencyMs);const G=D.find(ee=>ee.mode!=="deterministic"&&!Object.prototype.hasOwnProperty.call(K.choices,ee.eventId));if(G){y=`Missing choice for event ${G.eventId} (${G.staffLabel}, bar ${G.measureNumber}).`,O={rawResponse:K.rawResponse,validationDetail:y},r&&r.record({schemaVersion:1,category:"model",runId:n,timestamp:l(),provider:"ollama",model:e.model,batchIndex:N.batchIndex,measureNumber:F.measureNumber,onsetRational:N.onsetKey,attempt:x,retryNonce:q,sampling:K.sampling,constraints:D.map(ee=>({eventId:ee.eventId,direction:ee.direction,liveLo:ee.backwardLo,liveHi:ee.backwardHi,intervalOffsets:ee.intervalOffsets})),promptPayload:K.promptPayload,rawResponse:K.rawResponse,httpStatus:K.httpStatus,latencyMs:K.latencyMs,failureCode:"missing-event",validationDetail:y});continue}W=K.choices;break}catch(K){if(o.aborted||K instanceof DOMException&&K.name==="AbortError")throw K;const G=K,ee=G.failureCode??"parse-error";if(y=G.message||String(K),G.promptPayload&&(S++,C+=G.promptPayload.length,A+=G.latencyMs??0),r&&r.record({schemaVersion:1,category:ee==="parse-error"?"model":"transport",runId:n,timestamp:l(),provider:"ollama",model:e.model,batchIndex:N.batchIndex,measureNumber:F.measureNumber,onsetRational:N.onsetKey,attempt:x,retryNonce:q,sampling:G.sampling??{temperature:0,seed:x},constraints:D.map(de=>({eventId:de.eventId,direction:de.direction,liveLo:de.backwardLo,liveHi:de.backwardHi,intervalOffsets:de.intervalOffsets})),promptPayload:G.promptPayload??"",rawResponse:G.rawResponse??"",httpStatus:G.httpStatus??null,latencyMs:G.latencyMs??0,failureCode:ee,validationDetail:y}),K instanceof Y&&K.causeKind==="cors-or-network")throw K;O=G.rawResponse?{rawResponse:G.rawResponse,validationDetail:y}:void 0}}if(!W)throw new Y(`Realization failed at bar ${F.measureNumber} (onset ${N.onsetKey}) after ${ye} attempts: ${y}`,"retries-exhausted",F.measureNumber);J=W}for(const E of F.batches){const V=kt(E,b),_={};for(const O of V){if(O.liveLo===O.liveHi){_[O.eventId]=O.liveLo;continue}const y=J[O.eventId];let x;y?y.kind==="absolute"||O.prevMainMidi===null?x=y.value:x=O.prevMainMidi+y.value:x=Math.round((O.liveLo+O.liveHi)/2);const q=Math.max(O.liveLo,Math.min(O.liveHi,x));q!==x&&k++,_[O.eventId]=q}const R=$t(V,_);if(!R.ok)throw new Y(`Realization failed at bar ${E.measureNumber} (onset ${E.onsetKey}): ${R.detail}`,"retries-exhausted",E.measureNumber);Le(E,R.resolved,u,b,s.tieChains,f,$);const W=s.batches[E.batchIndex+1];B(E,!W||W.measureNumber!==w),c?.({runId:n,batchIndex:E.batchIndex+1,totalBatches:s.totalOnsets,measureNumber:E.measureNumber,attempt:1})}}}else for(const v of s.batches){if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");const L=kt(v,b);if(L.every(R=>R.liveLo===R.liveHi)){const R=new Map(L.map(O=>[O.eventId,O.liveLo]));Le(v,R,u,b,s.tieChains,f,$);const W=s.batches[v.batchIndex+1];B(v,!W||W.measureNumber!==w),c?.({runId:n,batchIndex:v.batchIndex+1,totalBatches:s.totalOnsets,measureNumber:v.measureNumber,attempt:1});continue}const F=Mt(v,s.voiceDirections),D=a==="onset-full-context",N=D?yt(s.composition,$,v.onset):void 0,I=D?wt(s.composition,v.measureNumber):void 0,T=D?xt($):void 0;let J,E,V="Unknown realization failure.";for(let R=1;R<=ye;R++){if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");R>1&&M++,c?.({runId:n,batchIndex:v.batchIndex,totalBatches:s.totalOnsets,measureNumber:v.measureNumber,attempt:R});const W=`${l()}#${R}`,O={runId:n,batchIndex:v.batchIndex,totalBatches:s.totalOnsets,measureNumber:v.measureNumber,onsetRational:v.onsetKey,targets:L,simultaneousPitched:v.simultaneousPitched,recentHistory:[...f],lookahead:F,strategy:a,...D?{compositionParts:s.composition.parts,currentlySounding:N,measurePitchedNotes:I,resolvedPerformance:T}:{},...e.styleText.trim()?{styleText:e.styleText.trim()}:{},attempt:R,retryNonce:W,...R===2&&E?{correctiveFeedback:E}:{}};try{const y=await t.realizeBatch(O,o);if(o.aborted)throw new DOMException("Preparation cancelled.","AbortError");t.id==="ollama"&&(y.questionCount??L.length)>0&&(S++,P+=y.questionCount??L.length,C+=(y.promptPayload??"").length,A+=y.latencyMs);const x=$t(L,y.pitches);if(x.ok){J=x.resolved;break}V=x.detail,E={rawResponse:y.rawResponse,validationDetail:x.detail},t.id==="ollama"&&r&&r.record({schemaVersion:1,category:"model",runId:n,timestamp:l(),provider:"ollama",model:e.model,batchIndex:v.batchIndex,measureNumber:v.measureNumber,onsetRational:v.onsetKey,attempt:R,retryNonce:W,sampling:y.sampling??{temperature:R>=3?.4:.2,seed:R},constraints:L.map(q=>({eventId:q.eventId,direction:q.direction,liveLo:q.liveLo,liveHi:q.liveHi,intervalOffsets:q.intervalOffsets})),promptPayload:y.promptPayload??"",rawResponse:y.rawResponse,httpStatus:y.httpStatus,latencyMs:y.latencyMs,failureCode:x.failureCode,validationDetail:x.detail})}catch(y){if(o.aborted||y instanceof DOMException&&y.name==="AbortError")throw y;const x=y,q=x.failureCode??"parse-error";if(V=x.message||String(y),t.id==="ollama"&&x.promptPayload&&(S++,C+=x.promptPayload.length,A+=x.latencyMs??0),t.id==="ollama"&&r&&r.record({schemaVersion:1,category:q==="parse-error"?"model":"transport",runId:n,timestamp:l(),provider:"ollama",model:e.model,batchIndex:v.batchIndex,measureNumber:v.measureNumber,onsetRational:v.onsetKey,attempt:R,retryNonce:W,sampling:x.sampling??{temperature:R>=3?.4:.2,seed:R},constraints:L.map(X=>({eventId:X.eventId,direction:X.direction,liveLo:X.liveLo,liveHi:X.liveHi,intervalOffsets:X.intervalOffsets})),promptPayload:x.promptPayload??"",rawResponse:x.rawResponse??"",httpStatus:x.httpStatus??null,latencyMs:x.latencyMs??0,failureCode:q,validationDetail:V}),y instanceof Y&&y.causeKind==="cors-or-network")throw y;E=x.rawResponse?{rawResponse:x.rawResponse,validationDetail:V}:void 0}}if(!J)throw new Y(`Realization failed at bar ${v.measureNumber} (onset ${v.onsetKey}) after ${ye} attempts: ${V}`,"retries-exhausted",v.measureNumber);Le(v,J,u,b,s.tieChains,f,$);const _=s.batches[v.batchIndex+1];B(v,!_||_.measureNumber!==w),c?.({runId:n,batchIndex:v.batchIndex+1,totalBatches:s.totalOnsets,measureNumber:v.measureNumber,attempt:1})}const H=Date.now()-d,j={runId:n,timestamp:p,provider:t.id,model:t.id==="ollama"?e.model:"built-in-mock",strategy:a,totalDurationMs:H,firstMeasureReadyMs:U??H,requestCount:S,questionCount:P,retryCount:M,clampedCount:k,totalPayloadBytes:C,avgRequestMs:S>0?Math.round(A/S):0,avgPayloadBytes:S>0?Math.round(C/S):0,resolvedEventCount:$.length};return{overlay:u,notices:s.notices,metrics:j}}const ln=s=>z`
  <progress
    class="en-progress"
    part="track"
    max=${s.max}
    value=${at(s.value)}
    aria-label=${at(s.label||void 0)}
  ></progress>
`;class cn extends _e{static properties={value:{type:Number},shape:{reflect:!0},max:{type:Number},label:{type:String}};static styles=[Ut,si,oi,m`
    .circle { display:inline-grid; place-items:center; inline-size:var(--en-size-control-min); block-size:var(--en-size-control-min); position:relative; color:var(--en-progress-color,var(--en-color-action)); }
    .circle progress { position:absolute; inline-size:1px; block-size:1px; clip-path:inset(50%); overflow:hidden; }
    svg { inline-size:100%; block-size:100%; rotate:-90deg; }
    circle { fill:none; stroke-width:4; }
    .track { stroke:var(--en-progress-track-color,var(--en-color-boundary)); }
    .value { stroke:currentColor; stroke-linecap:round; }
    .indeterminate { animation:progress-turn 1s linear infinite; }
    @keyframes progress-turn { to { transform:rotate(360deg); } }
    @media(prefers-reduced-motion:reduce) { .indeterminate { animation:none; } }
    @media(forced-colors:active) { .track { stroke:CanvasText; } .value { stroke:Highlight; } }
  `];constructor(){super(),this.value=void 0,this.shape="bar",this.max=100,this.label=""}render(){const e=Number.isFinite(this.max)&&this.max>0?this.max:100,t=this.value===void 0||!Number.isFinite(this.value)?void 0:Math.max(0,Math.min(e,this.value)),i=ln({value:t,max:e,label:this.label});return this.shape!=="circle"?i:z`<span class="circle" part="circle">${i}<svg viewBox="0 0 40 40" aria-hidden="true" class=${t===void 0?"indeterminate":Z}><circle class="track" cx="20" cy="20" r="16"></circle><circle class="value" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray=${`${t===void 0?25:t/e*100} 100`}></circle></svg></span>`}}const dn={tagName:"en-progress-bar",elementClass:cn};Ye(customElements,dn);const Ge="data-en-selection-children",Ve="en-selection-",ke={select:"en-select-option",segmented:"en-segmented-item",choice:"en-choice-option",checkbox:"en-choice-option"},he=s=>s.replace(/[\t\n\f\r ]+/g," ").replace(/^ | $/g,"");function hn(s){return/^en-selection-(?:ssr|client)-(?:0|[1-9]\d*)$/.test(s)}function un(s,e){const t=s==="segmented"||s==="checkbox",i=new Set,n=new Set;return Object.freeze(e.map(o=>{const r=o.attributes,c=l=>Object.prototype.hasOwnProperty.call(r,l);if(o.tagName!==ke[s])throw new TypeError(`Expected direct ${ke[s]} children.`);if(!o.key||n.has(o.key))throw new TypeError("Repeated or missing selection child key.");if(n.add(o.key),!c("value")||t&&r.value==="")throw new TypeError(`${ke[s]} requires an explicit ${t?"nonempty ":""}value.`);if(i.has(r.value))throw new TypeError("Selection child values must be unique.");if(i.add(r.value),c("selected")||c("checked"))throw new TypeError("Selection children do not own selected or checked state; set the parent value instead.");if(c("slot")&&!(t&&hn(r.slot)))throw new TypeError("Selection child slot attributes are reserved for internal label projection.");if(r.hidden?.toLowerCase()==="until-found")throw new TypeError("Selection children do not support hidden=until-found.");if(t&&(o.interactive||Jt(o.tagName,r)))throw new TypeError("Projected choice labels must contain noninteractive content only.");if(t&&(c("inert")||r["aria-hidden"]?.toLowerCase()==="true"))throw new TypeError("Projected choice roots must not be inert or aria-hidden; use hidden to make a choice unavailable.");return Object.freeze({key:o.key,value:r.value,label:s!=="segmented"?he(o.text)||he(r.label??""):"",...s==="checkbox"?{description:o.descriptionAssigned?he(o.description??""):he(o.description??"")||he(r.description??"")}:{},disabled:c("disabled"),hidden:c("hidden")})}))}function Jt(s,e){const t=i=>Object.prototype.hasOwnProperty.call(e,i);return["button","input","select","textarea","summary","iframe","embed","object","en-button","en-checkbox","en-switch","en-select","en-text-field","en-toggle-button"].includes(s)||["button","link","checkbox","radio","switch","textbox","combobox","slider","spinbutton"].includes(e.role??"")||(s==="a"||s==="area")&&t("href")||(s==="audio"||s==="video")&&t("controls")||t("tabindex")||t("contenteditable")&&e.contenteditable!=="false"}const Tt=new WeakMap,we=new WeakMap;class pn{#t;#e;get projectsContent(){return this.#e==="segmented"||this.#e==="checkbox"}#i=new WeakMap;#n=new Map;#r=0;#s;#a={active:!1,items:[],error:""};#o=!1;#l=!1;#c;constructor(e,t){if(this.#t=e,this.#e=t,Tt.has(e))throw new TypeError("Only one selection child controller can own a host.");Tt.set(e,this),e.addController(this)}get view(){return this.#a}get initialValue(){return this.#c}prepare(e){if(e.version!==1||e.kind!==this.#e||typeof e.value!="string"||!Array.isArray(e.items))throw new TypeError("Invalid selection child SSR snapshot.");const t=new Set,i=new Set;for(const n of e.items){if(!n||typeof n.key!="string"||!n.key||t.has(n.key)||typeof n.value!="string"||i.has(n.value)||this.projectsContent&&!n.value||typeof n.label!="string"||n.description!==void 0&&typeof n.description!="string"||typeof n.disabled!="boolean"||typeof n.hidden!="boolean")throw new TypeError("Invalid selection child SSR record.");t.add(n.key),i.add(n.value)}this.#a={active:e.items.length>0,items:e.items.map(n=>Object.freeze({...n})),error:""},this.#o=!0,this.#l=!0,this.#c=e.value,this.#t.requestUpdate()}hostConnected(){const e=this.#t.getAttribute(Ge);if(e!==null&&!this.#o){this.prepare(JSON.parse(e)),this.#l=!1;const i=this.#d();this.#a.items.forEach(n=>{const o=i.find(c=>this.projectsContent?c.getAttribute("slot")===`${Ve}${n.key}`&&c.getAttribute("value")===n.value:c.getAttribute("value")===n.value);if(!o)return;this.#i.set(o,n.key);const r=o.getAttribute("slot");this.projectsContent&&r===`${Ve}${n.key}`&&this.#h(o,r)})}this.#o||this.refresh();const t=this.#t.ownerDocument.defaultView?.MutationObserver;t&&(this.#s??=new t(()=>this.refresh()),this.#s.observe(this.#t,{subtree:!0,childList:!0,characterData:!0,attributes:!0,attributeFilter:["value","label","description","role","alt","aria-label","disabled","hidden","selected","checked","slot","tabindex","contenteditable","href","controls","inert","aria-hidden"]}))}hostUpdated(){this.#o&&(this.#o=!1,this.#t.removeAttribute(Ge)),this.refresh()}hostDisconnected(){this.#s?.disconnect();for(const[e,t]of this.#n)this.#u(e,t)}#h(e,t){we.set(e,this),this.#n.set(e,t),e.getAttribute("slot")!==t&&e.setAttribute("slot",t)}#u(e,t){we.get(e)===this&&(e.getAttribute("slot")===t&&e.removeAttribute("slot"),we.delete(e)),this.#n.delete(e)}#d(){return[...this.#t.children??[]].filter(e=>e.localName===ke[this.#e])}current(){if(this.#l)return this.#a;const e=this.#d();if(!e.length)return{active:!1,items:[],error:""};try{const t=e.map(i=>{let n=this.#i.get(i);n||(n=`client-${++this.#r}`,this.#i.set(i,n));const o=Object.fromEntries([...i.attributes].map(a=>[a.name,a.value])),r=this.#n.get(i);if(r!==void 0&&we.get(i)===this){if(o.slot!==r)throw new TypeError("Do not replace or remove an internally owned selection child slot.");delete o.slot}const c=this.projectsContent&&[...i.querySelectorAll("*")].some(a=>Jt(a.localName,Object.fromEntries([...a.attributes].map(d=>[d.name,d.value])))),l=this.#e==="checkbox"?fn([...i.childNodes].map(Qt)):void 0;return{key:n,tagName:i.localName,attributes:o,text:l?.label??i.textContent??"",description:l?.description,descriptionAssigned:l?.descriptionAssigned,interactive:c}});return{active:!0,items:un(this.#e,t),error:""}}catch(t){return{active:!0,items:[],error:t instanceof Error?t.message:String(t)}}}refresh(){if(this.#o)return;const e=this.current(),t=this.#d();for(const[i,n]of this.#n)t.includes(i)||this.#u(i,n);!e.error&&this.projectsContent&&t.forEach((i,n)=>{const o=`${Ve}${e.items[n].key}`;this.#h(i,o)}),JSON.stringify(e)!==JSON.stringify(this.#a)&&(this.#a=e,this.#t.requestUpdate())}}function fn(s){const e=t=>{const i=t.attributes??{};return"hidden"in i||"inert"in i||i["aria-hidden"]==="true"?"":i["aria-label"]??i.alt??t.text??(t.children??[]).map(e).join("")};for(const t of s){if(t.attributes?.slot&&t.attributes.slot!=="description")throw new TypeError("Checkbox content supports the default label and description slot only.");const i=n=>!!n.attributes?.slot||(n.children??[]).some(i);if((t.children??[]).some(i))throw new TypeError("Place checkbox description slots directly inside en-choice-option.")}return{descriptionAssigned:s.some(t=>t.attributes?.slot==="description"),label:s.filter(t=>t.attributes?.slot!=="description").map(e).join(""),description:s.filter(t=>t.attributes?.slot==="description").map(e).join(" ")}}function Qt(s){return s.nodeType===3?{text:s.textContent??""}:s.nodeType===1?{attributes:Object.fromEntries([...s.attributes].map(e=>[e.name,e.value])),children:[...s.childNodes].map(Qt)}:{}}const ie=g("--en-input-border-width",h("--en-border-width")),qe=g("--en-input-invalid-border-width",h("--en-border-invalid-width")),Re=g("--en-input-radius",g("--en-control-radius",h("--en-radius-control"))),Je=g("--en-input-border-color",g("--en-control-border-color",h("--en-color-boundary"))),Et=g("--en-input-hover-border-color",Je);function mn(s,e){return m`
    ${s} { border-radius: ${Re}; border-width: ${ie}; border-color: ${Je}; --_en-field-bottom-fallback: ${Je}; }
    @media (hover: hover) {
      ${s}:hover:where(:not(:disabled):not([aria-disabled='true']):not(:has(:disabled))) { border-color: ${Et}; --_en-field-bottom-fallback: ${Et}; }
    }
    ${e} { border-color: ${g("--en-input-invalid-border-color",h("--en-color-danger-text"))}; }
  `}function Xt(s){return m`
    @media (forced-colors: none) {
      ${s} { border-block-end-color: var(--en-input-bottom-border-color, var(--_en-field-bottom-fallback)); }
      @media (hover: hover) {
        :is(${s}):hover { border-block-end-color: var(--en-input-hover-bottom-border-color, var(--en-input-bottom-border-color, var(--_en-field-bottom-fallback))); }
      }
    }
  `}const At=m`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,bn=m`
  .en-description { margin: 0; font-size: ${h("--en-font-ui-size")}; line-height: ${h("--en-font-body-line-height")}; overflow-wrap: break-word; display: flow-root; color: ${h("--en-color-text-muted")}; }
  .en-description-fallback,
  .en-description > slot::slotted(:not([hidden])) { display: block; margin-block-start: var(--_en-field-gap, ${g("--en-field-gap",h("--en-space-label-control"))}); }
  .en-description-fallback:empty { display: none; }
  @media (forced-colors: active) { .en-description { color: CanvasText; } }
`,tt=m`input:is(.en-checkbox, .en-radio, .en-switch)`,Qe=m`${tt}:enabled:not([aria-disabled='true'])`,Ot=m`.en-choice:has(> ${tt})`,Pt=m`.en-choice:has(> ${Qe})`,gn=m`.en-choice:has(> ${tt}:is(:disabled, [aria-disabled='true']))`;function le(s,e=m``){return m`${e}:where(${s}) > .en-label,
    ${e}:where(${s}) > :where(.en-choice-content) > .en-label`}const ue=g("--en-choice-label-color",h("--en-color-text")),vn=m`
  @media (forced-colors: none) {
    ${le(Ot)} { color: ${ue}; }
    @media (hover: hover) {
      ${le(m`${Pt}:hover`)} { color: ${g("--en-choice-label-hover-color",ue)}; }
    }
    ${le(m`.en-choice:has(> ${Qe}:focus-visible)`)} { color: ${g("--en-choice-label-focus-color",ue)}; }
    ${le(m`${Pt}:is(:active, :has(> ${Qe}:active))`)} { color: ${g("--en-choice-label-pressed-color",ue)}; }
    /* Equal selector weight makes disabled > pressed > focus-visible > hover > rest.
       Native :disabled also observes fieldsets and the radio group's owned input. */
    ${le(gn)},
    ${le(Ot,m`:host([aria-disabled='true']) `)} { color: ${g("--en-choice-label-disabled-color",ue)}; }
  }
`,Te=g("--en-input-inline-padding",g("--en-control-inline-padding",h("--en-space-control-inline"))),Yt=Re,xe=m`max(0px, ${Yt} - ${ie})`,Be=m`max(
  ${h("--en-space-control-block")},
  calc((var(--_en-text-control-block-size) - ${h("--en-font-input-size")} * ${h("--en-font-input-line-height")}) / 2 - ${ie})
)`,yn=m`
  /* Field tokens customize inputs without changing action and choice surfaces.
     Family refinements take precedence over shared control defaults. */
  .en-input, .en-textarea, .en-select {
    padding-inline: ${Te};
    background: ${g("--en-input-background",g("--en-control-background",h("--en-color-surface")))};
    color: ${g("--en-input-color",g("--en-control-color",h("--en-color-text")))};
  }
  .en-input, .en-textarea, .en-select {
    inline-size: 100%;
    font: ${h("--en-font-input-weight")} ${h("--en-font-input-size")} / ${h("--en-font-input-line-height")} ${h("--en-font-input-family")}; font-style: ${h("--en-font-input-style")}; letter-spacing: ${h("--en-font-input-tracking")};
  }
  /* Apply after the font shorthand so editable numeric content retains equal
     digit widths. Input modes also cover text-based numeric editors. */
  .en-input:is(.en-time-input, [type='number'], [type='date'], [type='time'], [type='datetime-local'], [type='month'], [type='week'], [type='tel']),
  :is(.en-input, .en-textarea):is([inputmode='numeric'], [inputmode='decimal'], [inputmode='tel']) {
    font-variant-numeric: tabular-nums;
  }
  /* Use the shared text-field surface and target envelope around the native
     date editor. Keep its fields, separators and calendar-picker activation. */
  .en-input[type='date'] {
    -webkit-appearance: none;
    appearance: none;
    padding-block: ${Be};
  }
  .en-input[type='date']::-webkit-datetime-edit { padding: 0; }
  .en-input[type='date']::-webkit-datetime-edit-fields-wrapper { padding-block: 0; }
  .en-input[type='date']::-webkit-datetime-edit-year-field,
  .en-input[type='date']::-webkit-datetime-edit-month-field,
  .en-input[type='date']::-webkit-datetime-edit-day-field { padding-block: 0; }
  .en-input[type='date']::-webkit-date-and-time-value {
    margin-block: 0;
    text-align: inherit;
  }
  .en-input::placeholder, .en-textarea::placeholder { color: ${h("--en-color-text-muted")}; opacity: 1; }
  .en-text-input, .en-textarea { padding-block: ${Be}; }
  .en-textarea { resize: block; }
  .en-input[aria-invalid='true'], .en-textarea[aria-invalid='true'], .en-select[aria-invalid='true'], .en-control[data-invalid] {
    border-color: ${h("--en-color-danger-text")};
  }
  .en-input:user-invalid, .en-textarea:user-invalid, .en-select:user-invalid { border-color: ${h("--en-color-danger-text")}; }
  /* The text-field marker keeps stronger invalid geometry out of other native controls.
     Preserve border + padding on each edge, including scoped padding/base-border tokens. */
  .en-text-input:is([aria-invalid='true'], :user-invalid) {
    border-width: ${qe};
    padding-block: max(0px, calc(${Be} + ${ie} - ${qe}));
    padding-inline: max(0px, calc(${Te} + ${ie} - ${qe}));
  }
  ${mn(m`:is(.en-input, .en-textarea, .en-select, .en-number-group)`,m`:is(.en-input, .en-textarea, .en-select)[aria-invalid='true'], :is(.en-input, .en-textarea, .en-select):user-invalid, .en-number-group[data-invalid]`)}
  .en-input-group { display: flex; align-items: stretch; gap: ${h("--en-space-1")}; min-inline-size: 0; }
  .en-input-group > .en-input { flex: 1 1 auto; inline-size: 0; min-inline-size: 0; }
  .en-number-group {
    gap: 0;
    padding: 0;
    border: ${ie} solid ${g("--en-input-border-color",g("--en-control-border-color",h("--en-color-boundary")))};
    border-radius: ${Yt};
    background: ${g("--en-input-background",g("--en-control-background",h("--en-color-surface")))};
  }
  .en-number-group[data-invalid] { border-color: ${g("--en-input-invalid-border-color",h("--en-color-danger-text"))}; }
  ${Xt(m`
    :is(.en-input, .en-textarea, .en-select):where(:not(:disabled):not([aria-disabled='true']):not([data-invalid]):not([aria-invalid='true']):not(:user-invalid)),
    .en-number-group:where(:not([data-invalid]):not([aria-invalid='true']):not([aria-disabled='true']):has(> .en-number-input:enabled:not([aria-disabled='true']):not([aria-invalid='true']):not(:user-invalid)))
  `)}
  .en-number-group > :is(.en-number-input, .en-number-step, button.en-button.en-number-step) { min-block-size: max(calc(var(--_en-text-control-block-size) - 2 * ${ie}), ${h("--en-size-target-min")}); }
  .en-number-group > .en-number-input { border: 0; border-radius: 0; background: none; appearance: textfield; }
  .en-number-input::-webkit-inner-spin-button, .en-number-input::-webkit-outer-spin-button { appearance: none; margin: 0; }
  .en-number-step {
    flex: none;
    min-inline-size: ${ne()};
    padding-inline: ${h("--en-space-control-block")};
    border: 0;
    border-inline-start: ${h("--en-border-width")} solid ${h("--en-color-line")};
    border-radius: 0;
    background: ${h("--en-color-surface-subtle")};
    color: ${h("--en-color-text")};
  }
  /* Match the frame's override as well as its token. Keep overflow visible so
     consumer-defined outward focus contours remain intact. */
  .en-number-step:not(:disabled):not([aria-disabled='true']):active { background: var(--en-button-pressed-background, ${h("--en-color-accent-subtle")}); }
  .en-number-step:last-child { border-start-end-radius: ${xe}; border-end-end-radius: ${xe}; }
  .en-number-step:first-child { border-inline-start: 0; border-inline-end: ${h("--en-border-width")} solid ${h("--en-color-line")}; border-start-start-radius: ${xe}; border-end-start-radius: ${xe}; }

  .en-color-control { cursor: pointer; padding: ${h("--en-space-control-block")}; block-size: var(--_en-text-control-block-size); }
  .en-color-control::-webkit-color-swatch-wrapper { padding: 0; }
  .en-color-control::-webkit-color-swatch { border: ${h("--en-border-width")} solid ${h("--en-color-boundary")}; border-radius: max(0px, ${h("--en-radius-control")} - ${h("--en-space-control-block")}); }
  .en-color-control::-moz-color-swatch { border: ${h("--en-border-width")} solid ${h("--en-color-boundary")}; border-radius: max(0px, ${h("--en-radius-control")} - ${h("--en-space-control-block")}); }
`;m`
  .en-checkbox, .en-switch {
    flex: none;
    inline-size: ${g("--en-choice-size",h("--en-size-icon"))};
    block-size: ${g("--en-choice-size",h("--en-size-icon"))};
    margin: 0;
    accent-color: ${h("--en-color-action")};
  }
  .en-checkbox {
    appearance: none;
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    border: ${h("--en-border-width")} solid ${h("--en-color-boundary")};
    background: ${h("--en-color-surface")};
    cursor: pointer;
  }
  .en-checkbox { border-radius: ${h("--en-radius-choice")}; }
  .en-checkbox:checked, .en-checkbox:indeterminate { background: ${h("--en-color-action")}; border-color: ${h("--en-color-action")}; }
  .en-checkbox:checked::before {
    content: '';
    box-sizing: border-box;
    inline-size: ${h("--en-size-choice-mark-inline")};
    block-size: ${h("--en-size-choice-mark-block")};
    /* The check is directional artwork, not an inline-layout edge; never mirror it in RTL. */
    border-right: ${h("--en-size-choice-mark-stroke")} solid ${h("--en-color-on-action")};
    border-bottom: ${h("--en-size-choice-mark-stroke")} solid ${h("--en-color-on-action")};
    transform: rotate(45deg);
  }
  .en-checkbox:indeterminate::before { content: ''; inline-size: ${h("--en-size-choice-mark-block")}; block-size: 0; border: 0; border-block-end: ${h("--en-size-choice-mark-stroke")} solid ${h("--en-color-on-action")}; transform: none; }
  .en-checkbox:disabled { cursor: default; background: ${h("--en-color-surface-subtle")}; border-color: ${h("--en-color-boundary")}; }
  .en-checkbox:disabled::before { border-color: ${h("--en-color-text-muted")}; }
  .en-switch {
    position: relative;
    appearance: none;
    box-sizing: border-box;
    inline-size: ${g("--en-switch-inline-size",h("--en-size-switch-inline"))};
    block-size: ${g("--en-switch-block-size",h("--en-size-switch-block"))};
    border: ${h("--en-border-width")} solid ${h("--en-color-boundary")};
    border-radius: ${h("--en-radius-pill")};
    background: ${h("--en-color-surface-subtle")};
    cursor: pointer;
  }
  .en-switch::before {
    content: '';
    pointer-events: none;
    position: absolute;
    inset-block-start: ${h("--en-space-switch-inset")};
    inset-inline-start: ${h("--en-space-switch-inset")};
    --_en-switch-thumb-inline: ${g("--en-switch-thumb-size",h("--en-size-switch-thumb"))};
    inline-size: var(--_en-switch-thumb-inline);
    block-size: ${g("--en-switch-thumb-size",h("--en-size-switch-thumb"))};
    border-radius: ${h("--en-radius-pill")};
    background: ${h("--en-color-text-muted")};
    transition: inset-inline-start var(--_en-press-duration, ${h("--en-duration-fast")}) ${h("--en-ease-standard")}, inline-size var(--_en-press-duration, ${h("--en-duration-fast")}) ${h("--en-ease-standard")};
  }
  .en-switch:checked { background: ${h("--en-color-action")}; border-color: ${h("--en-color-action")}; }
  .en-switch:checked::before { inset-inline-start: calc(100% - var(--_en-switch-thumb-inline) - ${h("--en-space-switch-inset")}); background: ${h("--en-color-on-action")}; }
  .en-switch:not(:disabled):is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: clamp(0px, var(--en-switch-thumb-pressed-size, var(--en-switch-thumb-size, ${h("--en-size-switch-thumb")})), calc(100% - 2 * ${h("--en-space-switch-inset")})); }
  @media (prefers-reduced-motion: reduce) { .en-switch:is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: var(--en-switch-thumb-size, ${h("--en-size-switch-thumb")}); transition: none; } }
  :host([data-press=none]) .en-switch:is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: var(--en-switch-thumb-size, ${h("--en-size-switch-thumb")}); }
  .en-switch:disabled { cursor: default; border-color: ${h("--en-color-boundary")}; background: ${h("--en-color-surface-subtle")}; }
  :is(.en-checkbox, .en-switch):not(:disabled):active { border-color: ${h("--en-color-action-pressed")}; }
  .en-switch:disabled::before { background: ${h("--en-color-text-muted")}; }
`;m`
  .en-checkbox, .en-switch { accent-color: auto; }
  .en-checkbox { background: Canvas; border-color: CanvasText; }
  .en-checkbox:checked, .en-checkbox:indeterminate { background: Canvas; border-color: CanvasText; }
  .en-checkbox::before { border-color: CanvasText; }
  .en-checkbox:disabled { background: Canvas; border-color: GrayText; }
  .en-checkbox:disabled::before { border-color: GrayText; }
  .en-checkbox:focus-visible, .en-switch:focus-visible { outline-color: CanvasText; }
  .en-switch { background: Canvas; border-color: ButtonText; }
  .en-switch::before { background: ButtonText; }
  .en-switch:checked { background: Highlight; border-color: Highlight; }
  .en-switch:checked::before { background: HighlightText; }
  .en-switch:disabled { background: Canvas; border-color: GrayText; }
  :is(.en-checkbox, .en-switch):not(:disabled):active { border-color: Highlight; box-shadow: none; }
  .en-switch:disabled::before { background: GrayText; }
`;m`
  .en-range { inline-size: 100%; min-inline-size: ${h("--en-size-target-min")}; min-block-size: ${ne()}; margin: 0; accent-color: ${h("--en-color-action")}; }
  .en-range-row { display: flex; align-items: center; gap: ${h("--en-space-3")}; min-inline-size: 0; }
  .en-range-row > .en-range { flex: 1 1 auto; inline-size: 0; }
  .en-range-row[data-editable] { flex-wrap: wrap; }
  .en-range-row > .en-range-editor {
    flex: 0 1 calc(3 * ${h("--en-size-control-min")});
    inline-size: calc(3 * ${h("--en-size-control-min")});
    min-inline-size: min(100%, ${h("--en-size-target-min")});
    font-variant-numeric: tabular-nums;
  }
  /* The value axis alone becomes vertical. Labels, output and number editing
     retain the surrounding writing direction and normal text layout. */
  .en-range-row[data-orientation='vertical'] { flex-direction: column; flex-wrap: nowrap; }
  .en-range-row[data-orientation='vertical'] > .en-range {
    writing-mode: vertical-lr;
    direction: rtl;
    flex: none;
    inline-size: ${g("--en-slider-length",h("--en-size-range-length"))};
    min-inline-size: ${ne()};
    block-size: ${ne()};
  }
  .en-range-row[data-orientation='vertical'] > .en-range-editor {
    flex: none;
    inline-size: min(100%, calc(3 * ${h("--en-size-control-min")}));
  }
  .en-range-error[data-pending] { visibility: hidden; }
  .en-range-row > output { flex: none; font-variant-numeric: tabular-nums; color: ${h("--en-color-text")}; }
`;const wn=Ae(m`
  ${dt(m`.en-input, .en-textarea, .en-select, .en-number-input, .en-number-step, .en-color-control`)}
  ${li(m`.en-control, .en-input, .en-textarea, .en-select`)}
  ${ht(m`.en-input, .en-textarea, .en-select`)}
  ${yn}
  ${ci(m`:is(.en-input, .en-textarea, .en-select, .en-control):is(:disabled, [aria-disabled='true'])`)}
  ${ut(m`.en-select`,m`.en-select:not(:disabled):not([data-press='none']):active`,ft.select)}
  ${ut(m`.en-number-step`,m`.en-number-step:not(:disabled):not([aria-disabled='true']):not([data-press='none']):active`,ft["number-step"])}
  ${me(m`:where(.en-input, .en-textarea, .en-select, .en-color-control)`,{family:"input"})}
  ${me(m`:where(.en-control:not(.en-color-control))`)}
  ${ri}
  ${me(m`.en-number-group > .en-number-input`,{family:"input",inset:!0,halo:!1})}
  ${me(m`.en-number-group > .en-number-step`,{family:"button",inset:!0,halo:!1})}
  @media (any-pointer: coarse) {
    ${dt(m`.en-input, .en-textarea, .en-select, .en-number-input, .en-number-step, .en-color-control`,!0)}
    ${di(m`.en-control, .en-input, .en-textarea, .en-select`)}
    ${ht(m`.en-input, .en-textarea, .en-select`)}
    .en-color-control { block-size: var(--_en-text-control-block-size); }
    ${hi(m`.en-number-step`)}
    .en-number-group > :is(.en-number-input, .en-number-step, button.en-button.en-number-step) { min-block-size: max(calc(var(--_en-text-control-block-size) - 2 * ${ie}), ${Ft(!0)}); }
  }
  @media (forced-colors: active) {
    ${ui(m`.en-control, .en-input, .en-textarea, .en-select, .en-number-group`)}
    ${pi(m`:is(.en-control, .en-input, .en-textarea, .en-select):is(:disabled, [aria-disabled='true'])`)}
  }
  ${ai}
`),Nt=g("--en-option-list-radius",g("--en-overlay-radius",h("--en-radius-container"))),zt=m`max(${g("--en-option-list-padding",g("--en-overlay-padding",h("--en-space-1")))}, ${fi({family:"option",inset:!0})})`,xn=Ae(m`
  .en-select { min-inline-size: 0; max-inline-size: 100%; white-space: nowrap; text-overflow: ellipsis; }
  .en-select > button { display: none; }
  /* Styling the closed control does not replace its OS picker. Keep this
     fallback outside base-select; ordinary select pseudos are not portable. */
  @supports selector(:has(> .en-select)) {
    @supports not ((appearance: base-select) and selector(::picker(select))) {
      .en-select {
        -webkit-appearance: none;
        appearance: none;
        padding-inline-end: calc(${Te} + ${h("--en-size-icon")} + ${h("--en-space-icon-label")});
        min-block-size: max(var(--_en-text-control-block-size), calc(${h("--en-size-icon")} + 2 * ${h("--en-space-control-block")} + 2 * ${h("--en-border-width")}));
      }
      .en-field-focus-frame:has(> .en-select)::before {
        content: '';
        position: absolute;
        z-index: 1;
        inset-inline-end: calc(${Te} + ${h("--en-border-width")});
        inset-block-start: 50%;
        translate: 0 -50%;
        inline-size: ${h("--en-size-icon")};
        block-size: ${h("--en-size-icon")};
        color: ${h("--en-color-text-muted")};
        background-color: currentColor;
        mask: ${At} center / contain no-repeat;
        pointer-events: none;
      }
      @media (forced-colors: active) {
        .en-field-focus-frame:has(> .en-select)::before { forced-color-adjust: none; color: ButtonText; }
        .en-field-focus-frame:has(> .en-select:disabled)::before { color: GrayText; }
      }
    }
  }
  @supports (appearance: base-select) and selector(::picker(select)) {
    .en-select, .en-select::picker(select) { appearance: ${g("--en-select-appearance",m`base-select`)}; }
    .en-select { align-items: center; gap: ${h("--en-space-icon-label")}; }
    /* Give the browser-owned label a shrinkable box separate from the caret.
       The implicit select button's anonymous text cannot be truncated reliably. */
    .en-select > button { all: unset; display: block; flex: 1; min-inline-size: 0; }
    .en-select selectedcontent { display: block; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .en-select::picker(select) {
      padding: ${zt};
      border: ${h("--en-border-width")} solid ${g("--en-option-list-border-color",g("--en-overlay-border-color",h("--en-color-boundary")))};
      border-radius: ${Nt};
      background: ${g("--en-option-list-background",g("--en-overlay-background",h("--en-color-surface-raised")))};
      color: ${g("--en-option-list-color",g("--en-overlay-color",h("--en-color-text")))};
      box-shadow: ${g("--en-option-list-shadow",h("--en-shadow-overlay"))};
      max-block-size: min(${g("--en-option-list-max-block-size",g("--en-overlay-max-block-size",h("--en-layout-panel-preferred")))}, calc(100dvh - ${h("--en-space-8")}));
      overflow: auto;
    }
    ${yi(m`.en-select`,m`.en-select:open`,m`.en-select:not(:open)`,"fade",m`::picker(select)`)}
    .en-select option {
      white-space: normal; overflow-wrap: anywhere;
      position: relative;
      min-block-size: ${ne()};
      padding: ${g("--en-option-block-padding",h("--en-space-control-block"))} ${g("--en-option-inline-padding",h("--en-space-control-inline"))};
      border-radius: ${g("--en-option-radius",m`max(0px, ${Nt} - ${zt} - ${h("--en-border-width")})`)};
    }
    .en-select option + option { margin-block-start: ${g("--en-option-list-gap",m`0px`)}; }
    ${wi({base:m`.en-select option`,selected:m`.en-select option:checked`,hover:m`.en-select option:not(:disabled):hover`,focus:m`.en-select option:not(:disabled):focus-visible`,pressed:m`.en-select option:not(:disabled):active`,disabled:m`.en-select option:disabled`,restBackground:m`transparent`,restColor:g("--en-option-list-color",g("--en-overlay-color",m`inherit`)),selectedColor:g("--en-option-list-color",g("--en-overlay-color",h("--en-color-action-text"))),hoverBackground:h("--en-color-selected")})}
    .en-select option:not(:disabled):focus-visible { z-index: 1; }
    @media (hover: hover) { .en-select option:not(:disabled):hover { z-index: 1; } }
    /* Native :active is pressed activation, not the combobox's keyboard candidate. */
    ${ct(m`.en-select option:not(:disabled):focus-visible`,{family:"option",inset:!0,restSelector:m`.en-select option`})}
    @media (hover: hover) { ${ct(m`.en-select option:not(:disabled):hover`,{family:"option",inset:!0,restSelector:m`.en-select option`})} }
    .en-select::picker-icon {
      content: '';
      inline-size: ${h("--en-size-icon")};
      block-size: ${h("--en-size-icon")};
      flex: none;
      color: ${h("--en-color-text-muted")};
      background-color: currentColor;
      mask: ${At} center / contain no-repeat;
    }
    @media (any-pointer: coarse) { .en-select option { min-block-size: ${ne(!0)}; } }
    @media (forced-colors: active) {
      .en-select::picker(select) { background: Canvas; color: CanvasText; border-color: ButtonText; box-shadow: none; }
      .en-select option { background: Canvas; color: CanvasText; }
      .en-select option:checked, .en-select option:not(:disabled):focus-visible { background: Highlight; color: HighlightText; outline-color: HighlightText; }
      @media (hover: hover) { .en-select option:not(:disabled):hover { background: Highlight; color: HighlightText; outline-color: HighlightText; } }
      .en-select option:disabled { color: GrayText; }
      /* Keep the decorative mask visible while using the user's system colors. */
      .en-select::picker-icon { forced-color-adjust: none; color: ButtonText; }
      .en-select:disabled::picker-icon { color: GrayText; }
    }
  }
`),$n=Ae(m`
  .en-field, .en-rating-field { --_en-field-gap: ${g("--en-field-gap",h("--en-space-label-control"))}; }
  .en-field { display: flex; flex-direction: column; min-inline-size: 0; gap: 0; }
  .en-field > :not(:first-child):not(.en-description),
  .en-choice-content > :not(:first-child):not(.en-description) { margin-block-start: var(--_en-field-gap); }
  /* A fieldset legend already separates its first content through its margin. */
  .en-field > .en-legend + :not(.en-description) { margin-block-start: 0; }
  .en-label { display: block; color: ${h("--en-color-text")}; font-weight: ${h("--en-font-label-strong-weight")}; overflow-wrap: break-word; }
  ${bn}
  ${vn}
  .en-error { margin: 0; font-size: ${h("--en-font-ui-size")}; line-height: ${h("--en-font-body-line-height")}; overflow-wrap: break-word; }
  .en-error { color: ${h("--en-color-danger-text")}; }
  .en-choice { display: flex; align-items: center; gap: ${h("--en-space-icon-label")}; min-block-size: ${ne()}; min-inline-size: ${h("--en-size-target-min")}; cursor: pointer; }
  .en-choice > :where(.en-label, .en-choice-content) { min-inline-size: 0; }
  .en-choice-content { --_en-field-gap: ${g("--en-field-gap",h("--en-space-control-description"))}; display: flex; flex-direction: column; gap: 0; }
  .en-fieldset { margin: 0; padding: 0; min-inline-size: 0; border: 0; }
  .en-legend { padding: 0; margin-block-end: ${h("--en-space-label-control")}; font-weight: ${h("--en-font-label-strong-weight")}; }
  .en-form-stack { display: flex; flex-direction: column; gap: ${h("--en-space-fields")}; }
  .en-validation-summary { padding: ${h("--en-space-panel")}; border: ${h("--en-border-width")} solid ${h("--en-color-danger-text")}; border-radius: ${h("--en-radius-container")}; }
  .en-validation-summary :where(ul, ol) { padding-inline-start: ${h("--en-space-6")}; }
  @media (any-pointer: coarse) { .en-choice { min-block-size: ${ne(!0)}; min-inline-size: ${Ft(!0)}; } }
  @media (forced-colors: active) { .en-label, .en-error { color: CanvasText; } .en-validation-summary { border-color: CanvasText; } }
`),kn=Ae(m`
  .en-adorned { display:flex !important; align-items:center; border:${ie} solid ${g("--en-input-border-color",h("--en-color-boundary"))}; border-radius:${Re}; background:${g("--en-input-background",h("--en-color-surface"))}; --_en-field-bottom-fallback:${g("--en-input-border-color",h("--en-color-boundary"))}; }
  .en-adorned > input { flex:1; min-inline-size:0; border:0; background:transparent; }
  .en-adorned:has(:focus-visible) { outline:var(--en-input-focus-width, ${h("--en-focus-width")}) solid var(--en-input-focus-color, ${h("--en-color-focus")}); outline-offset:var(--en-input-focus-offset, ${h("--en-focus-offset")}); }
  .en-adorned > input:focus-visible { outline:none; box-shadow:none; }
  .en-adorned[data-invalid] { border-color:var(--en-input-invalid-border-color, ${h("--en-color-danger-text")}); }
  ${Xt(m`.en-adorned:where(:not([data-invalid]):not([aria-invalid='true']):not([aria-disabled='true']):has(> input:enabled:not([aria-disabled='true']):not([aria-invalid='true']):not(:user-invalid)))`)}
  .en-adorned slot::slotted(*) { margin-inline:${h("--en-space-2")}; }
  ${mi(m`.en-adorned`,m`.en-adorned slot[name='help-action']::slotted(*)`,Re,ie)}
`);class Mn{host;attribute;read;serialize;write;dirty=!1;applying=!1;reflecting=!1;constructor(e,t,i,n,o){this.host=e,this.attribute=t,this.read=i,this.serialize=n,this.write=o}get value(){return this.read(this.host.getAttribute(this.attribute))}set value(e){const t=this.serialize(e);this.reflecting=!0;try{t===null?this.host.removeAttribute(this.attribute):this.host.setAttribute(this.attribute,t)}finally{this.reflecting=!1}this.attributeChanged()}get isDirty(){return this.dirty}markDirty(){this.applying||(this.dirty=!0)}attributeChanged(){this.reflecting||(this.dirty||this.apply(),this.host.requestUpdate())}reset(){this.dirty=!1,this.apply()}apply(e=this.value){const t=this.applying;this.applying=!0;try{this.write(e)}finally{this.applying=t}}}const $e=new WeakMap;function Cn(s,e,t){const n=(s?.nodeType===9?s:s?.ownerDocument)?.defaultView?.MutationObserver;if(!s||!n)return()=>{};let o=$e.get(s);if(!o){const r=new Map,c=a=>{for(const d of a){if(d.nodeType!==1)continue;const p=d;if(p.localName==="label"||p.childElementCount>0&&p.querySelector("label"))return!0}return!1},l=new n(a=>{let d=!1,p;for(const u of a)if(u.type==="attributes")if(u.attributeName==="for"){if(u.target.localName==="label"){d=!0;break}}else r.has(u.target)&&(p??=new Set).add(u.target);else if(u.target.localName==="label"||c(u.addedNodes)||c(u.removedNodes)){d=!0;break}if(d)for(const[u,b]of[...r])r.has(u)&&b();else if(p)for(const u of p)r.get(u)?.()});l.observe(s,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["id","for"]}),o={listeners:r,observer:l},$e.set(s,o)}return o.listeners.set(e,t),()=>{o.listeners.delete(e),o.listeners.size||(o.observer.disconnect(),$e.get(s)===o&&$e.delete(s))}}class Sn{host;control;options;connected=!1;stop;binding;listeners=new Map;timers=new Map;constructor(e,t,i={}){this.host=e,this.control=t,this.options=i,e.addController(this)}hostConnected(){this.connected=!0,this.stop?.(),this.stop=Cn(bi(this.host),this.host,()=>this.sync()),this.control()&&this.sync()}hostUpdated(){this.sync()}hostDisconnected(){this.connected=!1,this.stop?.(),this.stop=void 0;for(const[e,t]of this.listeners)e.removeEventListener("click",t);this.listeners.clear();for(const[e,t]of this.timers)t.clearTimeout(e);this.timers.clear(),this.release()}owns(){if(!this.binding)return!1;const{input:e,labels:t}=this.binding,i=new Set;for(let r=e.getRootNode();r;r="host"in r?r.host.getRootNode():void 0)i.add(r);const n=t.filter(r=>i.has(r.getRootNode())),o=e.ariaLabelledByElements??[];return e.getAttribute("aria-labelledby")===""&&o.length===n.length&&o.every((r,c)=>r===n[c])}release(){this.owns()&&(this.binding.input.ariaLabelledByElements=null,this.options.labelledBy?this.binding.input.setAttribute("aria-labelledby",this.options.labelledBy):this.binding.input.removeAttribute("aria-labelledby")),this.binding=void 0}sync(){if(!this.connected||!this.host.isConnected)return;const e=this.control(),t=this.host.labels,i=e?.labels;if(!t?.length&&!i?.length&&!this.listeners.size&&!this.binding)return;const n=t?.length?Array.from(t).filter(f=>f.nodeType===1&&f.control===this.host):[],o=i?.length?Array.from(i):[],r=e?.getRootNode(),c=[...new Set([...n,...o.filter(f=>f.getRootNode()!==r)])],a=this.host.shadowRoot?.referenceTarget===e?.id&&c.every(f=>o.includes(f))?[]:c;for(const[f,$]of this.listeners)a.includes(f)||(f.removeEventListener("click",$),this.listeners.delete(f));for(const f of a)if(!this.listeners.has(f)){const $=w=>{const U=w.composedPath();if(U.includes(this.host)||U.slice(0,U.indexOf(f)).some(k=>k instanceof this.host.ownerDocument.defaultView.Element&&k.matches('a[href],button,input,select,textarea,summary,[contenteditable]:not([contenteditable="false"])')))return;const S=this.host.ownerDocument.defaultView,P=this.control();if(!S)return;const M=S.setTimeout(()=>{this.timers.delete(M),!w.defaultPrevented&&this.connected&&this.host.isConnected&&f.control===this.host&&P===this.control()&&P&&!P.disabled&&(P.focus(),this.options.activation==="click"&&P.click())});this.timers.set(M,S)};this.listeners.set(f,$),f.addEventListener("click",$)}this.binding&&(this.binding.input!==e||!this.owns())&&this.release();const d=this.options.labelledBy?c:a;if(!e||!d.length||e.hasAttribute("aria-label")){this.release();return}if(!this.binding&&e.hasAttribute("aria-labelledby")&&e.getAttribute("aria-labelledby")!==this.options.labelledBy||!("ariaLabelledByElements"in e))return;const p=this.options.labelledBy?this.options.labelledBy.split(/\s+/).map(f=>e.getRootNode().getElementById(f)).filter(f=>f!==null):Array.from(e.labels??[]),u=[...new Set([...d,...p])],b=e.ariaLabelledByElements??[];(u.length!==b.length||u.some((f,$)=>f!==b[$]))&&(e.ariaLabelledByElements=u),this.binding={input:e,labels:u}}}function In(s,e="description"){return z`<div id="description" part=${e} class="en-description"><slot name="description"><span class="en-description-fallback">${s||Z}</span></slot></div>`}function Rn(s=""){const e=new re.State(Object.freeze({value:s,draft:s,isComposing:!1,dirty:!1,revision:0,deferredAuthorWrite:!1})),t=n=>{const o=e.get(),r={...o,...n};return r.value===o.value&&r.draft===o.draft&&r.isComposing===o.isComposing&&r.deferredAuthorWrite===o.deferredAuthorWrite?!1:(e.set(Object.freeze({...r,dirty:r.value!==r.draft,revision:o.revision+1})),!0)},i=n=>e.get().isComposing?t({value:n,deferredAuthorWrite:!0}):t({value:n,draft:n,deferredAuthorWrite:!1});return{value:new re.Computed(()=>e.get().value),draft:new re.Computed(()=>e.get().draft),isComposing:new re.Computed(()=>e.get().isComposing),hasDeferredValue:new re.Computed(()=>e.get().deferredAuthorWrite),view:new re.Computed(()=>{const{deferredAuthorWrite:n,...o}=e.get();return Object.freeze(o)}),setValue:i,stageValue:n=>t({value:n}),setDraft:n=>t({draft:n}),startComposition:()=>t({isComposing:!0}),endComposition:n=>{const o=e.get();return t({draft:o.deferredAuthorWrite?o.value:n??o.draft,isComposing:!1,deferredAuthorWrite:!1})},acceptDraft:()=>e.get().isComposing?!1:i(e.get().draft),reset:()=>i(s)}}class Tn{#t;#e;#i;#n=0;#r=!1;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}get snapshot(){return this.#e()}hostConnected(){if(this.#r)return;this.#i?.();const e=++this.#n;this.#i=ti(this.#e,()=>{!this.#r&&e===this.#n&&this.#t.requestUpdate()}),this.#t.requestUpdate()}hostDisconnected(){++this.#n,this.#i?.(),this.#i=void 0}dispose(){this.#r=!0,this.hostDisconnected(),this.#t.removeController(this)}}const En=["badInput","customError","patternMismatch","rangeOverflow","rangeUnderflow","stepMismatch","tooLong","tooShort","typeMismatch","valueMissing"];class An{#t;#e;#i=!1;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}get disabled(){return this.#i||(this.#e.disabled?.()??!1)}hostUpdated(){this.sync()}sync(){const{internals:e}=this.#e;if(typeof e.setFormValue!="function")return;const t=this.disabled?null:this.#e.value();e.setFormValue(t,this.#e.state?this.#e.state():t);const i=this.#e.control?.()??null;if(i&&(i.disabled=this.disabled),typeof e.setValidity!="function")return;if(this.disabled){e.setValidity({});return}const n=this.#e.validate?.();if(n){const o=Object.values(n.flags).some(Boolean);if(o&&!n.message)throw new TypeError("Invalid form state requires a localized validation message.");e.setValidity(n.flags,o?n.message:"",n.anchor)}else if(i){const o={};for(const r of En)i.validity[r]&&(o[r]=!0);e.setValidity(o,i.validationMessage,i)}else e.setValidity({})}formDisabled(e){this.#i=e,this.sync(),this.#t.requestUpdate()}formReset(){this.#e.onReset(),this.sync(),this.#t.requestUpdate()}formStateRestore(e,t){this.#e.onRestore?.(e,t),this.sync(),this.#t.requestUpdate()}}class fe extends _e{static formAssociated=!0;static shadowRootOptions={..._e.shadowRootOptions,referenceTarget:"control"};fieldLabels=new Sn(this,()=>this.controlNode);valueDefaults=new Mn(this,"value",e=>e??"",e=>String(e),e=>{this.value=e});get defaultValue(){return this.valueDefaults.value}set defaultValue(e){this.valueDefaults.value=String(e??"")}attributeChangedCallback(e,t,i){if(e==="value"){this.valueDefaults.attributeChanged();return}super.attributeChangedCallback(e,t,i)}static styles=[Ut,$n,wn,m`:host { display: block; }`];static properties={label:{type:String},description:{type:String},validationText:{attribute:"validation-text"},error:{type:String,noAccessor:!0},value:{type:String,noAccessor:!0,attribute:!1},defaultValue:{attribute:"value",noAccessor:!0},name:{type:String,reflect:!0},disabled:{type:Boolean,reflect:!0},required:{type:Boolean,reflect:!0},placeholder:{type:String}};applicationError="";get error(){return this.applicationError}set error(e){const t=this.applicationError;this.applicationError=String(e??""),this.syncForm(),this.requestUpdate("error",t)}model=Rn();signal=new Tn(this,()=>this.model.view.get());internals;formAdapter;authorRevision=0;showNativeError=!1;nativeErrorMessage="";constructor(){super(),this.label="",this.description="",this.error="",this.validationText="",this.name="",this.disabled=!1,this.required=!1,this.placeholder="",this.internals=typeof this.attachInternals=="function"?this.attachInternals():void 0,this.internals&&(this.formAdapter=new An(this,{internals:this.internals,control:()=>this.controlNode,value:()=>this.submissionValue,state:()=>this.submissionState,disabled:()=>this.disabled,validate:()=>this.validateAcceptedValue(),onReset:()=>{this.showNativeError=!1,this.valueDefaults.reset()},onRestore:e=>{typeof e=="string"&&(this.value=e)}})),this.addEventListener("en-input",()=>this.valueDefaults.markDirty(),{capture:!0}),this.addEventListener("invalid",()=>{this.showNativeError=!0,this.requestUpdate()})}get value(){return this.model.value.get()}set value(e){this.valueDefaults.markDirty();const t=this.value;this.authorRevision++,this.model.setValue(String(e??"")),this.reconcile(),this.syncForm(),this.requestUpdate("value",t)}get form(){return this.internals?.form??null}get labels(){return this.internals?.labels}get validity(){return this.internals?.validity??this.controlNode?.validity}get validationMessage(){return this.internals?.validationMessage??""}get willValidate(){return this.internals?.willValidate??!1}focus(e){this.controlNode?.focus(e)}blur(){this.controlNode?.blur()}checkValidity(){return this.syncForm(),this.internals?.checkValidity?.()??this.controlNode?.checkValidity()??!0}reportValidity(){return this.syncForm(),this.internals?.reportValidity?.()??this.controlNode?.reportValidity()??!0}formResetCallback(){this.formAdapter?.formReset()}formDisabledCallback(e){this.formAdapter?.formDisabled(e)}formStateRestoreCallback(e,t){this.formAdapter?.formStateRestore(e,t)}get submissionValue(){return this.value}get submissionState(){return this.value}get isDisabled(){return this.formAdapter?.disabled??this.disabled}get defaultControlValue(){return this.hasUpdated?this.defaultValue:this.value}get controlNode(){return this.shadowRoot?.querySelector("#control")??null}get describedBy(){return this.visibleError?"description error":"description"}get visibleError(){return this.error||(this.showNativeError?this.nativeErrorMessage:"")}get controlAriaInvalid(){return this.visibleError?"true":Z}renderControlFrame(){return z`<div class="en-field-focus-frame" part="focus-frame">${this.renderControl()}</div>`}get valueRevision(){return this.authorRevision}canCommitValue(e){return!0}stageValue(e){const t=this.value;this.model.stageValue(e),this.syncForm(),this.requestUpdate("value",t)}requestValue(e,t){if(this.isDisabled)return;this.valueDefaults.markDirty();const i=this.isConnected;gi(this,{previous:this.value,proposed:e,reason:t,getRevision:()=>this.authorRevision,canCommit:n=>!this.isDisabled&&(!i||this.isConnected)&&this.canCommitValue(n),stage:n=>this.stageValue(n),rollback:n=>this.stageValue(n),commit:n=>{this.model.setValue(n),this.reconcile(),this.syncForm(),this.requestUpdate()}})}updated(e){super.updated(e);const t=this.controlNode;t&&"defaultValue"in t&&t.defaultValue!==this.defaultValue&&(t.value=t.value,t.defaultValue=this.defaultValue),this.reconcile(),this.syncForm()}syncForm(){const e=this.nativeErrorMessage;this.formAdapter?.sync(),this.nativeErrorMessage=this.validationMessage,this.showNativeError&&e!==this.nativeErrorMessage&&this.requestUpdate()}validateAcceptedValue(){const e=this.controlNode;if(!e)return{flags:this.error?{customError:!0}:{},message:this.error};const t=e.value===this.value?e:e.cloneNode(!0);t!==e&&(t.value=this.value),t.setCustomValidity(this.error);const i=t.validity;return{flags:{badInput:i.badInput,customError:i.customError,patternMismatch:i.patternMismatch,rangeOverflow:i.rangeOverflow,rangeUnderflow:i.rangeUnderflow,stepMismatch:i.stepMismatch,tooLong:i.tooLong,tooShort:i.tooShort,typeMismatch:i.typeMismatch,valueMissing:i.valueMissing},message:i.valid?"":this.error||this.validationText||t.validationMessage,anchor:e}}descriptionPart="description";errorPart="error";render(){return z`<div class="en-field" part="field" data-invalid=${this.visibleError?"":Z}>
      <label class="en-label" part="label" for="control"><slot name="label">${this.label}</slot></label>
      ${this.renderControlFrame()}
      ${In(this.description,this.descriptionPart)}
      ${this.visibleError?z`<div class="en-error" part=${this.errorPart} id="error">${this.visibleError}</div>`:Z}
    </div>`}}class On extends fe{static styles=[...fe.styles,xn];static properties={...fe.properties,items:{attribute:!1}};childOptions=new pn(this,"select");hydrationChoice=this.captureHydrationChoice();hydrationRevision=0;constructor(){super(),this.items=[]}connectedCallback(){this.hydrationRevision=this.valueRevision,super.connectedCallback()}captureHydrationChoice(){const e=this.shadowRoot?.querySelector("#control");if(!(!e||!this.hasAttribute(Ge)))return{value:e.value,baseline:[...e.options].find(t=>t.defaultSelected)?.value??[...e.options].find(t=>!t.disabled)?.value??""}}get effectiveItems(){return this.childOptions.view.active?this.childOptions.view.items:this.items}currentItems(){const e=this.childOptions.current();return e.active?e.items:this.items}get visibleError(){return this.childOptions?.view.error||super.visibleError}get submissionValue(){return this.value===""&&this.placeholder?"":this.currentItems().some(e=>e.value===this.value&&!e.disabled&&!e.hidden)?this.value:null}canCommitValue(e){return!this.isDisabled&&(e===""&&!!this.placeholder||this.currentItems().some(t=>t.value===e&&!t.disabled&&!t.hidden))}validateAcceptedValue(){const e=super.validateAcceptedValue(),t=this.childOptions?.current().error;if(t)return{...e,flags:{...e.flags,customError:!0},message:t};if(this.required&&this.submissionValue===null){const i=this.controlNode?.cloneNode(!0);return i&&(i.selectedIndex=-1,i.setCustomValidity("")),{...e,flags:{...e.flags,valueMissing:!0},message:this.error||i?.validationMessage||"Please select an option."}}return e}willUpdate(e){super.willUpdate(e);const t=this.hydrationChoice;t&&(this.hydrationChoice=void 0,this.valueRevision===this.hydrationRevision&&this.value===this.childOptions.initialValue&&t.value!==t.baseline&&this.requestValue(t.value,"hydrate"))}reconcile(){const e=this.controlNode;if(this.hydrationChoice&&!this.hasUpdated)return;const t=this.model.draft.get();e&&e.value!==t&&(e.value=t)}onInput(e){const t=e.target.value;this.model.setDraft(t),_t(this,{value:t,isComposing:!1,inputType:"insertReplacementText"})}onChange(e){const t=e.target.value;this.model.setDraft(t),this.requestValue(t,"change"),this.model.setValue(this.value),this.reconcile(),this.syncForm()}renderControl(){const e=this.effectiveItems,t=o=>ni(o.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")),i=!this.hasUpdated&&this.childOptions.initialValue!==void 0?this.childOptions.initialValue:this.defaultControlValue,n=!this.placeholder&&e.length>0&&!e.some(o=>o.value===i);return z`<select id="control" class="en-select" part=${this.visibleError?"control control-invalid":"control"} name=${this.name}
      ?disabled=${this.isDisabled} ?required=${this.required}
      aria-describedby=${this.describedBy} aria-invalid=${this.controlAriaInvalid}
      @input=${this.onInput} @change=${this.onChange}>
      <button type="button" part="selected-button"><selectedcontent part="selected-content"></selectedcontent></button>
      ${this.placeholder?lt`<option part="option" value="" ?selected=${i===""}>${t(this.placeholder)}</option>`:n?z`<option value="" selected disabled hidden></option>`:Z}
      ${ii(e,o=>o.key??o.value,o=>lt`<option part="option" value=${o.value} ?selected=${o.value===i}
        ?disabled=${o.disabled} ?hidden=${o.hidden}>${t(o.label||"")}</option>`)}
    </select>`}}class Pn extends jt{staticStyles=new vi(this);static properties={value:{noAccessor:!0,reflect:!0,useDefault:!0},disabled:{type:Boolean,noAccessor:!0,reflect:!0,useDefault:!0},label:{type:String,noAccessor:!0,reflect:!0,useDefault:!0}};#t="";get value(){return this.#t}set value(e){const t=this.#t;this.#t=String(e??""),this.getAttribute("value")!==this.#t&&this.setAttribute("value",this.#t);const i=this.getAttribute("value")!==this.#t?Object.assign(Object.create(this.constructor.getPropertyOptions("value")),{hasChanged:()=>!0}):void 0;this.requestUpdate("value",t,i)}#e=!1;get disabled(){return this.#e}set disabled(e){const t=this.#e;this.#e=!!e,this.hasAttribute("disabled")!==this.#e&&this.toggleAttribute("disabled",this.#e),this.requestUpdate("disabled",t)}#i="";get label(){return this.#i}set label(e){const t=this.#i;this.#i=String(e??""),this.getAttribute("label")!==this.#i&&this.setAttribute("label",this.#i),this.requestUpdate("label",t)}}class Nn extends Pn{render(){return Z}}const zn={tagName:"en-select-option",elementClass:Nn},Ln={tagName:"en-select",elementClass:On,dependencies:[zn]};Ye(customElements,Ln);class Dn{#t;#e;#i=null;#n;#r=!1;#s;#a=new WeakSet;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}hostConnected(){this.#r=!0}hostUpdated(){this.#l(),this.sync()}hostDisconnected(){this.#r=!1,this.#c(),this.#n?.abort(),this.#n=void 0,this.#i=null}sync(){const e=this.#i;if(!e||this.#e.model.isComposing.get())return;const t=this.#e.model.draft.get();e.value!==t&&(this.#s=void 0,e.value=t)}#o(e,t,i){const n=this.#e.model.view.get().revision,o=Object.freeze({value:e,isComposing:t,inputType:i});return this.#e.dispatchInput!==!1&&_t(this.#t,o),this.#e.onInput?.(o),this.#e.model.view.get().revision===n}#l(){if(!this.#r)return;const e=this.#e.control();if(e===this.#i||(this.#c(),this.#n?.abort(),this.#i=e,!e))return;const t=e.ownerDocument.defaultView?.AbortController??globalThis.AbortController;this.#n=new t;const i={signal:this.#n.signal},n=this.#e.model;if(e.addEventListener("compositionstart",()=>{this.#s=void 0,n.startComposition(),n.setDraft(e.value),this.#t.requestUpdate()},i),e.addEventListener("compositionend",()=>{const o=e.value,r=n.hasDeferredValue.get();n.endComposition(o),this.#s=o,this.#o(o,!1,"insertCompositionText")&&!r&&o!==n.value.get()&&this.#e.onCommit?.(o,"compositionend"),this.sync(),this.#t.requestUpdate()},i),e.addEventListener("input",o=>{const r=o;r.isComposing&&!n.isComposing.get()&&n.startComposition();const c=e.value;n.setDraft(c);const l=n.isComposing.get(),a=this.#o(c,l,r.inputType??""),d=!l&&c===this.#s;l||(this.#s=void 0),a&&!l&&!d&&c!==n.value.get()&&this.#e.onCommit?.(c,"input"),this.sync(),this.#t.requestUpdate()},i),e.addEventListener("change",()=>{n.isComposing.get()||(n.setDraft(e.value),e.value!==n.value.get()&&this.#e.onCommit?.(e.value,"change"),this.sync(),this.#t.requestUpdate())},i),!this.#a.has(e)&&(this.#a.add(e),(this.#e.adoptInitialValue?.(e)??e.value!==e.defaultValue)&&e.value!==n.draft.get())){const r=e.value;n.setDraft(r),this.#o(r,!1,"hydrate")&&r!==n.value.get()&&this.#e.onCommit?.(r,"hydrate")}}#c(){this.#e.model.isComposing.get()&&this.#e.model.endComposition(this.#i?.value),this.#s=void 0}}class je extends fe{static properties={...fe.properties,readOnly:{type:Boolean,attribute:"readonly",reflect:!0},autocomplete:{type:String},inputMode:{type:String,attribute:"inputmode"}};editing=new Dn(this,{model:this.model,control:()=>this.controlNode,onCommit:(e,t)=>{this.readOnly||this.requestValue(e,t)}});constructor(){super(),this.readOnly=!1,this.autocomplete="",this.inputMode=""}canCommitValue(e){return!this.readOnly&&super.canCommitValue(e)}reconcile(){this.editing?.sync()}select(){this.controlNode?.select()}}class Vn extends je{static properties={...je.properties,adorned:{type:Boolean,reflect:!0},type:{type:String},minLength:{type:Number,attribute:"minlength"},maxLength:{type:Number,attribute:"maxlength"},pattern:{type:String}};static styles=[...je.styles,kn];constructor(){super(),this.type="text",this.adorned=!1,this.minLength=void 0,this.maxLength=void 0,this.pattern=""}renderControlFrame(){return this.adorned?z`<div class="en-field-focus-frame en-adorned" part=${this.visibleError?"focus-frame focus-frame-invalid":"focus-frame"} ?data-invalid=${!!this.visibleError}><slot name="prefix"></slot>${this.renderControl()}<slot name="suffix"></slot><slot name="help-action"></slot></div>`:super.renderControlFrame()}renderControl(){const e=["text","email","password","url","tel"].includes(this.type)?this.type:"text";return z`<input id="control" class="en-input en-text-input" part=${this.visibleError?"control control-invalid":"control"}
      type=${e} name=${this.name} value=${this.defaultControlValue}
      placeholder=${this.placeholder||Z} autocomplete=${this.autocomplete||Z}
      inputmode=${this.inputMode||Z} minlength=${this.minLength??Z}
      maxlength=${this.maxLength??Z} pattern=${this.pattern||Z}
      ?disabled=${this.isDisabled} ?readonly=${this.readOnly} ?required=${this.required}
      aria-describedby=${this.describedBy} aria-invalid=${this.controlAriaInvalid}>`}}const qn={tagName:"en-text-field",elementClass:Vn};Ye(customElements,qn);const Lt=Array.from({length:73},(s,e)=>{const t=24+e;return{midi:t,label:Q(t)}}),Ee=class Ee extends jt{constructor(){super(...arguments),this.state={kind:"idle",needsPrepare:!1},this.config={provider:"mock",baseUrl:He,model:Se,styleText:"",staffRanges:new Map,strategy:pe},this.staves=[],this.evalCount=0,this.onsetWarning=null,this.nonLoopbackWarning=!1,this.settingsOpen=!1,this.adminOpen=!1,this.runs=[],this.activeRunId=null,this.currentPartId="score"}disconnectedCallback(){this.positioner?.dispose(),this.positioner=void 0,this.adminPositioner?.dispose(),this.adminPositioner=void 0,be(this.ownerDocument)?.clearScope("road-listen"),super.disconnectedCallback()}willUpdate(e){e.has("staves")&&(this.hidden=this.staves.length===0,this.hidden&&this.settingsOpen&&this.closePanel(),this.hidden&&this.adminOpen&&this.closeAdminPanel())}updated(){this.syncToasts()}syncToasts(){const e=be(this.ownerDocument);if(!e)return;if(this.hidden){e.clearScope("road-listen");return}const t=this.state.kind==="preparing",i=this.config.provider==="ollama";if(this.onsetWarning&&i&&!t?e.show({id:"road-listen-notice",scope:"road-listen",variant:"warning",message:this.onsetWarning}):e.dismiss("road-listen-notice"),this.state.kind==="failed"){const n=[];this.state.cause==="infeasible"&&n.push({id:"road-adjust-range",label:"Adjust range",onClick:()=>this.openPanel()}),this.state.canSwitchToMock&&n.push({id:"road-use-mock",label:"Use built-in realizer",onClick:()=>this.emit("road-use-mock")}),n.push({id:"road-retry",label:"Restart",onClick:()=>this.emit("road-restart")}),e.show({id:"road-listen-error",scope:"road-listen",variant:"danger",announcement:"assertive",message:this.state.message,actions:n})}else e.dismiss("road-listen-error")}panelElement(){return this.shadowRoot?.querySelector("#road-settings-panel")??null}triggerElement(){return this.shadowRoot?.querySelector("#road-settings-trigger")??null}adminPanelElement(){return this.shadowRoot?.querySelector("#road-admin-panel")??null}ensurePositioner(e){return this.positioner||(this.positioner=it({panel:e,getBounds:t=>nt(this.ownerDocument,t),allowUnanchored:!0})),this.positioner}ensureAdminPositioner(e){return this.adminPositioner||(this.adminPositioner=it({panel:e,getBounds:t=>nt(this.ownerDocument,t),allowUnanchored:!0})),this.adminPositioner}openPanel(){this.settingsOpen=!0,this.requestUpdate(),this.updateComplete.then(()=>{const e=this.panelElement();if(e)try{typeof e.showPopover=="function"&&!e.matches(":popover-open")&&e.showPopover(),this.ensurePositioner(e).open(this.triggerElement())}catch{}})}closePanel(){const e=this.panelElement();if(this.settingsOpen=!1,this.positioner?.close(),e)try{typeof e.hidePopover=="function"&&e.matches(":popover-open")&&e.hidePopover()}catch{}this.requestUpdate()}openAdminPanel(){this.closePanel(),this.adminOpen=!0,this.requestUpdate(),this.updateComplete.then(()=>{const e=this.adminPanelElement();if(e)try{typeof e.showPopover=="function"&&!e.matches(":popover-open")&&e.showPopover(),this.ensureAdminPositioner(e).open(this.triggerElement())}catch{}})}closeAdminPanel(){const e=this.adminPanelElement();if(this.adminOpen=!1,this.adminPositioner?.close(),e)try{typeof e.hidePopover=="function"&&e.matches(":popover-open")&&e.hidePopover()}catch{}this.requestUpdate()}togglePanel(){this.settingsOpen?this.closePanel():this.openPanel()}onPanelToggle(e){const t=e;if(t.newState==="open"||t.newState==="closed")if(this.settingsOpen=t.newState==="open",this.settingsOpen){const i=this.panelElement();i&&this.ensurePositioner(i).open(this.triggerElement())}else this.positioner?.close()}onAdminPanelToggle(e){const t=e;if(t.newState==="open"||t.newState==="closed")if(this.adminOpen=t.newState==="open",this.adminOpen){const i=this.adminPanelElement();i&&this.ensureAdminPositioner(i).open(this.triggerElement())}else this.adminPositioner?.close()}emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onProviderChange(e){const t=e.target.value==="ollama"?"ollama":"mock";this.emit("road-config-change",{provider:t})}onStrategyChange(e){const t=e.target.value,i=Ce.find(o=>o.id===t),n=i?i.id:pe;this.emit("road-config-change",{strategy:n})}onBaseUrlChange(e){const t=e.target.value;this.emit("road-config-change",{baseUrl:t})}onStyleChange(e){const t=e.target.value.slice(0,Ie);this.emit("road-config-change",{styleText:t})}onRangeChange(e,t,i){const n=Number(i.target.value),o=this.config.staffRanges.get(e)??We,r=t==="minMidi"?{minMidi:Math.min(n,o.maxMidi),maxMidi:o.maxMidi}:{minMidi:o.minMidi,maxMidi:Math.max(n,o.minMidi)},c=new Map(this.config.staffRanges);c.set(e,r),this.emit("road-config-change",{staffRanges:c})}render(){if(this.staves.length===0)return z``;const e=this.state,t=e.kind==="preparing",i=e.kind==="ready"||e.kind==="playing"||e.kind==="paused"||e.kind==="rendering",n=this.config.provider==="ollama",o=this.config.strategy??pe,r=Ke(o);return z`
      <div class="road-bar">
        ${e.kind==="preparing"?z`
            <en-button id="road-cancel" variant="secondary" @click=${()=>this.emit("road-cancel")}>Cancel</en-button>
            <span class="road-progress">
              <en-progress-bar label="Three Roads preparation progress" max=${Math.max(1,e.totalBatches)} value=${e.batchIndex}></en-progress-bar>
              <span>Bar ${e.measureNumber} · ${e.batchIndex}/${e.totalBatches}${e.attempt>1?` (retry ${e.attempt})`:""}</span>
            </span>
          `:i?z`<en-button id="road-restart" variant="secondary" @click=${()=>this.emit("road-restart")}>Restart</en-button>`:z`<en-button id="road-prepare" variant="primary" class="primary" @click=${()=>this.emit("road-prepare")}>Prepare</en-button>`}
        <en-button
          id="road-settings-trigger"
          variant="ghost"
          class="quiet"
          aria-expanded=${String(this.settingsOpen)}
          aria-controls="road-settings-panel"
          @click=${this.togglePanel}
        >More</en-button>
      </div>

      ${!be(this.ownerDocument)&&this.onsetWarning&&n&&!t?z`<en-alert class="notice" variant="warning" open>${this.onsetWarning}</en-alert>`:""}

      ${!be(this.ownerDocument)&&e.kind==="failed"?z`
          <en-alert class="error" variant="danger" announcement="assertive" open>
            <div class="error-body">
              <span>${e.message}</span>
              <div class="error-actions">
                ${e.cause==="infeasible"?z`<en-button id="road-adjust-range" variant="secondary" @click=${this.openPanel}>Adjust range</en-button>`:""}
                ${e.canSwitchToMock?z`<en-button id="road-use-mock" variant="secondary" @click=${()=>this.emit("road-use-mock")}>Use built-in realizer</en-button>`:""}
                <en-button id="road-retry" variant="secondary" @click=${()=>this.emit("road-restart")}>Restart</en-button>
              </div>
            </div>
          </en-alert>
        `:""}

      <aside
        id="road-settings-panel"
        class="settings-panel"
        popover="auto"
        data-open=${String(this.settingsOpen)}
        aria-labelledby="road-settings-heading"
        @toggle=${this.onPanelToggle}
      >
        <div class="panel-header">
          <h2 id="road-settings-heading">Three Roads playback settings</h2>
          <en-button id="road-settings-close" variant="ghost" class="quiet" aria-label="Close Three Roads playback settings" @click=${this.closePanel}>${rt(pt,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-provider" label="Realizer" .value=${this.config.provider} ?disabled=${t} @en-change=${this.onProviderChange}>
            <en-select-option value="mock">Built-in compliant realizer (offline)</en-select-option>
            <en-select-option value="ollama">Local Ollama (${this.config.model})</en-select-option>
          </en-select>
          ${n?z`
              <en-text-field id="road-base-url" type="url" label="Ollama Base URL" .value=${this.config.baseUrl} ?disabled=${t} placeholder=${He} @en-change=${this.onBaseUrlChange}></en-text-field>
              <en-text-field id="road-style-text" type="text" label="Optional style note" maxlength=${Ie} .value=${this.config.styleText} ?disabled=${t} placeholder="e.g. lyrical tango, angular" @en-change=${this.onStyleChange}></en-text-field>
              ${this.nonLoopbackWarning?z`<en-alert class="notice" variant="warning" open style="margin:0">This Base URL points to a non-local host. Clicking Prepare sends score context to that server.</en-alert>`:""}
            `:""}
          <h3 class="section-heading">Practical range per staff</h3>
          <div class="staff-ranges">
            ${this.staves.map(c=>{const l=this.config.staffRanges.get(c.id)??We;return z`
                <div class="staff-range-row">
                  <strong>${c.label}</strong>
                  <en-select label="Lowest" aria-label=${`${c.label} lowest pitch`} .value=${String(l.minMidi)} ?disabled=${t} @en-change=${a=>this.onRangeChange(c.id,"minMidi",a)}>
                    ${Lt.map(a=>z`<en-select-option value=${String(a.midi)}>${a.label}</en-select-option>`)}
                  </en-select>
                  <en-select label="Highest" aria-label=${`${c.label} highest pitch`} .value=${String(l.maxMidi)} ?disabled=${t} @en-change=${a=>this.onRangeChange(c.id,"maxMidi",a)}>
                    ${Lt.map(a=>z`<en-select-option value=${String(a.midi)}>${a.label}</en-select-option>`)}
                  </en-select>
                </div>
              `})}
          </div>
          <p class="help">Settings apply to this Listen session only and never modify your score. Ranges allow up to ±3 semitones of soft headspace if needed to fit the written contour.</p>
        </div>
        <div class="panel-footer">
          <en-button id="road-download-evals" variant="ghost" class="quiet" ?disabled=${this.evalCount===0} @click=${()=>this.emit("road-download-evals")}>
            Download evals (JSON)${this.evalCount>0?` (${this.evalCount})`:""}
          </en-button>
          <en-button
            id="road-admin-trigger"
            variant="ghost"
            class="quiet"
            aria-expanded=${String(this.adminOpen)}
            aria-controls="road-admin-panel"
            @click=${this.openAdminPanel}
          >Lab / Compare${this.runs.length>0?` (${this.runs.length})`:""}</en-button>
        </div>
      </aside>

      <aside
        id="road-admin-panel"
        class="settings-panel admin-panel"
        popover="auto"
        data-open=${String(this.adminOpen)}
        aria-labelledby="road-admin-heading"
        @toggle=${this.onAdminPanelToggle}
      >
        <div class="panel-header">
          <h2 id="road-admin-heading">Three Roads Realization Lab</h2>
          <en-button id="road-admin-close" variant="ghost" class="quiet" aria-label="Close Three Roads Realization Lab" @click=${this.closeAdminPanel}>${rt(pt,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-strategy" label="System 1 strategy" .value=${o} ?disabled=${t} @en-change=${this.onStrategyChange}>
            ${Ce.map(c=>z`<en-select-option value=${c.id}>${c.label}</en-select-option>`)}
          </en-select>
          <p class="help">${r.description}</p>
          <div class="admin-actions">
            <en-button id="road-admin-run" variant="secondary" ?disabled=${t} @click=${()=>this.emit("road-restart")}>
              ${t?"Preparing…":"Run selected strategy"}
            </en-button>
          </div>
          <h3 class="section-heading">Recorded runs (${this.runs.length})</h3>
          ${this.runs.length===0?z`<p class="help">Prepare playback with one or more strategies to compare latency, request counts, and musical quality side by side.</p>`:z`
              <div id="road-runs-list" class="runs-list">
                ${this.runs.map(c=>{const l=c.metrics,a=c.id===this.activeRunId,d=c.partId==="score"||c.partId===this.currentPartId,p=Ke(l.strategy).shortLabel;return z`
                    <div class="run-card" data-run-id=${c.id} data-active=${String(a)}>
                      <div class="run-card-header">
                        <div class="run-card-title">
                          <strong>${p}</strong>
                          <span class="run-badge">${l.provider==="ollama"?l.model:"mock"}</span>
                          <span class="run-badge">${c.partLabel}</span>
                          ${a?z`<span class="run-badge">Active</span>`:""}
                        </div>
                        <en-button
                          variant="secondary"
                          ?disabled=${a||t||!d}
                          title=${d?"Load this realization into Listen for A/B playback":`Recorded for ${c.partLabel}; switch to that part to load`}
                          @click=${()=>this.emit("road-load-run",{runId:c.id})}
                        >${a?"Loaded":"Load"}</en-button>
                      </div>
                      <div class="run-metrics">
                        <div>Total<strong>${l.totalDurationMs} ms</strong></div>
                        <div>Bar 1 ready<strong>${l.firstMeasureReadyMs} ms</strong></div>
                        <div>Requests<strong>${l.requestCount} (${l.questionCount} q)</strong></div>
                        <div>Avg req<strong>${l.avgRequestMs} ms</strong></div>
                        <div>Avg payload<strong>${(l.avgPayloadBytes/1024).toFixed(1)} KB</strong></div>
                        <div>Retries / Clamps<strong>${l.retryCount} / ${l.clampedCount}</strong></div>
                      </div>
                    </div>
                  `})}
              </div>
            `}
        </div>
        <div class="panel-footer">
          <en-button id="road-export-comparison" variant="ghost" class="quiet" ?disabled=${this.runs.length===0} @click=${()=>this.emit("road-export-comparison")}>
            Export comparison (JSON)
          </en-button>
          <en-button id="road-clear-runs" variant="ghost" class="quiet" ?disabled=${this.runs.length===0} @click=${()=>this.emit("road-clear-runs")}>
            Clear runs
          </en-button>
        </div>
      </aside>
    `}};Ee.properties={state:{attribute:!1},config:{attribute:!1},staves:{attribute:!1},evalCount:{type:Number},onsetWarning:{attribute:!1},nonLoopbackWarning:{type:Boolean},settingsOpen:{type:Boolean},adminOpen:{type:Boolean},runs:{attribute:!1},activeRunId:{attribute:!1},currentPartId:{type:String}},Ee.styles=m`
    :host { display: block; margin: 0; }
    :host([hidden]) { display: none !important; }
    .road-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .road-progress { display: inline-flex; align-items: center; gap: 8px; font-size: 0.84rem; color: var(--author-muted, #55606e); }
    en-progress-bar { width: 120px; }
    en-button::part(control) {
      font-size: 0.84rem;
      padding: 8px 13px;
    }
    en-button[aria-expanded="true"]::part(control) {
      border-color: var(--author-border, #c8cdd4);
      background: var(--accent-soft, #e8edf2);
    }
    en-alert.notice {
      display: block;
      margin: 8px 0 0;
      --en-alert-background: var(--author-warning-surface, #fff5df);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    en-alert.error {
      display: block;
      margin: 8px 0 0;
      --en-alert-background: var(--author-error-surface, #fff0f1);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-error, #a32934);
    }
    .error-body {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px; justify-content: space-between; width: 100%;
    }
    .error-actions { display: flex; flex-wrap: wrap; gap: 8px; }

    /* Side panel matching Author's Properties / More panel */
    .settings-panel {
      position: fixed;
      inset: calc(64px + var(--music-ui-safe-top, 0px)) calc(12px + var(--music-ui-safe-right, 0px)) calc(12px + var(--music-ui-safe-bottom, 0px)) auto;
      width: min(380px, calc(100vw - 24px));
      max-height: calc(100dvh - 80px - var(--music-ui-safe-top, 0px) - var(--music-ui-safe-bottom, 0px));
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--author-divider, #d8dde3);
      border-radius: 11px;
      background: var(--paper, #fff);
      color: var(--author-ink, #20252b);
      box-shadow: 0 15px 40px rgba(20, 28, 36, 0.16), 0 2px 5px rgba(20, 28, 36, 0.05);
      overflow: hidden;
      z-index: 40;
    }
    .settings-panel:not(:popover-open)[data-open="false"] { display: none; }
    .panel-header {
      flex: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 14px;
      border-bottom: 1px solid var(--author-divider, #d8dde3);
      background: var(--author-surface, #fff);
    }
    .panel-header h2 { margin: 0; font-size: 1.05rem; font-weight: 600; }
    .panel-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable;
      padding: 12px 14px 16px;
      display: grid;
      gap: 12px;
      align-content: start;
    }
    en-select, en-text-field { width: 100%; }
    .section-heading { margin: 4px 0 0; font-size: 0.86rem; font-weight: 600; color: var(--author-control-ink, #20252b); }
    .staff-ranges { display: grid; gap: 10px; }
    .staff-range-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      padding: 10px; border: 1px solid var(--author-divider, #d8dde3); border-radius: 8px;
    }
    .staff-range-row strong { grid-column: 1 / -1; font-size: 0.84rem; font-weight: 600; }
    .help { margin: 0; font-size: 0.78rem; line-height: 1.45; color: var(--author-muted, #55606e); }
    .panel-footer {
      flex: none;
      padding: 8px 14px;
      border-top: 1px solid var(--author-divider, #d8dde3);
      background: var(--author-surface, #fff);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .admin-panel {
      width: min(520px, calc(100vw - 24px));
    }
    .admin-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .runs-list {
      display: grid;
      gap: 10px;
    }
    .run-card {
      padding: 10px 12px;
      border: 1px solid var(--author-divider, #d8dde3);
      border-radius: 8px;
      background: var(--paper, #fff);
      display: grid;
      gap: 8px;
    }
    .run-card[data-active="true"] {
      border-color: var(--author-border, #8d99a6);
      background: var(--accent-soft, #eef3f8);
    }
    .run-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .run-card-title {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 0.84rem;
    }
    .run-badge {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      background: var(--author-surface, #f2f4f7);
      border: 1px solid var(--author-divider, #d8dde3);
      color: var(--author-ink, #20252b);
    }
    .run-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px 10px;
      font-size: 0.76rem;
      color: var(--author-muted, #55606e);
    }
    .run-metrics strong {
      display: block;
      font-size: 0.82rem;
      color: var(--author-ink, #20252b);
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 640px) {
      .settings-panel {
        inset: auto 8px calc(8px + var(--music-ui-safe-bottom, 0px)) 8px;
        width: auto;
        max-height: min(72dvh, calc(100dvh - 80px));
      }
      .run-metrics {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `;let Xe=Ee;customElements.get("music-road-listen-controls")||customElements.define("music-road-listen-controls",Xe);const Bn=20,Dt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;function Ue(s,e){const t=URL.createObjectURL(s),i=document.createElement("a");i.href=t,i.download=e,document.body.append(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(t),3e4)}class Xn{constructor(e){this.abort=new AbortController,this.evalRecorder=new tn,this.state={kind:"idle",needsPrepare:!1},this.config={provider:"mock",baseUrl:He,model:Se,styleText:"",staffRanges:new Map,strategy:pe},this.roadStaves=[],this.runs=[],this.sourceScoreKey="",this.generation=0,this.runSeq=0,this.action=0,this.realizationKey="",this.audioKey="",this.documentId="",this.offset=0,this.started=0,this.frame=0,this.disposed=!1,this.highlighted="",this.lastAnnouncedMeasure="",this.onsetWarning=null,this.nonLoopbackWarning=!1,this.tick=()=>{this.updatePosition(),this.source&&(this.frame=requestAnimationFrame(this.tick))},this.options=e;const t=(n,o,r)=>e.control(n).addEventListener(o,r,{signal:this.abort.signal});t("listen-play","click",()=>{this.source?this.pause():this.play()}),t("listen-stop","click",()=>this.stop()),t("listen-download","click",()=>{this.download()}),t("listen-tempo","change",()=>{this.tempo=e.control("listen-tempo").valueAsNumber,this.audioKey="",this.refresh()}),t("listen-score-tempo","click",()=>{this.tempo=void 0,this.audioKey="",this.refresh()});const i=this.roadControls();i&&(i.addEventListener("road-prepare",()=>{this.startRoadPrepare()},{signal:this.abort.signal}),i.addEventListener("road-cancel",()=>this.cancelRoadPrepare(),{signal:this.abort.signal}),i.addEventListener("road-restart",()=>{this.stop(),this.startRoadPrepare(!0)},{signal:this.abort.signal}),i.addEventListener("road-use-mock",()=>{this.config={...this.config,provider:"mock"},this.realizationKey="",this.refresh(),this.startRoadPrepare(!0)},{signal:this.abort.signal}),i.addEventListener("road-config-change",n=>{const o=n.detail;this.config={...this.config,...o},this.updateNonLoopbackWarning(),this.realizationKey="",this.refresh()},{signal:this.abort.signal}),i.addEventListener("road-download-evals",()=>this.downloadEvals(),{signal:this.abort.signal}),i.addEventListener("road-load-run",n=>{const o=n.detail?.runId;o&&this.loadRecordedRun(o)},{signal:this.abort.signal}),i.addEventListener("road-export-comparison",()=>this.exportComparison(),{signal:this.abort.signal}),i.addEventListener("road-clear-runs",()=>{this.runs=[],this.syncRoadControls()},{signal:this.abort.signal})),window.addEventListener("pagehide",()=>{this.cancelRoadPrepare(!0),this.stop()},{signal:this.abort.signal})}roadControls(){try{return this.options.control("listen-road-controls")??null}catch{return null}}updateNonLoopbackWarning(){if(this.config.provider!=="ollama"){this.nonLoopbackWarning=!1;return}try{this.nonLoopbackWarning=!Ht(this.config.baseUrl).isLoopback}catch{this.nonLoopbackWarning=!1}}serializeRealizationKey(e){const t=[...this.config.staffRanges.entries()].sort(([i],[n])=>i.localeCompare(n));return JSON.stringify([e.project.id,e.project.sourceHtml,e.project.pendingSource,e.project.parts,e.project.instructionScopes,e.partId,e.hasDrafts,this.config.provider,this.config.baseUrl,this.config.model,this.config.styleText,this.config.strategy??pe,t])}refresh(){const e=this.options.snapshot();if(!e.active){this.cancelRoadPrepare(!0),this.stop();return}e.project.id!==this.documentId&&(this.documentId=e.project.id,this.tempo=void 0,this.config={...this.config,staffRanges:new Map},this.runs=[]);const t=`${e.project.id}::${e.project.sourceHtml}`;t!==this.sourceScoreKey&&(this.sourceScoreKey=t,this.runs=[]);const i=this.serializeRealizationKey(e),n=i!==this.realizationKey,o=JSON.stringify([this.realization?.id??"pitched",i,this.tempo]),r=o!==this.audioKey;if(!n&&!r){this.controls(),this.syncRoadControls();return}if(n){this.realizationKey=i,this.cancelRoadPrepare(!0),this.stop(),this.realization=void 0,this.currentScore=void 0,this.fullScore=void 0,this.roadStaves=[],this.onsetWarning=null,this.plan=void 0,this.buffer=void 0,this.pending=void 0,this.generation++,this.options.control("listen-notices").textContent="";try{if(e.project.pendingSource!==null)throw new Error("Source has unapplied changes. Return to Write and Apply or Revert before listening.");if(e.hasDrafts)throw new Error("There are unapplied form edits. Return to Write and apply or discard them before listening.");const c=st(e.project,e.partId),l=c.diagnostics.find(a=>a.severity==="error");if(l)throw new Error(l.message);if(this.currentScore=c.score,e.partId==="score")this.fullScore=c.score;else try{const a=st(e.project,"score");this.fullScore=a.score}catch{this.fullScore=c.score}this.roadStaves=Fi(c.score),Ui(c.score)?(this.updateNonLoopbackWarning(),this.state={kind:"idle",needsPrepare:!0},this.audioKey=JSON.stringify(["unprepared",i,this.tempo]),this.checkOnsetWarning(c.score),this.status("Choose Prepare to realize Three Roads playback (score unchanged).")):(this.buildAudioPlan(c.score,void 0,[]),this.state={kind:"ready",realizationId:"pitched",isEphemeralRoad:!1},this.audioKey=JSON.stringify(["pitched",i,this.tempo]),this.status("Ready · current accepted music."))}catch(c){this.state={kind:"failed",message:c instanceof Error?c.message:String(c),cause:"preflight",canSwitchToMock:!1},this.fail(c)}this.controls(),this.syncRoadControls(),this.updatePosition();return}if(this.audioKey=o,this.generation++,this.stop(),this.buffer=void 0,this.pending=void 0,this.currentScore)try{this.roadStaves.length>0?this.realization&&(this.buildAudioPlan(this.currentScore,this.realization.overlay,this.realization.notices),this.state={kind:"ready",realizationId:this.realization.id,isEphemeralRoad:!0},this.status("Ready · ephemeral realization (score unchanged).")):(this.buildAudioPlan(this.currentScore,void 0,[]),this.state={kind:"ready",realizationId:"pitched",isEphemeralRoad:!1},this.status("Ready · current accepted music."))}catch(c){this.plan=void 0,this.fail(c)}this.controls(),this.syncRoadControls(),this.updatePosition()}checkOnsetWarning(e){try{const t=vt(e,this.config.staffRanges);this.onsetWarning=t.totalOnsets>Ji?`This score has ${t.totalOnsets} Three Roads onsets. Local Ollama preparation may take several minutes; select a single part for faster results.`:null}catch{this.onsetWarning=null}}buildAudioPlan(e,t,i){this.plan=Ci(e,this.tempo,t,i),this.options.control("listen-tempo").value=String(Math.round(this.plan.startBpm*100)/100),this.options.control("listen-notices").textContent=this.plan.notices.join(" ")}async startRoadPrepare(e=!1){if(!e&&this.state.kind==="preparing")return;const t=this.options.snapshot();if(!t.active||!this.currentScore)return;e&&(this.cancelRoadPrepare(!0),this.realization=void 0,this.plan=void 0,this.buffer=void 0,this.pending=void 0);const i=`run-${++this.runSeq}`,n=new AbortController;this.prepareAbort=n,this.lastAnnouncedMeasure="";const o=this.currentScore;let r;try{r=vt(o,this.config.staffRanges,this.fullScore)}catch(l){if(this.prepareAbort!==n)return;this.prepareAbort=void 0;const a=l instanceof Wt,d=l instanceof Error?l.message:String(l);this.state={kind:"failed",message:d,cause:a?"infeasible":"preflight",measureNumber:a?l.measureNumber:void 0,canSwitchToMock:!1},this.status(d),this.controls(),this.syncRoadControls();return}let c;try{c=this.config.provider==="ollama"?new Gt({baseUrl:this.config.baseUrl,model:this.config.model,fetchImpl:this.options.fetchImpl}):new Ki}catch(l){if(this.prepareAbort!==n)return;this.prepareAbort=void 0;const a=l instanceof Error?l.message:String(l);this.state={kind:"failed",message:a,cause:"preflight",canSwitchToMock:this.config.provider==="ollama"},this.status(a),this.controls(),this.syncRoadControls();return}this.state={kind:"preparing",runId:i,batchIndex:0,totalBatches:r.totalOnsets,measureNumber:r.batches[0]?.measureNumber??"1",attempt:1},this.status(this.config.provider==="ollama"?"Connecting to local Ollama…":"Preparing Three Roads playback…"),this.controls(),this.syncRoadControls();try{const l=await an(r,this.config,c,{runId:i,signal:n.signal,evalRecorder:this.evalRecorder,onProgress:u=>{this.disposed||this.state.kind!=="preparing"||this.state.runId!==i||(this.state={kind:"preparing",runId:i,batchIndex:u.batchIndex,totalBatches:u.totalBatches,measureNumber:u.measureNumber,attempt:u.attempt},u.measureNumber!==this.lastAnnouncedMeasure&&(this.lastAnnouncedMeasure=u.measureNumber,this.status(`Preparing Three Roads… bar ${u.measureNumber}`)),this.syncRoadControls())}});if(this.disposed||this.state.kind!=="preparing"||this.state.runId!==i)return;this.prepareAbort=void 0;const a=`realization-${i}`,d=t.partId==="score"?"Full score":t.project.parts.find(u=>u.id===t.partId)?.label??t.partId,p={id:a,partId:t.partId,partLabel:d,metrics:l.metrics,overlay:l.overlay,notices:l.notices};this.runs=[p,...this.runs].slice(0,Bn),this.realization={id:a,overlay:l.overlay,notices:l.notices},this.buildAudioPlan(o,l.overlay,l.notices),this.audioKey=JSON.stringify([a,this.realizationKey,this.tempo]),this.state={kind:"ready",realizationId:a,isEphemeralRoad:!0},this.status("Ready · ephemeral realization (score unchanged).")}catch(l){if(this.disposed||this.state.kind!=="preparing"||this.state.runId!==i)return;if(this.prepareAbort=void 0,n.signal.aborted||l instanceof DOMException&&l.name==="AbortError")this.state={kind:"idle",needsPrepare:!0},this.status("Preparation cancelled.");else{const a=l instanceof Error?l.message:String(l),d=l instanceof Y?l.causeKind:"preflight",p=l instanceof Y?l.measureNumber:void 0;this.state={kind:"failed",message:a,cause:d,measureNumber:p,canSwitchToMock:this.config.provider==="ollama"},this.status(a)}}this.controls(),this.syncRoadControls(),this.updatePosition()}cancelRoadPrepare(e=!1){if(this.prepareAbort){const t=this.prepareAbort;this.prepareAbort=void 0,t.abort(new DOMException("Preparation cancelled.","AbortError")),!e&&this.state.kind==="preparing"&&(this.state={kind:"idle",needsPrepare:!0},this.status("Preparation cancelled."),this.controls(),this.syncRoadControls())}}downloadEvals(){this.evalRecorder.count()!==0&&(Ue(new Blob([this.evalRecorder.toExportJson()],{type:"application/json"}),"three-roads-evals.json"),this.status(`Downloaded ${this.evalRecorder.count()} eval record(s).`))}loadRecordedRun(e){const t=this.runs.find(n=>n.id===e);if(!t||!this.currentScore)return;this.cancelRoadPrepare(!0),this.stop(),this.generation++,this.buffer=void 0,this.pending=void 0,this.realization={id:t.id,overlay:t.overlay,notices:t.notices},this.buildAudioPlan(this.currentScore,t.overlay,t.notices),this.audioKey=JSON.stringify([t.id,this.realizationKey,this.tempo]),this.state={kind:"ready",realizationId:t.id,isEphemeralRoad:!0};const i=Ke(t.metrics.strategy).shortLabel;this.status(`Loaded ${i} (${t.metrics.totalDurationMs} ms, ${t.metrics.requestCount} req) · press Play to compare.`),this.controls(),this.syncRoadControls(),this.updatePosition()}exportComparison(){if(this.runs.length===0)return;const e={schemaVersion:1,exportedAt:new Date().toISOString(),count:this.runs.length,runs:this.runs.map(t=>({id:t.id,partId:t.partId,partLabel:t.partLabel,metrics:t.metrics,pitches:Object.fromEntries(t.overlay)}))};Ue(new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),"three-roads-comparison.json"),this.status(`Downloaded ${this.runs.length} realization comparison run(s).`)}syncRoadControls(){const e=this.roadControls();e&&(e.state=this.state,e.config=this.config,e.staves=this.roadStaves,e.evalCount=this.evalRecorder.count(),e.onsetWarning=this.onsetWarning,e.nonLoopbackWarning=this.nonLoopbackWarning,e.runs=this.runs,e.activeRunId=this.realization?.id??null,e.currentPartId=this.options.snapshot().partId)}status(e){this.options.control("listen-status").textContent=e}fail(e){this.status(e instanceof Error?e.message:String(e))}controls(){const e=this.state.kind==="rendering",t=this.state.kind==="preparing",i=!!this.plan&&!e&&!t&&this.options.snapshot().active;ze(this.options.control("listen-play"),!i),this.options.control("listen-play").textContent=this.source?"Pause":this.offset>0?"Resume":"Play",ze(this.options.control("listen-stop"),!this.source&&this.offset===0&&!e),ze(this.options.control("listen-download"),!i)}position(){return this.source&&this.context?Math.min(this.plan?.duration??0,this.offset+this.context.currentTime-this.started):this.offset}updatePosition(){const e=this.position();this.options.control("listen-time").textContent=`${Dt(e)} / ${Dt(this.plan?.duration??0)}`;const t=this.source||this.offset>0?this.plan?.cues.filter(n=>n.start<=e&&e<n.end).map(n=>n.id)??[]:[],i=t.join("|");i!==this.highlighted&&(this.highlighted=i,this.options.highlight(t))}async prepareAudio(){if(this.buffer)return this.buffer;if(!this.plan)return;const e=this.generation,t=this.realization?.id??"pitched",i=!!this.realization;this.state={kind:"rendering",realizationId:t},this.status("Preparing audio…"),this.controls(),this.syncRoadControls(),this.pending??=Li(this.plan);try{const n=await this.pending;return this.disposed||e!==this.generation||!this.options.snapshot().active?void 0:(this.buffer=n,this.state={kind:"ready",realizationId:t,isEphemeralRoad:i},this.status(i?"Ready · ephemeral realization (score unchanged).":"Ready · current accepted music."),n)}finally{e===this.generation&&(this.pending=void 0,this.state.kind==="rendering"&&(this.state={kind:"ready",realizationId:t,isEphemeralRoad:i}),this.controls(),this.syncRoadControls())}}async play(){if(this.refresh(),!this.plan||this.state.kind==="rendering"||this.state.kind==="preparing"||this.source)return;const e=++this.action;try{if(typeof AudioContext>"u")throw new Error("This browser does not support audio playback.");this.context??=new AudioContext,await this.context.resume();const t=await this.prepareAudio();if(!t||e!==this.action||!this.options.snapshot().active)return;if(this.context.state!=="running")throw new Error("Audio is suspended. Press Play again to resume audio in this browser.");this.offset>=this.plan.duration&&(this.offset=0);const i=this.context.createBufferSource();i.buffer=t,i.connect(this.context.destination),this.source=i,this.started=this.context.currentTime;const n=this.realization?.id??"pitched",o=!!this.realization;this.state={kind:"playing",realizationId:n,isEphemeralRoad:o},i.onended=()=>{this.source===i&&(i.disconnect(),this.source=void 0,this.offset=0,cancelAnimationFrame(this.frame),this.state={kind:"ready",realizationId:n,isEphemeralRoad:o},this.updatePosition(),this.controls(),this.syncRoadControls(),this.status("Finished."))},i.start(0,this.offset),this.controls(),this.syncRoadControls(),this.status("Playing."),this.tick()}catch(t){e===this.action&&!this.disposed&&(this.fail(t),this.controls(),this.syncRoadControls())}}disconnect(){const e=this.source;this.source=void 0,e&&(e.onended=null,e.stop(),e.disconnect()),cancelAnimationFrame(this.frame)}pause(){this.offset=this.position(),this.action++,this.disconnect();const e=this.realization?.id??"pitched";this.state={kind:"paused",realizationId:e,isEphemeralRoad:!!this.realization},this.updatePosition(),this.controls(),this.syncRoadControls(),this.status("Paused.")}stop(){this.action++,this.disconnect(),this.offset=0,this.plan&&(this.state.kind==="playing"||this.state.kind==="paused")&&(this.state={kind:"ready",realizationId:this.realization?.id??"pitched",isEphemeralRoad:!!this.realization}),this.updatePosition(),this.controls(),this.syncRoadControls(),this.plan&&this.state.kind!=="rendering"&&this.state.kind!=="preparing"&&this.status("Stopped.")}async download(){if(this.refresh(),!this.plan||this.state.kind==="rendering"||this.state.kind==="preparing")return;const e=this.generation;try{const t=await this.prepareAudio();if(!t||this.disposed||e!==this.generation||!this.options.snapshot().active)return;const{project:i,partId:n}=this.options.snapshot(),o=n==="score"?"":`-${i.parts.find(c=>c.id===n)?.label??"part"}`,r=`${i.metadata.title||"score"}${o}`.replace(/[^a-z0-9_-]+/gi,"-");Ue(new Blob([Di(t)],{type:"audio/wav"}),`${r}-${this.plan.startBpm}bpm.wav`),this.status("WAV download requested · same audio as this preview.")}catch(t){e===this.generation&&!this.disposed&&this.fail(t)}}dispose(){this.disposed=!0,this.generation++,this.cancelRoadPrepare(!0),this.stop(),this.abort.abort(),this.context?.close(),this.buffer=void 0,this.pending=void 0}}export{Xn as ListenController};
