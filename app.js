'use strict';
const $ = id => document.getElementById(id);
const key = 'project-monitor-v1';
const statuses = ['Not started','In progress','Overdue','Completed'];
function date(offset=0){
  const d = new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
const pretty = d => new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const escapeHTML = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const done = p => p.tasks.filter(t=>t.done).length;
function status(p){
  if(p.tasks.length && done(p)===p.tasks.length) return 3;
  if(p.due<date()) return 2;
  return done(p)?1:0;
}
function samples(){
  return [
    ['Library portal','Asha Rao',-2,2,'Catalogue,Search,Book renewals,User testing'],
    ['Campus website','Arun Das',3,3,'Site map,Wireframes,Page layouts,Mobile testing'],
    ['Science exhibition','Maya Shah',7,1,'Theme,Exhibits,Invitations,Setup,Presentations'],
    ['Student survey','Neha Roy',12,0,'Questions,Collect responses,Analyse results'],
    ['Attendance tracker','Dev Kumar',-4,3,'Design,Development,Testing']
  ].map(([name,owner,days,n,list])=>({name,owner,due:date(days),sample:true,tasks:list.split(',').map((name,i)=>({name,done:i<n}))}));
}
let projects=[],editing,visible=[];
try{
  projects=JSON.parse(localStorage.getItem(key))??samples();
  localStorage.setItem(key,JSON.stringify(projects));
}catch{$('warning').textContent='Browser storage unavailable. Changes may be lost when you close this page.'}
function save(next){
  try{localStorage.setItem(key,JSON.stringify(next));}
  catch{$('warning').textContent='Unable to save to browser storage. Changes are temporary.'}
  projects=next;
  $('editor').close();
  render();
}
statuses.forEach((s,i)=>$('filter').add(new Option(s,i)));
function render(){
  $('today').textContent=pretty(date());
  const total=projects.flatMap(p=>p.tasks).length;
  const finished=projects.reduce((n,p)=>n+done(p),0);
  const pct=total?Math.round(100*finished/total):0;
  $('stats').innerHTML='<article><span>Total projects</span><strong>'+projects.length+'</strong></article>'+
   '<article><span>Completed projects</span><strong style="color:#087560">'+projects.filter(p=>status(p)===3).length+'</strong></article>'+
   '<article><span>Overdue projects</span><strong style="color:#bb462d">'+projects.filter(p=>status(p)===2).length+'</strong></article>'+
   '<article class="row"><div><span>Tasks completed</span><strong>'+pct+'%</strong></div><div class="ring" style="--pct:'+pct+'%"></div></article>';
  const query=$('search').value.toLowerCase().trim(), filter=$('filter').value;
  visible=projects.filter(p=>(p.name+' '+p.owner).toLowerCase().includes(query)&&(!filter||String(status(p))===filter));
  $('rows').replaceChildren();
  for(const p of visible){
    const row=$('rows').insertRow(), n=done(p), size=p.tasks.length, percent=size?Math.round(n*100/size):0;
    row.innerHTML='<td><button>'+escapeHTML(p.name)+'</button><small>'+n+' of '+size+' tasks'+(p.sample?' · Sample':'')+'</small></td><td>'+escapeHTML(p.owner)+'</td><td>'+pretty(p.due)+'</td><td><progress aria-label="Completion" value="'+percent+'" max="100"></progress>'+percent+'%</td><td><span class="tag s'+status(p)+'">'+statuses[status(p)]+'</span></td>';
    row.querySelector('button').onclick=()=>edit(p);
  }
  $('count').textContent=visible.length?'Showing '+visible.length+' of '+projects.length+' projects':projects.length?'No matching projects':'Create your first project to get started.';
  $('clear').hidden=!projects.some(p=>p.sample);
  $('download').disabled=!visible.length;
}
function addTask(t={name:'',done:false}){
  const line=document.createElement('div');
  line.className='task';
  line.innerHTML='<input type="checkbox" aria-label="Completed"><input type="text" placeholder="Task name" required pattern=".*\\S.*" maxlength="150" aria-label="Task name"><button type="button" aria-label="Remove task">×</button>';
  line.children[0].checked=t.done;
  line.children[1].value=t.name;
  line.children[2].onclick=()=>line.remove();
  $('tasks').append(line);
  return line.children[1];
}
function edit(p){
  editing=p;
  $('heading').textContent=p?'Edit project':'New project';
  $('project').value=p?.name??'';
  $('owner').value=p?.owner??'';
  $('due').value=p?.due??date(7);
  $('tasks').replaceChildren();
  p?.tasks.forEach(addTask);
  $('remove').hidden=!p;
  $('editor').showModal();
}
$('form').onsubmit=e=>{
  e.preventDefault();
  const tasks=Array.from($('tasks').children,line=>({name:line.children[1].value.trim(),done:line.children[0].checked}));
  const project={name:$('project').value.trim(),owner:$('owner').value.trim(),due:$('due').value,tasks};
  $('search').value=$('filter').value='';
  save(editing?projects.map(p=>p===editing?project:p):[project,...projects]);
};
$('add').onclick=()=>addTask().focus();
$('create').onclick=()=>edit();
$('closeBtn').onclick=()=>$('editor').close();
$('remove').onclick=()=>{if(confirm('Delete this project and all its tasks?'))save(projects.filter(p=>p!==editing))};
$('clear').onclick=()=>{if(confirm('Remove all unedited sample projects?'))save(projects.filter(p=>!p.sample))};
$('search').oninput=$('filter').onchange=render;
$('download').onclick=()=>{
  const rows=[['Project','Owner','Due','Completed tasks','Total tasks','Status'],...visible.map(p=>[p.name,p.owner,p.due,done(p),p.tasks.length,statuses[status(p)]])];
  const quote=v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":"")+String(v).replaceAll('"','""')+'"';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  a.download='projects.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
render();
setInterval(render,60000);
