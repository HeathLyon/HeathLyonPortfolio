// Shared gesture detector. Small wrist motions only; no position integration.
export const GESTURES=Object.freeze(['horizontal','vertical','diagonal','twist','thrust','shake','tilt-left','tilt-right','still']);
const finite=n=>typeof n==='number'&&Number.isFinite(n)?n:null;
const clamp=(n,max)=>finite(n)===null?null:Math.max(-max,Math.min(max,n));
const vec=(o,keys,max)=>keys.map(k=>clamp(o?.[k],max));
const norm=a=>Math.hypot(...a.map(v=>v??0));
const wrap=v=>((v+180)%360+360)%360-180;
export function normalizeSample(m){if(!m||typeof m!=='object')return null;const a=vec(m.acceleration,['x','y','z'],100),r=vec(m.rotationRate,['alpha','beta','gamma'],2000),o=vec(m.orientation,['alpha','beta','gamma'],360);return {a,r,o};}
export class GestureDetector {
 constructor(){this.threshold=100;this.cooldown=450;this.reset();}
 reset(){this.neutral=null;this.last=-Infinity;this.quietSince=null;this.armed=true;this.stillSent=false;this.tiltArmed=true;this.shakeHits=[];this.shakeArmed=true;}
 calibrate(sample){if(!sample)return false;this.reset();this.neutral=[...sample.o];return true;}
 process(sample,t=performance.now()){
  const {a,r,o}=sample,rotation=norm(r),accel=norm(a),roll=this.neutral?.[2]!=null&&o[2]!=null?wrap(o[2]-this.neutral[2]):null;
  const events=[];const emit=(gesture,strength)=>{if(t-this.last>=this.cooldown){this.last=t;events.push({gesture,strength:Math.round(strength)});return true;}return false;};
  if(rotation<this.threshold*.4&&accel<2.5){this.armed=true;if(this.quietSince===null)this.quietSince=t;if(!this.stillSent&&t-this.quietSince>=900&&r.some(v=>v!==null)&&a.some(v=>v!==null)){if(emit('still',0))this.stillSent=true;}}else{this.quietSince=null;this.stillSent=false;}
  if(accel>7&&this.shakeArmed){this.shakeArmed=false;this.shakeHits.push(t);}if(accel<3)this.shakeArmed=true;this.shakeHits=this.shakeHits.filter(x=>t-x<650);
  if(this.shakeHits.length>=3){if(emit('shake',accel))this.shakeHits=[];}
  if(this.armed&&rotation>=this.threshold){const [z,x,y]=r.map(v=>Math.abs(v??0));const gesture=z>Math.max(x,y)*1.3?'twist':Math.min(x,y)>Math.max(x,y)*.55?'diagonal':x>=y?'vertical':'horizontal';if(emit(gesture,rotation))this.armed=false;}
  else if(this.armed&&rotation<this.threshold*.6&&Math.abs(a[2]??0)>6){if(emit('thrust',Math.abs(a[2])))this.armed=false;}
  if(roll!==null){if(Math.abs(roll)<12)this.tiltArmed=true;if(this.tiltArmed&&Math.abs(roll)>30&&rotation<this.threshold*.5){if(emit(roll<0?'tilt-left':'tilt-right',Math.abs(roll)))this.tiltArmed=false;}}
  return events;
 }
}
export class MotionInput {
 constructor({onSample=()=>{},onGesture=()=>{},onStatus=()=>{}}={}){Object.assign(this,{onSample,onGesture,onStatus});this.detector=new GestureDetector();this.orientation={};this.active=false;this.lastSample=null;this.lastTime=-Infinity;this.rate=0;this.windowStart=0;this.count=0;this.epoch=0;this.motion=e=>this.read(e);this.orient=e=>{this.orientation={alpha:e.alpha,beta:e.beta,gamma:e.gamma};};}
 async enable(){if(this.active)return true;const epoch=++this.epoch;try{if(!globalThis.isSecureContext)throw Error('Motion requires HTTPS (or localhost).');if(!globalThis.DeviceMotionEvent)throw Error('Motion sensors are not available in this browser.');const M=globalThis.DeviceMotionEvent,O=globalThis.DeviceOrientationEvent;const requests=[];if(typeof M.requestPermission==='function')requests.push(M.requestPermission());if(typeof O?.requestPermission==='function')requests.push(O.requestPermission());if((await Promise.all(requests)).some(x=>x!=='granted'))throw Error('Motion permission was denied.');if(epoch!==this.epoch)return false;this.active=true;this.lastSample=null;this.lastTime=-Infinity;this.orientation={};this.rate=0;this.count=0;this.windowStart=performance.now();this.detector.reset();window.addEventListener('devicemotion',this.motion);window.addEventListener('deviceorientation',this.orient);this.onStatus('Waiting for sensor samples…');return true;}catch(e){if(epoch===this.epoch)this.onStatus(e.message);return false;}}
 read(e){if(!this.active)return;const t=performance.now();this.count++;if(t-this.windowStart>=1000){this.rate=this.count*1000/(t-this.windowStart);this.count=0;this.windowStart=t;}if(t-this.lastTime<30)return;this.lastTime=t;const s=normalizeSample({acceleration:e.acceleration,rotationRate:e.rotationRate,orientation:this.orientation});if(!s.a.some(v=>v!==null)&&!s.r.some(v=>v!==null)&&!s.o.some(v=>v!==null))return;this.lastSample=s;this.onSample(s,this.rate);for(const g of this.detector.process(s,t))this.onGesture(g);}
 calibrate(){if(!this.lastSample||!this.detector.calibrate(this.lastSample)){this.onStatus('No samples yet. Enable sensors and hold still.');return false;}this.onStatus('Calibrated. Use small wrist gestures.');return true;}
 stop(){this.epoch++;this.active=false;globalThis.window?.removeEventListener('devicemotion',this.motion);globalThis.window?.removeEventListener('deviceorientation',this.orient);this.detector.reset();this.lastSample=null;}
}
