/* In-app listening and tuning. Polling never replaces unsaved form controls. */
let audioView=null;
const audioControls=[
 ['suppression','Background noise reduction',0,30,1,'dB','Higher removes more room noise. Lower this first if quiet words sound watery or disappear. Zero turns off the local speech enhancer.'],
 ['hiss','Steady hiss',0,12,1,'dB','For fan noise and steady hiss. Too much can make consonants metallic. Try small changes of 1–2 dB.'],
 ['rumble','Low rumble',40,140,5,'Hz','Higher removes more handling noise and low hum. Lower it if a deeper voice sounds thin.'],
 ['clarity','Voice clarity',0,4,.5,'dB','A small lift helps consonants stand out. Too much can exaggerate harshness, hiss and “s” sounds.'],
 ['compression','Even out voice levels',1,3,.25,':1','Reduces loud speech before the final volume adjustment. 1 means off. Try 1.5–2 for large level changes; more can bring room noise forward.'],
 ['loudness','Listening volume',-24,-16,1,'LUFS','Closer to −16 is louder. This changes playback volume, not noise separation. Peak protection stays on; actual loudness can be lower when gain is capped.']
];
const workflowSteps=[['source','1. Choose service'],['review','2. Check clip'],['audio','3. Choose audio'],['output','4. Create & download']];
const creationStages=['Cleaning audio','Enhancing voice','Measuring camera movement','Rendering','Creating intro','Joining intro','Checking video','Preparing preview','Creating podcast','Checking podcast'];
const workflowSections=['source','review','audio','tune','output'];
let exportEditing=false,reviewDirty=false;
function clipReviewed(row){return Boolean(row?.plan&&(row.plan.reviewed||row.plan.confirmed||row.audio_choice))}
function exportsReady(row){return Boolean((row?.outputs_ready??row?.finished)&&row?.status?.stage==='Finished'&&!exportEditing)}
let workflowState={job:null,stage:null,revision:null,current:'source',pending:null};
function workflowReset(){
 audioView=null;exportEditing=false;reviewDirty=false;workflowState={job:null,stage:null,revision:null,current:'source',pending:null};
 const source=document.querySelector('#step-source');if(source){source.open=true;source.hidden=false}
 const destinations=document.querySelector('#export-options');if(destinations)destinations.hidden=true;
 workflowPaint(null);
}
function workflowPending(step){workflowState.pending=step}
function workflowGo(step,focus=true){
 const section=document.querySelector('#step-'+step);if(!section)return;
 for(const id of workflowSections){const other=document.querySelector('#step-'+id);if(other){other.hidden=other!==section;if(other!==section)other.open=false}}
 document.querySelectorAll('video,audio').forEach(media=>media.pause());
 section.open=true;workflowState.current=step;
 workflowPaint(audioView?.row||rows.find(r=>r.id===selected));
 if(focus){const summary=section.querySelector('summary');if(summary)summary.tabIndex=-1;summary?.focus({preventScroll:true});(document.querySelector('.journey')||section).scrollIntoView({behavior:'auto',block:'start'})}
}
function exportPaint(row){
 const button=document.querySelector('#export-create'),summary=document.querySelector('#export-summary');if(!button)return;
 const v=audioView,m=row?.audio_review,choice=v?.row.id===row?.id?v.selected:null;
 const accepted=row?.audio_review_current&&row?.audio_choice?.revision===m?.revision?row.audio_choice.trial:null;
 const trial=m?.trials.find(t=>t.id===(choice||accepted));
 const dirty=Boolean(v?.dirty&&trial?.id==='custom');
 const ready=Boolean(trial&&row.audio_review_current&&!dirty&&!reviewDirty);
 const busy=Boolean(row?.audio_busy||v?.submitting);
 const finished=exportsReady(row);
 button.textContent=typeof outputCreateLabel==='function'?outputCreateLabel():'Create video';
 button.disabled=!ready||busy||(typeof outputChoices==='function'&&!outputChoices().length);
 button.onclick=()=>audioCreate(trial?.id);
 if(summary)summary.textContent=finished?(trial?'Audio: '+trial.label+'. ':'')+'Preview and download your finished files below.':ready?'Your audio: '+trial.label+'. Choose the files you want, then create them.':'Choose a tested audio version in step 3 before creating files.';
 const actions=document.querySelector('#export-actions');if(actions)actions.hidden=finished;
 const destinations=document.querySelector('#export-options');if(destinations)destinations.hidden=finished;
 const files=document.querySelector('.ready-files');if(files)files.hidden=!finished;
 const again=document.querySelector('#export-again');if(again){again.hidden=!finished;again.onclick=()=>{exportEditing=true;workflowGo('output')}}
 for(const id of ['youtube','spotify']){const checkbox=document.querySelector('#export-'+id);if(checkbox)checkbox.disabled=busy}
 const back=document.querySelector('#export-back');if(back)back.onclick=()=>workflowGo('audio');
}
function workflowPaint(row){
 const nav=document.querySelector('#workflow');if(!nav)return;
 const p=row?.plan,m=row?.audio_review,v=audioView,preparing=Boolean(row?.status?.active&&!row?.plan);
 const reviewed=clipReviewed(row)&&!reviewDirty;
 const accepted=Boolean(row?.audio_choice&&row.audio_review_current&&row.audio_choice.revision===m?.revision);
 const chosen=Boolean(v?.selected||accepted);
 const testing=Boolean(row?.status?.stage==='Preparing audio tests'||v?.testing);
 const stage=row?.status?.stage;
 const rendering=Boolean(row?.status?.active&&creationStages.includes(stage));
 const finished=exportsReady(row);
 const statuses={source:p?'Complete':row?.status?.active?'Preparing':row?'Needs attention':'Start here',review:reviewDirty?'Unsaved changes':reviewed?'Complete':p?'Check details':'Not ready yet',audio:reviewDirty?'Confirm clip changes':testing?'Making samples':chosen?'Selected':row?.audio_review_current?'Listen & choose':'Not ready yet',output:reviewDirty?'Confirm clip changes':finished?'Files ready':rendering?'Creating files':chosen?'Ready to create':'Not ready yet'};
 const enabled={source:true,review:Boolean(p),audio:Boolean(p&&reviewed),output:Boolean(p&&reviewed&&(chosen||finished||rendering))};
 const current=workflowState.current==='tune'?'audio':workflowState.current||'source';
 const markup=workflowSteps.map(([id,label])=>`<button data-step="${id}" class="${['Complete','Selected','Files ready'].includes(statuses[id])?'done':''}" ${current===id?'aria-current="step"':''} ${enabled[id]?'':'disabled'}>${label}<span>${statuses[id]}</span></button>`).join('')+'<div id="workflow-live" role="status" aria-live="off" hidden></div>';
 if(nav.dataset.key!==markup){nav.dataset.key=markup;nav.innerHTML=markup;nav.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>workflowGo(b.dataset.step))}
 const messages={source:row?.status?.active&&!p?'We’re downloading and finding the reading and sermon. Step 2 opens when it’s ready.':['Error','Interrupted'].includes(stage)&&!p?'Check the message below and Download access, then check resolutions and retry. Saved partial downloads are reused.':'Paste a YouTube link or open a saved service below.',review:reviewDirty?'You have unsaved changes. Confirm the details below before continuing to audio.':'Check the start, end and intro details. Then continue to the listening samples.',audio:testing?'We’re making quiet and louder samples. Stay here; they will appear when ready.':'Listen to the samples, then continue with one version. Adjust it only if you need to.',tune:v?.dirty?'Your settings have changed. Make a new test, listen, then continue to step 4.':'Adjust one setting at a time. Listen to your new test or return to the presets.',output:finished?'Your files are ready. Check the beginning and ending, then download and upload them yourself.':rendering?'We’re creating your files. Stay here; the downloads will appear when they’re ready.':'Check your audio choice and file types, then create your files.'};
 const headings={source:preparing?'Preparing your service':stage==='Error'?'The download needs attention':'Choose your service',review:'Check the clip and intro',audio:'Choose how the sermon sounds',tune:'Fine-tune your audio',output:finished?'Your files are ready':rendering?'Creating your files':'Ready to create your files'};
 const index=workflowSteps.findIndex(([id])=>id===current)+1;
 const position=document.querySelector('#journey-position');if(position)position.textContent=`Step ${index} of 4${workflowState.current==='tune'?' · Optional adjustment':''}`;
 const title=document.querySelector('#journey-title');if(title)title.textContent=headings[workflowState.current||'source'];
 const context=document.querySelector('#service-context');if(context){context.hidden=!row;context.textContent=row?(p?.title||'Service '+row.id)+(p?.date?' · '+(typeof ukDate==='function'?ukDate(p.date):p.date):''):''}
 const change=document.querySelector('#change-service');if(change)change.hidden=!row||current==='source';
 const working=document.querySelector('#source-working');if(working)working.hidden=!preparing;
 for(const mode of ['new','saved']){const button=document.querySelector('#source-'+mode+'-button');if(button)button.disabled=preparing;if(preparing){const form=document.querySelector('#source-'+mode);if(form)form.hidden=true}}

 document.querySelector('#workflow-next').textContent=messages[workflowState.current||'source'];
 const detail=document.querySelector('#detail');if(detail&&stage==='Interrupted')detail.textContent=reviewDirty?'Your previous export was interrupted. Confirm the clip changes below before continuing.':chosen?'Your previous export was interrupted. Your saved work is intact; use step 4 to create the files again.':'The previous task stopped. Your saved work is intact; check the details to continue.';
 const make=document.querySelector('#render');if(make)make.disabled=testing||rendering;
 const output=document.querySelector('#output-wait');if(output)output.textContent=finished?'':rendering?'Creating your exports with the audio you chose. Progress appears above.':!chosen?'Choose an audio version in step 3 to unlock creation.':'';
 exportPaint(row);
}
function workflowSync(row){
 const first=workflowState.job!==row.id;
 if(first){exportEditing=false;reviewDirty=false;if(audioView?.row.id!==row.id)audioView=null;workflowState.job=row.id;workflowState.stage=null;workflowState.revision=null;workflowState.current=null}
 const stage=row.status.stage,revision=row.audio_review?.revision;
 const stageChanged=stage!==workflowState.stage,newTests=revision&&revision!==workflowState.revision,requestedStep=workflowState.pending;
 const adjustedReady=newTests&&workflowState.pending==='tune';
 for(const id of workflowSections){const section=document.querySelector('#step-'+id),summary=section?.querySelector('summary');if(summary)summary.onclick=event=>{event.preventDefault();workflowGo(id)}}
 let next=null;
 const creating=row.status.active&&creationStages.includes(stage);
 if(first){
  if(!row.plan){next='source';if(typeof sourceMode==='function')sourceMode('new')}
  else if(stage==='Finished'&&(row.outputs_ready??row.finished)||creating||stage==='Interrupted'&&row.audio_choice)next='output';
  else next=!clipReviewed(row)||!row.audio_review_current||stage==='Needs information'?'review':'audio';
 }
 else if(stageChanged){
  if(stage==='Finished'&&(row.outputs_ready??row.finished)||creating&&!creationStages.includes(workflowState.stage))next='output';
  else if(stage==='Needs information')next='review';
  else if(!row.plan&&['Error','Interrupted'].includes(stage)&&typeof sourceMode==='function')sourceMode('new');
 }
 if(stageChanged&&stage==='Finished')exportEditing=false;
 if(newTests&&workflowState.pending){next=workflowState.pending;workflowState.pending=null}
 if(row.plan&&workflowState.pending==='review'&&(stage==='Preparing audio tests'||stage==='Choose audio')){next='review';workflowState.pending=null}
 if(!row.plan&&(first||workflowState.current!=='source'))next='source';
 if(!row.plan&&(first||stageChanged)&&['Error','Interrupted'].includes(stage)){const url=document.querySelector('#url');if(url){url.value='https://www.youtube.com/watch?v='+row.id;if(typeof resetResolution==='function')resetResolution()}}
 workflowState.stage=stage;workflowState.revision=revision;
 if(row.plan&&stage==='Preparing audio tests'&&(first||stageChanged))next=requestedStep==='tune'?'tune':requestedStep==='audio'||audioView?.testing||clipReviewed(row)?'audio':'review';
 const notice=document.querySelector('#notice');if(stage==='Choose audio'&&notice?.textContent.startsWith('Making'))notice.textContent='Audio samples are ready.';
 if(next)workflowGo(next,next!==workflowState.current);else for(const id of workflowSections){const section=document.querySelector('#step-'+id);if(section)section.hidden=id!==workflowState.current}
 if(adjustedReady){const test=document.querySelector('#adjusted-test');if(test){test.tabIndex=-1;test.focus({preventScroll:true});test.scrollIntoView({behavior:'smooth',block:'start'})}}
 workflowPaint(row);
}
function presetMemory(row,value){
 const key='ccs-audio-base-'+row.id,selection=row.audio_review?.selection;
 try{
  if(value){localStorage.setItem(key,JSON.stringify({selection,preset:value}));return value}
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  return JSON.stringify(saved?.selection)===JSON.stringify(selection)?saved?.preset:null;
 }catch{return value||null}
}
function audioReviewMount(row,form){
 const previous=audioView;
 audioView={row,form,key:null,selected:null,dirty:false,basePreset:previous?.row.id===row.id?previous.basePreset:presetMemory(row)};
 document.querySelector('#audio-review').innerHTML='<div id="audio-activity" role="status" hidden><strong>Making audio samples…</strong><p>Processing quiet and louder speech locally. This may take a few minutes.</p><progress aria-label="Making audio samples"></progress></div><div id="audio-content"></div>';
 audioReviewUpdate(row);
}
function audioCard(t,m,row,custom=false){
 const clip=(path,label)=>`<label>${esc(label)}<audio controls preload="metadata" src="/files/${encodeURIComponent(row.id)}/${esc(path)}" aria-label="${esc(label)}"></audio></label>`;
 return `<section ${custom?'id="adjusted-test"':''} class="audio-card" data-trial="${esc(t.id)}"><h3>${esc(t.label)}${t.id==='balanced'?'<span class="preset-default">Default</span>':''}</h3><p>${esc(t.description)}</p>${t.clips.map((p,i)=>clip(p,m.samples[i].label+' · '+t.label)).join('')}<div class="audio-actions"><button data-create="${esc(t.id)}">${custom?'Continue with this adjustment →':'Continue with '+esc(t.label)+' →'}</button>${custom?'<button class="secondary" data-reset-base>Reset to chosen preset</button>':`<button class="secondary" data-tweak="${esc(t.id)}" aria-pressed="false">Adjust this version</button>`}</div></section>`;
}
function audioReviewUpdate(row){
 if(!audioView||audioView.row.id!==row.id)return;
 audioView.row=row;
 const m=row.audio_review,host=document.querySelector('#audio-content');if(!host)return;
 const valid=m&&row.audio_review_current,key=JSON.stringify([m?.revision,valid]);
 if(key===audioView.key){audioBusy(row);return}
 const wasCustom=workflowState.pending==='tune';
 audioView.key=key;audioView.selected=null;audioView.dirty=false;
 const presetOrder=['balanced','natural','strong'];
 const presets=(m?.trials.filter(t=>t.id!=='custom')||[]).slice().sort((a,b)=>presetOrder.indexOf(a.id)-presetOrder.indexOf(b.id));
 if(!presets.some(t=>t.id===audioView.basePreset))audioView.basePreset=null;
 if(!valid){host.innerHTML='<details id="step-audio" class="workflow-section"><summary>3. Choose audio</summary><p>Save the clip details above, then make three listening tests for this selection.</p><button id="audio-make">Make three audio tests</button></details>';document.querySelector('#audio-make').onclick=()=>audioGenerate();audioBusy(row);return}
 const custom=m.trials.find(t=>t.id==='custom');
 const reference=(p,i)=>`<label>${esc(m.samples[i].label)} · original<audio controls preload="metadata" src="/files/${encodeURIComponent(row.id)}/${esc(p)}"></audio></label>`;
 host.innerHTML=`<details id="step-audio" class="workflow-section"><summary>3. Choose audio</summary><p>Play quiet and louder speech in each version. Choose the clearest natural voice. Next, you’ll choose your file types.</p>${!m.enhancer_available?'<p class="issues">The local speech enhancer is unavailable; these tests use FFmpeg cleanup.</p>':''}
 <div class="audio-cards">${presets.map(t=>audioCard(t,m,row)).join('')}</div> <details class="sample-picker"><summary>Explore or change sample passages · ${m.samples.map(s=>esc(stamp(s.start))).join(' and ')}</summary><p>Suggested from speech level and the cached transcript. If a sample contains laughter or the wrong speaker, change its source timestamp. Each sample is ${m.samples[0].duration} seconds.</p><div class="grid">${m.samples.map((s,i)=>`<div><label for="sample-${i}">${esc(s.label)} starts (HH:MM:SS)</label><input id="sample-${i}" value="${esc(stamp(s.start))}"><button class="secondary" data-sample="${i}">Use source player position</button></div>`).join('')}</div><p><button id="audio-resample" class="secondary">Make three tests at these times</button></p></details>
 <details><summary>Compare with the original recording</summary><p>The reference has volume adjustment and peak protection, with noise removal off.</p><div class="grid">${m.originals.map(reference).join('')}</div></details>
<details><summary>How the listening volume is matched</summary><p>Quiet and louder samples share one volume adjustment per version. The full clip measures volume across the whole selection, so its final gain may differ slightly.</p></details></details>
 <details id="step-tune" class="workflow-section audio-tune"><summary>Adjust audio <small>· optional part of step 3</small></summary><p><button id="audio-back" class="secondary">← Back to the three versions</button></p><div id="audio-selection" role="status">Choose and tweak a preset in the listening step to load its settings.</div><p id="tune-help">Change one control at a time, recreate the test, then listen. Reset returns to the original preset, even after several adjustments.</p><div class="grid">${audioControls.map(([k,label,lo,hi,step,unit,help])=>`<div><label for="tune-${k}">${label} · <output id="value-${k}"></output> ${unit}</label><input type="range" id="tune-${k}" min="${lo}" max="${hi}" step="${step}" disabled aria-describedby="help-${k}"><details class="control-help"><summary>What this changes</summary><small id="help-${k}">${help}</small></details></div>`).join('')}</div><p><button id="audio-custom" disabled>Recreate test with my adjustments</button>${!custom?' <button id="audio-reset" class="secondary" data-reset-base disabled>Reset to chosen preset</button>':''}</p><p class="adjustment-status" id="adjustment-status" role="status"></p>${custom?audioCard(custom,m,row,true):'<p><button id="audio-continue" disabled>Continue with chosen preset →</button></p>'}</details><p id="audio-error" class="error" role="alert"></p>`;
 document.querySelectorAll('video,audio').forEach(a=>a.onplay=()=>document.querySelectorAll('video,audio').forEach(b=>{if(a!==b)b.pause()}));
 host.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{const player=document.querySelector('#source');if(player)document.querySelector('#sample-'+b.dataset.sample).value=stamp(player.currentTime)});
 host.querySelectorAll('[data-create]').forEach(b=>b.onclick=()=>audioContinue(b.dataset.create));
 host.querySelectorAll('[data-tweak]').forEach(b=>b.onclick=()=>{audioSelect(b.dataset.tweak);workflowGo('tune')});
 host.querySelectorAll('[data-reset-base]').forEach(b=>b.onclick=audioReset);
 document.querySelector('#audio-back').onclick=()=>workflowGo('audio');
 document.querySelector('#audio-resample').onclick=()=>audioGenerate(true);
 document.querySelector('#audio-custom').onclick=()=>audioGenerate(true,true);
 for(const [k] of audioControls)document.querySelector('#tune-'+k).oninput=()=>{document.querySelector('#value-'+k).textContent=document.querySelector('#tune-'+k).value;audioView.dirty=true;document.querySelector('#adjustment-status').textContent='Settings changed. Recreate and listen to a new test before creating your exports.';audioBusy(row);workflowPaint(row)};
 if(document.querySelector('#audio-continue'))document.querySelector('#audio-continue').onclick=()=>audioContinue(audioView.basePreset);
 if(custom&&audioView.basePreset&&(wasCustom||row.audio_choice?.trial==='custom'))audioSelect('custom');
 else if(audioView.basePreset)audioSelect(audioView.basePreset);
 else if(row.audio_choice?.revision===m.revision)audioSelect(row.audio_choice.trial);
 if(wasCustom&&custom){document.querySelector('#notice').textContent='Your adjusted test is ready. Listen, then continue to create your files.'}
 audioBusy(row);
}
function audioSelect(id){
 const t=audioView.row.audio_review.trials.find(t=>t.id===id);if(!t)return;
 audioView.selected=id;audioView.dirty=false;
 if(id!=='custom'){audioView.basePreset=id;presetMemory(audioView.row,id)}
 document.querySelectorAll('[data-trial]').forEach(c=>c.classList.toggle('chosen',c.dataset.trial===id));
 document.querySelectorAll('[data-tweak]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tweak===audioView.basePreset)));
 for(const [k] of audioControls){const input=document.querySelector('#tune-'+k);input.value=t.parameters[k];input.disabled=false;document.querySelector('#value-'+k).textContent=input.value}
 const base=audioView.row.audio_review.trials.find(t=>t.id===audioView.basePreset);
 document.querySelector('#audio-selection').textContent=base?'Chosen preset: '+base.label+'. '+(id==='custom'?'Your adjusted settings are loaded.':'Its original settings are loaded.'):'Your adjusted settings are loaded. Choose a preset in the listening step to enable reset.';
 const custom=audioView.row.audio_review.trials.find(t=>t.id==='custom');
 if(id!=='custom'&&custom)audioView.dirty=audioControls.some(([k])=>t.parameters[k]!==custom.parameters[k]);
 document.querySelector('#adjustment-status').textContent=id==='custom'?'Listen to this adjusted test before using it.':audioView.dirty?'The earlier adjusted test uses different settings. Recreate it to hear the preset settings now loaded.':'Adjust a control, then recreate the listening test.';
 audioBusy(audioView.row);workflowPaint(audioView.row);
}
function audioReset(){
 if(!audioView.basePreset)return;
 audioSelect(audioView.basePreset);
 document.querySelector('#adjustment-status').textContent='Reset to your chosen preset. Recreate the test to replace the previous adjustment.';
 audioView.dirty=Boolean(audioView.row.audio_review.trials.some(t=>t.id==='custom'));
 audioBusy(audioView.row);workflowGo('tune');
}
function audioBusy(row){
 const host=document.querySelector('#audio-review');if(!host)return;
 const busy=Boolean(row.audio_busy||audioView.submitting);
 const preparing=Boolean(row.status.stage==='Preparing audio tests'||audioView.testing);
 const activity=document.querySelector('#audio-activity');if(activity)activity.hidden=!preparing;
 const content=document.querySelector('#audio-content');if(content)content.hidden=preparing;
 host.querySelectorAll('button').forEach(b=>{
  const needsSelection=['audio-custom','audio-continue'].includes(b.id);
  const reset=b.hasAttribute('data-reset-base');
  const custom=b.dataset.create==='custom';

  const noOutput=false;
  b.disabled=busy||((b.hasAttribute('data-create')||b.id==='audio-continue')&&noOutput)||(needsSelection&&!audioView.selected)||(reset&&!audioView.basePreset)||((b.id==='audio-continue'||custom)&&audioView.dirty);
 });
 host.querySelectorAll('input[type=range]').forEach(input=>input.disabled=busy||!audioView.selected);
}
function audioContinue(id){
 if(!audioView||audioView.row.audio_busy||audioView.submitting||id==='custom'&&audioView.dirty)return;
 audioSelect(id);if(id!=='custom')audioView.dirty=false;exportEditing=true;workflowGo('output');
}
async function audioCreate(id){
 if(audioView.submitting||audioView.row.audio_busy)return;
 if(id==='custom'&&audioView.dirty)return;
 if(id){audioSelect(id);if(id!=='custom')audioView.dirty=false}
 if(!audioView.selected||audioView.dirty)return;
 const view=audioView;view.submitting=true;audioBusy(view.row);exportPaint(view.row);
 try{const d=view.form();if(typeof outputChoices==='function'){d.outputs=outputChoices();if(!d.outputs.length)throw Error('Choose at least one export destination.')}d.audio_revision=view.row.audio_review.revision;d.audio_trial=view.selected;await post('/api/render',d);document.querySelector('#notice').textContent='Creating your selected exports with the audio you chose…';workflowPending('output');workflowGo('output');await refresh()}
 catch(e){(document.querySelector('#audio-error')||document.querySelector('#notice')).textContent=e.message}
 finally{view.submitting=false;if(audioView===view){audioBusy(view.row);exportPaint(view.row)}}
}
async function audioGenerate(manual=false,custom=false){
 const view=audioView;if(view.submitting||view.row.audio_busy)return;
 view.submitting=true;view.testing=true;workflowPending(custom?'tune':'audio');audioBusy(view.row);workflowPaint(view.row);
 try{
  const d=view.form(),m=view.row.audio_review;
  if(manual)d.samples=m.samples.map((s,i)=>{const value=document.querySelector('#sample-'+i).value;return value===stamp(s.start)?s.start:value});
  if(custom){d.parameters={};for(const [k] of audioControls)d.parameters[k]=Number(document.querySelector('#tune-'+k).value)}
  await post('/api/audio-tests',d);workflowPending(custom?'tune':'audio');document.querySelector('#notice').textContent='Making listening tests locally. Your exports wait for your choice.';await refresh();
 }catch(e){(document.querySelector('#audio-error')||document.querySelector('#notice')).textContent=e.message}
 finally{view.submitting=false;view.testing=false;if(audioView===view)audioBusy(view.row)}
}
