// Data-only, bounded SDK interpreter. No eval, network, DOM or dynamic imports.
export const COMMANDS = Object.freeze(['set','add','random','score','goto','end','spawn','move','velocity','despawn','if','message']);
export const KEY=/^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/;
export const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export const safeKey=v=>typeof v==='string'&&KEY.test(v)&&!['constructor','prototype','__proto__'].includes(v);
export function value(v,ctx){
 if(isRecord(v)&&Object.keys(v).length===1&&typeof v.ref==='string'){
  const [scope,key,prop,...rest]=v.ref.split('.');if(rest.length||!safeKey(key)||prop&&!safeKey(prop))return null;
  if(scope==='state'&&!prop)return ctx.game.vars[key]??null;
  if(scope==='event'&&!prop&&['text','dt','gesture','strength'].includes(key))return ctx.event[key]??null;
  if(scope==='sprite'&&prop&&['x','y','vx','vy','w','h'].includes(prop))return ctx.game.sprites.get(key)?.[prop]??null;
 }
 return typeof v==='number'||typeof v==='string'||typeof v==='boolean'||v===null?v:null;
}
export const number=(n,min=-1000000,max=1000000)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):0;
export const normalizeAnswer=s=>typeof s==='string'?s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''):'';
export function testCondition(c,ctx){const a=value(c.left,ctx),b=value(c.right,ctx);switch(c.op){case 'eq':return a===b;case 'textEq':return typeof a==='string'&&typeof b==='string'&&normalizeAnswer(a)!==''&&normalizeAnswer(a)===normalizeAnswer(b);case 'ne':return a!==b;case 'gt':return typeof a==='number'&&typeof b==='number'&&a>b;case 'gte':return typeof a==='number'&&typeof b==='number'&&a>=b;case 'lt':return typeof a==='number'&&typeof b==='number'&&a<b;case 'lte':return typeof a==='number'&&typeof b==='number'&&a<=b;default:return false;}}
export const handlers=new Map([
 ['set',(a,c)=>{c.game.vars[a.key]=value(a.value,c);}],
 ['add',(a,c)=>{c.game.vars[a.key]=number(number(c.game.vars[a.key])+number(value(a.value,c)));}],
 ['random',(a,c)=>{const low=Math.ceil(number(value(a.min,c))),high=Math.floor(number(value(a.max,c)));c.game.vars[a.key]=low+Math.floor(c.game.random()*Math.max(1,high-low+1));}],
 ['score',(a,c)=>{const p=c.players.get(c.event.playerId);if(p?.online){const n=number(value(a.points,c),-10000,10000);if(a.defer)c.game.pendingScores.set(p.id,number((c.game.pendingScores.get(p.id)??0)+n));else p.score=number(p.score+n,0,100000000);}}],
 ['goto',(a,c)=>{c.transition=a.scene;}],
 ['end',(a,c)=>{c.transition='@end';c.game.result=String(value(a.text??'Game complete',c)??'').slice(0,240);}],
 ['message',(a,c)=>{c.game.message=String(value(a.text,c)??'').slice(0,240);}],
 ['spawn',(a,c)=>{if(c.game.sprites.size>=64&&!c.game.sprites.has(a.id))return;const def=c.game.pack.sprites[a.sprite];if(!def)return;c.game.sprites.set(a.id,{id:a.id,sprite:a.sprite,x:number(value(a.x,c),0,960),y:number(value(a.y,c),0,540),vx:0,vy:0,w:def.w,h:def.h});}],
 ['move',(a,c)=>{const s=c.game.sprites.get(a.id);if(s){s.x=number(s.x+number(value(a.dx??0,c)) ,0,960);s.y=number(s.y+number(value(a.dy??0,c)),0,540);}}],
 ['velocity',(a,c)=>{const s=c.game.sprites.get(a.id);if(s){s.vx=number(value(a.vx??0,c),-1000,1000);s.vy=number(value(a.vy??0,c),-1000,1000);}}],
 ['despawn',(a,c)=>{c.game.sprites.delete(a.id);}],
 ['if',(a,c)=>{runActions(testCondition(a,c)?a.then:a.else??[],c);}],
]);
export function runActions(actions,ctx){for(const a of actions??[]){if(ctx.transition||--ctx.budget<0)break;handlers.get(a.cmd)?.(a,ctx);}}
