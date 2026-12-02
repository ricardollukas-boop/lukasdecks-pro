/* DB Pro RC1.2 P84.21.21 — Material Agenda */
(function(){
  'use strict';
  if(window.__DBPRO_P842121_MATERIAL_CENTER__)return;
  window.__DBPRO_P842121_MATERIAL_CENTER__=true;

  var STORAGE='dbproMaterialAgendaV2';
  var NOTES_KEY='dbproMaterialNotesV1';

  var stages=[
    ['foundation','Foundation','🏗️'],
    ['framing','Framing','🪵'],
    ['decking','Deck boards','🟫'],
    ['stairs','Stairs','🪜'],
    ['railing','Railing','🛡️'],
    ['lighting','Lighting','💡'],
    ['finish','Finish','🎨'],
    ['other','Other','📦']
  ];
  var statuses=[
    ['planned','Planned'],
    ['buy','To Purchase'],
    ['ordered','Ordered'],
    ['delivered','Delivered'],
    ['onsite','On Site'],
    ['missing','Missing']
  ];
  var units=['pcs','ft','lf','sf','bags','boxes','rolls','sets'];

  function blank(){return {activeProject:'',projects:{},version:3}}
  function load(){
    try{
      var value=JSON.parse(localStorage.getItem(STORAGE)||'null');
      if(value&&value.projects)return value;
    }catch(_){}
    return blank();
  }
  function save(data){localStorage.setItem(STORAGE,JSON.stringify(data))}
  function uid(){return 'mat-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)}
  function today(){return new Date().toISOString().slice(0,10)}
  function plusDays(n){var d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
  function project(data){
    var name=data.activeProject;
    return name&&data.projects[name]?data.projects[name]:null;
  }
  function esc(v){return String(v||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function label(list,key){var row=list.find(function(x){return x[0]===key});return row?row[1]:key}
  function iconFor(stage){var row=stages.find(function(x){return x[0]===stage});return row?row[2]:'📦'}
  function fmtDate(value){
    if(!value)return'No date';
    var d=new Date(value+'T12:00:00');
    return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  }
  function relativeDate(value){
    if(!value)return'Plan later';
    if(value===today())return'Today';
    if(value===plusDays(1))return'Tomorrow';
    return fmtDate(value);
  }
  function toast(text){
    var el=document.getElementById('dbproMaterialAgendaToast');
    if(!el){
      el=document.createElement('div');
      el.id='dbproMaterialAgendaToast';
      el.className='dbpro-ma-toast';
      document.body.appendChild(el);
    }
    el.textContent=text;el.classList.add('show');
    clearTimeout(el._timer);
    el._timer=setTimeout(function(){el.classList.remove('show')},1700);
  }

  function ensureProject(data,name){
    name=String(name||'').trim();
    if(!name)return false;
    if(!data.projects[name])data.projects[name]={createdAt:new Date().toISOString(),items:[]};
    data.activeProject=name;save(data);return true;
  }

  function createModal(){
    var existing=document.getElementById('dbproMaModal');
    if(existing)return existing;
    var modal=document.createElement('div');
    modal.id='dbproMaModal';
    modal.className='dbpro-ma-modal';
    modal.hidden=true;
    modal.innerHTML=
      '<div class="dbpro-ma-modal-backdrop" data-close="1"></div>'+
      '<section class="dbpro-ma-modal-card" role="dialog" aria-modal="true">'+
        '<header><div><small>MATERIAL AGENDA</small><h3 id="dbproMaModalTitle"></h3></div><button type="button" data-close="1">×</button></header>'+
        '<div id="dbproMaModalBody"></div>'+
        '<footer><button type="button" class="secondary" data-close="1">Cancel</button><button type="button" class="primary" id="dbproMaModalSave">Save</button></footer>'+
      '</section>';
    document.body.appendChild(modal);
    modal.addEventListener('click',function(e){
      if(e.target.closest('[data-close="1"]'))closeModal();
    });
    return modal;
  }
  function closeModal(){
    var modal=createModal();
    modal.hidden=true;
    document.documentElement.classList.remove('dbpro-ma-modal-open');
    document.body.classList.remove('dbpro-ma-modal-open');
  }
  function openModal(options){
    var modal=createModal();
    modal.querySelector('#dbproMaModalTitle').textContent=options.title||'';
    modal.querySelector('#dbproMaModalBody').innerHTML=options.body||'';
    modal.querySelector('#dbproMaModalSave').textContent=options.saveLabel||'Save';
    modal.querySelector('#dbproMaModalSave').onclick=function(){if(options.onSave)options.onSave(modal)};
    modal.hidden=false;
    document.documentElement.classList.add('dbpro-ma-modal-open');
    document.body.classList.add('dbpro-ma-modal-open');
    if(options.autofocus!==false){
      setTimeout(function(){
        var first=modal.querySelector('input,textarea,select');
        if(first)first.focus();
      },70);
    }
  }

  function parseQuickText(text){
    return String(text||'')
      .split(/\n|,|;/)
      .map(function(part){return part.trim()})
      .filter(Boolean)
      .map(function(part){
        var qty=1,unit='pcs',name=part,date=today(),notes='';
        var m=part.match(/^(\d+(?:\.\d+)?)\s*(pcs|ft|lf|sf|bags|boxes|rolls|sets)?\s+(.+)$/i);
        if(m){qty=Number(m[1])||1;unit=m[2]||'pcs';name=m[3]}
        if(/tomorrow|amanh[ãa]/i.test(name)){date=plusDays(1);name=name.replace(/for\s+tomorrow|tomorrow|para\s+amanh[ãa]|amanh[ãa]/ig,'').trim()}
        if(/today|hoje/i.test(name)){date=today();name=name.replace(/for\s+today|today|para\s+hoje|hoje/ig,'').trim()}
        var stage='other';
        var low=name.toLowerCase();
        if(/concrete|sonotube|footing|base/.test(low))stage='foundation';
        else if(/joist|beam|post|2x|hanger|structural/.test(low))stage='framing';
        else if(/deck board|tábua|deck screw/.test(low))stage='decking';
        else if(/stair|stringer|tread|escada/.test(low))stage='stairs';
        else if(/rail|spindle|baluster|post cap|guarda/.test(low))stage='railing';
        else if(/light|wire|ilumina/.test(low))stage='lighting';
        else if(/fascia|trim|acabamento/.test(low))stage='finish';
        return {id:uid(),name:name,qty:qty,unit:unit,stage:stage,status:'buy',date:date,notes:notes};
      });
  }

  function mount(panel){
    if(!panel||panel.dataset.materialCenterReady)return;
    panel.dataset.materialCenterReady='1';
    var data=load();

    panel.innerHTML=
      '<div class="dbpro-mc" id="dbproMaterialCenter">'+
        '<section class="dbpro-mc-project">'+
          '<div><span>CURRENT PROJECT</span><select id="dbproMcProject"></select></div>'+
          '<button type="button" data-action="new-project">+ New Project</button>'+
        '</section>'+

        '<section class="dbpro-mc-hero">'+
          '<div><span>DAILY ASSISTANT</span><h2>What needs attention?</h2><p id="dbproMcHeroText">Organize purchases, deliveries and missing materials.</p></div>'+
          '<button type="button" data-action="share">Share</button>'+
        '</section>'+

        '<section class="dbpro-mc-primary-actions dbpro-mc-primary-actions-single">'+
          '<button type="button" class="dbpro-mc-add-main" data-action="add-menu"><span>＋</span><div><b>Add</b><small>Materials, notes, or copy from another project</small></div></button>'+
        '</section>'+

        '<section class="dbpro-mc-attention">'+
          '<div class="dbpro-mc-title"><div><h3>What do I need to do today?</h3><p>Only what requires your attention now.</p></div><span id="dbproMcTodayCount">0</span></div>'+
          '<div id="dbproMcToday"></div>'+
        '</section>'+

        '<section class="dbpro-mc-shopping">'+
          '<div class="dbpro-mc-title"><div><h3>Shopping List</h3><p id="dbproMcShoppingText">No pending items.</p></div><button type="button" data-action="filter-buy">Open List</button></div>'+
          '<div class="dbpro-mc-status-grid" id="dbproMcStats"></div>'+
        '</section>'+

        '<section class="dbpro-mc-notes">'+
          '<div class="dbpro-mc-title"><div><h3>Notes</h3><p>Important project notes.</p></div><button type="button" data-action="note">+ Add Note</button></div>'+
          '<div id="dbproMcNotes"></div>'+
        '</section>'+

        '<section class="dbpro-mc-week">'+
          '<div class="dbpro-mc-title"><div><h3>Upcoming Deliveries</h3><p>Scheduled material deliveries for the next 7 days.</p></div><button type="button" data-action="all">View All</button></div>'+
          '<div id="dbproMcUpcoming"></div>'+
        '</section>'+

        '<section class="dbpro-mc-list" hidden id="dbproMcListSection">'+
          '<div class="dbpro-mc-title"><div><h3>All Materials</h3><p>Search, filter, and update status.</p></div><button type="button" data-action="close-list">Close</button></div>'+
          '<div class="dbpro-mc-filters"><input id="dbproMcSearch" placeholder="Search material"><select id="dbproMcStatus"><option value="">All statuses</option></select><select id="dbproMcStage"><option value="">All stages</option></select></div>'+
          '<div id="dbproMcAll"></div>'+
        '</section>'+
      '</div>';

    var root=panel.querySelector('#dbproMaterialCenter');
    var projectSelect=root.querySelector('#dbproMcProject');
    var statusFilter=root.querySelector('#dbproMcStatus');
    var stageFilter=root.querySelector('#dbproMcStage');
    statuses.forEach(function(x){statusFilter.insertAdjacentHTML('beforeend','<option value="'+x[0]+'">'+x[1]+'</option>')});
    stages.forEach(function(x){stageFilter.insertAdjacentHTML('beforeend','<option value="'+x[0]+'">'+x[1]+'</option>')});

    function notesKey(){return NOTES_KEY+':'+(data.activeProject||'global')}
    function loadNotes(){
      try{return JSON.parse(localStorage.getItem(notesKey())||'[]')}catch(_){return[]}
    }
    function saveNotes(list){localStorage.setItem(notesKey(),JSON.stringify(list))}

    function renderProjects(){
      var names=Object.keys(data.projects);
      projectSelect.innerHTML='';
      if(!names.length){
        projectSelect.innerHTML='<option value="">No active project</option>';
      }else{
        names.sort().forEach(function(name){
          var o=document.createElement('option');o.value=name;o.textContent=name;projectSelect.appendChild(o);
        });
        projectSelect.value=data.activeProject;
      }
    }

    function itemRow(item){
      var row=document.createElement('article');
      row.className='dbpro-mc-item status-'+item.status;
      row.innerHTML=
        '<button type="button" class="dbpro-mc-check" aria-label="Change status"></button>'+
        '<div><strong>'+esc(item.name)+'</strong><small>'+iconFor(item.stage)+' '+esc(item.qty+' '+item.unit)+' · '+esc(relativeDate(item.date))+(item.notes?' · '+esc(item.notes):'')+'</small></div>'+
        '<span>'+esc(label(statuses,item.status))+'</span>'+
        '<button type="button" class="dbpro-mc-more">•••</button>';
      row.querySelector('.dbpro-mc-check').onclick=function(){cycleStatus(item)};
      row.querySelector('.dbpro-mc-more').onclick=function(){openItemModal(item)};
      return row;
    }

    function renderToday(){
      var p=project(data),host=root.querySelector('#dbproMcToday');
      var items=p?p.items.filter(function(x){
        return x.date===today() && !['onsite','delivered'].includes(x.status);
      }):[];
      root.querySelector('#dbproMcTodayCount').textContent=String(items.length);
      if(!p){
        host.innerHTML='<div class="dbpro-mc-empty"><b>Create a project to get started.</b><button data-action="new-project">Create Project</button></div>';
      }else if(!items.length){
        host.innerHTML='<div class="dbpro-mc-ready"><b>✓ All clear for today</b><span>No urgent materials.</span></div>';
      }else{
        host.innerHTML='';
        items.slice(0,5).forEach(function(item){host.appendChild(itemRow(item))});
      }
    }

    function renderUpcoming(){
      var p=project(data),host=root.querySelector('#dbproMcUpcoming');
      var limit=plusDays(7);
      var items=p?p.items.filter(function(x){
        return x.date>today()&&x.date<=limit&&!['onsite','delivered'].includes(x.status);
      }).sort(function(a,b){return a.date.localeCompare(b.date)}):[];
      if(!items.length){
        host.innerHTML='<div class="dbpro-mc-muted">No deliveries are scheduled for the next few days.</div>';
      }else{
        var groups={};
        items.forEach(function(x){(groups[x.date]||(groups[x.date]=[])).push(x)});
        host.innerHTML='';
        Object.keys(groups).slice(0,4).forEach(function(date){
          var card=document.createElement('button');
          card.type='button';card.className='dbpro-mc-day';
          card.innerHTML='<b>'+esc(relativeDate(date))+'</b><span>'+groups[date].length+' materials</span>';
          card.onclick=function(){openList('',date)};
          host.appendChild(card);
        });
      }
    }

    function renderStats(){
      var p=project(data),items=p?p.items:[],counts={buy:0,ordered:0,delivered:0,onsite:0,missing:0};
      items.forEach(function(x){if(counts[x.status]!==undefined)counts[x.status]++});
      root.querySelector('#dbproMcStats').innerHTML=
        '<div><b>'+counts.buy+'</b><span>To Purchase</span></div>'+
        '<div><b>'+counts.ordered+'</b><span>Ordered</span></div>'+
        '<div><b>'+counts.delivered+'</b><span>Delivered</span></div>'+
        '<div><b>'+counts.onsite+'</b><span>On Site</span></div>';
      root.querySelector('#dbproMcShoppingText').textContent=
        counts.buy?counts.buy+' items still need to be purchased.':'No pending items to purchase.';
      root.querySelector('#dbproMcHeroText').textContent=
        (counts.buy===0&&counts.ordered===0&&counts.missing===0)
          ? 'Nothing requires attention.'
          : counts.buy+' items to purchase • '+counts.ordered+' ordered • '+counts.missing+' missing.';
    }

    function renderNotes(){
      var host=root.querySelector('#dbproMcNotes'),notes=loadNotes();
      if(!notes.length){
        host.innerHTML='<div class="dbpro-mc-muted">No notes have been added yet.</div>';
        return;
      }
      host.innerHTML='';
      notes.slice(0,5).forEach(function(note){
        var card=document.createElement('article');
        card.className='dbpro-mc-note';
        card.innerHTML='<p>'+esc(note.text)+'</p><div><small>'+esc(note.created)+'</small><button type="button">Convert to material</button><button type="button">Delete</button></div>';
        var buttons=card.querySelectorAll('button');
        buttons[0].onclick=function(){
          openQuickModal(note.text);
        };
        buttons[1].onclick=function(){
          var list=loadNotes().filter(function(x){return x.id!==note.id});
          saveNotes(list);renderNotes();
        };
        host.appendChild(card);
      });
    }

    function filteredItems(dateOnly){
      var p=project(data);if(!p)return[];
      var search=root.querySelector('#dbproMcSearch').value.toLowerCase().trim();
      var status=statusFilter.value,stage=stageFilter.value;
      return p.items.filter(function(x){
        return (!dateOnly||x.date===dateOnly)&&
          (!search||(x.name+' '+x.notes).toLowerCase().includes(search))&&
          (!status||x.status===status)&&(!stage||x.stage===stage);
      }).sort(function(a,b){return String(a.date).localeCompare(String(b.date))});
    }

    function renderAll(dateOnly){
      var host=root.querySelector('#dbproMcAll'),items=filteredItems(dateOnly);
      if(!items.length){host.innerHTML='<div class="dbpro-mc-muted">No materials found.</div>';return}
      host.innerHTML='';
      items.forEach(function(item){host.appendChild(itemRow(item))});
    }

    function openList(status,dateOnly){
      root.querySelector('#dbproMcListSection').hidden=false;
      statusFilter.value=status||'';
      renderAll(dateOnly||'');
      root.querySelector('#dbproMcListSection').scrollIntoView({behavior:'smooth',block:'start'});
    }

    function refresh(){
      renderProjects();renderToday();renderUpcoming();renderStats();renderNotes();
      if(!root.querySelector('#dbproMcListSection').hidden)renderAll('');
    }

    function openAddMenu(){
      if(!project(data)){openProjectModal();return}
      openModal({
        title:'Add',
        saveLabel:'Close',
        body:
          '<div class="dbpro-mc-add-options">'+
            '<button type="button" data-choice="material"><span>📦</span><div><b>Add materials</b><small>Type or paste multiple items at once</small></div></button>'+
            '<button type="button" data-choice="note"><span>✎</span><div><b>Note</b><small>Record something to remember</small></div></button>'+
            '<button type="button" data-choice="copy"><span>⧉</span><div><b>Copy another project</b><small>Reuse an existing list</small></div></button>'+
          '</div>',
        onSave:function(){closeModal()}
      });
      var modal=createModal();
      modal.querySelectorAll('[data-choice]').forEach(function(button){
        button.onclick=function(){
          var choice=button.dataset.choice;
          closeModal();
          if(choice==='material')openQuickModal('');
          if(choice==='note')openNoteModal();
          if(choice==='copy')copyProject();
        };
      });
    }

    function openProjectModal(){
      openModal({
        title:'New Project',saveLabel:'Create Project',
        body:'<label class="dbpro-ma-field"><span>Job name</span><input id="dbproMcProjectName" placeholder="Ex: Deck Kendall Park"></label>',
        onSave:function(modal){
          var name=modal.querySelector('#dbproMcProjectName').value.trim();
          if(!name){toast('Enter the job name');return}
          ensureProject(data,name);closeModal();refresh();toast('Job created');
        }
      });
    }

    function openQuickModal(prefill){
      if(!project(data)){openProjectModal();return}
      openModal({
        title:'Add materials',
        saveLabel:'Add materials',
        body:
          '<p class="dbpro-mc-help">Type or paste multiple materials. Separate each item with a comma or a new line.</p>'+
          '<textarea id="dbproMcQuickText" class="dbpro-mc-quick-text" rows="8" inputmode="text" placeholder="6 fascia 12 ft&#10;1 2x4 8 ft&#10;20 spindles&#10;Structural screws">'+esc(prefill||'')+'</textarea>'+
          '<p class="dbpro-mc-keyboard-tip">DB Pro separates items automatically and identifies quantity, unit, stage and date when possible.</p>',
        onSave:function(modal){
          var text=modal.querySelector('#dbproMcQuickText').value.trim();
          if(!text){toast('Enter at least one material');return}
          var items=parseQuickText(text),p=project(data);
          items.forEach(function(x){p.items.push(x)});
          save(data);closeModal();refresh();toast(items.length+' materials added');
        }
      });
    }

    function openNoteModal(){
      if(!project(data)){openProjectModal();return}
      openModal({
        title:'New Note',saveLabel:'Save Note',
        body:'<textarea id="dbproMcNoteText" class="dbpro-mc-quick-text" rows="6" placeholder="Ex: Tudor needs to bring the spindles for the left side."></textarea>',
        onSave:function(modal){
          var text=modal.querySelector('#dbproMcNoteText').value.trim();
          if(!text){toast('Enter the note');return}
          var list=loadNotes();
          list.unshift({id:uid(),text:text,created:new Date().toLocaleString('en-US')});
          saveNotes(list);closeModal();renderNotes();toast('Note saved');
        }
      });
    }

    function openItemModal(item){
      var stageOptions=stages.map(function(x){return '<option value="'+x[0]+'"'+(item.stage===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('');
      var statusOptions=statuses.map(function(x){return '<option value="'+x[0]+'"'+(item.status===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('');
      var unitOptions=units.map(function(x){return '<option value="'+x+'"'+(item.unit===x?' selected':'')+'>'+x+'</option>'}).join('');
      openModal({
        title:'Edit Material',saveLabel:'Save Changes',
        body:
          '<div class="dbpro-ma-form-grid">'+
            '<label class="dbpro-ma-field full"><span>Material</span><input id="dbproMcName" value="'+esc(item.name)+'"></label>'+
            '<label class="dbpro-ma-field"><span>Quantity</span><input id="dbproMcQty" type="number" min="0" step="0.01" value="'+esc(item.qty)+'"></label>'+
            '<label class="dbpro-ma-field"><span>Unit</span><select id="dbproMcUnit">'+unitOptions+'</select></label>'+
            '<label class="dbpro-ma-field"><span>Status</span><select id="dbproMcStatusEdit">'+statusOptions+'</select></label>'+
            '<label class="dbpro-ma-field"><span>Stage</span><select id="dbproMcStageEdit">'+stageOptions+'</select></label>'+
            '<label class="dbpro-ma-field full"><span>Date needed</span><input id="dbproMcDate" type="date" value="'+esc(item.date||today())+'"></label>'+
            '<label class="dbpro-ma-field full"><span>Notes</span><textarea id="dbproMcNotesEdit" rows="3">'+esc(item.notes||'')+'</textarea></label>'+
          '</div>'+
          '<button type="button" class="dbpro-ma-delete-material" id="dbproMcDelete">Delete Material</button>',
        onSave:function(modal){
          item.name=modal.querySelector('#dbproMcName').value.trim()||item.name;
          item.qty=Number(modal.querySelector('#dbproMcQty').value)||1;
          item.unit=modal.querySelector('#dbproMcUnit').value;
          item.status=modal.querySelector('#dbproMcStatusEdit').value;
          item.stage=modal.querySelector('#dbproMcStageEdit').value;
          item.date=modal.querySelector('#dbproMcDate').value||today();
          item.notes=modal.querySelector('#dbproMcNotesEdit').value.trim();
          save(data);closeModal();refresh();toast('Material updated');
        }
      });
      createModal().querySelector('#dbproMcDelete').onclick=function(){
        var p=project(data);
        p.items=p.items.filter(function(x){return x.id!==item.id});
        save(data);closeModal();refresh();toast('Material deleted');
      };
    }

    function cycleStatus(item){
      var order=['buy','ordered','delivered','onsite'];
      var idx=order.indexOf(item.status);
      item.status=order[(idx+1)%order.length];
      save(data);refresh();
    }

    function copyProject(){
      var names=Object.keys(data.projects).filter(function(x){return x!==data.activeProject});
      if(!names.length){toast('No other job to copy from');return}
      openModal({
        title:'Copy Materials',saveLabel:'Copy List',
        body:'<label class="dbpro-ma-field"><span>Copy from</span><select id="dbproMcCopyFrom">'+names.map(function(x){return '<option>'+esc(x)+'</option>'}).join('')+'</select></label>',
        onSave:function(modal){
          var source=data.projects[modal.querySelector('#dbproMcCopyFrom').value];
          var target=project(data);
          source.items.forEach(function(x){
            target.items.push(Object.assign({},x,{id:uid(),status:'planned'}));
          });
          save(data);closeModal();refresh();toast('List copied');
        }
      });
    }

    async function share(){
      var p=project(data);
      if(!p){toast('Create a project first');return}
      var pending=p.items.filter(function(x){return !['onsite','delivered'].includes(x.status)});
      var text='Materials — '+data.activeProject+'\n\n'+pending.map(function(x){
        return '• '+x.qty+' '+x.unit+' '+x.name+' — '+relativeDate(x.date)+' — '+label(statuses,x.status);
      }).join('\n');
      if(navigator.share){try{await navigator.share({title:'Materials — '+data.activeProject,text:text})}catch(_){}}
      else{try{await navigator.clipboard.writeText(text);toast('List copied')}catch(_){toast('Could not share')}}
    }

    projectSelect.onchange=function(){data.activeProject=this.value;save(data);refresh()};
    root.querySelector('#dbproMcSearch').oninput=function(){renderAll('')};
    statusFilter.onchange=function(){renderAll('')};
    stageFilter.onchange=function(){renderAll('')};

    root.addEventListener('click',function(e){
      var button=e.target.closest('[data-action]');
      if(!button)return;
      var action=button.dataset.action;
      if(action==='new-project')openProjectModal();
      if(action==='add-menu')openAddMenu();
      if(action==='quick')openQuickModal('');
      if(action==='note')openNoteModal();
      if(action==='copy')copyProject();
      if(action==='share')share();
      if(action==='all')openList('','');
      if(action==='filter-buy')openList('buy','');
      if(action==='close-list')root.querySelector('#dbproMcListSection').hidden=true;
    });

    refresh();
  }

  function ensureMounted(){
    var panel=document.querySelector('#dbproMaterialNativeHost .card');
    if(!panel)return false;
    mount(panel);
    return !!panel.dataset.materialCenterReady;
  }

  function start(){
    if(ensureMounted())return;
    var tries=0;
    var timer=setInterval(function(){
      if(ensureMounted()||++tries>120)clearInterval(timer);
    },100);
  }

  window.DBPRO_MOUNT_MATERIAL_CENTER=ensureMounted;

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();