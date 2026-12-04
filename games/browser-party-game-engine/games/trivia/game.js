import {QUESTIONS} from './questions.js';
export const manifest={id:'trivia',title:'Trivia Terminal',description:'Science, space, history and random knowledge. Answer fast to earn bonus points.',minPlayers:1,maxPlayers:12};
export class TriviaGame {
  constructor({count=8,seconds=20,questions=QUESTIONS,basePoints=500,speedBonus=500,random=Math.random,now=Date.now}={}){
    this.now=now;this.basePoints=basePoints;this.speedBonus=speedBonus;this.seconds=Math.max(5,Math.min(60,Number(seconds)||20));this.questions=[...questions];
    for(let i=this.questions.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[this.questions[i],this.questions[j]]=[this.questions[j],this.questions[i]];}
    this.questions=this.questions.slice(0,Math.max(1,Math.min(this.questions.length,Number(count)||8)));this.index=-1;this.phase='lobby';this.answers=new Map();this.points=new Map();this.deadline=0;this.eligible=new Set();
  }
  next(ids){if(this.phase!=='lobby'&&this.phase!=='reveal')return false;this.index++;if(this.index>=this.questions.length){this.phase='finished';this.deadline=0;return true;}this.phase='question';this.answers.clear();this.points.clear();this.eligible=new Set(ids);this.deadline=this.now()+this.seconds*1000;return true;}
  answer(id,round,choice){if(this.phase!=='question'||this.now()>=this.deadline||round!==this.index||!this.eligible.has(id)||this.answers.has(id)||!Number.isInteger(choice)||choice<0||choice>=this.questions[this.index].options.length)return false;const remaining=Math.max(0,this.deadline-this.now());this.answers.set(id,choice);const points=choice===this.questions[this.index].correct?this.basePoints+Math.round(this.speedBonus*remaining/(this.seconds*1000)):0;this.points.set(id,points);return true;}
  shouldReveal(){return this.phase==='question'&&(this.now()>=this.deadline||(this.eligible.size>0&&this.answers.size>=this.eligible.size));}
  reveal(players){if(this.phase!=='question')return false;this.phase='reveal';for(const p of players)p.score+=(this.points.get(p.id)||0);return true;}
  view(id=null){const q=this.questions[this.index];const revealed=this.phase==='reveal';return {phase:this.phase,round:this.index,total:this.questions.length,seconds:this.seconds,remaining:this.phase==='question'?Math.max(0,this.deadline-this.now()):0,question:(this.phase==='question'||revealed)?q.question:null,options:(this.phase==='question'||revealed)?q.options:[],correct:revealed?q.correct:null,detail:revealed?q.detail:null,answered:this.answers.size,eligible:this.eligible.size,choice:id!==null?(this.answers.get(id)??null):null,canAnswer:id!==null&&this.phase==='question'&&this.eligible.has(id)&&!this.answers.has(id),earned:revealed&&id!==null?(this.points.get(id)||0):null};}
}
