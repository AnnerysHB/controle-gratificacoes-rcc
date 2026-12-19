(function(){
  var TZ='America/Sao_Paulo', CYCLE=20*60*1000, KEY='rcc-gratificacoes-v1';
  var items=[], editing=null, armed=null, armTimer=null;
  var TRASH='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
  function ico(p){ return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
  var PENCIL=ico('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>');
  var STAR=ico('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>');
  var FUNCS=['Recepção','Sentinela','Operadores','Auxiliar Operacional (AO)','Cabo da Guarda (CG)','Auxiliar do Cabo da Guarda (ACG)','Oficial da Guarda (OG)'];
  function funcOpts(sel){
    var list=FUNCS.slice();
    if(sel&&list.indexOf(sel)<0) list.push(sel);
    return (sel?'':'<option value="">Selecione a função</option>')+list.map(function(f){return '<option value="'+esc(f)+'"'+(f===sel?' selected':'')+'>'+esc(f)+'</option>';}).join('');
  }
  document.getElementById('func').innerHTML=funcOpts('');
  try{ items=JSON.parse(localStorage.getItem(KEY)||'[]'); if(!Array.isArray(items)) items=[]; }catch(e){ items=[]; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(items)); }catch(e){} }

  var fTime=new Intl.DateTimeFormat('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  var fHM=new Intl.DateTimeFormat('pt-BR',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false});
  var fDate=new Intl.DateTimeFormat('pt-BR',{timeZone:TZ,weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'});
  var fISO=new Intl.DateTimeFormat('en-CA',{timeZone:TZ});
  function hm(ts){ return fHM.format(new Date(ts)); }
  function pad(n){ return (n<10?'0':'')+n; }
  function mmss(ms){ var s=Math.max(0,Math.floor(ms/1000)); return pad(Math.floor(s/60))+':'+pad(s%60); }
  function hms(ms){ var s=Math.max(0,Math.floor(ms/1000)); return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60))+':'+pad(s%60); }
  function esc(t){ return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  // Brasília não tem horário de verão desde 2019: offset fixo de -03:00
  function tsFromHM(v){
    var d=fISO.format(new Date()), ts=Date.parse(d+'T'+v+':00-03:00');
    if(ts>Date.now()+60000) ts-=86400000;
    return ts;
  }

  function render(){
    var box=document.getElementById('cards');
    document.getElementById('count').textContent=pad(items.length)+' REGISTRO'+(items.length===1?'':'S');
    if(!items.length){
      box.innerHTML='<div class="empty"><b>Nenhum acompanhamento ativo</b>Registre um policial para iniciar o monitoramento.</div>';
      return;
    }
    box.innerHTML=items.map(function(it,i){
      if(editing===it.id){
        return '<div class="card edit" data-id="'+it.id+'">'+
          '<div class="nick">Editar registro</div>'+
          '<label>NICK</label><input class="e-nick" maxlength="40" value="'+esc(it.nick)+'">'+
          '<label>FUNÇÃO</label><select class="e-func">'+funcOpts(it.func)+'</select>'+
          '<label>HORÁRIO DE INÍCIO</label><input class="e-start" type="time" value="'+hm(it.start)+'">'+
          '<div class="err e-err"></div>'+
          '<div class="row"><button class="ok" data-a="saveEdit">SALVAR</button><button data-a="cancelEdit">CANCELAR</button></div></div>';
      }
      var chips=it.grats.length?'<div class="chips">'+it.grats.map(function(g){return '<span>★ '+hm(g)+'</span>';}).join('')+'</div>':'';
      return '<div class="card" data-id="'+it.id+'">'+
        '<div class="top"><div><div class="nick"><span style="color:var(--muted);font-size:12px;margin-right:6px">'+pad(i+1)+'</span>'+esc(it.nick)+'</div>'+
        '<div class="func">'+esc(it.func)+'</div></div><span class="badge">EM SERVIÇO</span></div>'+
        '<div class="clocks"><div class="box total"><small>TEMPO EM FUNÇÃO</small><b class="t-total">00:00:00</b></div>'+
        '<div class="box cycle"><small>PRÓXIMA GRATIFICAÇÃO</small><b class="t-cycle">20:00</b></div></div>'+
        '<div class="bar"><i></i></div>'+
        '<div class="foot"><div class="meta">Início às <b>'+hm(it.start)+'</b><br>Gratificações: <b>'+it.grats.length+'</b>'+(it.grats.length?' · última às <b>'+hm(it.grats[it.grats.length-1])+'</b>':'')+'</div>'+
        '<div class="acts"><button class="ic" data-a="edit" title="Editar">'+PENCIL+'</button>'+
        '<button class="ic star" data-a="star" title="Gratificar (libera ao fim dos 20 minutos)" disabled>'+STAR+'</button>'+
        '<button class="ic del'+(armed===it.id?' arm':'')+'" data-a="del" title="Excluir registro">'+(armed===it.id?'CONFIRMAR?':TRASH)+'</button></div></div>'+
        chips+'</div>';
    }).join('');
    tick();
  }

  function tick(){
    var n=new Date();
    document.getElementById('now').textContent=fTime.format(n);
    document.getElementById('today').textContent=fDate.format(n);
    var now=n.getTime();
    document.querySelectorAll('.card[data-id]:not(.edit)').forEach(function(c){
      var it=items.find(function(x){return x.id===c.dataset.id;}); if(!it) return;
      var el=now-it.cycleStart, rem=Math.max(0,CYCLE-el), ready=rem===0;
      c.querySelector('.t-total').textContent=hms(now-it.start);
      c.querySelector('.t-cycle').textContent=mmss(rem);
      c.querySelector('.bar i').style.width=Math.min(100,el/CYCLE*100)+'%';
      c.classList.toggle('ready',ready);
      c.querySelector('.badge').textContent=ready?'GRATIFICAR AGORA':'EM SERVIÇO';
      c.querySelector('.star').disabled=!ready;
    });
  }

  function valid(nick,func,time){
    if(!nick.trim()) return 'Informe o nick do policial.';
    if(!func.trim()) return 'Selecione a função desempenhada.';
    if(!time) return 'Informe o horário de início da função.';
    return '';
  }

  document.getElementById('nowBtn').onclick=function(){ document.getElementById('start').value=hm(Date.now()); };
  document.getElementById('add').onclick=function(){
    var nick=document.getElementById('nick'), func=document.getElementById('func'), st=document.getElementById('start');
    var m=valid(nick.value,func.value,st.value), er=document.getElementById('err');
    er.textContent=m; if(m) return;
    var ts=tsFromHM(st.value);
    items.push({id:'i'+Date.now()+Math.floor(Math.random()*1000),nick:nick.value.trim(),func:func.value.trim(),start:ts,cycleStart:ts,grats:[]});
    save(); nick.value=''; func.value=''; st.value=''; render();
  };

  document.getElementById('cards').addEventListener('click',function(e){
    var b=e.target.closest('button[data-a]'); if(!b) return;
    var c=b.closest('.card'), it=items.find(function(x){return x.id===c.dataset.id;}); if(!it) return;
    var a=b.dataset.a;
    if(a==='star'){
      var now=Date.now();
      if(now-it.cycleStart<CYCLE) return;
      it.grats.push(now); it.cycleStart=now; save(); render();
    } else if(a==='del'){
      if(armed===it.id){
        items=items.filter(function(x){return x.id!==it.id;}); armed=null; clearTimeout(armTimer); save(); render();
      } else {
        armed=it.id; clearTimeout(armTimer);
        armTimer=setTimeout(function(){armed=null;render();},3000); render();
      }
    } else if(a==='edit'){ editing=it.id; render(); }
    else if(a==='cancelEdit'){ editing=null; render(); }
    else if(a==='saveEdit'){
      var nk=c.querySelector('.e-nick').value, fn=c.querySelector('.e-func').value, tm=c.querySelector('.e-start').value;
      var m=valid(nk,fn,tm); c.querySelector('.e-err').textContent=m; if(m) return;
      var ts=tsFromHM(tm), semGrat=it.grats.length===0;
      it.nick=nk.trim(); it.func=fn.trim();
      if(ts!==it.start){ it.start=ts; if(semGrat) it.cycleStart=ts; }
      editing=null; save(); render();
    }
  });

  render();
  var root=document.documentElement, themeBtn=document.getElementById('theme');
  function setTheme(t,persist){
    root.setAttribute('data-theme',t);
    themeBtn.textContent=t==='dark'?'☀ MODO CLARO':'☾ MODO ESCURO';
    if(persist){ try{ localStorage.setItem('rcc-theme',t); }catch(e){} }
  }
  var savedTheme=null; try{ savedTheme=localStorage.getItem('rcc-theme'); }catch(e){}
  setTheme(savedTheme==='light'||savedTheme==='dark'?savedTheme:(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),false);
  themeBtn.onclick=function(){ setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark',true); };
  setInterval(tick,250);
})();
