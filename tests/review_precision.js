// Exercise the actual shipped form handler against a small DOM/network harness.
const html=await Deno.readTextFile('ccs/index.html');
const script=html.split('<script>')[1].split('</script>')[0];
const elements=new Map();
const document={querySelector(selector){if(!elements.has(selector))elements.set(selector,{value:'',dataset:{},innerHTML:'',textContent:''});return elements.get(selector)}};
let submitted;
const fetch=async (url,opts)=>({ok:true,json:async()=>{if(opts){if(url==='/api/audio-tests')submitted=JSON.parse(opts.body);return {id:'fixture'}}return []}});
const show=new Function('document','fetch','setInterval',script+'\nreturn show;')(document,fetch,()=>{});
const plan={start:2300.85,end:4574.12,date:'2026-10-04',passage:'Romans 2:1–16',title:'When will we see justice?',issues:[],confirmed:true,evidence:{},candidates:{}};
show({id:'fixture',plan,status:{stage:'Finished',detail:''},finished:false,processed:false});
for(const [key,value] of Object.entries({start:'00:38:21',end:'01:16:14',date:'04/10/2026',passage:plan.passage,title:plan.title}))document.querySelector('#'+key).value=value;
await document.querySelector('#render').onclick();
if(submitted.start!==2300.85||submitted.end!==4574.12)throw Error('Title-only submission changed the cut points');
document.querySelector('#start').value='00:38:25';
await document.querySelector('#render').onclick();
if(submitted.start!=='00:38:25')throw Error('An explicit cut-point edit was lost');
console.log('Production review handler preserves original cut precision and accepts explicit edits.');

if(submitted.date!=='2026-10-04')throw Error('UK date did not preserve stored ISO date');
document.querySelector('#date').value='01/11/2026';
await document.querySelector('#render').onclick();
if(submitted.date!=='2026-11-01')throw Error('UK date interpreted as US date');
document.querySelector('#date').value='31/02/2026';
await document.querySelector('#render').onclick();
if(!document.querySelector('#notice').textContent.includes('valid sermon date'))throw Error('Invalid calendar date accepted');
console.log('UK date input saves ISO dates and rejects impossible dates.');

const player=document.querySelector('#source');
player.currentTime=2456.789;
player.pause=()=>{};
player.play=()=>{};
document.querySelector('#mark-start').onclick();
if(document.querySelector('#start').value!=='00:40:56.789')throw Error('Playhead precision was lost');
await document.querySelector('#previewStart').onclick();
if(player.currentTime!==2448.789)throw Error('Preview ignored the captured cut point');
document.querySelector('#end').value='01:01:10';
await document.querySelector('#previewEnd').onclick();
if(player.currentTime!==3640)throw Error('Preview ignored the edited end time');
