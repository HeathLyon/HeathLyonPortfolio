// Run with Node: node tests/test_apps_script.js
// Mocks Google's Sheet services to check storage logic without your account.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const rows=[],properties=new Map(),cache=new Map();
const sheet={
  getLastRow:()=>rows.length,
  getRange:(r,c,h,w)=>({
    getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>(rows[r-1+i]||[])[c-1+j]??'')),
    setValues:values=>{values.forEach((row,i)=>{rows[r-1+i]=row.slice();});},
    createTextFinder:value=>({matchEntireCell:()=>({findNext:()=>rows.slice(1).some(row=>row[c-1]===value)?{}:null})})
  }),
  appendRow:row=>rows.push(row),setFrozenRows:()=>{}
};
const book={getId:()=> 'test-sheet',getSheetByName:()=>sheet,insertSheet:()=>sheet};
function textOutput(text){return {text,setMimeType(){return this;}};}
const context={console,
  SpreadsheetApp:{getActiveSpreadsheet:()=>book,openById:()=>book,flush:()=>{}},
  PropertiesService:{getScriptProperties:()=>({setProperty:(k,v)=>properties.set(k,v),getProperty:k=>properties.get(k)})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v),remove:k=>cache.delete(k)})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
  ContentService:{createTextOutput:textOutput,MimeType:{JSON:'json',JAVASCRIPT:'javascript'}},
  HtmlService:{createHtmlOutput:html=>({html,setXFrameOptionsMode(){return this;}}),XFrameOptionsMode:{ALLOWALL:1}}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../google_apps_script/Code.gs'),'utf8'),context);
context.setup();
const payload={run_id:'12345678-1234-1234-1234-123456789012',name:'Heath',score:600,seconds:30,kills:12,ending:'fallen',build:'last-square-v0.1'};
assert.throws(()=>context.recordScore({...payload,score:499}));
assert.strictEqual(rows.length,1);
let result=context.recordScore({...payload});
assert.strictEqual(result.ok,true);assert.strictEqual(rows.length,2);
context.recordScore({...payload});assert.strictEqual(rows.length,2);
context.recordScore({...payload,run_id:'22345678-1234-1234-1234-123456789012',name:'heath',score:900});
result=JSON.parse(context.doGet({parameter:{}}).text);
assert.strictEqual(result.scores.length,1);assert.strictEqual(result.scores[0].score,900);
assert(context.doGet({parameter:{callback:'LastSquare_test'}}).text.startsWith('LastSquare_test('));
assert.throws(()=>context.doGet({parameter:{callback:'bad();'}}));
const frame=context.doPost({parameter:{payload:JSON.stringify(payload),transport:'frame',request_id:'abc',parent_origin:'https://heathfpv.com'}});
assert(frame.html.includes('postMessage'));assert(frame.html.includes('"id":"abc"'));
assert(frame.html.includes('https://heathfpv.com'));
assert.strictEqual(rows.length,3);
console.log('Passed: Apps Script setup, threshold, append, duplicate-safe retry, per-name ranking, JSON/JSONP, and frame confirmation.');

// Exercise the actual browser bridge against the handlers above. A nested
// Google wrapper is simulated so confirmation must reach the game's ancestor.
const python=fs.readFileSync(path.join(__dirname,'../game/scores.py'),'utf8');
const bridge=python.split('BROWSER_BRIDGE = r"""')[1].split('"""')[0];
const listeners=new Set();
const outer={postMessage:()=>{}};outer.parent=outer;
const browser={location:{origin:'https://heathfpv.com'},parent:outer,
  addEventListener:(kind,fn)=>{if(kind==='message')listeners.add(fn);},
  removeEventListener:(kind,fn)=>listeners.delete(fn),
  postMessage:(data,origin)=>{
    assert.strictEqual(origin,'https://heathfpv.com');
    for(const fn of [...listeners])fn({data,origin:'https://test.script.googleusercontent.com'});
  }
};
let readFails=false;
const document={
  head:{appendChild:element=>setImmediate(()=>{
    if(readFails){element.onerror();return;}
    const callback=new URL(element.src).searchParams.get('callback');
    browser[callback](JSON.parse(context.doGet({parameter:{}}).text));
  })},
  body:{appendChild:()=>{}},
  createElement:tag=>{
    const element={style:{},children:[],appendChild(child){this.children.push(child);},remove(){}};
    if(tag==='form')element.submit=function(){
      const fields=Object.fromEntries(this.children.map(c=>[c.name,c.value]));
      // An unrelated message must not be treated as a successful submission.
      browser.postMessage({channel:'last-square',id:'wrong-id',result:{ok:true}},browser.location.origin);
      const output=context.doPost({parameter:fields});
      const code=output.html.match(/<script>([\s\S]*?)<\/script>/)[1];
      const wrapper={postMessage:()=>{},parent:browser};
      vm.runInNewContext(code,{window:{parent:wrapper}});
    };
    return element;
  }
};
const browserContext={window:browser,document,URL,setTimeout,clearTimeout,console};
vm.createContext(browserContext);vm.runInContext(bridge,browserContext);
async function resultOf(generator){
  for(let i=0;i<1000;i++){
    const result=generator.next();
    if(result.done)throw new Error('Bridge ended without a response');
    if(result.value!==undefined)return JSON.parse(result.value);
    await new Promise(resolve=>setImmediate(resolve));
  }
  throw new Error('No bridge response');
}
(async()=>{
  let result=await resultOf(browser.LastSquareSheets.readScores('https://script.google.com/macros/s/test/exec'));
  assert.strictEqual(result.ok,true);assert.strictEqual(result.scores[0].score,900);
  result=await resultOf(browser.LastSquareSheets.submitScore('https://script.google.com/macros/s/test/exec',JSON.stringify(payload)));
  assert.strictEqual(result.ok,true);assert.strictEqual(listeners.size,0);
  result=await resultOf(browser.LastSquareSheets.submitScore('https://script.google.com/macros/s/test/exec',JSON.stringify({...payload,score:499})));
  assert.strictEqual(result.ok,false);
  readFails=true;
  result=await resultOf(browser.LastSquareSheets.readScores('https://script.google.com/macros/s/test/exec'));
  assert.strictEqual(result.ok,false);
  console.log('Passed: browser JSONP read, confirmed form POST through nested frames, unrelated-message filtering, cleanup and error responses.');
})().catch(error=>{console.error(error);process.exitCode=1;});
