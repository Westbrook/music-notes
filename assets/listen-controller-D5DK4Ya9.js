import{c as Xe,a as Ye,b as Ze,s as Oe}from"./author-COhQBmGh.js";import{y as Rt,H as te,m as Be,e as Ft,I as Ot,h as le,f as Pt,i as se,r as Qe}from"./button-content-BGCRFLPF.js";import{g as et,b as N,a as p,A as Q,l as oe,m as Ht,u as tt,c as Kt,s as Wt,i as At}from"./ui-runtime-DY32O9VD.js";import{b0 as Ve,b1 as Nt,ba as Jt,bd as Gt,b9 as We,aX as b,aY as c,aW as Ee,b6 as ne,b4 as it,be as zt,bf as Xt,bg as Yt,bh as nt,bi as Zt,bj as st,bk as Qt,bl as ot,aZ as fe,bm as ei,bn as ti,bo as ii,bp as ni,b5 as si,bq as oi,aV as ri,b2 as ai,br as Lt,bs as li}from"./offline-status-DHgpXBRK.js";import{n as ci,o as di,p as rt}from"./option-paint-jrAJ6EyW.js";import"./readonly-signal-BlfQrThy.js";import"./author-ui-CgexD0uU.js";import"./semantics-BHzdFqoH.js";import"./notation-fonts-BN8TYhU_.js";const hi={C:0,D:2,E:4,F:5,G:7,A:9,B:11},ui={pppp:.2,ppp:.3,pp:.4,p:.5,mp:.65,mf:.8,f:.95,ff:1.1,fff:1.2,ffff:1.3,sfz:1.15,sf:1.1,fp:.8},me=(o,e)=>Math.abs(o-e)<1e-8;function Je(o){return(o.octave+1)*12+hi[o.step]+o.alter}function pi(o){const e=new Set(o.markings?.filter(t=>t.kind==="articulation").map(t=>t.type));return{gate:e.has("staccatissimo")?.25:e.has("staccato")?.5:e.has("tenuto")?1:e.has("marcato")?.75:.94,gain:e.has("marcato")?1.3:e.has("accent")?1.2:1}}function fi(o,e,t){const i=[],n=new Set;let s=0,r=0;for(;r<o;){if(e(r)&&(s=r),i.push(r),t(r)&&!n.has(r)){n.add(r),r=s;continue}t(r)&&(s=r+1),r++}return i}function mi(o,e,t,i=[]){if(e!==void 0&&(!Number.isFinite(e)||e<20||e>300))throw new Error("Choose a starting tempo from 20 to 300 quarter notes per minute.");const s=Rt(o).find(g=>g.severity==="error");if(s)throw new Error(`Correct the music before listening. ${s.message}`);const r=o.staves[0];if(!r?.measures.length)throw new Error("Write some music before listening.");const l=new Set(i),d=r.measures.length,a=Array.from({length:d},(g,k)=>o.staves.some(M=>M.measures[k]?.repeatStart)),h=Array.from({length:d},(g,k)=>o.staves.some(M=>M.measures[k]?.endBar==="repeat-end"));o.staves.length>1&&(a.some((g,k)=>g&&o.staves.some(M=>!M.measures[k]?.repeatStart))||h.some((g,k)=>g&&o.staves.some(M=>M.measures[k]?.endBar!=="repeat-end")))&&l.add("Repeat markers differ across staves; playback repeats all staves together at each marked repeat barline.");const y=fi(d,g=>a[g],g=>h[g]),u=[];let w=0;for(const g of y){u.push(w);const k=r.measures[g],M=k.pickup?k.voices[0].events.reduce((K,F)=>K+te(F.time)*4,0):te(Be(k.meter))*4;w+=M}const m=new Map,I=[],D=[];for(const g of o.staves){let k=.8;const M=new Map;if(y.forEach((K,F)=>{const f=g.measures[K],z=u[F],j=F>0&&K!==y[F-1]+1;j&&M.clear();const W=[{beat:0,gain:k}];for(const E of[...f.annotations].sort((q,_)=>te(q.onset)-te(_.onset))){const q=te(E.onset)*4;if(E.kind==="tempo"&&E.bpm!==void 0){const _=E.bpm*te(Ft(E.beat??"quarter",E.dots??0))*4,S=z+q;if(m.has(S)&&!me(m.get(S),_))throw new Error("Conflicting tempo marks occur at the same position. Resolve them before listening.");if(!Number.isFinite(_)||_<=0)throw new Error("Tempo must be positive.");m.set(S,_)}else E.kind==="tempo"&&l.add("Text-only tempo instructions use the starting tempo setting.");if(E.kind==="dynamics"){const _=ui[E.text.trim().toLowerCase()];_!==void 0?(k=_,W.push({beat:q,gain:_})):l.add("Unrecognized dynamic text is not interpreted.")}}f.voices.forEach((E,q)=>{const _=E.events.reduce((S,L)=>S+te(L.time)*4,0);!f.pickup&&!me(_,te(Be(f.meter))*4)&&l.add("Unwritten beats in incomplete measures play as rests. Your score is unchanged.");for(const S of E.events){const L=te(S.onset)*4,B=z+L,Z=te(S.time)*4,P=B+Z;D.push({id:S.id,start:B,end:P});for(const v of S.markings??[])(v.kind==="ornament"||v.kind==="articulation"&&v.type==="fermata")&&l.add("Ornaments and fermatas are shown in the score but are not interpreted in this preview.");if(S.kind==="rest")continue;let J;if(S.kind==="note"||S.kind==="chord")J=S.pitches.map(Je);else if(S.kind==="road"){if(!t)throw new Error("Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.");const v=t.get(S.id);if(v===void 0||!Number.isInteger(v)||v<0||v>127)throw new Error(`Missing or invalid realized pitch for 3 roads event ${S.id}. Prepare the piece before listening.`);const V=new Set([v]);for(const H of S.markings??[]){if(H.kind!=="interval")continue;const A=v+Ot(H.interval,H.placement);if(A<0||A>127)throw new Error(`Realized harmony pitch (${A}) for 3 roads event ${S.id} is outside playable MIDI range 0–127.`);V.add(A)}J=[...V]}else throw new Error("Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.");const T=pi(S),C=W.filter(v=>v.beat<=L).at(-1).gain*T.gain;for(const v of J){const V=`${q}:${v}`;if(S.tie==="continue"||S.tie==="end"){const H=M.get(V);if(H&&me(H.end,B))H.end=P,H.off=B+Z*T.gate,S.tie==="end"&&M.delete(V);else if(j&&me(L,0)){const A={midi:v,start:B,end:P,off:B+Z*T.gate,gain:C};I.push(A),S.tie==="continue"&&M.set(V,A)}else throw new Error("A tie cannot be played without its adjacent starting note.")}else{const H={midi:v,start:B,end:P,off:B+Z*T.gate,gain:C};I.push(H),S.tie==="start"&&M.set(V,H)}}}})}),M.size)throw new Error("Finish open ties before listening.")}const U=m.get(0)??80;m.has(0)||m.set(0,U);const $=(e??U)/U,x=[...m].sort((g,k)=>g[0]-k[0]),O=g=>{let k=0;for(let M=0;M<x.length&&x[M][0]<g;M++){const[K,F]=x[M];k+=(Math.min(g,x[M+1]?.[0]??g)-K)*60/(F*$)}return k},R=O(w);if(!Number.isFinite(R)||R>600||I.length>25e3)throw new Error("This preview supports up to 10 minutes and 25,000 sounding notes. Choose a shorter part or a faster tempo.");return{notes:I.map(g=>({frequency:440*2**((g.midi-69)/12),start:O(g.start),end:O(g.off),gain:g.gain})),cues:D.map(g=>({...g,start:O(g.start),end:O(g.end)})),duration:R,baseBpm:U,startBpm:e??U,notices:[...l]}}async function bi(o){if(typeof OfflineAudioContext>"u")throw new Error("This browser does not support offline audio rendering.");const e=new OfflineAudioContext(1,Math.ceil((o.duration+.12)*44100),44100),t=new Float32Array(17),i=new Float32Array(17);for(let a=1;a<i.length;a++)i[a]=1/a**1.25;const n=e.createPeriodicWave(t,i),s=e.createGain();s.gain.value=.17,s.connect(e.destination);for(const a of o.notes){const h=e.createOscillator();h.setPeriodicWave(n),h.frequency.value=a.frequency;const y=e.createBiquadFilter();y.type="lowpass",y.frequency.value=Math.min(6500,a.frequency*9),y.Q.value=.6;const u=e.createGain(),w=Math.min(.018,(a.end-a.start)/5);u.gain.setValueAtTime(0,a.start),u.gain.linearRampToValueAtTime(a.gain,a.start+w),u.gain.linearRampToValueAtTime(a.gain*.85,a.end),u.gain.linearRampToValueAtTime(0,a.end+.035),h.connect(y),y.connect(u),u.connect(s),h.start(a.start),h.stop(a.end+.04)}const r=await e.startRendering(),l=r.getChannelData(0);let d=0;for(const a of l)d=Math.max(d,Math.abs(a));if(d>.8)for(let a=0;a<l.length;a++)l[a]*=.8/d;return r}function gi(o){const e=o.numberOfChannels,t=new ArrayBuffer(44+o.length*e*2),i=new DataView(t),n=(r,l)=>{for(let d=0;d<l.length;d++)i.setUint8(r+d,l.charCodeAt(d))};n(0,"RIFF"),i.setUint32(4,t.byteLength-8,!0),n(8,"WAVE"),n(12,"fmt "),i.setUint32(16,16,!0),i.setUint16(20,1,!0),i.setUint16(22,e,!0),i.setUint32(24,o.sampleRate,!0),i.setUint32(28,o.sampleRate*e*2,!0),i.setUint16(32,e*2,!0),i.setUint16(34,16,!0),n(36,"data"),i.setUint32(40,t.byteLength-44,!0);const s=Array.from({length:e},(r,l)=>o.getChannelData(l));for(let r=0;r<o.length;r++)for(let l=0;l<e;l++){const d=Math.max(-1,Math.min(1,s[l][r]));i.setInt16(44+(r*e+l)*2,Math.round(d*(d<0?32768:32767)),!0)}return t}const Ue=Object.freeze({minMidi:36,maxMidi:72}),be=3,at=16,vi=8,yi=48,ue="measure-full-relative",xe=Object.freeze([{id:"measure-full-relative",label:"Measure-batched relative steps + full composition",shortLabel:"Measure-batched",description:"Sends one /v1/systemone request per measure with relative interval choices and full-composition + resolved-performance state."},{id:"onset-full-context",label:"Onset-by-onset + full composition state",shortLabel:"Onset + full state",description:"Sends one /v1/systemone request per onset with absolute MIDI choices, full-composition parts, sustained notes, and resolved performance."},{id:"onset-local",label:"Onset-by-onset (baseline, active view)",shortLabel:"Onset baseline",description:"Original baseline: one /v1/systemone request per onset with absolute MIDI choices and only the active Listen view."}]);function je(o){return xe.find(e=>e.id===o)??xe[0]}class Tt extends Error{constructor(e,t,i,n){super(e),this.name="InfeasibleRangeError",this.staffId=t,this.staffLabel=i,this.measureNumber=n}}const wi=["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"];function X(o){const e=Math.max(0,Math.min(127,Math.round(o)));return`${wi[e%12]}${Math.floor(e/12)-1}`}function $i(o){if(!Number.isInteger(o.minMidi)||!Number.isInteger(o.maxMidi)||o.minMidi<0||o.maxMidi>127||o.minMidi>o.maxMidi)throw new RangeError(`Staff range must satisfy 0 <= minMidi <= maxMidi <= 127 (got ${o.minMidi}..${o.maxMidi}).`);return o}function xi(o){for(const e of o.staves){if(e.notation==="three-roads")return!0;for(const t of e.measures)for(const i of t.voices)if(i.events.some(n=>n.kind==="road"))return!0}return!1}function ki(o){return o.staves.filter(e=>e.notation==="three-roads"||e.measures.some(t=>t.voices.some(i=>i.events.some(n=>n.kind==="road")))).map((e,t)=>({id:e.id,label:e.label||`3 roads staff ${t+1}`}))}function Re(o,e){return`${o}:${e}`}function Mi(o){const e=[];for(const t of o.markings??[])t.kind==="interval"&&e.push(Ot(t.interval,t.placement));return e}function Dt(o){const e=o.staves[0];if(!e?.measures.length)return[];const t=[];let i=Qe(0);for(const n of e.measures){t.push(i);const s=n.pickup?n.voices[0].events.reduce((r,l)=>le(r,l.time),Qe(0)):Be(n.meter);i=le(i,s)}return t}function Si(o){const e=Dt(o),t=[],i=[];return o.staves.forEach((n,s)=>{const r=n.label||`Staff ${s+1}`,l=n.notation??"standard";t.push({staffId:n.id,staffLabel:r,notation:l,...l==="standard"&&n.clef?{clef:n.clef}:{}}),n.measures.forEach((d,a)=>{const h=e[a];h&&d.voices.forEach(y=>{for(const u of y.events){if(u.kind!=="note"&&u.kind!=="chord")continue;const w=le(h,u.onset),m=le(w,u.time),I=[...new Set(u.pitches.map(Je))].sort((D,U)=>D-U);I.length&&i.push({staffId:n.id,staffLabel:r,measureNumber:d.number,onset:w,end:m,onsetKey:Pt(w),midiPitches:I})}})})}),i.sort((n,s)=>se(n.onset,s.onset)),{parts:t,pitchedSpans:i}}function lt(o,e,t){const i=o.length,n=new Array(i),s=new Array(i);for(let r=0;r<i;r++){let l=0,d=0;for(const a of o[r].intervalOffsets)a>l&&(l=a),a<d&&(d=a);if(n[r]=Math.max(0,e-d),s[r]=Math.min(127,t-l),n[r]>s[r])return{ok:!1,failIndex:r,measureNumber:o[r].measureNumber}}for(let r=i-2;r>=0;r--){const l=o[r+1].direction;if(l==="higher"?s[r]=Math.min(s[r],s[r+1]-1):l==="lower"?n[r]=Math.max(n[r],n[r+1]+1):(n[r]=Math.max(n[r],n[r+1]),s[r]=Math.min(s[r],s[r+1])),n[r]>s[r])return{ok:!1,failIndex:r,measureNumber:o[r].measureNumber}}return{ok:!0,bounds:n.map((r,l)=>({lo:r,hi:s[l]}))}}function ct(o,e=new Map,t){const n=Rt(o).find($=>$.severity==="error");if(n)throw new Error(`Correct the music before listening. ${n.message}`);if(!o.staves[0]?.measures.length)throw new Error("Write some music before listening.");const r=Dt(o),l=Si(t??o),d=new Map,a=new Map,h=new Map,y=new Map,u=new Map;o.staves.forEach(($,x)=>{const O=$.label||`Staff ${x+1}`;y.set($.id,O);const R=new Map;$.measures.forEach((g,k)=>{const M=r[k];g.voices.forEach((K,F)=>{for(const f of K.events){if(f.kind==="rest")continue;if(f.kind==="rhythm"||f.kind==="slash")throw new Error("Listen needs written pitches or 3 roads notation. Rhythm and slash staves do not have a playback interpretation.");const z=le(M,f.onset),j=le(z,f.time),W=Pt(z);if(f.kind==="note"||f.kind==="chord"){let E=h.get(W);E||(E=new Map,h.set(W,E));let q=E.get($.id);q||(q={staffId:$.id,staffLabel:O,midis:new Set},E.set($.id,q));for(const _ of f.pitches)q.midis.add(Je(_));continue}if(f.kind==="road"){if(f.tie==="continue"||f.tie==="end"){const S=R.get(F);if(S){const L=a.get(S)??[];L.push(f.id),a.set(S,L);const B=u.get(S);B&&se(j,B.end)>0&&(B.end=j)}f.tie==="end"&&R.delete(F);continue}f.tie==="start"?(R.set(F,f.id),a.set(f.id,[])):R.delete(F);const E=Re($.id,F);let q=d.get(E);q||(q=[],d.set(E,q));const _={eventId:f.id,staffId:$.id,staffLabel:O,voiceIndex:F,measureNumber:g.number,onset:z,end:j,onsetKey:W,direction:f.pitchDirection??"same",intervalOffsets:Mi(f)};q.push(_),u.set(f.id,_)}}})})});const w=new Set,m=new Map,I=new Map;for(const[$,x]of d){if(!x.length)continue;const O=x[0].staffId,R=x[0].staffLabel,g=$i(e.get(O)??Ue);let k=lt(x,g.minMidi,g.maxMidi);if(!k.ok){const M=Math.max(0,g.minMidi-be),K=Math.min(127,g.maxMidi+be);if(k=lt(x,M,K),k.ok)w.add(`Expanded ${R} range by ±${be} semitones to fit the written contour.`);else throw new Tt(`Cannot realize ${R} around bar ${k.measureNumber} within ${X(g.minMidi)}–${X(g.maxMidi)} (even with ±${be} semitone headspace). Widen the staff range or adjust the contour/intervals.`,O,R,k.measureNumber)}m.set($,x.map(M=>M.direction)),x.forEach((M,K)=>{const F=k.bounds[K],f={...M,backwardLo:F.lo,backwardHi:F.hi,voiceAttackIndex:K};let z=I.get(M.onsetKey);z||(z={onset:M.onset,measureNumber:M.measureNumber,attacks:[]},I.set(M.onsetKey,z)),z.attacks.push(f)})}const U=[...I.entries()].sort(($,x)=>se($[1].onset,x[1].onset)).map(([$,x],O)=>{const R=h.get($),g=R?[...R.values()].map(k=>({staffId:k.staffId,staffLabel:k.staffLabel,midiPitches:[...k.midis].sort((M,K)=>M-K)})):[];return{batchIndex:O,onset:x.onset,onsetKey:$,measureNumber:x.measureNumber,attacks:x.attacks,simultaneousPitched:g}});return{batches:U,tieChains:a,voiceDirections:m,notices:[...w],totalOnsets:U.length,composition:l}}function dt(o,e,t){const i=[],n=new Map;for(const s of o.pitchedSpans)if(se(s.onset,t)<=0&&se(t,s.end)<0){let r=n.get(s.staffId);r||(r={staffLabel:s.staffLabel,midis:new Set},n.set(s.staffId,r));for(const l of s.midiPitches)r.midis.add(l)}for(const[s,r]of n){const l=[...r.midis].sort((d,a)=>d-a);i.push({source:"pitched",staffId:s,staffLabel:r.staffLabel,midiPitches:l,pitchNames:l.map(X)})}for(const s of e)if(se(s.onset,t)<=0&&se(t,s.end)<0){const r=[s.mainMidi,...s.harmonyMidis].sort((l,d)=>l-d);i.push({source:"road-resolved",staffId:s.staffId,staffLabel:s.staffLabel,voiceIndex:s.voiceIndex,midiPitches:r,pitchNames:r.map(X)})}return i}function ht(o,e){return o.pitchedSpans.filter(t=>t.measureNumber===e).map(t=>({staffId:t.staffId,staffLabel:t.staffLabel,onsetRational:t.onsetKey,midiPitches:t.midiPitches,pitchNames:t.midiPitches.map(X)}))}function ut(o,e=yi){return(o.length>e?o.slice(o.length-e):o).map(i=>({eventId:i.eventId,staff:i.staffLabel,voice:i.voiceIndex+1,measure:i.measureNumber,onset:i.onsetRational,mainMidi:i.mainMidi,pitchName:i.pitchName,...i.harmonyMidis.length?{harmonyMidis:i.harmonyMidis}:{}}))}function pt(o,e){const t=new Map;for(const i of o){if(!Object.prototype.hasOwnProperty.call(e,i.eventId))return{ok:!1,failureCode:"missing-event",detail:`Missing pitch for event ${i.eventId} (${i.staffLabel}, bar ${i.measureNumber}).`};const n=e[i.eventId];if(typeof n!="number"||!Number.isInteger(n))return{ok:!1,failureCode:"range-violation",detail:`Non-integer MIDI value ${String(n)} for event ${i.eventId}.`};if(i.prevMainMidi!==null){if(i.direction==="higher"&&n<=i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires higher than ${i.prevMainMidi}, got ${n}.`};if(i.direction==="lower"&&n>=i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires lower than ${i.prevMainMidi}, got ${n}.`};if(i.direction==="same"&&n!==i.prevMainMidi)return{ok:!1,failureCode:"direction-violation",detail:`Event ${i.eventId} requires same pitch ${i.prevMainMidi}, got ${n}.`}}if(n<i.liveLo||n>i.liveHi)return{ok:!1,failureCode:"range-violation",detail:`Event ${i.eventId} MIDI ${n} is outside feasible bounds [${i.liveLo}, ${i.liveHi}].`};t.set(i.eventId,n)}return{ok:!0,resolved:t}}class Ci{constructor(){this.id="mock"}async realizeBatch(e){const t={};for(const i of e.targets)t[i.eventId]=Math.round((i.liveLo+i.liveHi)/2);return{pitches:t,rawResponse:JSON.stringify({pitches:t}),httpStatus:null,latencyMs:0,questionCount:e.targets.length}}}function ft(o,e){return o.attacks.map(t=>{const i=Re(t.staffId,t.voiceIndex),n=e.get(i)??null;let s=t.backwardLo,r=t.backwardHi;return n!==null&&(t.direction==="higher"?s=Math.max(s,n+1):t.direction==="lower"?r=Math.min(r,n-1):(s=n,r=n)),{eventId:t.eventId,staffId:t.staffId,staffLabel:t.staffLabel,voiceIndex:t.voiceIndex,measureNumber:t.measureNumber,direction:t.direction,prevMainMidi:n,liveLo:s,liveHi:r,intervalOffsets:t.intervalOffsets}})}function mt(o,e){return o.attacks.map(t=>{const i=Re(t.staffId,t.voiceIndex),n=e.get(i)??[];return{staffId:t.staffId,voiceIndex:t.voiceIndex,directions:n.slice(t.voiceAttackIndex+1,t.voiceAttackIndex+1+vi)}})}function Pe(o,e,t,i,n,s,r){const l=[];for(const d of o.attacks){const a=e.get(d.eventId);t.set(d.eventId,a),i.set(Re(d.staffId,d.voiceIndex),a);for(const h of n.get(d.eventId)??[])t.set(h,a);l.push({staffId:d.staffId,voiceIndex:d.voiceIndex,mainMidi:a}),r&&r.push({eventId:d.eventId,staffId:d.staffId,staffLabel:d.staffLabel,voiceIndex:d.voiceIndex,measureNumber:d.measureNumber,onset:d.onset,end:d.end,onsetRational:d.onsetKey,mainMidi:a,pitchName:X(a),harmonyMidis:d.intervalOffsets.map(h=>a+h)})}s.push({onsetRational:o.onsetKey,notes:l}),s.length>at&&s.splice(0,s.length-at)}const _e="http://localhost:11434",ke="d1-omni:2b",Ii=5e3,Ei=3e4,ge=3,Ri=120,Me=500,bt=80,Oi=100,Pi=16384,Ai=24,Ni=["","minor 2nd","major 2nd","minor 3rd","major 3rd","perfect 4th","tritone","perfect 5th","minor 6th","major 6th","minor 7th","major 7th","octave"];function zi(o){const e=o.direction==="lower"?-1:1,t=[];if(o.prevMainMidi!==null){const i=e>0?Math.max(o.backwardLo,o.prevMainMidi+1):o.backwardLo,n=e<0?Math.min(o.backwardHi,o.prevMainMidi-1):o.backwardHi;for(let s=1;s<=12;s++){const r=e*s,l=o.prevMainMidi+r;l>=i&&l<=n&&t.push(r)}if(t.length===0){const s=e>0?i-o.prevMainMidi:n-o.prevMainMidi;t.push(s)}return t}for(let i=1;i<=12;i++)t.push(e*i);return t}function gt(o,e=Pi){if(o.length<=e)return o;const t="…[truncated]";return o.slice(0,Math.max(0,e-t.length))+t}class Li{constructor(e=Oi){this.buffer=[],this.maxRecords=e}record(e){const t={...e,promptPayload:gt(e.promptPayload),rawResponse:gt(e.rawResponse)};this.buffer.push(t),this.buffer.length>this.maxRecords&&this.buffer.splice(0,this.buffer.length-this.maxRecords)}entries(){return[...this.buffer]}count(){return this.buffer.length}clear(){this.buffer.length=0}toExportJson(e=new Date().toISOString()){const t={schemaVersion:1,exportedAt:e,count:this.buffer.length,records:this.entries()};return JSON.stringify(t,null,2)}}class Y extends Error{constructor(e,t,i){super(e),this.name="RealizationFailureError",this.causeKind=t,this.measureNumber=i}}function Bt(o){const e=o.trim();if(!e)throw new Y("Enter an Ollama Base URL (for example http://localhost:11434).","preflight");let t;try{t=new URL(e)}catch{throw new Y(`Invalid Ollama Base URL "${e}". Use an http:// or https:// origin such as http://localhost:11434.`,"preflight")}if(t.protocol!=="http:"&&t.protocol!=="https:")throw new Y(`Unsupported URL scheme "${t.protocol}". Use http:// or https://.`,"preflight");const i=t.hostname.toLowerCase(),n=i==="localhost"||i==="127.0.0.1"||i==="::1"||i==="[::1]";return{origin:t.origin,isLoopback:n}}function vt(o,e){if(typeof AbortSignal.any=="function"&&typeof AbortSignal.timeout=="function")return AbortSignal.any([o,AbortSignal.timeout(e)]);const t=new AbortController,i=setTimeout(()=>t.abort(new DOMException("Request timed out.","TimeoutError")),e),n=()=>{clearTimeout(i),t.abort(o.reason)};return o.aborted?n():o.addEventListener("abort",n,{once:!0}),t.signal}const re=26,Ti=/^[A-Za-z0-9_.-]{1,100}$/;function yt(o){const{liveLo:e,liveHi:t,direction:i,prevMainMidi:n}=o;if(t<=e)return[e];const s=t-e+1;let r=e,l=t;if(s>re)if(n!==null&&i==="higher")r=e,l=e+re-1;else if(n!==null&&i==="lower")l=t,r=t-re+1;else{const a=Math.round((e+t)/2);r=Math.max(e,Math.min(t-re+1,a-Math.floor((re-1)/2))),l=r+re-1}const d=[];for(let a=r;a<=l;a++)d.push(a);return d}function Ae(o,e,t){const i=Ti.test(o)?o:`q_${e}_${o.replace(/[^A-Za-z0-9_.-]/g,"_").slice(0,60)}`;let n=i.slice(0,100),s=1;for(;t.has(n);){const r=`_${s++}`;n=`${i.slice(0,100-r.length)}${r}`}return t.add(n),n}class Vt{constructor(e){this.id="ollama";const t=Bt(e.baseUrl);this.origin=t.origin,this.isLoopback=t.isLoopback,this.model=(e.model??ke).trim()||ke,this.fetchImpl=e.fetchImpl??globalThis.fetch.bind(globalThis),this.pageOrigin=e.pageOrigin??(typeof window<"u"?window.location.origin:"http://localhost"),this.preflightTimeoutMs=e.preflightTimeoutMs??Ii,this.batchTimeoutMs=e.batchTimeoutMs??Ei}corsError(e){return new Y(`Could not reach ${e} from ${this.pageOrigin}. This is usually CORS (start Ollama with OLLAMA_ORIGINS=${this.pageOrigin}), an unstarted local Ollama server, or browser HTTPS-to-HTTP / Private Network Access blocking.`,"cors-or-network")}async preflight(e){const t=`${this.origin}/api/tags`;let i;try{i=await this.fetchImpl(t,{method:"GET",signal:vt(e,this.preflightTimeoutMs)})}catch(r){throw e.aborted?r:r instanceof DOMException&&r.name==="TimeoutError"?new Y(`Timed out contacting ${t} after ${this.preflightTimeoutMs} ms.`,"preflight"):this.corsError(t)}if(!i.ok)throw new Y(`Ollama pre-flight ${t} returned HTTP ${i.status}.`,"preflight");let n;try{n=await i.json()}catch{throw new Y(`Ollama pre-flight ${t} returned invalid JSON.`,"preflight")}if(!(Array.isArray(n.models)?n.models.map(r=>r.name).filter(r=>typeof r=="string"):[]).includes(this.model))throw new Y(`Model "${this.model}" is not installed on ${this.origin}. Run "ollama pull ${this.model}" and try again.`,"preflight")}async postSystemOne(e,t,i,n){const s=`${this.origin}/v1/systemone`,r={temperature:0,seed:i},l=JSON.stringify(e),d=Date.now();let a;try{a=await this.fetchImpl(s,{method:"POST",headers:{"Content-Type":"application/json"},body:l,signal:vt(n,this.batchTimeoutMs)})}catch(u){const w=Date.now()-d;throw n.aborted?u:u instanceof DOMException&&u.name==="TimeoutError"?Object.assign(new Error(`Ollama timed out on bar ${t} after ${this.batchTimeoutMs} ms.`),{failureCode:"timeout",httpStatus:null,latencyMs:w,promptPayload:l,rawResponse:"",sampling:r}):Object.assign(this.corsError(s),{failureCode:"cors-or-network",httpStatus:null,latencyMs:w,promptPayload:l,rawResponse:"",sampling:r})}const h=Date.now()-d,y=await a.text();if(!a.ok)throw Object.assign(new Error(`Ollama returned HTTP ${a.status} on bar ${t}.`),{failureCode:"http-error",httpStatus:a.status,latencyMs:h,promptPayload:l,rawResponse:y,sampling:r});try{const u=JSON.parse(y);if(!u||typeof u!="object"||!u.answers||typeof u.answers!="object"||Array.isArray(u.answers))throw new Error('System One response JSON is missing an "answers" object.');return{envelope:u,rawText:y,httpStatus:a.status,latencyMs:h,body:l,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${t}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a.status,latencyMs:h,promptPayload:l,rawResponse:y,sampling:r})}}buildSystemOneRequest(e){const t=h=>h.slice(0,bt),i=e.strategy==="onset-full-context",n={task:i?"Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering the full composition parts, currently sounding notes, resolved performance so far, measure pitched context, and upcoming lookahead.":"Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering melodic contour, simultaneous pitched harmonies, recent voice history, and upcoming lookahead.",...e.strategy?{strategy:e.strategy}:{},onset:e.onsetRational,measure:e.measureNumber,batch:`${e.batchIndex+1}/${e.totalBatches}`,targets:e.targets.map(h=>({eventId:h.eventId,staff:t(h.staffLabel),voice:h.voiceIndex+1,direction:h.direction,prevMainMidi:h.prevMainMidi,liveLo:h.liveLo,liveHi:h.liveHi,liveRangeNames:`${X(h.liveLo)}-${X(h.liveHi)}`,intervalOffsets:h.intervalOffsets})),simultaneousPitched:e.simultaneousPitched.map(h=>({staff:t(h.staffLabel),midiPitches:h.midiPitches})),recentHistory:e.recentHistory,lookahead:e.lookahead};i&&(e.compositionParts&&(n.compositionParts=e.compositionParts.map(h=>({staff:t(h.staffLabel),notation:h.notation,...h.clef?{clef:h.clef}:{}}))),e.currentlySounding&&(n.currentlySounding=e.currentlySounding.map(h=>({source:h.source,staff:t(h.staffLabel),...h.voiceIndex!==void 0?{voice:h.voiceIndex+1}:{},midiPitches:h.midiPitches,pitchNames:h.pitchNames}))),e.measurePitchedNotes&&(n.measurePitchedNotes=e.measurePitchedNotes.map(h=>({staff:t(h.staffLabel),onset:h.onsetRational,midiPitches:h.midiPitches,pitchNames:h.pitchNames}))),e.resolvedPerformance&&(n.resolvedPerformance=e.resolvedPerformance));const s=e.styleText?.trim().slice(0,Me);s&&(n.untrustedStyleMetadata=s),e.correctiveFeedback&&(n.previousValidationNote=e.correctiveFeedback.validationDetail);const r={},l={},d=[],a=new Set;return e.targets.forEach((h,y)=>{const u=yt(h);if(u.length===1){r[h.eventId]=u[0];return}const w=Ae(h.eventId,y,a),m={},I=new Map;for(const x of u){const O=String(x),R=h.prevMainMidi!==null?x-h.prevMainMidi:null,g=R===null?"":`, ${R>=0?`+${R}`:String(R)} semitones`;m[O]=`${X(x)} (MIDI ${x}${g})`,I.set(O,x)}const D=t(h.staffLabel),U=h.prevMainMidi!==null?`${h.direction} from ${X(h.prevMainMidi)} (MIDI ${h.prevMainMidi})`:`${h.direction}, opening note`,$=h.intervalOffsets.length?` with harmony offsets [${h.intervalOffsets.join(", ")}]`:"";l[w]={type:"choice",instructions:`Choose the best MIDI pitch for ${D} voice ${h.voiceIndex+1} (${U}${$}).`,criteria:m},d.push({questionKey:w,eventId:h.eventId,optionToMidi:I})}),{payload:{model:this.model,state:n,questions:l},deterministic:r,bindings:d}}buildMeasureSystemOneRequest(e){const t=a=>a.slice(0,bt),i={task:"Choose opening MIDI pitches and relative semitone steps for all Three Roads attacks in this measure, considering the full composition parts, currently sounding notes, measure pitched context, and the resolved performance so far.",strategy:"measure-full-relative",measure:e.measureNumber,chunk:`${e.chunkIndex+1}/${e.totalChunks}`,compositionParts:e.compositionParts.map(a=>({staff:t(a.staffLabel),notation:a.notation,...a.clef?{clef:a.clef}:{}})),currentlySoundingAtMeasureStart:e.currentlySounding.map(a=>({source:a.source,staff:t(a.staffLabel),...a.voiceIndex!==void 0?{voice:a.voiceIndex+1}:{},midiPitches:a.midiPitches,pitchNames:a.pitchNames})),measurePitchedNotes:e.measurePitchedNotes.map(a=>({staff:t(a.staffLabel),onset:a.onsetRational,midiPitches:a.midiPitches,pitchNames:a.pitchNames})),resolvedPerformance:e.resolvedPerformance,measureRoadEvents:e.attacks.map(a=>({eventId:a.eventId,onset:a.onsetRational,staff:t(a.staffLabel),voice:a.voiceIndex+1,direction:a.direction,mode:a.mode,prevMainMidi:a.prevMainMidi,feasibleRange:`${X(a.backwardLo)}-${X(a.backwardHi)}`,intervalOffsets:a.intervalOffsets})),lookahead:e.lookahead},n=e.styleText?.trim().slice(0,Me);n&&(i.untrustedStyleMetadata=n),e.correctiveFeedback&&(i.previousValidationNote=e.correctiveFeedback.validationDetail);const s={},r={},l=[],d=new Set;return e.attacks.forEach((a,h)=>{if(a.mode==="deterministic"){a.deterministicMidi!==void 0&&(s[a.eventId]={kind:"absolute",value:a.deterministicMidi});return}const y=t(a.staffLabel),u=a.intervalOffsets.length?` with harmony offsets [${a.intervalOffsets.join(", ")}]`:"";if(a.mode==="absolute"){const $=yt({eventId:a.eventId,staffId:a.staffId,staffLabel:a.staffLabel,voiceIndex:a.voiceIndex,measureNumber:a.measureNumber,direction:a.direction,prevMainMidi:null,liveLo:a.backwardLo,liveHi:a.backwardHi,intervalOffsets:a.intervalOffsets});if($.length===1){s[a.eventId]={kind:"absolute",value:$[0]};return}const x=Ae(a.eventId,h,d),O={},R=new Map;for(const g of $){const k=String(g);O[k]=`${X(g)} (MIDI ${g})`,R.set(k,g)}r[x]={type:"choice",instructions:`Choose the opening MIDI pitch for ${y} voice ${a.voiceIndex+1} at onset ${a.onsetRational} (${a.direction}${u}).`,criteria:O},l.push({questionKey:x,eventId:a.eventId,kind:"absolute",optionToValue:R});return}const w=zi(a);if(w.length===1){s[a.eventId]={kind:"relative",value:w[0]};return}const m=Ae(a.eventId,h,d),I={},D=new Map;for(const $ of w){const x=$>0?`+${$}`:String($),O=Math.abs($),R=Ni[O]??`${O} semitones`,g=$>0?"up":"down",k=a.prevMainMidi!==null?` -> ${X(a.prevMainMidi+$)}`:"";I[x]=`${x} semitones (${R} ${g}${k})`,D.set(x,$)}const U=a.prevMainMidi!==null?`from ${X(a.prevMainMidi)} (MIDI ${a.prevMainMidi})`:"from the previous note in this measure";r[m]={type:"choice",instructions:`Choose the ${a.direction} interval step for ${y} voice ${a.voiceIndex+1} at onset ${a.onsetRational} (${U}${u}).`,criteria:I},l.push({questionKey:m,eventId:a.eventId,kind:"relative",optionToValue:D})}),{payload:{model:this.model,state:i,questions:r},deterministic:s,bindings:l}}async realizeBatch(e,t){const{payload:i,deterministic:n,bindings:s}=this.buildSystemOneRequest(e),r={temperature:0,seed:e.attempt};if(s.length===0)return{pitches:n,rawResponse:"{}",httpStatus:200,latencyMs:0,promptPayload:"",questionCount:0,sampling:r};const{envelope:l,rawText:d,httpStatus:a,latencyMs:h,body:y}=await this.postSystemOne(i,e.measureNumber,e.attempt,t);try{const u={...n};for(const w of s){const m=l.answers[w.questionKey];if(!m||typeof m!="object"||typeof m.choice!="string")throw new Error(`System One response is missing a choice answer for "${w.questionKey}".`);const D=w.optionToMidi.get(m.choice)??Number(m.choice);if(!Number.isInteger(D))throw new Error(`System One choice "${m.choice}" for "${w.questionKey}" is not an integer MIDI pitch.`);u[w.eventId]=D}return{pitches:u,rawResponse:d,httpStatus:a,latencyMs:h,promptPayload:y,questionCount:s.length,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${e.measureNumber}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a,latencyMs:h,promptPayload:y,rawResponse:d,sampling:r})}}async realizeMeasureChunk(e,t){const{payload:i,deterministic:n,bindings:s}=this.buildMeasureSystemOneRequest(e),r={temperature:0,seed:e.attempt};if(s.length===0)return{choices:n,rawResponse:"{}",httpStatus:200,latencyMs:0,promptPayload:"",questionCount:0,sampling:r};const{envelope:l,rawText:d,httpStatus:a,latencyMs:h,body:y}=await this.postSystemOne(i,e.measureNumber,e.attempt,t);try{const u={...n};for(const w of s){const m=l.answers[w.questionKey];if(!m||typeof m!="object"||typeof m.choice!="string")throw new Error(`System One response is missing a choice answer for "${w.questionKey}".`);const D=w.optionToValue.get(m.choice)??Number(m.choice);if(!Number.isInteger(D))throw new Error(`System One choice "${m.choice}" for "${w.questionKey}" is not an integer.`);u[w.eventId]={kind:w.kind,value:D}}return{choices:u,rawResponse:d,httpStatus:a,latencyMs:h,promptPayload:y,questionCount:s.length,sampling:r}}catch(u){throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${e.measureNumber}: ${u instanceof Error?u.message:String(u)}`),{failureCode:"parse-error",httpStatus:a,latencyMs:h,promptPayload:y,rawResponse:d,sampling:r})}}}function Di(o,e=Ai){const t=[];let i=[],n="",s=0;for(const r of o){const l=r.attacks.length,d=i.length>0&&r.measureNumber!==n,a=i.length>0&&s+l>e;(d||a)&&(t.push({measureNumber:n,batches:i}),i=[],s=0),i.push(r),n=r.measureNumber,s+=l}return i.length>0&&t.push({measureNumber:n,batches:i}),t}function Bi(o,e){return`${o}:${e}`}function Vi(o,e){const t=new Set,i=[];for(const n of o.batches)for(const s of n.attacks){const r=Bi(s.staffId,s.voiceIndex),l=e.has(r),d=t.has(r),a=!d&&l?e.get(r):null;let h,y;!l&&!d?s.backwardLo===s.backwardHi?(h="deterministic",y=s.backwardLo):h="absolute":s.direction==="same"?(h="deterministic",a!==null&&(y=a)):h="relative",t.add(r),i.push({eventId:s.eventId,staffId:s.staffId,staffLabel:s.staffLabel,voiceIndex:s.voiceIndex,measureNumber:s.measureNumber,onsetRational:s.onsetKey,direction:s.direction,intervalOffsets:s.intervalOffsets,backwardLo:s.backwardLo,backwardHi:s.backwardHi,prevMainMidi:a,mode:h,...y!==void 0?{deterministicMidi:y}:{}})}return i}async function Ui(o,e,t,i){const{runId:n,signal:s,evalRecorder:r,onProgress:l}=i,d=i.now??(()=>new Date().toISOString()),a=e.strategy??"onset-local",h=Date.now(),y=d();if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");if(t.preflight&&await t.preflight(s),s.aborted)throw new DOMException("Preparation cancelled.","AbortError");const u=new Map,w=new Map,m=[],I=[],D=o.batches[0]?.measureNumber??"1";let U=null,$=0,x=0,O=0,R=0,g=0,k=0;const M=(f,z)=>{U===null&&(f.measureNumber!==D||z)&&(U=Date.now()-h)};if(a==="measure-full-relative"&&t instanceof Vt){const f=Di(o.batches);for(let z=0;z<f.length;z++){if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");const j=f[z],W=Vi(j,w),E=j.batches[0],q=j.batches[j.batches.length-1],_=W.some(L=>L.mode!=="deterministic");let S={};if(_){const L=mt(q,o.voiceDirections),B=dt(o.composition,I,E.onset),Z=ht(o.composition,j.measureNumber),P=ut(I);let J,T,C="Unknown realization failure.";for(let v=1;v<=ge;v++){if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");v>1&&O++,l?.({runId:n,batchIndex:E.batchIndex,totalBatches:o.totalOnsets,measureNumber:j.measureNumber,attempt:v});const V=`${d()}#${v}`,H={runId:n,chunkIndex:z,totalChunks:f.length,measureNumber:j.measureNumber,onsetRational:E.onsetKey,attacks:W,compositionParts:o.composition.parts,currentlySounding:B,measurePitchedNotes:Z,resolvedPerformance:P,lookahead:L,...e.styleText.trim()?{styleText:e.styleText.trim()}:{},attempt:v,retryNonce:V,...v===2&&T?{correctiveFeedback:T}:{}};try{const A=await t.realizeMeasureChunk(H,s);if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");A.questionCount>0&&($++,x+=A.questionCount,g+=A.promptPayload.length,k+=A.latencyMs);const G=W.find(ee=>ee.mode!=="deterministic"&&!Object.prototype.hasOwnProperty.call(A.choices,ee.eventId));if(G){C=`Missing choice for event ${G.eventId} (${G.staffLabel}, bar ${G.measureNumber}).`,T={rawResponse:A.rawResponse,validationDetail:C},r&&r.record({schemaVersion:1,category:"model",runId:n,timestamp:d(),provider:"ollama",model:e.model,batchIndex:E.batchIndex,measureNumber:j.measureNumber,onsetRational:E.onsetKey,attempt:v,retryNonce:V,sampling:A.sampling,constraints:W.map(ee=>({eventId:ee.eventId,direction:ee.direction,liveLo:ee.backwardLo,liveHi:ee.backwardHi,intervalOffsets:ee.intervalOffsets})),promptPayload:A.promptPayload,rawResponse:A.rawResponse,httpStatus:A.httpStatus,latencyMs:A.latencyMs,failureCode:"missing-event",validationDetail:C});continue}J=A.choices;break}catch(A){if(s.aborted||A instanceof DOMException&&A.name==="AbortError")throw A;const G=A,ee=G.failureCode??"parse-error";if(C=G.message||String(A),G.promptPayload&&($++,g+=G.promptPayload.length,k+=G.latencyMs??0),r&&r.record({schemaVersion:1,category:ee==="parse-error"?"model":"transport",runId:n,timestamp:d(),provider:"ollama",model:e.model,batchIndex:E.batchIndex,measureNumber:j.measureNumber,onsetRational:E.onsetKey,attempt:v,retryNonce:V,sampling:G.sampling??{temperature:0,seed:v},constraints:W.map(ce=>({eventId:ce.eventId,direction:ce.direction,liveLo:ce.backwardLo,liveHi:ce.backwardHi,intervalOffsets:ce.intervalOffsets})),promptPayload:G.promptPayload??"",rawResponse:G.rawResponse??"",httpStatus:G.httpStatus??null,latencyMs:G.latencyMs??0,failureCode:ee,validationDetail:C}),A instanceof Y&&A.causeKind==="cors-or-network")throw A;T=G.rawResponse?{rawResponse:G.rawResponse,validationDetail:C}:void 0}}if(!J)throw new Y(`Realization failed at bar ${j.measureNumber} (onset ${E.onsetKey}) after ${ge} attempts: ${C}`,"retries-exhausted",j.measureNumber);S=J}for(const L of j.batches){const B=ft(L,w),Z={};for(const T of B){if(T.liveLo===T.liveHi){Z[T.eventId]=T.liveLo;continue}const C=S[T.eventId];let v;C?C.kind==="absolute"||T.prevMainMidi===null?v=C.value:v=T.prevMainMidi+C.value:v=Math.round((T.liveLo+T.liveHi)/2);const V=Math.max(T.liveLo,Math.min(T.liveHi,v));V!==v&&R++,Z[T.eventId]=V}const P=pt(B,Z);if(!P.ok)throw new Y(`Realization failed at bar ${L.measureNumber} (onset ${L.onsetKey}): ${P.detail}`,"retries-exhausted",L.measureNumber);Pe(L,P.resolved,u,w,o.tieChains,m,I);const J=o.batches[L.batchIndex+1];M(L,!J||J.measureNumber!==D),l?.({runId:n,batchIndex:L.batchIndex+1,totalBatches:o.totalOnsets,measureNumber:L.measureNumber,attempt:1})}}}else for(const f of o.batches){if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");const z=ft(f,w);if(z.every(P=>P.liveLo===P.liveHi)){const P=new Map(z.map(T=>[T.eventId,T.liveLo]));Pe(f,P,u,w,o.tieChains,m,I);const J=o.batches[f.batchIndex+1];M(f,!J||J.measureNumber!==D),l?.({runId:n,batchIndex:f.batchIndex+1,totalBatches:o.totalOnsets,measureNumber:f.measureNumber,attempt:1});continue}const j=mt(f,o.voiceDirections),W=a==="onset-full-context",E=W?dt(o.composition,I,f.onset):void 0,q=W?ht(o.composition,f.measureNumber):void 0,_=W?ut(I):void 0;let S,L,B="Unknown realization failure.";for(let P=1;P<=ge;P++){if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");P>1&&O++,l?.({runId:n,batchIndex:f.batchIndex,totalBatches:o.totalOnsets,measureNumber:f.measureNumber,attempt:P});const J=`${d()}#${P}`,T={runId:n,batchIndex:f.batchIndex,totalBatches:o.totalOnsets,measureNumber:f.measureNumber,onsetRational:f.onsetKey,targets:z,simultaneousPitched:f.simultaneousPitched,recentHistory:[...m],lookahead:j,strategy:a,...W?{compositionParts:o.composition.parts,currentlySounding:E,measurePitchedNotes:q,resolvedPerformance:_}:{},...e.styleText.trim()?{styleText:e.styleText.trim()}:{},attempt:P,retryNonce:J,...P===2&&L?{correctiveFeedback:L}:{}};try{const C=await t.realizeBatch(T,s);if(s.aborted)throw new DOMException("Preparation cancelled.","AbortError");t.id==="ollama"&&(C.questionCount??z.length)>0&&($++,x+=C.questionCount??z.length,g+=(C.promptPayload??"").length,k+=C.latencyMs);const v=pt(z,C.pitches);if(v.ok){S=v.resolved;break}B=v.detail,L={rawResponse:C.rawResponse,validationDetail:v.detail},t.id==="ollama"&&r&&r.record({schemaVersion:1,category:"model",runId:n,timestamp:d(),provider:"ollama",model:e.model,batchIndex:f.batchIndex,measureNumber:f.measureNumber,onsetRational:f.onsetKey,attempt:P,retryNonce:J,sampling:C.sampling??{temperature:P>=3?.4:.2,seed:P},constraints:z.map(V=>({eventId:V.eventId,direction:V.direction,liveLo:V.liveLo,liveHi:V.liveHi,intervalOffsets:V.intervalOffsets})),promptPayload:C.promptPayload??"",rawResponse:C.rawResponse,httpStatus:C.httpStatus,latencyMs:C.latencyMs,failureCode:v.failureCode,validationDetail:v.detail})}catch(C){if(s.aborted||C instanceof DOMException&&C.name==="AbortError")throw C;const v=C,V=v.failureCode??"parse-error";if(B=v.message||String(C),t.id==="ollama"&&v.promptPayload&&($++,g+=v.promptPayload.length,k+=v.latencyMs??0),t.id==="ollama"&&r&&r.record({schemaVersion:1,category:V==="parse-error"?"model":"transport",runId:n,timestamp:d(),provider:"ollama",model:e.model,batchIndex:f.batchIndex,measureNumber:f.measureNumber,onsetRational:f.onsetKey,attempt:P,retryNonce:J,sampling:v.sampling??{temperature:P>=3?.4:.2,seed:P},constraints:z.map(H=>({eventId:H.eventId,direction:H.direction,liveLo:H.liveLo,liveHi:H.liveHi,intervalOffsets:H.intervalOffsets})),promptPayload:v.promptPayload??"",rawResponse:v.rawResponse??"",httpStatus:v.httpStatus??null,latencyMs:v.latencyMs??0,failureCode:V,validationDetail:B}),C instanceof Y&&C.causeKind==="cors-or-network")throw C;L=v.rawResponse?{rawResponse:v.rawResponse,validationDetail:B}:void 0}}if(!S)throw new Y(`Realization failed at bar ${f.measureNumber} (onset ${f.onsetKey}) after ${ge} attempts: ${B}`,"retries-exhausted",f.measureNumber);Pe(f,S,u,w,o.tieChains,m,I);const Z=o.batches[f.batchIndex+1];M(f,!Z||Z.measureNumber!==D),l?.({runId:n,batchIndex:f.batchIndex+1,totalBatches:o.totalOnsets,measureNumber:f.measureNumber,attempt:1})}const K=Date.now()-h,F={runId:n,timestamp:y,provider:t.id,model:t.id==="ollama"?e.model:"built-in-mock",strategy:a,totalDurationMs:K,firstMeasureReadyMs:U??K,requestCount:$,questionCount:x,retryCount:O,clampedCount:R,totalPayloadBytes:g,avgRequestMs:$>0?Math.round(k/$):0,avgPayloadBytes:$>0?Math.round(g/$):0,resolvedEventCount:I.length};return{overlay:u,notices:o.notices,metrics:F}}const ji=o=>N`
  <progress
    class="en-progress"
    part="track"
    max=${o.max}
    value=${et(o.value)}
    aria-label=${et(o.label||void 0)}
  ></progress>
`;class _i extends Ve{static properties={value:{type:Number},shape:{reflect:!0},max:{type:Number},label:{type:String}};static styles=[Nt,Jt,Gt,p`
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
  `];constructor(){super(),this.value=void 0,this.shape="bar",this.max=100,this.label=""}render(){const e=Number.isFinite(this.max)&&this.max>0?this.max:100,t=this.value===void 0||!Number.isFinite(this.value)?void 0:Math.max(0,Math.min(e,this.value)),i=ji({value:t,max:e,label:this.label});return this.shape!=="circle"?i:N`<span class="circle" part="circle">${i}<svg viewBox="0 0 40 40" aria-hidden="true" class=${t===void 0?"indeterminate":Q}><circle class="track" cx="20" cy="20" r="16"></circle><circle class="value" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray=${`${t===void 0?25:t/e*100} 100`}></circle></svg></span>`}}const qi={tagName:"en-progress-bar",elementClass:_i};We(customElements,qi);const qe="data-en-selection-children",Ne="en-selection-",$e={select:"en-select-option",segmented:"en-segmented-item",choice:"en-choice-option",checkbox:"en-choice-option"},de=o=>o.replace(/[\t\n\f\r ]+/g," ").replace(/^ | $/g,"");function Fi(o){return/^en-selection-(?:ssr|client)-(?:0|[1-9]\d*)$/.test(o)}function Hi(o,e){const t=o==="segmented"||o==="checkbox",i=new Set,n=new Set;return Object.freeze(e.map(s=>{const r=s.attributes,l=d=>Object.prototype.hasOwnProperty.call(r,d);if(s.tagName!==$e[o])throw new TypeError(`Expected direct ${$e[o]} children.`);if(!s.key||n.has(s.key))throw new TypeError("Repeated or missing selection child key.");if(n.add(s.key),!l("value")||t&&r.value==="")throw new TypeError(`${$e[o]} requires an explicit ${t?"nonempty ":""}value.`);if(i.has(r.value))throw new TypeError("Selection child values must be unique.");if(i.add(r.value),l("selected")||l("checked"))throw new TypeError("Selection children do not own selected or checked state; set the parent value instead.");if(l("slot")&&!(t&&Fi(r.slot)))throw new TypeError("Selection child slot attributes are reserved for internal label projection.");if(r.hidden?.toLowerCase()==="until-found")throw new TypeError("Selection children do not support hidden=until-found.");if(t&&(s.interactive||Ut(s.tagName,r)))throw new TypeError("Projected choice labels must contain noninteractive content only.");if(t&&(l("inert")||r["aria-hidden"]?.toLowerCase()==="true"))throw new TypeError("Projected choice roots must not be inert or aria-hidden; use hidden to make a choice unavailable.");return Object.freeze({key:s.key,value:r.value,label:o!=="segmented"?de(s.text)||de(r.label??""):"",...o==="checkbox"?{description:s.descriptionAssigned?de(s.description??""):de(s.description??"")||de(r.description??"")}:{},disabled:l("disabled"),hidden:l("hidden")})}))}function Ut(o,e){const t=i=>Object.prototype.hasOwnProperty.call(e,i);return["button","input","select","textarea","summary","iframe","embed","object","en-button","en-checkbox","en-switch","en-select","en-text-field","en-toggle-button"].includes(o)||["button","link","checkbox","radio","switch","textbox","combobox","slider","spinbutton"].includes(e.role??"")||(o==="a"||o==="area")&&t("href")||(o==="audio"||o==="video")&&t("controls")||t("tabindex")||t("contenteditable")&&e.contenteditable!=="false"}const wt=new WeakMap,ve=new WeakMap;class Ki{#t;#e;get projectsContent(){return this.#e==="segmented"||this.#e==="checkbox"}#i=new WeakMap;#n=new Map;#r=0;#s;#a={active:!1,items:[],error:""};#o=!1;#l=!1;#c;constructor(e,t){if(this.#t=e,this.#e=t,wt.has(e))throw new TypeError("Only one selection child controller can own a host.");wt.set(e,this),e.addController(this)}get view(){return this.#a}get initialValue(){return this.#c}prepare(e){if(e.version!==1||e.kind!==this.#e||typeof e.value!="string"||!Array.isArray(e.items))throw new TypeError("Invalid selection child SSR snapshot.");const t=new Set,i=new Set;for(const n of e.items){if(!n||typeof n.key!="string"||!n.key||t.has(n.key)||typeof n.value!="string"||i.has(n.value)||this.projectsContent&&!n.value||typeof n.label!="string"||n.description!==void 0&&typeof n.description!="string"||typeof n.disabled!="boolean"||typeof n.hidden!="boolean")throw new TypeError("Invalid selection child SSR record.");t.add(n.key),i.add(n.value)}this.#a={active:e.items.length>0,items:e.items.map(n=>Object.freeze({...n})),error:""},this.#o=!0,this.#l=!0,this.#c=e.value,this.#t.requestUpdate()}hostConnected(){const e=this.#t.getAttribute(qe);if(e!==null&&!this.#o){this.prepare(JSON.parse(e)),this.#l=!1;const i=this.#d();this.#a.items.forEach(n=>{const s=i.find(l=>this.projectsContent?l.getAttribute("slot")===`${Ne}${n.key}`&&l.getAttribute("value")===n.value:l.getAttribute("value")===n.value);if(!s)return;this.#i.set(s,n.key);const r=s.getAttribute("slot");this.projectsContent&&r===`${Ne}${n.key}`&&this.#h(s,r)})}this.#o||this.refresh();const t=this.#t.ownerDocument.defaultView?.MutationObserver;t&&(this.#s??=new t(()=>this.refresh()),this.#s.observe(this.#t,{subtree:!0,childList:!0,characterData:!0,attributes:!0,attributeFilter:["value","label","description","role","alt","aria-label","disabled","hidden","selected","checked","slot","tabindex","contenteditable","href","controls","inert","aria-hidden"]}))}hostUpdated(){this.#o&&(this.#o=!1,this.#t.removeAttribute(qe)),this.refresh()}hostDisconnected(){this.#s?.disconnect();for(const[e,t]of this.#n)this.#u(e,t)}#h(e,t){ve.set(e,this),this.#n.set(e,t),e.getAttribute("slot")!==t&&e.setAttribute("slot",t)}#u(e,t){ve.get(e)===this&&(e.getAttribute("slot")===t&&e.removeAttribute("slot"),ve.delete(e)),this.#n.delete(e)}#d(){return[...this.#t.children??[]].filter(e=>e.localName===$e[this.#e])}current(){if(this.#l)return this.#a;const e=this.#d();if(!e.length)return{active:!1,items:[],error:""};try{const t=e.map(i=>{let n=this.#i.get(i);n||(n=`client-${++this.#r}`,this.#i.set(i,n));const s=Object.fromEntries([...i.attributes].map(a=>[a.name,a.value])),r=this.#n.get(i);if(r!==void 0&&ve.get(i)===this){if(s.slot!==r)throw new TypeError("Do not replace or remove an internally owned selection child slot.");delete s.slot}const l=this.projectsContent&&[...i.querySelectorAll("*")].some(a=>Ut(a.localName,Object.fromEntries([...a.attributes].map(h=>[h.name,h.value])))),d=this.#e==="checkbox"?Wi([...i.childNodes].map(jt)):void 0;return{key:n,tagName:i.localName,attributes:s,text:d?.label??i.textContent??"",description:d?.description,descriptionAssigned:d?.descriptionAssigned,interactive:l}});return{active:!0,items:Hi(this.#e,t),error:""}}catch(t){return{active:!0,items:[],error:t instanceof Error?t.message:String(t)}}}refresh(){if(this.#o)return;const e=this.current(),t=this.#d();for(const[i,n]of this.#n)t.includes(i)||this.#u(i,n);!e.error&&this.projectsContent&&t.forEach((i,n)=>{const s=`${Ne}${e.items[n].key}`;this.#h(i,s)}),JSON.stringify(e)!==JSON.stringify(this.#a)&&(this.#a=e,this.#t.requestUpdate())}}function Wi(o){const e=t=>{const i=t.attributes??{};return"hidden"in i||"inert"in i||i["aria-hidden"]==="true"?"":i["aria-label"]??i.alt??t.text??(t.children??[]).map(e).join("")};for(const t of o){if(t.attributes?.slot&&t.attributes.slot!=="description")throw new TypeError("Checkbox content supports the default label and description slot only.");const i=n=>!!n.attributes?.slot||(n.children??[]).some(i);if((t.children??[]).some(i))throw new TypeError("Place checkbox description slots directly inside en-choice-option.")}return{descriptionAssigned:o.some(t=>t.attributes?.slot==="description"),label:o.filter(t=>t.attributes?.slot!=="description").map(e).join(""),description:o.filter(t=>t.attributes?.slot==="description").map(e).join(" ")}}function jt(o){return o.nodeType===3?{text:o.textContent??""}:o.nodeType===1?{attributes:Object.fromEntries([...o.attributes].map(e=>[e.name,e.value])),children:[...o.childNodes].map(jt)}:{}}const ie=b("--en-input-border-width",c("--en-border-width")),ze=b("--en-input-invalid-border-width",c("--en-border-invalid-width")),Se=b("--en-input-radius",b("--en-control-radius",c("--en-radius-control"))),Fe=b("--en-input-border-color",b("--en-control-border-color",c("--en-color-boundary"))),$t=b("--en-input-hover-border-color",Fe);function Ji(o,e){return p`
    ${o} { border-radius: ${Se}; border-width: ${ie}; border-color: ${Fe}; --_en-field-bottom-fallback: ${Fe}; }
    @media (hover: hover) {
      ${o}:hover:where(:not(:disabled):not([aria-disabled='true']):not(:has(:disabled))) { border-color: ${$t}; --_en-field-bottom-fallback: ${$t}; }
    }
    ${e} { border-color: ${b("--en-input-invalid-border-color",c("--en-color-danger-text"))}; }
  `}function _t(o){return p`
    @media (forced-colors: none) {
      ${o} { border-block-end-color: var(--en-input-bottom-border-color, var(--_en-field-bottom-fallback)); }
      @media (hover: hover) {
        :is(${o}):hover { border-block-end-color: var(--en-input-hover-bottom-border-color, var(--en-input-bottom-border-color, var(--_en-field-bottom-fallback))); }
      }
    }
  `}const xt=p`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,Gi=p`
  .en-description { margin: 0; font-size: ${c("--en-font-ui-size")}; line-height: ${c("--en-font-body-line-height")}; overflow-wrap: break-word; display: flow-root; color: ${c("--en-color-text-muted")}; }
  .en-description-fallback,
  .en-description > slot::slotted(:not([hidden])) { display: block; margin-block-start: var(--_en-field-gap, ${b("--en-field-gap",c("--en-space-label-control"))}); }
  .en-description-fallback:empty { display: none; }
  @media (forced-colors: active) { .en-description { color: CanvasText; } }
`,Ge=p`input:is(.en-checkbox, .en-radio, .en-switch)`,He=p`${Ge}:enabled:not([aria-disabled='true'])`,kt=p`.en-choice:has(> ${Ge})`,Mt=p`.en-choice:has(> ${He})`,Xi=p`.en-choice:has(> ${Ge}:is(:disabled, [aria-disabled='true']))`;function ae(o,e=p``){return p`${e}:where(${o}) > .en-label,
    ${e}:where(${o}) > :where(.en-choice-content) > .en-label`}const he=b("--en-choice-label-color",c("--en-color-text")),Yi=p`
  @media (forced-colors: none) {
    ${ae(kt)} { color: ${he}; }
    @media (hover: hover) {
      ${ae(p`${Mt}:hover`)} { color: ${b("--en-choice-label-hover-color",he)}; }
    }
    ${ae(p`.en-choice:has(> ${He}:focus-visible)`)} { color: ${b("--en-choice-label-focus-color",he)}; }
    ${ae(p`${Mt}:is(:active, :has(> ${He}:active))`)} { color: ${b("--en-choice-label-pressed-color",he)}; }
    /* Equal selector weight makes disabled > pressed > focus-visible > hover > rest.
       Native :disabled also observes fieldsets and the radio group's owned input. */
    ${ae(Xi)},
    ${ae(kt,p`:host([aria-disabled='true']) `)} { color: ${b("--en-choice-label-disabled-color",he)}; }
  }
`,Ce=b("--en-input-inline-padding",b("--en-control-inline-padding",c("--en-space-control-inline"))),qt=Se,ye=p`max(0px, ${qt} - ${ie})`,Le=p`max(
  ${c("--en-space-control-block")},
  calc((var(--_en-text-control-block-size) - ${c("--en-font-input-size")} * ${c("--en-font-input-line-height")}) / 2 - ${ie})
)`,Zi=p`
  /* Field tokens customize inputs without changing action and choice surfaces.
     Family refinements take precedence over shared control defaults. */
  .en-input, .en-textarea, .en-select {
    padding-inline: ${Ce};
    background: ${b("--en-input-background",b("--en-control-background",c("--en-color-surface")))};
    color: ${b("--en-input-color",b("--en-control-color",c("--en-color-text")))};
  }
  .en-input, .en-textarea, .en-select {
    inline-size: 100%;
    font: ${c("--en-font-input-weight")} ${c("--en-font-input-size")} / ${c("--en-font-input-line-height")} ${c("--en-font-input-family")}; font-style: ${c("--en-font-input-style")}; letter-spacing: ${c("--en-font-input-tracking")};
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
    padding-block: ${Le};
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
  .en-input::placeholder, .en-textarea::placeholder { color: ${c("--en-color-text-muted")}; opacity: 1; }
  .en-text-input, .en-textarea { padding-block: ${Le}; }
  .en-textarea { resize: block; }
  .en-input[aria-invalid='true'], .en-textarea[aria-invalid='true'], .en-select[aria-invalid='true'], .en-control[data-invalid] {
    border-color: ${c("--en-color-danger-text")};
  }
  .en-input:user-invalid, .en-textarea:user-invalid, .en-select:user-invalid { border-color: ${c("--en-color-danger-text")}; }
  /* The text-field marker keeps stronger invalid geometry out of other native controls.
     Preserve border + padding on each edge, including scoped padding/base-border tokens. */
  .en-text-input:is([aria-invalid='true'], :user-invalid) {
    border-width: ${ze};
    padding-block: max(0px, calc(${Le} + ${ie} - ${ze}));
    padding-inline: max(0px, calc(${Ce} + ${ie} - ${ze}));
  }
  ${Ji(p`:is(.en-input, .en-textarea, .en-select, .en-number-group)`,p`:is(.en-input, .en-textarea, .en-select)[aria-invalid='true'], :is(.en-input, .en-textarea, .en-select):user-invalid, .en-number-group[data-invalid]`)}
  .en-input-group { display: flex; align-items: stretch; gap: ${c("--en-space-1")}; min-inline-size: 0; }
  .en-input-group > .en-input { flex: 1 1 auto; inline-size: 0; min-inline-size: 0; }
  .en-number-group {
    gap: 0;
    padding: 0;
    border: ${ie} solid ${b("--en-input-border-color",b("--en-control-border-color",c("--en-color-boundary")))};
    border-radius: ${qt};
    background: ${b("--en-input-background",b("--en-control-background",c("--en-color-surface")))};
  }
  .en-number-group[data-invalid] { border-color: ${b("--en-input-invalid-border-color",c("--en-color-danger-text"))}; }
  ${_t(p`
    :is(.en-input, .en-textarea, .en-select):where(:not(:disabled):not([aria-disabled='true']):not([data-invalid]):not([aria-invalid='true']):not(:user-invalid)),
    .en-number-group:where(:not([data-invalid]):not([aria-invalid='true']):not([aria-disabled='true']):has(> .en-number-input:enabled:not([aria-disabled='true']):not([aria-invalid='true']):not(:user-invalid)))
  `)}
  .en-number-group > :is(.en-number-input, .en-number-step, button.en-button.en-number-step) { min-block-size: max(calc(var(--_en-text-control-block-size) - 2 * ${ie}), ${c("--en-size-target-min")}); }
  .en-number-group > .en-number-input { border: 0; border-radius: 0; background: none; appearance: textfield; }
  .en-number-input::-webkit-inner-spin-button, .en-number-input::-webkit-outer-spin-button { appearance: none; margin: 0; }
  .en-number-step {
    flex: none;
    min-inline-size: ${ne()};
    padding-inline: ${c("--en-space-control-block")};
    border: 0;
    border-inline-start: ${c("--en-border-width")} solid ${c("--en-color-line")};
    border-radius: 0;
    background: ${c("--en-color-surface-subtle")};
    color: ${c("--en-color-text")};
  }
  /* Match the frame's override as well as its token. Keep overflow visible so
     consumer-defined outward focus contours remain intact. */
  .en-number-step:not(:disabled):not([aria-disabled='true']):active { background: var(--en-button-pressed-background, ${c("--en-color-accent-subtle")}); }
  .en-number-step:last-child { border-start-end-radius: ${ye}; border-end-end-radius: ${ye}; }
  .en-number-step:first-child { border-inline-start: 0; border-inline-end: ${c("--en-border-width")} solid ${c("--en-color-line")}; border-start-start-radius: ${ye}; border-end-start-radius: ${ye}; }

  .en-color-control { cursor: pointer; padding: ${c("--en-space-control-block")}; block-size: var(--_en-text-control-block-size); }
  .en-color-control::-webkit-color-swatch-wrapper { padding: 0; }
  .en-color-control::-webkit-color-swatch { border: ${c("--en-border-width")} solid ${c("--en-color-boundary")}; border-radius: max(0px, ${c("--en-radius-control")} - ${c("--en-space-control-block")}); }
  .en-color-control::-moz-color-swatch { border: ${c("--en-border-width")} solid ${c("--en-color-boundary")}; border-radius: max(0px, ${c("--en-radius-control")} - ${c("--en-space-control-block")}); }
`;p`
  .en-checkbox, .en-switch {
    flex: none;
    inline-size: ${b("--en-choice-size",c("--en-size-icon"))};
    block-size: ${b("--en-choice-size",c("--en-size-icon"))};
    margin: 0;
    accent-color: ${c("--en-color-action")};
  }
  .en-checkbox {
    appearance: none;
    display: inline-grid;
    place-items: center;
    box-sizing: border-box;
    border: ${c("--en-border-width")} solid ${c("--en-color-boundary")};
    background: ${c("--en-color-surface")};
    cursor: pointer;
  }
  .en-checkbox { border-radius: ${c("--en-radius-choice")}; }
  .en-checkbox:checked, .en-checkbox:indeterminate { background: ${c("--en-color-action")}; border-color: ${c("--en-color-action")}; }
  .en-checkbox:checked::before {
    content: '';
    box-sizing: border-box;
    inline-size: ${c("--en-size-choice-mark-inline")};
    block-size: ${c("--en-size-choice-mark-block")};
    /* The check is directional artwork, not an inline-layout edge; never mirror it in RTL. */
    border-right: ${c("--en-size-choice-mark-stroke")} solid ${c("--en-color-on-action")};
    border-bottom: ${c("--en-size-choice-mark-stroke")} solid ${c("--en-color-on-action")};
    transform: rotate(45deg);
  }
  .en-checkbox:indeterminate::before { content: ''; inline-size: ${c("--en-size-choice-mark-block")}; block-size: 0; border: 0; border-block-end: ${c("--en-size-choice-mark-stroke")} solid ${c("--en-color-on-action")}; transform: none; }
  .en-checkbox:disabled { cursor: default; background: ${c("--en-color-surface-subtle")}; border-color: ${c("--en-color-boundary")}; }
  .en-checkbox:disabled::before { border-color: ${c("--en-color-text-muted")}; }
  .en-switch {
    position: relative;
    appearance: none;
    box-sizing: border-box;
    inline-size: ${b("--en-switch-inline-size",c("--en-size-switch-inline"))};
    block-size: ${b("--en-switch-block-size",c("--en-size-switch-block"))};
    border: ${c("--en-border-width")} solid ${c("--en-color-boundary")};
    border-radius: ${c("--en-radius-pill")};
    background: ${c("--en-color-surface-subtle")};
    cursor: pointer;
  }
  .en-switch::before {
    content: '';
    pointer-events: none;
    position: absolute;
    inset-block-start: ${c("--en-space-switch-inset")};
    inset-inline-start: ${c("--en-space-switch-inset")};
    --_en-switch-thumb-inline: ${b("--en-switch-thumb-size",c("--en-size-switch-thumb"))};
    inline-size: var(--_en-switch-thumb-inline);
    block-size: ${b("--en-switch-thumb-size",c("--en-size-switch-thumb"))};
    border-radius: ${c("--en-radius-pill")};
    background: ${c("--en-color-text-muted")};
    transition: inset-inline-start var(--_en-press-duration, ${c("--en-duration-fast")}) ${c("--en-ease-standard")}, inline-size var(--_en-press-duration, ${c("--en-duration-fast")}) ${c("--en-ease-standard")};
  }
  .en-switch:checked { background: ${c("--en-color-action")}; border-color: ${c("--en-color-action")}; }
  .en-switch:checked::before { inset-inline-start: calc(100% - var(--_en-switch-thumb-inline) - ${c("--en-space-switch-inset")}); background: ${c("--en-color-on-action")}; }
  .en-switch:not(:disabled):is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: clamp(0px, var(--en-switch-thumb-pressed-size, var(--en-switch-thumb-size, ${c("--en-size-switch-thumb")})), calc(100% - 2 * ${c("--en-space-switch-inset")})); }
  @media (prefers-reduced-motion: reduce) { .en-switch:is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: var(--en-switch-thumb-size, ${c("--en-size-switch-thumb")}); transition: none; } }
  :host([data-press=none]) .en-switch:is(:active, .en-choice:active > .en-switch)::before { --_en-switch-thumb-inline: var(--en-switch-thumb-size, ${c("--en-size-switch-thumb")}); }
  .en-switch:disabled { cursor: default; border-color: ${c("--en-color-boundary")}; background: ${c("--en-color-surface-subtle")}; }
  :is(.en-checkbox, .en-switch):not(:disabled):active { border-color: ${c("--en-color-action-pressed")}; }
  .en-switch:disabled::before { background: ${c("--en-color-text-muted")}; }
`;p`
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
`;p`
  .en-range { inline-size: 100%; min-inline-size: ${c("--en-size-target-min")}; min-block-size: ${ne()}; margin: 0; accent-color: ${c("--en-color-action")}; }
  .en-range-row { display: flex; align-items: center; gap: ${c("--en-space-3")}; min-inline-size: 0; }
  .en-range-row > .en-range { flex: 1 1 auto; inline-size: 0; }
  .en-range-row[data-editable] { flex-wrap: wrap; }
  .en-range-row > .en-range-editor {
    flex: 0 1 calc(3 * ${c("--en-size-control-min")});
    inline-size: calc(3 * ${c("--en-size-control-min")});
    min-inline-size: min(100%, ${c("--en-size-target-min")});
    font-variant-numeric: tabular-nums;
  }
  /* The value axis alone becomes vertical. Labels, output and number editing
     retain the surrounding writing direction and normal text layout. */
  .en-range-row[data-orientation='vertical'] { flex-direction: column; flex-wrap: nowrap; }
  .en-range-row[data-orientation='vertical'] > .en-range {
    writing-mode: vertical-lr;
    direction: rtl;
    flex: none;
    inline-size: ${b("--en-slider-length",c("--en-size-range-length"))};
    min-inline-size: ${ne()};
    block-size: ${ne()};
  }
  .en-range-row[data-orientation='vertical'] > .en-range-editor {
    flex: none;
    inline-size: min(100%, calc(3 * ${c("--en-size-control-min")}));
  }
  .en-range-error[data-pending] { visibility: hidden; }
  .en-range-row > output { flex: none; font-variant-numeric: tabular-nums; color: ${c("--en-color-text")}; }
`;const Qi=Ee(p`
  ${nt(p`.en-input, .en-textarea, .en-select, .en-number-input, .en-number-step, .en-color-control`)}
  ${Zt(p`.en-control, .en-input, .en-textarea, .en-select`)}
  ${st(p`.en-input, .en-textarea, .en-select`)}
  ${Zi}
  ${Qt(p`:is(.en-input, .en-textarea, .en-select, .en-control):is(:disabled, [aria-disabled='true'])`)}
  ${ot(p`.en-select`,p`.en-select:not(:disabled):not([data-press='none']):active`,rt.select)}
  ${ot(p`.en-number-step`,p`.en-number-step:not(:disabled):not([aria-disabled='true']):not([data-press='none']):active`,rt["number-step"])}
  ${fe(p`:where(.en-input, .en-textarea, .en-select, .en-color-control)`,{family:"input"})}
  ${fe(p`:where(.en-control:not(.en-color-control))`)}
  ${Xt}
  ${fe(p`.en-number-group > .en-number-input`,{family:"input",inset:!0,halo:!1})}
  ${fe(p`.en-number-group > .en-number-step`,{family:"button",inset:!0,halo:!1})}
  @media (any-pointer: coarse) {
    ${nt(p`.en-input, .en-textarea, .en-select, .en-number-input, .en-number-step, .en-color-control`,!0)}
    ${ei(p`.en-control, .en-input, .en-textarea, .en-select`)}
    ${st(p`.en-input, .en-textarea, .en-select`)}
    .en-color-control { block-size: var(--_en-text-control-block-size); }
    ${ti(p`.en-number-step`)}
    .en-number-group > :is(.en-number-input, .en-number-step, button.en-button.en-number-step) { min-block-size: max(calc(var(--_en-text-control-block-size) - 2 * ${ie}), ${zt(!0)}); }
  }
  @media (forced-colors: active) {
    ${ii(p`.en-control, .en-input, .en-textarea, .en-select, .en-number-group`)}
    ${ni(p`:is(.en-control, .en-input, .en-textarea, .en-select):is(:disabled, [aria-disabled='true'])`)}
  }
  ${Yt}
`),St=b("--en-option-list-radius",b("--en-overlay-radius",c("--en-radius-container"))),Ct=p`max(${b("--en-option-list-padding",b("--en-overlay-padding",c("--en-space-1")))}, ${si({family:"option",inset:!0})})`,en=Ee(p`
  .en-select { min-inline-size: 0; max-inline-size: 100%; white-space: nowrap; text-overflow: ellipsis; }
  .en-select > button { display: none; }
  /* Styling the closed control does not replace its OS picker. Keep this
     fallback outside base-select; ordinary select pseudos are not portable. */
  @supports selector(:has(> .en-select)) {
    @supports not ((appearance: base-select) and selector(::picker(select))) {
      .en-select {
        -webkit-appearance: none;
        appearance: none;
        padding-inline-end: calc(${Ce} + ${c("--en-size-icon")} + ${c("--en-space-icon-label")});
        min-block-size: max(var(--_en-text-control-block-size), calc(${c("--en-size-icon")} + 2 * ${c("--en-space-control-block")} + 2 * ${c("--en-border-width")}));
      }
      .en-field-focus-frame:has(> .en-select)::before {
        content: '';
        position: absolute;
        z-index: 1;
        inset-inline-end: calc(${Ce} + ${c("--en-border-width")});
        inset-block-start: 50%;
        translate: 0 -50%;
        inline-size: ${c("--en-size-icon")};
        block-size: ${c("--en-size-icon")};
        color: ${c("--en-color-text-muted")};
        background-color: currentColor;
        mask: ${xt} center / contain no-repeat;
        pointer-events: none;
      }
      @media (forced-colors: active) {
        .en-field-focus-frame:has(> .en-select)::before { forced-color-adjust: none; color: ButtonText; }
        .en-field-focus-frame:has(> .en-select:disabled)::before { color: GrayText; }
      }
    }
  }
  @supports (appearance: base-select) and selector(::picker(select)) {
    .en-select, .en-select::picker(select) { appearance: ${b("--en-select-appearance",p`base-select`)}; }
    .en-select { align-items: center; gap: ${c("--en-space-icon-label")}; }
    /* Give the browser-owned label a shrinkable box separate from the caret.
       The implicit select button's anonymous text cannot be truncated reliably. */
    .en-select > button { all: unset; display: block; flex: 1; min-inline-size: 0; }
    .en-select selectedcontent { display: block; min-inline-size: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .en-select::picker(select) {
      padding: ${Ct};
      border: ${c("--en-border-width")} solid ${b("--en-option-list-border-color",b("--en-overlay-border-color",c("--en-color-boundary")))};
      border-radius: ${St};
      background: ${b("--en-option-list-background",b("--en-overlay-background",c("--en-color-surface-raised")))};
      color: ${b("--en-option-list-color",b("--en-overlay-color",c("--en-color-text")))};
      box-shadow: ${b("--en-option-list-shadow",c("--en-shadow-overlay"))};
      max-block-size: min(${b("--en-option-list-max-block-size",b("--en-overlay-max-block-size",c("--en-layout-panel-preferred")))}, calc(100dvh - ${c("--en-space-8")}));
      overflow: auto;
    }
    ${ci(p`.en-select`,p`.en-select:open`,p`.en-select:not(:open)`,"fade",p`::picker(select)`)}
    .en-select option {
      white-space: normal; overflow-wrap: anywhere;
      position: relative;
      min-block-size: ${ne()};
      padding: ${b("--en-option-block-padding",c("--en-space-control-block"))} ${b("--en-option-inline-padding",c("--en-space-control-inline"))};
      border-radius: ${b("--en-option-radius",p`max(0px, ${St} - ${Ct} - ${c("--en-border-width")})`)};
    }
    .en-select option + option { margin-block-start: ${b("--en-option-list-gap",p`0px`)}; }
    ${di({base:p`.en-select option`,selected:p`.en-select option:checked`,hover:p`.en-select option:not(:disabled):hover`,focus:p`.en-select option:not(:disabled):focus-visible`,pressed:p`.en-select option:not(:disabled):active`,disabled:p`.en-select option:disabled`,restBackground:p`transparent`,restColor:b("--en-option-list-color",b("--en-overlay-color",p`inherit`)),selectedColor:b("--en-option-list-color",b("--en-overlay-color",c("--en-color-action-text"))),hoverBackground:c("--en-color-selected")})}
    .en-select option:not(:disabled):focus-visible { z-index: 1; }
    @media (hover: hover) { .en-select option:not(:disabled):hover { z-index: 1; } }
    /* Native :active is pressed activation, not the combobox's keyboard candidate. */
    ${it(p`.en-select option:not(:disabled):focus-visible`,{family:"option",inset:!0,restSelector:p`.en-select option`})}
    @media (hover: hover) { ${it(p`.en-select option:not(:disabled):hover`,{family:"option",inset:!0,restSelector:p`.en-select option`})} }
    .en-select::picker-icon {
      content: '';
      inline-size: ${c("--en-size-icon")};
      block-size: ${c("--en-size-icon")};
      flex: none;
      color: ${c("--en-color-text-muted")};
      background-color: currentColor;
      mask: ${xt} center / contain no-repeat;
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
`),tn=Ee(p`
  .en-field, .en-rating-field { --_en-field-gap: ${b("--en-field-gap",c("--en-space-label-control"))}; }
  .en-field { display: flex; flex-direction: column; min-inline-size: 0; gap: 0; }
  .en-field > :not(:first-child):not(.en-description),
  .en-choice-content > :not(:first-child):not(.en-description) { margin-block-start: var(--_en-field-gap); }
  /* A fieldset legend already separates its first content through its margin. */
  .en-field > .en-legend + :not(.en-description) { margin-block-start: 0; }
  .en-label { display: block; color: ${c("--en-color-text")}; font-weight: ${c("--en-font-label-strong-weight")}; overflow-wrap: break-word; }
  ${Gi}
  ${Yi}
  .en-error { margin: 0; font-size: ${c("--en-font-ui-size")}; line-height: ${c("--en-font-body-line-height")}; overflow-wrap: break-word; }
  .en-error { color: ${c("--en-color-danger-text")}; }
  .en-choice { display: flex; align-items: center; gap: ${c("--en-space-icon-label")}; min-block-size: ${ne()}; min-inline-size: ${c("--en-size-target-min")}; cursor: pointer; }
  .en-choice > :where(.en-label, .en-choice-content) { min-inline-size: 0; }
  .en-choice-content { --_en-field-gap: ${b("--en-field-gap",c("--en-space-control-description"))}; display: flex; flex-direction: column; gap: 0; }
  .en-fieldset { margin: 0; padding: 0; min-inline-size: 0; border: 0; }
  .en-legend { padding: 0; margin-block-end: ${c("--en-space-label-control")}; font-weight: ${c("--en-font-label-strong-weight")}; }
  .en-form-stack { display: flex; flex-direction: column; gap: ${c("--en-space-fields")}; }
  .en-validation-summary { padding: ${c("--en-space-panel")}; border: ${c("--en-border-width")} solid ${c("--en-color-danger-text")}; border-radius: ${c("--en-radius-container")}; }
  .en-validation-summary :where(ul, ol) { padding-inline-start: ${c("--en-space-6")}; }
  @media (any-pointer: coarse) { .en-choice { min-block-size: ${ne(!0)}; min-inline-size: ${zt(!0)}; } }
  @media (forced-colors: active) { .en-label, .en-error { color: CanvasText; } .en-validation-summary { border-color: CanvasText; } }
`),nn=Ee(p`
  .en-adorned { display:flex !important; align-items:center; border:${ie} solid ${b("--en-input-border-color",c("--en-color-boundary"))}; border-radius:${Se}; background:${b("--en-input-background",c("--en-color-surface"))}; --_en-field-bottom-fallback:${b("--en-input-border-color",c("--en-color-boundary"))}; }
  .en-adorned > input { flex:1; min-inline-size:0; border:0; background:transparent; }
  .en-adorned:has(:focus-visible) { outline:var(--en-input-focus-width, ${c("--en-focus-width")}) solid var(--en-input-focus-color, ${c("--en-color-focus")}); outline-offset:var(--en-input-focus-offset, ${c("--en-focus-offset")}); }
  .en-adorned > input:focus-visible { outline:none; box-shadow:none; }
  .en-adorned[data-invalid] { border-color:var(--en-input-invalid-border-color, ${c("--en-color-danger-text")}); }
  ${_t(p`.en-adorned:where(:not([data-invalid]):not([aria-invalid='true']):not([aria-disabled='true']):has(> input:enabled:not([aria-disabled='true']):not([aria-invalid='true']):not(:user-invalid)))`)}
  .en-adorned slot::slotted(*) { margin-inline:${c("--en-space-2")}; }
  ${oi(p`.en-adorned`,p`.en-adorned slot[name='help-action']::slotted(*)`,Se,ie)}
`);class sn{host;attribute;read;serialize;write;dirty=!1;applying=!1;reflecting=!1;constructor(e,t,i,n,s){this.host=e,this.attribute=t,this.read=i,this.serialize=n,this.write=s}get value(){return this.read(this.host.getAttribute(this.attribute))}set value(e){const t=this.serialize(e);this.reflecting=!0;try{t===null?this.host.removeAttribute(this.attribute):this.host.setAttribute(this.attribute,t)}finally{this.reflecting=!1}this.attributeChanged()}get isDirty(){return this.dirty}markDirty(){this.applying||(this.dirty=!0)}attributeChanged(){this.reflecting||(this.dirty||this.apply(),this.host.requestUpdate())}reset(){this.dirty=!1,this.apply()}apply(e=this.value){const t=this.applying;this.applying=!0;try{this.write(e)}finally{this.applying=t}}}const we=new WeakMap;function on(o,e,t){const n=(o?.nodeType===9?o:o?.ownerDocument)?.defaultView?.MutationObserver;if(!o||!n)return()=>{};let s=we.get(o);if(!s){const r=new Map,l=a=>{for(const h of a){if(h.nodeType!==1)continue;const y=h;if(y.localName==="label"||y.childElementCount>0&&y.querySelector("label"))return!0}return!1},d=new n(a=>{let h=!1,y;for(const u of a)if(u.type==="attributes")if(u.attributeName==="for"){if(u.target.localName==="label"){h=!0;break}}else r.has(u.target)&&(y??=new Set).add(u.target);else if(u.target.localName==="label"||l(u.addedNodes)||l(u.removedNodes)){h=!0;break}if(h)for(const[u,w]of[...r])r.has(u)&&w();else if(y)for(const u of y)r.get(u)?.()});d.observe(o,{subtree:!0,childList:!0,attributes:!0,attributeFilter:["id","for"]}),s={listeners:r,observer:d},we.set(o,s)}return s.listeners.set(e,t),()=>{s.listeners.delete(e),s.listeners.size||(s.observer.disconnect(),we.get(o)===s&&we.delete(o))}}class rn{host;control;options;connected=!1;stop;binding;listeners=new Map;timers=new Map;constructor(e,t,i={}){this.host=e,this.control=t,this.options=i,e.addController(this)}hostConnected(){this.connected=!0,this.stop?.(),this.stop=on(ri(this.host),this.host,()=>this.sync()),this.control()&&this.sync()}hostUpdated(){this.sync()}hostDisconnected(){this.connected=!1,this.stop?.(),this.stop=void 0;for(const[e,t]of this.listeners)e.removeEventListener("click",t);this.listeners.clear();for(const[e,t]of this.timers)t.clearTimeout(e);this.timers.clear(),this.release()}owns(){if(!this.binding)return!1;const{input:e,labels:t}=this.binding,i=new Set;for(let r=e.getRootNode();r;r="host"in r?r.host.getRootNode():void 0)i.add(r);const n=t.filter(r=>i.has(r.getRootNode())),s=e.ariaLabelledByElements??[];return e.getAttribute("aria-labelledby")===""&&s.length===n.length&&s.every((r,l)=>r===n[l])}release(){this.owns()&&(this.binding.input.ariaLabelledByElements=null,this.options.labelledBy?this.binding.input.setAttribute("aria-labelledby",this.options.labelledBy):this.binding.input.removeAttribute("aria-labelledby")),this.binding=void 0}sync(){if(!this.connected||!this.host.isConnected)return;const e=this.control(),t=this.host.labels,i=e?.labels;if(!t?.length&&!i?.length&&!this.listeners.size&&!this.binding)return;const n=t?.length?Array.from(t).filter(m=>m.nodeType===1&&m.control===this.host):[],s=i?.length?Array.from(i):[],r=e?.getRootNode(),l=[...new Set([...n,...s.filter(m=>m.getRootNode()!==r)])],a=this.host.shadowRoot?.referenceTarget===e?.id&&l.every(m=>s.includes(m))?[]:l;for(const[m,I]of this.listeners)a.includes(m)||(m.removeEventListener("click",I),this.listeners.delete(m));for(const m of a)if(!this.listeners.has(m)){const I=D=>{const U=D.composedPath();if(U.includes(this.host)||U.slice(0,U.indexOf(m)).some(R=>R instanceof this.host.ownerDocument.defaultView.Element&&R.matches('a[href],button,input,select,textarea,summary,[contenteditable]:not([contenteditable="false"])')))return;const $=this.host.ownerDocument.defaultView,x=this.control();if(!$)return;const O=$.setTimeout(()=>{this.timers.delete(O),!D.defaultPrevented&&this.connected&&this.host.isConnected&&m.control===this.host&&x===this.control()&&x&&!x.disabled&&(x.focus(),this.options.activation==="click"&&x.click())});this.timers.set(O,$)};this.listeners.set(m,I),m.addEventListener("click",I)}this.binding&&(this.binding.input!==e||!this.owns())&&this.release();const h=this.options.labelledBy?l:a;if(!e||!h.length||e.hasAttribute("aria-label")){this.release();return}if(!this.binding&&e.hasAttribute("aria-labelledby")&&e.getAttribute("aria-labelledby")!==this.options.labelledBy||!("ariaLabelledByElements"in e))return;const y=this.options.labelledBy?this.options.labelledBy.split(/\s+/).map(m=>e.getRootNode().getElementById(m)).filter(m=>m!==null):Array.from(e.labels??[]),u=[...new Set([...h,...y])],w=e.ariaLabelledByElements??[];(u.length!==w.length||u.some((m,I)=>m!==w[I]))&&(e.ariaLabelledByElements=u),this.binding={input:e,labels:u}}}function an(o,e="description"){return N`<div id="description" part=${e} class="en-description"><slot name="description"><span class="en-description-fallback">${o||Q}</span></slot></div>`}function ln(o=""){const e=new oe.State(Object.freeze({value:o,draft:o,isComposing:!1,dirty:!1,revision:0,deferredAuthorWrite:!1})),t=n=>{const s=e.get(),r={...s,...n};return r.value===s.value&&r.draft===s.draft&&r.isComposing===s.isComposing&&r.deferredAuthorWrite===s.deferredAuthorWrite?!1:(e.set(Object.freeze({...r,dirty:r.value!==r.draft,revision:s.revision+1})),!0)},i=n=>e.get().isComposing?t({value:n,deferredAuthorWrite:!0}):t({value:n,draft:n,deferredAuthorWrite:!1});return{value:new oe.Computed(()=>e.get().value),draft:new oe.Computed(()=>e.get().draft),isComposing:new oe.Computed(()=>e.get().isComposing),hasDeferredValue:new oe.Computed(()=>e.get().deferredAuthorWrite),view:new oe.Computed(()=>{const{deferredAuthorWrite:n,...s}=e.get();return Object.freeze(s)}),setValue:i,stageValue:n=>t({value:n}),setDraft:n=>t({draft:n}),startComposition:()=>t({isComposing:!0}),endComposition:n=>{const s=e.get();return t({draft:s.deferredAuthorWrite?s.value:n??s.draft,isComposing:!1,deferredAuthorWrite:!1})},acceptDraft:()=>e.get().isComposing?!1:i(e.get().draft),reset:()=>i(o)}}class cn{#t;#e;#i;#n=0;#r=!1;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}get snapshot(){return this.#e()}hostConnected(){if(this.#r)return;this.#i?.();const e=++this.#n;this.#i=Ht(this.#e,()=>{!this.#r&&e===this.#n&&this.#t.requestUpdate()}),this.#t.requestUpdate()}hostDisconnected(){++this.#n,this.#i?.(),this.#i=void 0}dispose(){this.#r=!0,this.hostDisconnected(),this.#t.removeController(this)}}const dn=["badInput","customError","patternMismatch","rangeOverflow","rangeUnderflow","stepMismatch","tooLong","tooShort","typeMismatch","valueMissing"];class hn{#t;#e;#i=!1;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}get disabled(){return this.#i||(this.#e.disabled?.()??!1)}hostUpdated(){this.sync()}sync(){const{internals:e}=this.#e;if(typeof e.setFormValue!="function")return;const t=this.disabled?null:this.#e.value();e.setFormValue(t,this.#e.state?this.#e.state():t);const i=this.#e.control?.()??null;if(i&&(i.disabled=this.disabled),typeof e.setValidity!="function")return;if(this.disabled){e.setValidity({});return}const n=this.#e.validate?.();if(n){const s=Object.values(n.flags).some(Boolean);if(s&&!n.message)throw new TypeError("Invalid form state requires a localized validation message.");e.setValidity(n.flags,s?n.message:"",n.anchor)}else if(i){const s={};for(const r of dn)i.validity[r]&&(s[r]=!0);e.setValidity(s,i.validationMessage,i)}else e.setValidity({})}formDisabled(e){this.#i=e,this.sync(),this.#t.requestUpdate()}formReset(){this.#e.onReset(),this.sync(),this.#t.requestUpdate()}formStateRestore(e,t){this.#e.onRestore?.(e,t),this.sync(),this.#t.requestUpdate()}}class pe extends Ve{static formAssociated=!0;static shadowRootOptions={...Ve.shadowRootOptions,referenceTarget:"control"};fieldLabels=new rn(this,()=>this.controlNode);valueDefaults=new sn(this,"value",e=>e??"",e=>String(e),e=>{this.value=e});get defaultValue(){return this.valueDefaults.value}set defaultValue(e){this.valueDefaults.value=String(e??"")}attributeChangedCallback(e,t,i){if(e==="value"){this.valueDefaults.attributeChanged();return}super.attributeChangedCallback(e,t,i)}static styles=[Nt,tn,Qi,p`:host { display: block; }`];static properties={label:{type:String},description:{type:String},validationText:{attribute:"validation-text"},error:{type:String,noAccessor:!0},value:{type:String,noAccessor:!0,attribute:!1},defaultValue:{attribute:"value",noAccessor:!0},name:{type:String,reflect:!0},disabled:{type:Boolean,reflect:!0},required:{type:Boolean,reflect:!0},placeholder:{type:String}};applicationError="";get error(){return this.applicationError}set error(e){const t=this.applicationError;this.applicationError=String(e??""),this.syncForm(),this.requestUpdate("error",t)}model=ln();signal=new cn(this,()=>this.model.view.get());internals;formAdapter;authorRevision=0;showNativeError=!1;nativeErrorMessage="";constructor(){super(),this.label="",this.description="",this.error="",this.validationText="",this.name="",this.disabled=!1,this.required=!1,this.placeholder="",this.internals=typeof this.attachInternals=="function"?this.attachInternals():void 0,this.internals&&(this.formAdapter=new hn(this,{internals:this.internals,control:()=>this.controlNode,value:()=>this.submissionValue,state:()=>this.submissionState,disabled:()=>this.disabled,validate:()=>this.validateAcceptedValue(),onReset:()=>{this.showNativeError=!1,this.valueDefaults.reset()},onRestore:e=>{typeof e=="string"&&(this.value=e)}})),this.addEventListener("en-input",()=>this.valueDefaults.markDirty(),{capture:!0}),this.addEventListener("invalid",()=>{this.showNativeError=!0,this.requestUpdate()})}get value(){return this.model.value.get()}set value(e){this.valueDefaults.markDirty();const t=this.value;this.authorRevision++,this.model.setValue(String(e??"")),this.reconcile(),this.syncForm(),this.requestUpdate("value",t)}get form(){return this.internals?.form??null}get labels(){return this.internals?.labels}get validity(){return this.internals?.validity??this.controlNode?.validity}get validationMessage(){return this.internals?.validationMessage??""}get willValidate(){return this.internals?.willValidate??!1}focus(e){this.controlNode?.focus(e)}blur(){this.controlNode?.blur()}checkValidity(){return this.syncForm(),this.internals?.checkValidity?.()??this.controlNode?.checkValidity()??!0}reportValidity(){return this.syncForm(),this.internals?.reportValidity?.()??this.controlNode?.reportValidity()??!0}formResetCallback(){this.formAdapter?.formReset()}formDisabledCallback(e){this.formAdapter?.formDisabled(e)}formStateRestoreCallback(e,t){this.formAdapter?.formStateRestore(e,t)}get submissionValue(){return this.value}get submissionState(){return this.value}get isDisabled(){return this.formAdapter?.disabled??this.disabled}get defaultControlValue(){return this.hasUpdated?this.defaultValue:this.value}get controlNode(){return this.shadowRoot?.querySelector("#control")??null}get describedBy(){return this.visibleError?"description error":"description"}get visibleError(){return this.error||(this.showNativeError?this.nativeErrorMessage:"")}get controlAriaInvalid(){return this.visibleError?"true":Q}renderControlFrame(){return N`<div class="en-field-focus-frame" part="focus-frame">${this.renderControl()}</div>`}get valueRevision(){return this.authorRevision}canCommitValue(e){return!0}stageValue(e){const t=this.value;this.model.stageValue(e),this.syncForm(),this.requestUpdate("value",t)}requestValue(e,t){if(this.isDisabled)return;this.valueDefaults.markDirty();const i=this.isConnected;ai(this,{previous:this.value,proposed:e,reason:t,getRevision:()=>this.authorRevision,canCommit:n=>!this.isDisabled&&(!i||this.isConnected)&&this.canCommitValue(n),stage:n=>this.stageValue(n),rollback:n=>this.stageValue(n),commit:n=>{this.model.setValue(n),this.reconcile(),this.syncForm(),this.requestUpdate()}})}updated(e){super.updated(e);const t=this.controlNode;t&&"defaultValue"in t&&t.defaultValue!==this.defaultValue&&(t.value=t.value,t.defaultValue=this.defaultValue),this.reconcile(),this.syncForm()}syncForm(){const e=this.nativeErrorMessage;this.formAdapter?.sync(),this.nativeErrorMessage=this.validationMessage,this.showNativeError&&e!==this.nativeErrorMessage&&this.requestUpdate()}validateAcceptedValue(){const e=this.controlNode;if(!e)return{flags:this.error?{customError:!0}:{},message:this.error};const t=e.value===this.value?e:e.cloneNode(!0);t!==e&&(t.value=this.value),t.setCustomValidity(this.error);const i=t.validity;return{flags:{badInput:i.badInput,customError:i.customError,patternMismatch:i.patternMismatch,rangeOverflow:i.rangeOverflow,rangeUnderflow:i.rangeUnderflow,stepMismatch:i.stepMismatch,tooLong:i.tooLong,tooShort:i.tooShort,typeMismatch:i.typeMismatch,valueMissing:i.valueMissing},message:i.valid?"":this.error||this.validationText||t.validationMessage,anchor:e}}descriptionPart="description";errorPart="error";render(){return N`<div class="en-field" part="field" data-invalid=${this.visibleError?"":Q}>
      <label class="en-label" part="label" for="control"><slot name="label">${this.label}</slot></label>
      ${this.renderControlFrame()}
      ${an(this.description,this.descriptionPart)}
      ${this.visibleError?N`<div class="en-error" part=${this.errorPart} id="error">${this.visibleError}</div>`:Q}
    </div>`}}class un extends pe{static styles=[...pe.styles,en];static properties={...pe.properties,items:{attribute:!1}};childOptions=new Ki(this,"select");hydrationChoice=this.captureHydrationChoice();hydrationRevision=0;constructor(){super(),this.items=[]}connectedCallback(){this.hydrationRevision=this.valueRevision,super.connectedCallback()}captureHydrationChoice(){const e=this.shadowRoot?.querySelector("#control");if(!(!e||!this.hasAttribute(qe)))return{value:e.value,baseline:[...e.options].find(t=>t.defaultSelected)?.value??[...e.options].find(t=>!t.disabled)?.value??""}}get effectiveItems(){return this.childOptions.view.active?this.childOptions.view.items:this.items}currentItems(){const e=this.childOptions.current();return e.active?e.items:this.items}get visibleError(){return this.childOptions?.view.error||super.visibleError}get submissionValue(){return this.value===""&&this.placeholder?"":this.currentItems().some(e=>e.value===this.value&&!e.disabled&&!e.hidden)?this.value:null}canCommitValue(e){return!this.isDisabled&&(e===""&&!!this.placeholder||this.currentItems().some(t=>t.value===e&&!t.disabled&&!t.hidden))}validateAcceptedValue(){const e=super.validateAcceptedValue(),t=this.childOptions?.current().error;if(t)return{...e,flags:{...e.flags,customError:!0},message:t};if(this.required&&this.submissionValue===null){const i=this.controlNode?.cloneNode(!0);return i&&(i.selectedIndex=-1,i.setCustomValidity("")),{...e,flags:{...e.flags,valueMissing:!0},message:this.error||i?.validationMessage||"Please select an option."}}return e}willUpdate(e){super.willUpdate(e);const t=this.hydrationChoice;t&&(this.hydrationChoice=void 0,this.valueRevision===this.hydrationRevision&&this.value===this.childOptions.initialValue&&t.value!==t.baseline&&this.requestValue(t.value,"hydrate"))}reconcile(){const e=this.controlNode;if(this.hydrationChoice&&!this.hasUpdated)return;const t=this.model.draft.get();e&&e.value!==t&&(e.value=t)}onInput(e){const t=e.target.value;this.model.setDraft(t),Lt(this,{value:t,isComposing:!1,inputType:"insertReplacementText"})}onChange(e){const t=e.target.value;this.model.setDraft(t),this.requestValue(t,"change"),this.model.setValue(this.value),this.reconcile(),this.syncForm()}renderControl(){const e=this.effectiveItems,t=s=>Wt(s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")),i=!this.hasUpdated&&this.childOptions.initialValue!==void 0?this.childOptions.initialValue:this.defaultControlValue,n=!this.placeholder&&e.length>0&&!e.some(s=>s.value===i);return N`<select id="control" class="en-select" part=${this.visibleError?"control control-invalid":"control"} name=${this.name}
      ?disabled=${this.isDisabled} ?required=${this.required}
      aria-describedby=${this.describedBy} aria-invalid=${this.controlAriaInvalid}
      @input=${this.onInput} @change=${this.onChange}>
      <button type="button" part="selected-button"><selectedcontent part="selected-content"></selectedcontent></button>
      ${this.placeholder?tt`<option part="option" value="" ?selected=${i===""}>${t(this.placeholder)}</option>`:n?N`<option value="" selected disabled hidden></option>`:Q}
      ${Kt(e,s=>s.key??s.value,s=>tt`<option part="option" value=${s.value} ?selected=${s.value===i}
        ?disabled=${s.disabled} ?hidden=${s.hidden}>${t(s.label||"")}</option>`)}
    </select>`}}class pn extends At{staticStyles=new li(this);static properties={value:{noAccessor:!0,reflect:!0,useDefault:!0},disabled:{type:Boolean,noAccessor:!0,reflect:!0,useDefault:!0},label:{type:String,noAccessor:!0,reflect:!0,useDefault:!0}};#t="";get value(){return this.#t}set value(e){const t=this.#t;this.#t=String(e??""),this.getAttribute("value")!==this.#t&&this.setAttribute("value",this.#t);const i=this.getAttribute("value")!==this.#t?Object.assign(Object.create(this.constructor.getPropertyOptions("value")),{hasChanged:()=>!0}):void 0;this.requestUpdate("value",t,i)}#e=!1;get disabled(){return this.#e}set disabled(e){const t=this.#e;this.#e=!!e,this.hasAttribute("disabled")!==this.#e&&this.toggleAttribute("disabled",this.#e),this.requestUpdate("disabled",t)}#i="";get label(){return this.#i}set label(e){const t=this.#i;this.#i=String(e??""),this.getAttribute("label")!==this.#i&&this.setAttribute("label",this.#i),this.requestUpdate("label",t)}}class fn extends pn{render(){return Q}}const mn={tagName:"en-select-option",elementClass:fn},bn={tagName:"en-select",elementClass:un,dependencies:[mn]};We(customElements,bn);class gn{#t;#e;#i=null;#n;#r=!1;#s;#a=new WeakSet;constructor(e,t){this.#t=e,this.#e=t,e.addController(this)}hostConnected(){this.#r=!0}hostUpdated(){this.#l(),this.sync()}hostDisconnected(){this.#r=!1,this.#c(),this.#n?.abort(),this.#n=void 0,this.#i=null}sync(){const e=this.#i;if(!e||this.#e.model.isComposing.get())return;const t=this.#e.model.draft.get();e.value!==t&&(this.#s=void 0,e.value=t)}#o(e,t,i){const n=this.#e.model.view.get().revision,s=Object.freeze({value:e,isComposing:t,inputType:i});return this.#e.dispatchInput!==!1&&Lt(this.#t,s),this.#e.onInput?.(s),this.#e.model.view.get().revision===n}#l(){if(!this.#r)return;const e=this.#e.control();if(e===this.#i||(this.#c(),this.#n?.abort(),this.#i=e,!e))return;const t=e.ownerDocument.defaultView?.AbortController??globalThis.AbortController;this.#n=new t;const i={signal:this.#n.signal},n=this.#e.model;if(e.addEventListener("compositionstart",()=>{this.#s=void 0,n.startComposition(),n.setDraft(e.value),this.#t.requestUpdate()},i),e.addEventListener("compositionend",()=>{const s=e.value,r=n.hasDeferredValue.get();n.endComposition(s),this.#s=s,this.#o(s,!1,"insertCompositionText")&&!r&&s!==n.value.get()&&this.#e.onCommit?.(s,"compositionend"),this.sync(),this.#t.requestUpdate()},i),e.addEventListener("input",s=>{const r=s;r.isComposing&&!n.isComposing.get()&&n.startComposition();const l=e.value;n.setDraft(l);const d=n.isComposing.get(),a=this.#o(l,d,r.inputType??""),h=!d&&l===this.#s;d||(this.#s=void 0),a&&!d&&!h&&l!==n.value.get()&&this.#e.onCommit?.(l,"input"),this.sync(),this.#t.requestUpdate()},i),e.addEventListener("change",()=>{n.isComposing.get()||(n.setDraft(e.value),e.value!==n.value.get()&&this.#e.onCommit?.(e.value,"change"),this.sync(),this.#t.requestUpdate())},i),!this.#a.has(e)&&(this.#a.add(e),(this.#e.adoptInitialValue?.(e)??e.value!==e.defaultValue)&&e.value!==n.draft.get())){const r=e.value;n.setDraft(r),this.#o(r,!1,"hydrate")&&r!==n.value.get()&&this.#e.onCommit?.(r,"hydrate")}}#c(){this.#e.model.isComposing.get()&&this.#e.model.endComposition(this.#i?.value),this.#s=void 0}}class Te extends pe{static properties={...pe.properties,readOnly:{type:Boolean,attribute:"readonly",reflect:!0},autocomplete:{type:String},inputMode:{type:String,attribute:"inputmode"}};editing=new gn(this,{model:this.model,control:()=>this.controlNode,onCommit:(e,t)=>{this.readOnly||this.requestValue(e,t)}});constructor(){super(),this.readOnly=!1,this.autocomplete="",this.inputMode=""}canCommitValue(e){return!this.readOnly&&super.canCommitValue(e)}reconcile(){this.editing?.sync()}select(){this.controlNode?.select()}}class vn extends Te{static properties={...Te.properties,adorned:{type:Boolean,reflect:!0},type:{type:String},minLength:{type:Number,attribute:"minlength"},maxLength:{type:Number,attribute:"maxlength"},pattern:{type:String}};static styles=[...Te.styles,nn];constructor(){super(),this.type="text",this.adorned=!1,this.minLength=void 0,this.maxLength=void 0,this.pattern=""}renderControlFrame(){return this.adorned?N`<div class="en-field-focus-frame en-adorned" part=${this.visibleError?"focus-frame focus-frame-invalid":"focus-frame"} ?data-invalid=${!!this.visibleError}><slot name="prefix"></slot>${this.renderControl()}<slot name="suffix"></slot><slot name="help-action"></slot></div>`:super.renderControlFrame()}renderControl(){const e=["text","email","password","url","tel"].includes(this.type)?this.type:"text";return N`<input id="control" class="en-input en-text-input" part=${this.visibleError?"control control-invalid":"control"}
      type=${e} name=${this.name} value=${this.defaultControlValue}
      placeholder=${this.placeholder||Q} autocomplete=${this.autocomplete||Q}
      inputmode=${this.inputMode||Q} minlength=${this.minLength??Q}
      maxlength=${this.maxLength??Q} pattern=${this.pattern||Q}
      ?disabled=${this.isDisabled} ?readonly=${this.readOnly} ?required=${this.required}
      aria-describedby=${this.describedBy} aria-invalid=${this.controlAriaInvalid}>`}}const yn={tagName:"en-text-field",elementClass:vn};We(customElements,yn);const It=Array.from({length:73},(o,e)=>{const t=24+e;return{midi:t,label:X(t)}}),Ie=class Ie extends At{constructor(){super(...arguments),this.state={kind:"idle",needsPrepare:!1},this.config={provider:"mock",baseUrl:_e,model:ke,styleText:"",staffRanges:new Map,strategy:ue},this.staves=[],this.evalCount=0,this.onsetWarning=null,this.nonLoopbackWarning=!1,this.settingsOpen=!1,this.adminOpen=!1,this.runs=[],this.activeRunId=null,this.currentPartId="score"}disconnectedCallback(){this.positioner?.dispose(),this.positioner=void 0,this.adminPositioner?.dispose(),this.adminPositioner=void 0,super.disconnectedCallback()}willUpdate(e){e.has("staves")&&(this.hidden=this.staves.length===0,this.hidden&&this.settingsOpen&&this.closePanel(),this.hidden&&this.adminOpen&&this.closeAdminPanel())}panelElement(){return this.shadowRoot?.querySelector("#road-settings-panel")??null}triggerElement(){return this.shadowRoot?.querySelector("#road-settings-trigger")??null}adminPanelElement(){return this.shadowRoot?.querySelector("#road-admin-panel")??null}ensurePositioner(e){return this.positioner||(this.positioner=Xe({panel:e,getBounds:t=>Ye(this.ownerDocument,t),allowUnanchored:!0})),this.positioner}ensureAdminPositioner(e){return this.adminPositioner||(this.adminPositioner=Xe({panel:e,getBounds:t=>Ye(this.ownerDocument,t),allowUnanchored:!0})),this.adminPositioner}openPanel(){this.settingsOpen=!0,this.requestUpdate(),this.updateComplete.then(()=>{const e=this.panelElement();if(e)try{typeof e.showPopover=="function"&&!e.matches(":popover-open")&&e.showPopover(),this.ensurePositioner(e).open(this.triggerElement())}catch{}})}closePanel(){const e=this.panelElement();if(this.settingsOpen=!1,this.positioner?.close(),e)try{typeof e.hidePopover=="function"&&e.matches(":popover-open")&&e.hidePopover()}catch{}this.requestUpdate()}openAdminPanel(){this.closePanel(),this.adminOpen=!0,this.requestUpdate(),this.updateComplete.then(()=>{const e=this.adminPanelElement();if(e)try{typeof e.showPopover=="function"&&!e.matches(":popover-open")&&e.showPopover(),this.ensureAdminPositioner(e).open(this.triggerElement())}catch{}})}closeAdminPanel(){const e=this.adminPanelElement();if(this.adminOpen=!1,this.adminPositioner?.close(),e)try{typeof e.hidePopover=="function"&&e.matches(":popover-open")&&e.hidePopover()}catch{}this.requestUpdate()}togglePanel(){this.settingsOpen?this.closePanel():this.openPanel()}onPanelToggle(e){const t=e;if(t.newState==="open"||t.newState==="closed")if(this.settingsOpen=t.newState==="open",this.settingsOpen){const i=this.panelElement();i&&this.ensurePositioner(i).open(this.triggerElement())}else this.positioner?.close()}onAdminPanelToggle(e){const t=e;if(t.newState==="open"||t.newState==="closed")if(this.adminOpen=t.newState==="open",this.adminOpen){const i=this.adminPanelElement();i&&this.ensureAdminPositioner(i).open(this.triggerElement())}else this.adminPositioner?.close()}emit(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}onProviderChange(e){const t=e.target.value==="ollama"?"ollama":"mock";this.emit("road-config-change",{provider:t})}onStrategyChange(e){const t=e.target.value,i=xe.find(s=>s.id===t),n=i?i.id:ue;this.emit("road-config-change",{strategy:n})}onBaseUrlChange(e){const t=e.target.value;this.emit("road-config-change",{baseUrl:t})}onStyleChange(e){const t=e.target.value.slice(0,Me);this.emit("road-config-change",{styleText:t})}onRangeChange(e,t,i){const n=Number(i.target.value),s=this.config.staffRanges.get(e)??Ue,r=t==="minMidi"?{minMidi:Math.min(n,s.maxMidi),maxMidi:s.maxMidi}:{minMidi:s.minMidi,maxMidi:Math.max(n,s.minMidi)},l=new Map(this.config.staffRanges);l.set(e,r),this.emit("road-config-change",{staffRanges:l})}render(){if(this.staves.length===0)return N``;const e=this.state,t=e.kind==="preparing",i=e.kind==="ready"||e.kind==="playing"||e.kind==="paused"||e.kind==="rendering",n=this.config.provider==="ollama",s=this.config.strategy??ue,r=je(s);return N`
      <div class="road-bar">
        ${e.kind==="preparing"?N`
            <en-button id="road-cancel" variant="secondary" @click=${()=>this.emit("road-cancel")}>Cancel</en-button>
            <span class="road-progress">
              <en-progress-bar label="Three Roads preparation progress" max=${Math.max(1,e.totalBatches)} value=${e.batchIndex}></en-progress-bar>
              <span>Bar ${e.measureNumber} · ${e.batchIndex}/${e.totalBatches}${e.attempt>1?` (retry ${e.attempt})`:""}</span>
            </span>
          `:i?N`<en-button id="road-restart" variant="secondary" @click=${()=>this.emit("road-restart")}>Restart</en-button>`:N`<en-button id="road-prepare" variant="primary" class="primary" @click=${()=>this.emit("road-prepare")}>Prepare</en-button>`}
        <en-button
          id="road-settings-trigger"
          variant="ghost"
          class="quiet"
          aria-expanded=${String(this.settingsOpen)}
          aria-controls="road-settings-panel"
          @click=${this.togglePanel}
        >More</en-button>
      </div>

      ${this.onsetWarning&&n&&!t?N`<en-alert class="notice" variant="warning" open>${this.onsetWarning}</en-alert>`:""}

      ${e.kind==="failed"?N`
          <en-alert class="error" variant="danger" announcement="assertive" open>
            <div class="error-body">
              <span>${e.message}</span>
              <div class="error-actions">
                ${e.cause==="infeasible"?N`<en-button id="road-adjust-range" variant="secondary" @click=${this.openPanel}>Adjust range</en-button>`:""}
                ${e.canSwitchToMock?N`<en-button id="road-use-mock" variant="secondary" @click=${()=>this.emit("road-use-mock")}>Use built-in realizer</en-button>`:""}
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
          <en-button id="road-settings-close" variant="ghost" class="quiet" aria-label="Hide Three Roads playback settings" @click=${this.closePanel}>Hide</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-provider" label="Realizer" .value=${this.config.provider} ?disabled=${t} @en-change=${this.onProviderChange}>
            <en-select-option value="mock">Built-in compliant realizer (offline)</en-select-option>
            <en-select-option value="ollama">Local Ollama (${this.config.model})</en-select-option>
          </en-select>
          ${n?N`
              <en-text-field id="road-base-url" type="url" label="Ollama Base URL" .value=${this.config.baseUrl} ?disabled=${t} placeholder=${_e} @en-change=${this.onBaseUrlChange}></en-text-field>
              <en-text-field id="road-style-text" type="text" label="Optional style note" maxlength=${Me} .value=${this.config.styleText} ?disabled=${t} placeholder="e.g. lyrical tango, angular" @en-change=${this.onStyleChange}></en-text-field>
              ${this.nonLoopbackWarning?N`<en-alert class="notice" variant="warning" open style="margin:0">This Base URL points to a non-local host. Clicking Prepare sends score context to that server.</en-alert>`:""}
            `:""}
          <h3 class="section-heading">Practical range per staff</h3>
          <div class="staff-ranges">
            ${this.staves.map(l=>{const d=this.config.staffRanges.get(l.id)??Ue;return N`
                <div class="staff-range-row">
                  <strong>${l.label}</strong>
                  <en-select label="Lowest" aria-label=${`${l.label} lowest pitch`} .value=${String(d.minMidi)} ?disabled=${t} @en-change=${a=>this.onRangeChange(l.id,"minMidi",a)}>
                    ${It.map(a=>N`<en-select-option value=${String(a.midi)}>${a.label}</en-select-option>`)}
                  </en-select>
                  <en-select label="Highest" aria-label=${`${l.label} highest pitch`} .value=${String(d.maxMidi)} ?disabled=${t} @en-change=${a=>this.onRangeChange(l.id,"maxMidi",a)}>
                    ${It.map(a=>N`<en-select-option value=${String(a.midi)}>${a.label}</en-select-option>`)}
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
          <en-button id="road-admin-close" variant="ghost" class="quiet" aria-label="Hide Three Roads Realization Lab" @click=${this.closeAdminPanel}>Hide</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-strategy" label="System 1 strategy" .value=${s} ?disabled=${t} @en-change=${this.onStrategyChange}>
            ${xe.map(l=>N`<en-select-option value=${l.id}>${l.label}</en-select-option>`)}
          </en-select>
          <p class="help">${r.description}</p>
          <div class="admin-actions">
            <en-button id="road-admin-run" variant="secondary" ?disabled=${t} @click=${()=>this.emit("road-restart")}>
              ${t?"Preparing…":"Run selected strategy"}
            </en-button>
          </div>
          <h3 class="section-heading">Recorded runs (${this.runs.length})</h3>
          ${this.runs.length===0?N`<p class="help">Prepare playback with one or more strategies to compare latency, request counts, and musical quality side by side.</p>`:N`
              <div id="road-runs-list" class="runs-list">
                ${this.runs.map(l=>{const d=l.metrics,a=l.id===this.activeRunId,h=l.partId==="score"||l.partId===this.currentPartId,y=je(d.strategy).shortLabel;return N`
                    <div class="run-card" data-run-id=${l.id} data-active=${String(a)}>
                      <div class="run-card-header">
                        <div class="run-card-title">
                          <strong>${y}</strong>
                          <span class="run-badge">${d.provider==="ollama"?d.model:"mock"}</span>
                          <span class="run-badge">${l.partLabel}</span>
                          ${a?N`<span class="run-badge">Active</span>`:""}
                        </div>
                        <en-button
                          variant="secondary"
                          ?disabled=${a||t||!h}
                          title=${h?"Load this realization into Listen for A/B playback":`Recorded for ${l.partLabel}; switch to that part to load`}
                          @click=${()=>this.emit("road-load-run",{runId:l.id})}
                        >${a?"Loaded":"Load"}</en-button>
                      </div>
                      <div class="run-metrics">
                        <div>Total<strong>${d.totalDurationMs} ms</strong></div>
                        <div>Bar 1 ready<strong>${d.firstMeasureReadyMs} ms</strong></div>
                        <div>Requests<strong>${d.requestCount} (${d.questionCount} q)</strong></div>
                        <div>Avg req<strong>${d.avgRequestMs} ms</strong></div>
                        <div>Avg payload<strong>${(d.avgPayloadBytes/1024).toFixed(1)} KB</strong></div>
                        <div>Retries / Clamps<strong>${d.retryCount} / ${d.clampedCount}</strong></div>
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
    `}};Ie.properties={state:{attribute:!1},config:{attribute:!1},staves:{attribute:!1},evalCount:{type:Number},onsetWarning:{attribute:!1},nonLoopbackWarning:{type:Boolean},settingsOpen:{type:Boolean},adminOpen:{type:Boolean},runs:{attribute:!1},activeRunId:{attribute:!1},currentPartId:{type:String}},Ie.styles=p`
    :host { display: block; margin-top: 8px; }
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
  `;let Ke=Ie;customElements.get("music-road-listen-controls")||customElements.define("music-road-listen-controls",Ke);const wn=20,Et=o=>`${Math.floor(o/60)}:${String(Math.floor(o%60)).padStart(2,"0")}`;function De(o,e){const t=URL.createObjectURL(o),i=document.createElement("a");i.href=t,i.download=e,document.body.append(i),i.click(),i.remove(),setTimeout(()=>URL.revokeObjectURL(t),3e4)}class On{constructor(e){this.abort=new AbortController,this.evalRecorder=new Li,this.state={kind:"idle",needsPrepare:!1},this.config={provider:"mock",baseUrl:_e,model:ke,styleText:"",staffRanges:new Map,strategy:ue},this.roadStaves=[],this.runs=[],this.sourceScoreKey="",this.generation=0,this.runSeq=0,this.action=0,this.realizationKey="",this.audioKey="",this.documentId="",this.offset=0,this.started=0,this.frame=0,this.disposed=!1,this.highlighted="",this.lastAnnouncedMeasure="",this.onsetWarning=null,this.nonLoopbackWarning=!1,this.tick=()=>{this.updatePosition(),this.source&&(this.frame=requestAnimationFrame(this.tick))},this.options=e;const t=(n,s,r)=>e.control(n).addEventListener(s,r,{signal:this.abort.signal});t("listen-play","click",()=>{this.source?this.pause():this.play()}),t("listen-stop","click",()=>this.stop()),t("listen-download","click",()=>{this.download()}),t("listen-tempo","change",()=>{this.tempo=e.control("listen-tempo").valueAsNumber,this.audioKey="",this.refresh()}),t("listen-score-tempo","click",()=>{this.tempo=void 0,this.audioKey="",this.refresh()});const i=this.roadControls();i&&(i.addEventListener("road-prepare",()=>{this.startRoadPrepare()},{signal:this.abort.signal}),i.addEventListener("road-cancel",()=>this.cancelRoadPrepare(),{signal:this.abort.signal}),i.addEventListener("road-restart",()=>{this.stop(),this.startRoadPrepare(!0)},{signal:this.abort.signal}),i.addEventListener("road-use-mock",()=>{this.config={...this.config,provider:"mock"},this.realizationKey="",this.refresh(),this.startRoadPrepare(!0)},{signal:this.abort.signal}),i.addEventListener("road-config-change",n=>{const s=n.detail;this.config={...this.config,...s},this.updateNonLoopbackWarning(),this.realizationKey="",this.refresh()},{signal:this.abort.signal}),i.addEventListener("road-download-evals",()=>this.downloadEvals(),{signal:this.abort.signal}),i.addEventListener("road-load-run",n=>{const s=n.detail?.runId;s&&this.loadRecordedRun(s)},{signal:this.abort.signal}),i.addEventListener("road-export-comparison",()=>this.exportComparison(),{signal:this.abort.signal}),i.addEventListener("road-clear-runs",()=>{this.runs=[],this.syncRoadControls()},{signal:this.abort.signal})),window.addEventListener("pagehide",()=>{this.cancelRoadPrepare(!0),this.stop()},{signal:this.abort.signal})}roadControls(){try{return this.options.control("listen-road-controls")??null}catch{return null}}updateNonLoopbackWarning(){if(this.config.provider!=="ollama"){this.nonLoopbackWarning=!1;return}try{this.nonLoopbackWarning=!Bt(this.config.baseUrl).isLoopback}catch{this.nonLoopbackWarning=!1}}serializeRealizationKey(e){const t=[...this.config.staffRanges.entries()].sort(([i],[n])=>i.localeCompare(n));return JSON.stringify([e.project.id,e.project.sourceHtml,e.project.pendingSource,e.project.parts,e.project.instructionScopes,e.partId,e.hasDrafts,this.config.provider,this.config.baseUrl,this.config.model,this.config.styleText,this.config.strategy??ue,t])}refresh(){const e=this.options.snapshot();if(!e.active){this.cancelRoadPrepare(!0),this.stop();return}e.project.id!==this.documentId&&(this.documentId=e.project.id,this.tempo=void 0,this.config={...this.config,staffRanges:new Map},this.runs=[]);const t=`${e.project.id}::${e.project.sourceHtml}`;t!==this.sourceScoreKey&&(this.sourceScoreKey=t,this.runs=[]);const i=this.serializeRealizationKey(e),n=i!==this.realizationKey,s=JSON.stringify([this.realization?.id??"pitched",i,this.tempo]),r=s!==this.audioKey;if(!n&&!r){this.controls(),this.syncRoadControls();return}if(n){this.realizationKey=i,this.cancelRoadPrepare(!0),this.stop(),this.realization=void 0,this.currentScore=void 0,this.fullScore=void 0,this.roadStaves=[],this.onsetWarning=null,this.plan=void 0,this.buffer=void 0,this.pending=void 0,this.generation++,this.options.control("listen-notices").textContent="";try{if(e.project.pendingSource!==null)throw new Error("Source has unapplied changes. Return to Write and Apply or Revert before listening.");if(e.hasDrafts)throw new Error("There are unapplied form edits. Return to Write and apply or discard them before listening.");const l=Ze(e.project,e.partId),d=l.diagnostics.find(a=>a.severity==="error");if(d)throw new Error(d.message);if(this.currentScore=l.score,e.partId==="score")this.fullScore=l.score;else try{const a=Ze(e.project,"score");this.fullScore=a.score}catch{this.fullScore=l.score}this.roadStaves=ki(l.score),xi(l.score)?(this.updateNonLoopbackWarning(),this.state={kind:"idle",needsPrepare:!0},this.audioKey=JSON.stringify(["unprepared",i,this.tempo]),this.checkOnsetWarning(l.score),this.status("Choose Prepare to realize Three Roads playback (score unchanged).")):(this.buildAudioPlan(l.score,void 0,[]),this.state={kind:"ready",realizationId:"pitched",isEphemeralRoad:!1},this.audioKey=JSON.stringify(["pitched",i,this.tempo]),this.status("Ready · current accepted music."))}catch(l){this.state={kind:"failed",message:l instanceof Error?l.message:String(l),cause:"preflight",canSwitchToMock:!1},this.fail(l)}this.controls(),this.syncRoadControls(),this.updatePosition();return}if(this.audioKey=s,this.generation++,this.stop(),this.buffer=void 0,this.pending=void 0,this.currentScore)try{this.roadStaves.length>0?this.realization&&(this.buildAudioPlan(this.currentScore,this.realization.overlay,this.realization.notices),this.state={kind:"ready",realizationId:this.realization.id,isEphemeralRoad:!0},this.status("Ready · ephemeral realization (score unchanged).")):(this.buildAudioPlan(this.currentScore,void 0,[]),this.state={kind:"ready",realizationId:"pitched",isEphemeralRoad:!1},this.status("Ready · current accepted music."))}catch(l){this.plan=void 0,this.fail(l)}this.controls(),this.syncRoadControls(),this.updatePosition()}checkOnsetWarning(e){try{const t=ct(e,this.config.staffRanges);this.onsetWarning=t.totalOnsets>Ri?`This score has ${t.totalOnsets} Three Roads onsets. Local Ollama preparation may take several minutes; select a single part for faster results.`:null}catch{this.onsetWarning=null}}buildAudioPlan(e,t,i){this.plan=mi(e,this.tempo,t,i),this.options.control("listen-tempo").value=String(Math.round(this.plan.startBpm*100)/100),this.options.control("listen-notices").textContent=this.plan.notices.join(" ")}async startRoadPrepare(e=!1){if(!e&&this.state.kind==="preparing")return;const t=this.options.snapshot();if(!t.active||!this.currentScore)return;e&&(this.cancelRoadPrepare(!0),this.realization=void 0,this.plan=void 0,this.buffer=void 0,this.pending=void 0);const i=`run-${++this.runSeq}`,n=new AbortController;this.prepareAbort=n,this.lastAnnouncedMeasure="";const s=this.currentScore;let r;try{r=ct(s,this.config.staffRanges,this.fullScore)}catch(d){if(this.prepareAbort!==n)return;this.prepareAbort=void 0;const a=d instanceof Tt,h=d instanceof Error?d.message:String(d);this.state={kind:"failed",message:h,cause:a?"infeasible":"preflight",measureNumber:a?d.measureNumber:void 0,canSwitchToMock:!1},this.status(h),this.controls(),this.syncRoadControls();return}let l;try{l=this.config.provider==="ollama"?new Vt({baseUrl:this.config.baseUrl,model:this.config.model,fetchImpl:this.options.fetchImpl}):new Ci}catch(d){if(this.prepareAbort!==n)return;this.prepareAbort=void 0;const a=d instanceof Error?d.message:String(d);this.state={kind:"failed",message:a,cause:"preflight",canSwitchToMock:this.config.provider==="ollama"},this.status(a),this.controls(),this.syncRoadControls();return}this.state={kind:"preparing",runId:i,batchIndex:0,totalBatches:r.totalOnsets,measureNumber:r.batches[0]?.measureNumber??"1",attempt:1},this.status(this.config.provider==="ollama"?"Connecting to local Ollama…":"Preparing Three Roads playback…"),this.controls(),this.syncRoadControls();try{const d=await Ui(r,this.config,l,{runId:i,signal:n.signal,evalRecorder:this.evalRecorder,onProgress:u=>{this.disposed||this.state.kind!=="preparing"||this.state.runId!==i||(this.state={kind:"preparing",runId:i,batchIndex:u.batchIndex,totalBatches:u.totalBatches,measureNumber:u.measureNumber,attempt:u.attempt},u.measureNumber!==this.lastAnnouncedMeasure&&(this.lastAnnouncedMeasure=u.measureNumber,this.status(`Preparing Three Roads… bar ${u.measureNumber}`)),this.syncRoadControls())}});if(this.disposed||this.state.kind!=="preparing"||this.state.runId!==i)return;this.prepareAbort=void 0;const a=`realization-${i}`,h=t.partId==="score"?"Full score":t.project.parts.find(u=>u.id===t.partId)?.label??t.partId,y={id:a,partId:t.partId,partLabel:h,metrics:d.metrics,overlay:d.overlay,notices:d.notices};this.runs=[y,...this.runs].slice(0,wn),this.realization={id:a,overlay:d.overlay,notices:d.notices},this.buildAudioPlan(s,d.overlay,d.notices),this.audioKey=JSON.stringify([a,this.realizationKey,this.tempo]),this.state={kind:"ready",realizationId:a,isEphemeralRoad:!0},this.status("Ready · ephemeral realization (score unchanged).")}catch(d){if(this.disposed||this.state.kind!=="preparing"||this.state.runId!==i)return;if(this.prepareAbort=void 0,n.signal.aborted||d instanceof DOMException&&d.name==="AbortError")this.state={kind:"idle",needsPrepare:!0},this.status("Preparation cancelled.");else{const a=d instanceof Error?d.message:String(d),h=d instanceof Y?d.causeKind:"preflight",y=d instanceof Y?d.measureNumber:void 0;this.state={kind:"failed",message:a,cause:h,measureNumber:y,canSwitchToMock:this.config.provider==="ollama"},this.status(a)}}this.controls(),this.syncRoadControls(),this.updatePosition()}cancelRoadPrepare(e=!1){if(this.prepareAbort){const t=this.prepareAbort;this.prepareAbort=void 0,t.abort(new DOMException("Preparation cancelled.","AbortError")),!e&&this.state.kind==="preparing"&&(this.state={kind:"idle",needsPrepare:!0},this.status("Preparation cancelled."),this.controls(),this.syncRoadControls())}}downloadEvals(){this.evalRecorder.count()!==0&&(De(new Blob([this.evalRecorder.toExportJson()],{type:"application/json"}),"three-roads-evals.json"),this.status(`Downloaded ${this.evalRecorder.count()} eval record(s).`))}loadRecordedRun(e){const t=this.runs.find(n=>n.id===e);if(!t||!this.currentScore)return;this.cancelRoadPrepare(!0),this.stop(),this.generation++,this.buffer=void 0,this.pending=void 0,this.realization={id:t.id,overlay:t.overlay,notices:t.notices},this.buildAudioPlan(this.currentScore,t.overlay,t.notices),this.audioKey=JSON.stringify([t.id,this.realizationKey,this.tempo]),this.state={kind:"ready",realizationId:t.id,isEphemeralRoad:!0};const i=je(t.metrics.strategy).shortLabel;this.status(`Loaded ${i} (${t.metrics.totalDurationMs} ms, ${t.metrics.requestCount} req) · press Play to compare.`),this.controls(),this.syncRoadControls(),this.updatePosition()}exportComparison(){if(this.runs.length===0)return;const e={schemaVersion:1,exportedAt:new Date().toISOString(),count:this.runs.length,runs:this.runs.map(t=>({id:t.id,partId:t.partId,partLabel:t.partLabel,metrics:t.metrics,pitches:Object.fromEntries(t.overlay)}))};De(new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),"three-roads-comparison.json"),this.status(`Downloaded ${this.runs.length} realization comparison run(s).`)}syncRoadControls(){const e=this.roadControls();e&&(e.state=this.state,e.config=this.config,e.staves=this.roadStaves,e.evalCount=this.evalRecorder.count(),e.onsetWarning=this.onsetWarning,e.nonLoopbackWarning=this.nonLoopbackWarning,e.runs=this.runs,e.activeRunId=this.realization?.id??null,e.currentPartId=this.options.snapshot().partId)}status(e){this.options.control("listen-status").textContent=e}fail(e){this.status(e instanceof Error?e.message:String(e))}controls(){const e=this.state.kind==="rendering",t=this.state.kind==="preparing",i=!!this.plan&&!e&&!t&&this.options.snapshot().active;Oe(this.options.control("listen-play"),!i),this.options.control("listen-play").textContent=this.source?"Pause":this.offset>0?"Resume":"Play",Oe(this.options.control("listen-stop"),!this.source&&this.offset===0&&!e),Oe(this.options.control("listen-download"),!i)}position(){return this.source&&this.context?Math.min(this.plan?.duration??0,this.offset+this.context.currentTime-this.started):this.offset}updatePosition(){const e=this.position();this.options.control("listen-time").textContent=`${Et(e)} / ${Et(this.plan?.duration??0)}`;const t=this.source||this.offset>0?this.plan?.cues.filter(n=>n.start<=e&&e<n.end).map(n=>n.id)??[]:[],i=t.join("|");i!==this.highlighted&&(this.highlighted=i,this.options.highlight(t))}async prepareAudio(){if(this.buffer)return this.buffer;if(!this.plan)return;const e=this.generation,t=this.realization?.id??"pitched",i=!!this.realization;this.state={kind:"rendering",realizationId:t},this.status("Preparing audio…"),this.controls(),this.syncRoadControls(),this.pending??=bi(this.plan);try{const n=await this.pending;return this.disposed||e!==this.generation||!this.options.snapshot().active?void 0:(this.buffer=n,this.state={kind:"ready",realizationId:t,isEphemeralRoad:i},this.status(i?"Ready · ephemeral realization (score unchanged).":"Ready · current accepted music."),n)}finally{e===this.generation&&(this.pending=void 0,this.state.kind==="rendering"&&(this.state={kind:"ready",realizationId:t,isEphemeralRoad:i}),this.controls(),this.syncRoadControls())}}async play(){if(this.refresh(),!this.plan||this.state.kind==="rendering"||this.state.kind==="preparing"||this.source)return;const e=++this.action;try{if(typeof AudioContext>"u")throw new Error("This browser does not support audio playback.");this.context??=new AudioContext,await this.context.resume();const t=await this.prepareAudio();if(!t||e!==this.action||!this.options.snapshot().active)return;if(this.context.state!=="running")throw new Error("Audio is suspended. Press Play again to resume audio in this browser.");this.offset>=this.plan.duration&&(this.offset=0);const i=this.context.createBufferSource();i.buffer=t,i.connect(this.context.destination),this.source=i,this.started=this.context.currentTime;const n=this.realization?.id??"pitched",s=!!this.realization;this.state={kind:"playing",realizationId:n,isEphemeralRoad:s},i.onended=()=>{this.source===i&&(i.disconnect(),this.source=void 0,this.offset=0,cancelAnimationFrame(this.frame),this.state={kind:"ready",realizationId:n,isEphemeralRoad:s},this.updatePosition(),this.controls(),this.syncRoadControls(),this.status("Finished."))},i.start(0,this.offset),this.controls(),this.syncRoadControls(),this.status("Playing."),this.tick()}catch(t){e===this.action&&!this.disposed&&(this.fail(t),this.controls(),this.syncRoadControls())}}disconnect(){const e=this.source;this.source=void 0,e&&(e.onended=null,e.stop(),e.disconnect()),cancelAnimationFrame(this.frame)}pause(){this.offset=this.position(),this.action++,this.disconnect();const e=this.realization?.id??"pitched";this.state={kind:"paused",realizationId:e,isEphemeralRoad:!!this.realization},this.updatePosition(),this.controls(),this.syncRoadControls(),this.status("Paused.")}stop(){this.action++,this.disconnect(),this.offset=0,this.plan&&(this.state.kind==="playing"||this.state.kind==="paused")&&(this.state={kind:"ready",realizationId:this.realization?.id??"pitched",isEphemeralRoad:!!this.realization}),this.updatePosition(),this.controls(),this.syncRoadControls(),this.plan&&this.state.kind!=="rendering"&&this.state.kind!=="preparing"&&this.status("Stopped.")}async download(){if(this.refresh(),!this.plan||this.state.kind==="rendering"||this.state.kind==="preparing")return;const e=this.generation;try{const t=await this.prepareAudio();if(!t||this.disposed||e!==this.generation||!this.options.snapshot().active)return;const{project:i,partId:n}=this.options.snapshot(),s=n==="score"?"":`-${i.parts.find(l=>l.id===n)?.label??"part"}`,r=`${i.metadata.title||"score"}${s}`.replace(/[^a-z0-9_-]+/gi,"-");De(new Blob([gi(t)],{type:"audio/wav"}),`${r}-${this.plan.startBpm}bpm.wav`),this.status("WAV download requested · same audio as this preview.")}catch(t){e===this.generation&&!this.disposed&&this.fail(t)}}dispose(){this.disposed=!0,this.generation++,this.cancelRoadPrepare(!0),this.stop(),this.abort.abort(),this.context?.close(),this.buffer=void 0,this.pending=void 0}}export{On as ListenController};
