// Simulate the timer without waiting for wall-clock intervals.
const script=(await Deno.readTextFile('ccs/index.html')).split('<script>')[1].split('</script>')[0];
const elements=new Map();
let tick,visibility,scans=0,now=0;
const document={
 hidden:false,
 addEventListener(name,fn){if(name==='visibilitychange')visibility=fn},
 querySelector(s){
  if(!elements.has(s))elements.set(s,{value:'',dataset:{},innerHTML:''});
  return elements.get(s);
 }
};
const fetch=async path=>{
 if(path==='/api/jobs')scans++;
 return {ok:true,json:async()=>[]};
};
const api=new Function('document','fetch','setInterval','Date',script+
 ';return {refresh,active:()=>{rows=[{status:{active:true}}]}}')(
 document,fetch,(fn,interval)=>{if(interval===4000)tick=fn},{now:()=>now});
await api.refresh();
scans=0;
for(now=4000;now<=20000;now+=4000)await tick();
if(scans!==1)throw Error('Expected one library scan in twenty idle seconds');
api.active();
await tick();
if(scans!==2)throw Error('Active work should resume four-second checks immediately');
document.hidden=true;
now+=24000;
await tick();
if(scans!==2)throw Error('Background tab scanned the library');
document.hidden=false;
await visibility();
if(scans!==3)throw Error('Returning to the tab did not refresh the library');
console.log('Idle, active, background and resumed polling passed.');
