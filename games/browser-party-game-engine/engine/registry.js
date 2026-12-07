import {createEntry} from '../sdk/cartridge.js';
import builtins from '../cartridges/builtin.js';
export const GAMES=new Map(builtins.map(p=>[p.id,createEntry(p,p.id,{locked:false})]));
const manifest=GAMES.get('trivia').manifest;
export const DISKS=[
 {id:'trivia',title:manifest.title,description:manifest.description,players:'1–12 players',genre:'TRIVIA / KNOWLEDGE',color:'green',symbol:'?',number:'001'},
 {id:'quip-battle',title:'Quip Battle',description:'Write unexpected answers to prompts and vote for the funniest response.',players:'3–12 players',genre:'COMEDY / VOTING',color:'purple',symbol:'Q',number:'002'},
 {id:'battle-tops',title:'Battle Tops',description:'Steer a spinning top, knock rivals out and survive the shrinking arena.',players:'Planned: 2–8 players',genre:'ARCADE / SURVIVAL',color:'orange',symbol:'X',number:'003'},
 {id:'motion-racers',title:'Motion Racers',description:'Turn your phone into a steering wheel and race your friends.',players:'Planned: 2–8 players',genre:'RACING / MOTION',color:'blue',symbol:'R',number:'004'},
 {id:'defend-farm',title:'Defend the Farm',description:'Work together to defend your livestock from waves of alien invaders.',players:'1–8 players',genre:'ARCADE / CO-OP',color:'red',symbol:'!',number:'005'},
 {id:'gone-fishing',title:'Gone Fishing',description:'Cast your line, land rare fish and compete for the biggest catch.',players:'Planned: 2–12 players',genre:'ARCADE / FISHING',color:'teal',symbol:'F',number:'006'},
 {id:'greeting-cards',title:'Greeting Card Chaos',description:'Draw strange illustrations, match captions and vote for the best card.',players:'Planned: 3–12 players',genre:'DRAWING / VOTING',color:'pink',symbol:'+',number:'007'},
 {id:'movie-showdown',title:'Movie Showdown',description:'Identify films from plot descriptions. Type the title before time runs out.',players:'1–12 players',genre:'MOVIES / TRIVIA',color:'yellow',symbol:'M',number:'008'},
 {id:'blade-rally',title:'Blade Rally',description:'Sword volleyball: return the ball over the net in a motion-controlled tournament.',players:'2–12 players',genre:'ARCADE / MOTION',color:'orange',symbol:'B',number:'009'},
 {id:'mafia',title:'Mafia: Final Letter',description:'One hidden traitor. Secret ballots, betrayals, and a final letter from every ejected player.',players:'4–12 players',genre:'SOCIAL DEDUCTION / VOTING',color:'red',symbol:'M',number:'010'}
];
