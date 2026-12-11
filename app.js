'use strict';
const byId=id=>document.getElementById(id);
const starter=[
 {id:'khinkali',title:'Тісто для хінкалі',cuisine:'Грузинська',ingredients:'500 г пшеничного борошна\n230–250 мл води\n1 ч. л. солі',steps:'Розчини сіль у воді. Додай до борошна спочатку 230 мл, решту підливай поступово.\nВиміси до однорідності. Накрий і залиш на 30–40 хвилин.\nПоділи на шматочки та розкачай кружальця для начинки.',note:'Стартовий варіант для проби.'},
 {id:'deruny',title:'Картопляні деруни',cuisine:'Українська',ingredients:'500 г картоплі\n1 невелика цибулина\n1 яйце\n1 ст. л. борошна\nСіль та олія для смаження',steps:'Дрібно натри картоплю й цибулю. Злегка відіжми зайву рідину.\nДодай яйце, борошно й сіль.\nВикладай ложкою тонкі деруни на розігріту сковорідку з олією. Смаж на середньому вогні з обох боків до золотистої скоринки й м’якої середини.',note:'Подавати зі сметаною.'}
];
const key='rodynna-recipes-v1', fields=['title','cuisine','ingredients','steps','note'];
function valid(r){return r&&typeof r.id==='string'&&r.id.length>0&&fields.every(f=>typeof r[f]==='string'&&(f==='note'||r[f].trim()));}
let saved=[],filter='',editing=null,readable=true;
try{saved=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(saved)||!saved.every(valid))throw Error();}catch{saved=[];readable=false;byId('message').textContent='Не вдалося прочитати локальну колекцію. Перевір доступ браузера до сховища.';}
function collection(){return [...new Map([...starter,...saved].map(r=>[r.id,r])).values()];}
function merge(records){if(!readable)throw Error();const next=[...new Map([...saved,...records].map(r=>[r.id,r])).values()];localStorage.setItem(key,JSON.stringify(next));saved=next;}
function element(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
function render(){const all=collection(), cuisines=[...new Set(all.map(r=>r.cuisine))].sort((a,b)=>a.localeCompare(b,'uk'));const filters=byId('filters'),cards=byId('cards');filters.replaceChildren();cards.replaceChildren();byId('cuisines').replaceChildren(...cuisines.map(c=>element('option',c)));
for(const name of ['',...cuisines]){const btn=element('button',name||'Усі кухні');btn.setAttribute('aria-pressed',String(filter===name));btn.onclick=()=>{filter=name;render();};filters.append(btn);}
for(const r of all.filter(r=>!filter||r.cuisine===filter)){const card=element('button','');card.className='card';card.append(element('small',r.cuisine+' кухня'),element('b',r.title),element('span',r.ingredients.split('\n').slice(0,2).join(' · ')));card.onclick=()=>show(r);cards.append(card);}}
function show(r){const dialog=byId('detail'), article=dialog.querySelector('article'), edit=element('button','Редагувати');article.replaceChildren(element('small',r.cuisine+' кухня'),element('h2',r.title),element('h3','Інгредієнти'),element('p',r.ingredients),element('h3','Приготування'),element('p',r.steps));if(r.note)article.append(element('h3','Мої примітки'),element('p',r.note));edit.onclick=()=>{dialog.close();formOpen(r);};article.append(edit);dialog.showModal();}
const form=document.querySelector('form');
function formOpen(r){editing=r?.id||null;form.reset();for(const f of fields)form.elements[f].value=r?.[f]||'';byId('formTitle').textContent=r?'Редагувати рецепт':'Додати рецепт';byId('error').textContent='';byId('editor').showModal();}
byId('add').onclick=()=>formOpen();document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
form.onsubmit=e=>{e.preventDefault();const record={id:editing||crypto.randomUUID()};for(const f of fields)record[f]=form.elements[f].value.trim();if(!valid(record)){byId('error').textContent='Заповни назву, кухню, інгредієнти та приготування.';return;}try{merge([record]);}catch{byId('error').textContent='Не вдалося зберегти рецепт у браузері.';return;}filter=record.cuisine;byId('editor').close();render();show(record);};
byId('backup').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(collection(),null,2)],{type:'application/json'}));const a=element('a','');a.href=url;a.download='rodynna-kukhnia.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
byId('restore').onclick=()=>byId('file').click();byId('file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const records=JSON.parse(await file.text());if(!Array.isArray(records)||!records.every(valid))throw Error();merge(records);filter='';render();byId('message').textContent='Копію імпортовано.';}catch{byId('message').textContent='Не вдалося імпортувати копію. Перевір JSON-файл і доступ до сховища.';}e.target.value='';};
render();
