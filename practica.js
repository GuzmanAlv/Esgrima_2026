"use strict";

const CATEGORIES = [
  ["all","Todas mezcladas","shuffle"],
  ["general","Generales","cards"],
  ["clave","Palabra clave","key"],
  ["geo","Geografía","pin"],
  ["ident","Identificación","user"],
  ["ref","Referencia","bookmark"],
  ["completar-ref","Completa el versículo y da su referencia","list"],
  ["completar-siguiente","Completa el siguiente versículo","pen"],
  ["completar","Completa el versículo","pen"],
  ["memo","Memorización","brain"]
];
const paths = {
  book:'<path d="M3 4.8c3.2-1.1 6.4-.5 9 1.6 2.6-2.1 5.8-2.7 9-1.6v13.4c-3.2-1-6.4-.5-9 1.6-2.6-2.1-5.8-2.6-9-1.6zM12 6.4v13.4"/><path d="M6 8.1c1.3 0 2.3.3 3.4.9M15 9c1.1-.6 2.1-.9 3.2-.9"/>',
  books:'<rect x="3" y="4" width="4" height="16" rx="1"/><path d="M10 4h3v16h-3zM15 5l3-1 4 15-3 1z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.4a2.6 2.6 0 1 1 4.1 2c-1.4.9-1.6 1.2-1.6 2.4m0 2.6h.01"/>',
  cards:'<rect x="6" y="7" width="14" height="13" rx="2"/><path d="M15.8 4H5a2 2 0 0 0-2 2v9"/>',
  shuffle:'<path d="M3 6h2.8c4.7 0 7 12 12 12H21m-3-3 3 3-3 3M3 18h2.8c1.6 0 3-1.5 4.3-3.6M14 9.5C15.4 7.4 16.6 6 18 6h3m-3-3 3 3-3 3"/>',
  sliders:'<path d="M3 7h7m4 0h7M3 17h11m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  key:'<circle cx="8" cy="8" r="4.6"/><path d="m11.5 11.5 8.8 8.8m-3-3 2.5-2.5m-5 .1 2.5-2.5"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2"/>',
  user:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20v-2a7 6 0 0 1 14 0v2z"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  list:'<path d="M6 3h12v18H6zM9 7h6m-6 4h6m-6 4h4"/>',
  pen:'<path d="m4 15 11.5-11.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM13.5 5.5l5 5"/>',
  brain:'<path d="M12 5c-2-4-6-2-6 1-3 0-4 4-2 6-3 3 0 7 3 7 1 3 5 3 5-1V5zm0 0c2-4 6-2 6 1 3 0 4 4 2 6 3 3 0 7-3 7-1 3-5 3-5-1M7 9c1 0 2 1 2 2m9 2c-2 0-3 1-3 3"/>',
  eye:'<path d="M2 12s3.9-7 10-7 10 7 10 7-3.9 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  reset:'<path d="M3.2 10A9 9 0 1 1 5 18M3 4v6h6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
}
const $ = id => document.getElementById(id);
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const records = new Map(PREGUNTAS.map(card=>[card.id,card]));
const sets = new Map(CATEGORIES.map(([key])=>[key,PREGUNTAS.filter(c=>key==="all" || c.category===key).map(c=>c.id)]));
const names = Object.fromEntries(CATEGORIES.map(([key,name])=>[key,name]));
const icons = Object.fromEntries(CATEGORIES.map(([key,,symbol])=>[key,symbol]));
const storageKey = "esgrima-corintios-2026-v1";
function shuffle(ids) {
  const deck=ids.slice();
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
function loadState(){
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved && sets.has(saved.selected) && saved.rounds && typeof saved.rounds==="object") return saved;
  }catch{}
  return {selected:"all",rounds:{}};
}
// Carry an existing 21-card round into its two Word categories in the same order.
function splitSavedRound(saved){
  const old=saved.rounds.completar;
  const groups=["completar-siguiente","completar"];
  const previousSize=groups.reduce((sum,key)=>sum+sets.get(key).length,0);
  if(!Array.isArray(old?.deck) || old.deck.length!==previousSize ||
    new Set(old.deck).size!==previousSize || !old.deck.every(id=>groups.includes(records.get(id)?.category)) ||
    !Number.isInteger(old.index) || old.index<0 || old.index>previousSize)return;

  const current=old.deck[old.index];
  for(const key of groups){
    const belongs=id=>records.get(id).category===key;
    const index=old.deck.slice(0,old.index).filter(belongs).length;
    saved.rounds[key]={deck:old.deck.filter(belongs),index,completed:index,shown:Boolean(old.shown && current && belongs(current))};
  }
  if(saved.selected==="completar" && current)saved.selected=records.get(current).category;
}
const state=loadState();
splitSavedRound(state);
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
function newRound(key){return {deck:shuffle(sets.get(key)),index:0,completed:0,shown:false};}
function select(key){
  const ids=sets.get(key);
  const round=state.rounds[key];
  if(!round || !Array.isArray(round.deck) || round.deck.length!==ids.length ||
    new Set(round.deck).size!==ids.length || !round.deck.every(id=>ids.includes(id)) ||
    !Number.isInteger(round.index) || round.index<0 || round.index>ids.length || typeof round.shown!=="boolean") state.rounds[key]=newRound(key);
  const active=state.rounds[key];
  if(!Number.isInteger(active.completed) || active.completed<active.index || active.completed>ids.length)active.completed=active.index;
  state.selected=key;
  save();
  display();
}
for(const [key,name,symbol] of CATEGORIES){
  const count=sets.get(key).length;
  const button=document.createElement("button");
  button.type="button";button.className="cat";button.dataset.key=key;
  button.innerHTML=icon(symbol)+'<span>'+name+'</span><span class="num">'+count+'</span>';
  button.onclick=()=>select(key);
  $("categories").append(button);
  if(key==="all") $("categories").append(document.createElement("hr"));
  $("mobile-category").add(new Option(name+" ("+count+")",key));
}
$("mobile-category").onchange=e=>select(e.target.value);
function addText(tag,cls,value){
  const el=document.createElement(tag);el.className=cls;el.textContent=value;$("content").append(el);
}
function setAction(symbol,label){
  $("action").innerHTML=icon(symbol)+"<span>"+label+"</span>";
}
function showAnswer(card){
  if(card.question) addText("p","answer-question",card.question);
  const m=card.answer.match(/\s*\(?([12]\s*(?:Corintios|Co\.?)\s*\d+\s*:\s*\d+(?:[-–]\d+)?)\)?\.?$/i);
  addText("p","answer-text",m?card.answer.slice(0,m.index).trim():card.answer);
  if(m)addText("p","answer-ref",m[1]);
}
function display(){
  const key=state.selected,round=state.rounds[key],total=round.deck.length;
  const complete=round.index===total, back=round.shown&&!complete;
  const card=complete?null:records.get(round.deck[round.index]);
  const cat=card?.category||key;
  document.querySelectorAll(".cat").forEach(b=>b.setAttribute("aria-pressed",b.dataset.key===key));
  $("mobile-category").value=key;
  $("round-name").textContent=key==="all"?"Práctica mixta":"Práctica por categoría";
  $("category-label").innerHTML=icon(complete?"check":icons[cat])+"<span>"+(complete?"Ronda completada":names[cat])+"</span>";
  $("face-label").textContent=complete?"":(back?"Respuesta":"Tarjeta")+" "+(round.index+1)+" / "+total;
  $("card").className="card"+(complete?" finished":back?" answer":"");
  const area=$("content");area.replaceChildren();area.classList.remove("appear");void area.offsetWidth;area.classList.add("appear");
  if(complete){
    addText("h3","cue long",key==="all"?"¡Completaron todas las preguntas!":"¡Categoría completada!");
    addText("p","finish-text","Repasaron "+total+(total===1?" tarjeta.":" tarjetas."));
    setAction("shuffle","Empezar otra ronda");
  }else if(back){
    showAnswer(card);
    setAction(round.index+1===total?"check":"cards",round.index+1===total?"Completar ronda":"Siguiente tarjeta");
  }else{
    const short=!["memo","ref","clave"].includes(cat);
    addText("h3","cue"+(card.cue.length>29?" long":""),card.cue+(short?"…":""));
    setAction("eye","Mostrar respuesta");
  }
  $("shortcut-label").textContent=complete?"para volver a practicar":back?"para continuar":"para revelar";
  $("progress").max=total;$("progress").value=round.completed;
  $("progress-count").textContent=round.completed+" de "+total;
  $("round-status").textContent=round.completed===total?"Ronda terminada":round.completed===0?"Sin tarjetas completadas":round.completed+(round.completed===1?" tarjeta completada":" tarjetas completadas");
  $("previous").disabled=round.index===0;
  $("restart").disabled=complete;
}
function advance(){
  const key=state.selected,r=state.rounds[key];
  if(r.index===r.deck.length)state.rounds[key]=newRound(key);
  else if(r.shown){
    r.index++;
    r.completed=Math.max(r.completed,r.index);
    r.shown=false;
  }
  else r.shown=true;
  save();display();
}
$("action").onclick=advance;
$("previous").onclick=()=>{
  const round=state.rounds[state.selected];
  if(round.index===0)return;
  round.index--;
  round.shown=false;
  save();
  display();
};
const dlg=$("dialog");dlg.setAttribute("aria-labelledby","dialog-title");
$("close-dialog").onclick=()=>dlg.close();
function dialog(title,body,confirm,act,cancel=false){
  $("dialog-title").textContent=title;$("dialog-body").innerHTML=body;
  $("dialog-actions").replaceChildren();
  if(cancel){const b=document.createElement("button");b.textContent="Cancelar";b.className="cancel";b.onclick=()=>dlg.close();$("dialog-actions").append(b);}
  const b=document.createElement("button");b.className="primary";b.textContent=confirm;
  b.onclick=()=>{dlg.close();if(act)act();};$("dialog-actions").append(b);dlg.showModal();
}
$("help").onclick=()=>dialog("Cómo practicar","<ol><li>Elige una categoría o mezcla las 178 preguntas.</li><li>Lee la pista. Recita en voz alta lo que pide la categoría. En las generales, di la pregunta completa y su respuesta.</li><li>Revela la respuesta, compruébala y pasa a la siguiente tarjeta.</li></ol><p>Cada ronda conserva su avance en este navegador y termina cuando has recorrido todas sus tarjetas.</p>","Entendido");
$("restart").onclick=()=>dialog("¿Reiniciar esta ronda?","<p>Volverás a la primera tarjeta con un nuevo orden. Se borrará el avance de esta ronda.</p>","Reiniciar",()=>{state.rounds[state.selected]=newRound(state.selected);save();display();},true);
document.addEventListener("keydown",e=>{
  if(e.code!=="Space" || e.altKey || e.ctrlKey || e.metaKey || dlg.open || e.target.closest("select,input,textarea"))return;
  if(e.target.closest("button") && e.target.closest("button")!==$("action"))return;
  e.preventDefault();if(!e.repeat)advance();
});
select(state.selected);
