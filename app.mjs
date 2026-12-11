import {deviceCheck,generate} from './engine.mjs';
import {zipSync} from './vendor/fflate.mjs';
const $=id=>document.getElementById(id);
const strings={
 ur:{testTitle:'فون پر تصویر بنانے کی آزمائش',details:'SD-Turbo · 512 × 512 پکسل۔ پہلی بار ماڈل کے لیے تقریباً 1.74 GB ڈاؤنلوڈ اور اضافی خالی میموری درکار ہے۔ پرامپٹ آپ کے فون پر رہتا ہے۔',check:'فون چیک کریں',promptLabel:'ہر سین کا پرامپٹ الگ سطر میں لکھیں',add:'سین شامل کریں',run:'زیرِ انتظار سین بنائیں',failed:'ناکام سین دوبارہ بنائیں',pause:'موجودہ سین کے بعد روکیں',zip:'مکمل تصاویر کی ZIP',one:'تصویر بنائیں',again:'دوبارہ بنائیں',save:'PNG محفوظ کریں',choose:'نئی تصویر رکھیں',discard:'پہلی تصویر رکھیں',pending:'زیرِ انتظار',done:'مکمل',error:'ناکام',working:'جاری ہے',download:'ماڈل ڈاؤنلوڈ',infer:'ماڈل چل رہا ہے',ready:'WebGPU دستیاب ہے۔ مکمل مطابقت پہلی تصویر بننے پر معلوم ہوگی۔',WEBGPU:'اس براؤزر میں WebGPU دستیاب نہیں۔ HTTPS پر تازہ Chrome میں کھولیں۔',STORAGE:'مقامی اسٹوریج دستیاب نہیں۔',ok:'پہلی بار تقریباً 1.74 GB ماڈل ڈاؤنلوڈ ہوگا۔ کیا جنریشن شروع کریں؟',empty:'پہلے پرامپٹ درج کریں۔',sec:'سیکنڈ',first:'بلک جنریشن سے پہلے ایک سین پر «تصویر بنائیں» دبائیں۔',err:'عمل مکمل نہیں ہوا',candidate:'نیا نتیجہ',old:'محفوظ نتیجہ',none:'اس قطار کے لیے کوئی سین موجود نہیں۔',storage:'پروجیکٹ محفوظ نہیں ہوا۔ دستیاب اسٹوریج چیک کریں۔',partial:'کچھ سین ابھی نامکمل ہیں۔ دستیاب تصاویر کی ZIP بنائیں؟'},
 en:{testTitle:'On-device image test',details:'SD-Turbo · 512 × 512 pixels. The first model download is about 1.74 GB and requires additional working memory. Prompts stay on your device.',check:'Check device',promptLabel:'Enter one scene prompt per line',add:'Add scenes',run:'Generate pending',failed:'Retry failed',pause:'Stop after this scene',zip:'Export completed ZIP',one:'Generate image',again:'Regenerate',save:'Save PNG',choose:'Keep new image',discard:'Keep original',pending:'Pending',done:'Complete',error:'Failed',working:'Running',download:'Downloading model',infer:'Running model',ready:'WebGPU is available. Generate one image to test full compatibility.',WEBGPU:'WebGPU is unavailable. Open the HTTPS site in an updated Chrome browser.',STORAGE:'Local storage is unavailable.',ok:'First use downloads about 1.74 GB of model files. Start generation?',empty:'Enter a prompt first.',sec:'seconds',first:'Generate one scene individually before starting a batch.',err:'Operation failed',candidate:'New result',old:'Saved result',none:'No matching scenes.',storage:'Project could not be saved. Check available storage.',partial:'Some scenes are incomplete. Export available images?'}
};
let lang=localStorage.getItem('bis-lang')||'ur',scenes=[],busy=false,stop=false,consent=false,urls=[],progress='',detail='';
const t=k=>(strings[lang]||strings.ur)[k]||k;
const filename=s=>'Scene_'+String(s.id).padStart(3,'0');
const open=indexedDB.open('bulk-image-studio-v1',1);
open.onupgradeneeded=()=>open.result.createObjectStore('scenes',{keyPath:'id'});
const db=await new Promise((ok,no)=>{open.onsuccess=()=>ok(open.result);open.onerror=()=>no(open.error)});
const all=db.transaction('scenes').objectStore('scenes').getAll();
scenes=await new Promise((ok,no)=>{all.onsuccess=()=>ok(all.result);all.onerror=()=>no(all.error)});
const save=s=>new Promise((ok,no)=>{const tx=db.transaction('scenes','readwrite');tx.objectStore('scenes').put(s);tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
for(const s of scenes)if(s.state==='working'){s.state='error';await save(s)}
function notify(k='',d=''){progress=k;detail=d;$('notice').textContent=[t(k),d].filter(Boolean).join(' · ')}
function link(blob,name){const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function element(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function draw(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ur'?'rtl':'ltr';$('lang').value=lang;
  for(const id of ['testTitle','details','check','promptLabel','add','run','failed','pause','zip'])$(id).textContent=t(id);
  $('add').disabled=$('run').disabled=$('failed').disabled=$('zip').disabled=busy;$('pause').disabled=!busy||stop;
  $('device').textContent=t($('device').dataset.key||'');notify(progress,detail);
  urls.forEach(URL.revokeObjectURL);urls=[];$('list').replaceChildren();
  for(const s of scenes){
    const card=element('article','');card.append(element('h2',filename(s)+' · '+t(s.state)));
    const edit=document.createElement('textarea');edit.dir='auto';edit.value=s.prompt;edit.disabled=busy;edit.setAttribute('aria-label',filename(s));
    edit.oninput=()=>{s.prompt=edit.value;save(s).catch(()=>notify('storage'))};card.append(edit);
    function button(k,fn){const b=element('button',t(k));b.disabled=busy;b.onclick=fn;card.append(b)}
    function preview(blob,label){const img=document.createElement('img');img.alt=t(label);img.src=URL.createObjectURL(blob);urls.push(img.src);card.append(img)}
    if(s.image){preview(s.image,'old');button('save',()=>link(s.image,filename(s)+'.png'))}
    if(s.candidate){
      preview(s.candidate,'candidate');
      for(const k of ['choose','discard'])button(k,async()=>{if(k==='choose')s.image=s.candidate;s.candidate=null;await save(s);draw()});
    }else button(s.image||s.state==='error'?'again':'one',()=>start([s]));
    if(s.seconds!=null)card.append(element('small',s.seconds+' '+t('sec')));
    if(s.reason)card.append(element('small',t(s.reason)));
    $('list').append(card);
  }
}
async function probe(){try{await deviceCheck();$('device').dataset.key='ready'}catch(e){$('device').dataset.key=e.message}draw()}
async function start(items){
  if(busy)return;if(!items.length)return notify('none');
  if(items.some(s=>!s.prompt.trim()))return notify('empty');
  if(items.length>1&&!scenes.some(s=>s.image))return notify('first');
  busy=true;stop=false;draw();
  try{
    await deviceCheck();
    if(!consent&&!confirm(t('ok')))return;
    consent=true;
    for(const s of items){
      if(stop)break;
      s.state='working';s.reason='';await save(s);draw();const begin=performance.now();
      try{const result=await generate(s.prompt.trim(),notify);if(s.image)s.candidate=result;else s.image=result;s.state='done';s.seconds=Math.round((performance.now()-begin)/1000);notify('done',filename(s))}
      catch(e){s.state='error';s.reason=e.message;notify('err',e.message);stop=true}
      await save(s);draw();
    }
  }catch(e){notify('err',t(e.message))}finally{busy=false;draw()}
}
$('lang').onchange=e=>{lang=e.target.value;localStorage.setItem('bis-lang',lang);draw()};
$('add').onclick=async()=>{const lines=$('entry').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length)return notify('empty');$('add').disabled=true;
  try{for(const prompt of lines){const s={id:(scenes.at(-1)?.id||0)+1,prompt,state:'pending'};await save(s);scenes.push(s)}$('entry').value='';notify()}catch{notify('storage')}finally{draw()}};
$('check').onclick=probe;$('run').onclick=()=>start(scenes.filter(s=>s.state==='pending'));$('failed').onclick=()=>start(scenes.filter(s=>s.state==='error'));$('pause').onclick=()=>{stop=true;draw()};
$('zip').onclick=async()=>{const done=scenes.filter(s=>s.image);if(!done.length)return notify('none');if(done.length<scenes.length&&!confirm(t('partial')))return;const files={};for(const s of done)files[filename(s)+'.png']=new Uint8Array(await s.image.arrayBuffer());link(new Blob([zipSync(files,{level:0})],{type:'application/zip'}),'Scenes.zip')};
draw();probe();
