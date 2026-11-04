// Hold the real step-2 request open: progress and navigation must change before its response.
const script=(await Deno.readTextFile('ccs/index.html')).split('<script>')[1].split('</script>')[0];
const elements=new Map();
const document={querySelector(s){if(!elements.has(s))elements.set(s,{value:'',dataset:{},innerHTML:'',textContent:''});return elements.get(s)}};
let release,requested=false,pending,current='review',loading=false;
const view={testing:false,row:{id:'fixture'}};
const fetch=async(url,opts)=>{
 if(url==='/api/audio-tests'){
  requested=true;
  return await new Promise(resolve=>{release=(ok=true)=>resolve({ok,json:async()=>ok?{id:'fixture'}:{error:'Sample request failed'}})});
 }
 return {ok:true,json:async()=>opts?{}:[]};
};
const show=new Function('document','fetch','setInterval','audioView','audioBusy','workflowPending','workflowGo',script+';return show;')(
 document,fetch,()=>{},view,v=>{loading=view.testing},s=>pending=s,s=>current=s);
const plan={start:1,end:10,title:'Sermon',passage:'Romans 3',date:'2026-11-01'};
show({id:'fixture',plan,status:{stage:'Needs information'},finished:false});
for(const [k,v] of Object.entries({...plan,start:'00:00:01',end:'00:00:10',date:'01/11/2026'}))document.querySelector('#'+k).value=v;
const request=document.querySelector('#render').onclick();
if(!requested||pending!=='audio'||current!=='audio'||!loading||!view.testing)throw Error('Step 2 did not immediately open loading in step 3');
release();await request;
if(view.testing)throw Error('Request-local loading was not released after the response');
console.log('Step-2 submission opens step-3 progress before the network request completes.');

const failed=document.querySelector('#render').onclick();
release(false);await failed;
if(current!=='review'||view.testing||pending!==null)throw Error('Failed sample request did not restore review and clear loading');
if(!document.querySelector('#notice').textContent.includes('Sample request failed'))throw Error('Sample request error was lost');
console.log('A failed sample request restores step 2 with its error and clears loading.');
