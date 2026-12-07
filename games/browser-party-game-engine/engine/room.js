import {CONFIG} from './config.js';
import {GAMES} from './registry.js';
export class Room {
 constructor(code,changed=()=>{}){this.code=code;this.players=new Map();this.changed=changed;this.game=null;this.gameId='trivia';this.blocked=new Set();}
 add(id,name,conn=null,demo=false){if(this.blocked.has(id))return {error:'Removed by host.'};const old=this.players.get(id);if(old){const previous=old.conn;old.conn=conn;old.online=true;return {player:old,previous};}if(this.game&&this.game.phase!=='lobby')return {error:'Game already started. Join the next game.'};if(this.players.size>=(GAMES.get(this.gameId)?.manifest.maxPlayers??CONFIG.maxPlayers))return {error:'Room is full.'};const clean=String(name??'').trim().slice(0,20);if(!clean)return {error:'Enter a player name.'};const player={id,name:clean,conn,online:true,score:0,demo};this.players.set(id,player);return {player};}
 disconnect(id,conn){const p=this.players.get(id);if(p&&p.conn===conn){p.online=false;p.conn=null;this.game?.disconnect?.(id);this.changed();}}
 kick(id){const p=this.players.get(id);if(!p)return null;this.blocked.add(id);this.players.delete(id);this.game?.remove?.(id);if(this.game?.phase==='question'&&!this.game.answers.has(id))this.game.eligible.delete(id);this.changed();return p;}
 start(options){if(this.game||[...this.players.values()].filter(p=>p.online).length<(GAMES.get(this.gameId)?.manifest.minPlayers??1))return false;for(const [id,p] of this.players){if(!p.online)this.players.delete(id);else p.score=0;}this.game=GAMES.get(this.gameId).create(options);this.next();return true;}
 next(){if(!this.game?.next([...this.players.values()].filter(p=>p.online).map(p=>p.id),this.players))return false;this.changed();return true;}
 answer(id,round,choice){if(!this.game?.answer?.(id,round,choice))return false;if(this.game.shouldReveal())this.reveal();else this.changed();return true;}
 quipSubmit(id,matchId,text){if(!this.players.get(id)?.online||!this.game?.submit?.(id,matchId,text))return false;this.tick();this.changed();return true;}
 quipVote(id,matchId,choice){if(!this.players.get(id)?.online||!this.game?.vote?.(id,matchId,choice))return false;this.tick();this.changed();return true;}
 quipAdvance(){if(this.game?.advance?.(this.players))this.changed();}
 reveal(){if(this.game?.reveal?.(this.players.values()))this.changed();}
 tick(){if(this.game?.tick){if(this.game.tick(this.players))this.changed();}else if(this.game?.shouldReveal?.())this.reveal();}
 input(id,axis,fire){if(!this.players.get(id)?.online)return false;return this.game?.input?.(id,axis,fire)??false;}
 sdkAction(id,action,seq,text,motion=null){if(!this.game?.action?.(id,action,seq,text,motion))return false;this.changed();return true;}
 mafiaAction(id,action,sequence,value){if(!this.players.get(id)?.online||!this.game?.phase?.startsWith('mafia-')||!this.game.action(id,action,sequence,value,this.players))return false;if(action==='betray')return true;this.tick();this.changed();return true;}
 mafiaAdvance(){if(this.game?.phase?.startsWith('mafia-')&&this.game.advance(this.players))this.changed();}
 mafiaSimulate(){if(this.game?.phase?.startsWith('mafia-')&&[...this.players.values()].every(p=>p.demo)&&this.game.simulate(this.players))this.changed();}
 sdkAdvance(){if(this.game?.advance?.())this.changed();}
 reset(){this.game=null;for(const [id,p] of this.players){if(!p.online)this.players.delete(id);else p.score=0;}this.changed();}
 view(id=null){return {code:this.code,gameId:this.gameId,gameKind:GAMES.get(this.gameId)?.manifest.kind??(this.gameId==='defend-farm'?'farm':'trivia'),gameTitle:GAMES.get(this.gameId)?.manifest.title??'Game',players:[...this.players.values()].map(p=>({id:p.id===id?'self':undefined,name:p.name,online:p.online,score:p.score,demo:p.demo})).sort((a,b)=>b.score-a.score),game:this.game?.view(id)??{phase:'lobby'},self:id===null?null:{name:this.players.get(id)?.name,score:this.players.get(id)?.score}};}
}
