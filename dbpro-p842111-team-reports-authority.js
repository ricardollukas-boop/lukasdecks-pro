/* DB Pro RC1.2 P84.21.11 — autoridade única of Equipe > Relatórios */
(function(){
  'use strict';
  if(window.__DBPRO_P842111_TEAM_REPORTS_AUTHORITY__)return;
  window.__DBPRO_P842111_TEAM_REPORTS_AUTHORITY__=true;

  var openId=null;
  var collapsedDates=new Set();
  var rendering=false;

  function byId(id){return document.getElementById(id)}
  function body(){return byId('ctRows')}
  function pane(){return byId('ctReportsPane')}
  function isPt(){return (document.documentElement.lang||'').toLowerCase().indexOf('pt')===0}
  function clean(v){return String(v||'').replace(/\s+/g,' ').trim()}
  function esc(v){return String(v||'').replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]})}
  function numHours(text){
    var t=clean(text).replace(',','.');
    var hm=t.match(/(-?\d+)\s*h(?:\s*(\d+)\s*(?:m|min))?/i);
    if(hm)return Number(hm[1]||0)+Number(hm[2]||0)/60;
    var m=t.match(/-?\d+(?:\.\d+)?/);
    return m?Number(m[0]):0;
  }
  function formatHours(n){
    if(typeof window.dbproFormatHours==='function')return window.dbproFormatHours(n);
    var h=Math.floor(n),m=Math.round((n-h)*60);
    return m?h+'h '+m+'m':h+'h';
  }
  function rows(){
    var root=body();
    return root?Array.from(root.querySelectorAll(':scope > .ct-entry-row')):[];
  }
  function groups(){
    var root=body();
    return root?Array.from(root.querySelectorAll(':scope > .ct-date-group')):[];
  }
  function rowId(row){
    var id=row&&row.getAttribute('data-entry-id');
    return id?String(id):'';
  }
  function dateKey(group){
    return group&&group.getAttribute('data-dbpro-date-key')||'';
  }
  function rowsAfter(group){
    var out=[],n=group&&group.nextElementSibling;
    while(n&&!n.classList.contains('ct-date-group')){
      if(n.classList.contains('ct-entry-row'))out.push(n);
      n=n.nextElementSibling;
    }
    return out;
  }
  function text(row,field){
    var cell=row.querySelector('td[data-field="'+field+'"]');
    return clean(cell&&cell.textContent);
  }

  function clearLegacyState(){
    document.querySelectorAll(
      '#dbproV965CollapseAll,.dbpro-v965-collapsebar,'+
      '#dbproP39CollapseAll,.dbpro-p39-collapsebar,'+
      '#dbproP51CollapseAll,.dbpro-p51-collapsebar,'+
      '#dbproP106CollapseAll,.dbpro-p106-collapsebar,'+
      '#dbproP107CollapseAll,.dbpro-p107-collapsebar,'+
      '#dbproP108CollapseAll,.dbpro-p108-collapsebar,'+
      '#dbproP109CollapseAll,.dbpro-p109-collapsebar'
    ).forEach(function(n){n.remove()});

    rows().forEach(function(row){
      row.className=row.className
        .split(/\s+/)
        .filter(function(c){
          return c&&c!=='is-open'&&!/^dbpro-p(?:51|106|107|108|109)-/.test(c)&&
                 c!=='dbpro-single-employee-day'&&c!=='dbpro-one-entry-day';
        }).join(' ');
      row.querySelectorAll(
        '.dbpro-p108-detail-card,.dbpro-p109-detail-card,'+
        '.dbpro-p84197-actions-toggle,.dbpro-p84197-actions-menu'
      ).forEach(function(n){n.remove()});
    });

    groups().forEach(function(group){
      group.className=group.className
        .split(/\s+/)
        .filter(function(c){
          return c&&c!=='is-open'&&!/^dbpro-p(?:51|106|107|108|109)-/.test(c);
        }).join(' ');
      group.querySelectorAll(
        '.dbpro-p51-day-toggle,.dbpro-p106-day-toggle,.dbpro-p107-day-toggle,'+
        '.dbpro-p108-day-toggle,.dbpro-p109-day-toggle,.ct-day-total'
      ).forEach(function(n){n.remove()});
    });
  }

  function detailHTML(row){
    var pt=isPt();
    var project=text(row,'project');
    var time=text(row,'time').replace(/^⏰\s*/,'');
    var lunch=text(row,'lunch');
    var hours=text(row,'hours');
    var pay=text(row,'pay');
    return ''+
      '<div class="dbpro-report-details" hidden>'+
        '<div class="dbpro-report-summary">'+
          '<div><small>'+(pt?'HORAS':'HOURS')+'</small><strong>'+esc(hours)+'</strong></div>'+
          '<div><small>'+(pt?'PAGAMENTO':'PAY')+'</small><strong>'+esc(pay)+'</strong></div>'+
        '</div>'+
        '<div class="dbpro-report-fields">'+
          '<div class="project"><small>'+(pt?'PROJETO / OBRA':'PROJECT / JOB')+'</small><strong>'+esc(project)+'</strong></div>'+
          '<div><small>'+(pt?'HORÁRIO':'TIME')+'</small><strong>⏰ '+esc(time)+'</strong></div>'+
          '<div><small>'+(pt?'ALMOÇO':'LUNCH')+'</small><strong>'+esc(lunch)+'</strong></div>'+
        '</div>'+
        '<div class="dbpro-report-actions no-print">'+
          '<button type="button" data-action="edit">✏️ <span>'+(pt?'Editar':'Edit')+'</span></button>'+
          '<button type="button" data-action="delete" class="danger">🗑️ <span>'+(pt?'Excluir':'Delete')+'</span></button>'+
        '</div>'+
      '</div>';
  }

  function prepareRow(row){
    var id=rowId(row);
    if(!id)return;

    /* Remove qualquer trava visual antiga antes de reaplicar o estado oficial. */
    row.hidden=false;
    row.style.removeProperty('display');
    row.removeAttribute('aria-hidden');

    row.setAttribute('data-dbpro-report-id',id);
    row.setAttribute('role','button');
    row.tabIndex=0;

    var employee=row.querySelector('td[data-field="employee"]');
    if(!employee)return;

    if(!employee.querySelector('.dbpro-report-toggle')){
      var toggle=document.createElement('span');
      toggle.className='dbpro-report-toggle';
      toggle.setAttribute('aria-hidden','true');
      employee.appendChild(toggle);
    }
    if(!employee.querySelector('.dbpro-report-details')){
      employee.insertAdjacentHTML('beforeend',detailHTML(row));
    }
  }

  function prepareGroups(){
    var index=0;
    groups().forEach(function(group){
      index++;
      var firstRow=rowsAfter(group)[0];
      var rawDate=firstRow&&firstRow.querySelector('td[data-field="date"]');
      var key=clean(rawDate&&rawDate.textContent)||'group-'+index;
      group.setAttribute('data-dbpro-date-key',key);
      group.setAttribute('role','button');
      group.tabIndex=0;

      var host=group.querySelector('td>span')||group.querySelector('td');
      if(host&&!host.querySelector('.dbpro-report-day-total')){
        var total=rowsAfter(group).reduce(function(sum,row){
          return sum+numHours(text(row,'hours'));
        },0);
        var badge=document.createElement('small');
        badge.className='dbpro-report-day-total';
        badge.textContent=(isPt()?'Total do dia: ':'Day total: ')+formatHours(total);
        host.appendChild(badge);

        var arrow=document.createElement('i');
        arrow.className='dbpro-report-day-toggle';
        arrow.setAttribute('aria-hidden','true');
        host.appendChild(arrow);
      }
    });
  }

  function ensureGlobalButton(){
    var p=pane(),wrap=p&&p.querySelector('.ct-table-wrap');
    if(!p||!wrap)return;
    var existing=byId('dbproReportCollapseAll');
    if(existing)return;

    var bar=document.createElement('div');
    bar.className='dbpro-report-collapsebar no-print';
    var btn=document.createElement('button');
    btn.id='dbproReportCollapseAll';
    btn.type='button';
    btn.className='dbpro-report-collapse-all';
    bar.appendChild(btn);
    wrap.parentNode.insertBefore(bar,wrap);
  }

  function applyState(){
    var validIds=new Set(rows().map(rowId));
    if(openId&&!validIds.has(openId))openId=null;

    groups().forEach(function(group){
      var key=dateKey(group);
      var collapsed=collapsedDates.has(key);
      group.classList.toggle('dbpro-report-day-collapsed',collapsed);
      group.setAttribute('aria-expanded',collapsed?'false':'true');

      rowsAfter(group).forEach(function(row){
        var id=rowId(row);
        var open=!collapsed&&id===openId;
        row.classList.toggle('dbpro-report-row-hidden',collapsed);
        row.classList.toggle('dbpro-report-open',open);
        row.setAttribute('aria-expanded',open?'true':'false');
        row.setAttribute('aria-hidden',collapsed?'true':'false');

        /* P84.21.13 — esconder diretamente com prioridade máxima.
           CSS legado não consegue mais manter o cartão visível. */
        if(collapsed){
          row.hidden=true;
          row.style.setProperty('display','none','important');
        }else{
          row.hidden=false;
          row.style.removeProperty('display');
        }

        var details=row.querySelector('.dbpro-report-details');
        if(details)details.hidden=!open;
      });
    });

    var btn=byId('dbproReportCollapseAll');
    if(btn){
      var gs=groups();
      var all=gs.length>0&&gs.every(function(g){return collapsedDates.has(dateKey(g))});
      btn.textContent=all
        ?(isPt()?'▾ Mostrar todos os funcionários':'▾ Show all employees')
        :(isPt()?'▴ Recolher todos os funcionários':'▴ Collapse all employees');
      btn.setAttribute('aria-expanded',all?'false':'true');
    }
  }

  function rebuild(){
    if(rendering)return;
    rendering=true;
    try{
      clearLegacyState();
      rows().forEach(prepareRow);
      prepareGroups();
      ensureGlobalButton();
      applyState();
      var root=body();
      if(root)root.setAttribute('data-dbpro-report-authority','p842111');
    }finally{
      rendering=false;
    }
  }

  function toggleRow(row){
    var id=rowId(row);
    if(!id)return;
    openId=openId===id?null:id;
    applyState();
  }
  function toggleGroup(group){
    var key=dateKey(group);
    if(collapsedDates.has(key))collapsedDates.delete(key);
    else collapsedDates.add(key);
    openId=null;
    applyState();
  }
  function toggleAll(){
    var gs=groups();
    var collapse=!gs.every(function(g){return collapsedDates.has(dateKey(g))});
    collapsedDates.clear();
    if(collapse)gs.forEach(function(g){collapsedDates.add(dateKey(g))});
    openId=null;
    applyState();
  }

  function act(button,row){
    var id=rowId(row);
    if(!id)return;
    var action=button.getAttribute('data-action');
    if(action==='edit'&&typeof window.ctEditEntry==='function')window.ctEditEntry(id);
    if(action==='delete'&&typeof window.ctDeleteEntry==='function')window.ctDeleteEntry(id);
  }

  function onClick(event){
    var target=event.target;
    if(!target||!target.closest)return;

    var action=target.closest('.dbpro-report-actions button');
    if(action){
      var actionRow=action.closest('.ct-entry-row');
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      act(action,actionRow);
      return;
    }

    var all=target.closest('#dbproReportCollapseAll');
    var group=target.closest('#ctReportsPane #ctRows > .ct-date-group');
    var row=target.closest('#ctReportsPane #ctRows > .ct-entry-row');
    if(!all&&!group&&!row)return;
    if(row&&target.closest('button,a,input,select,textarea,label,[contenteditable="true"]'))return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if(all)toggleAll();
    else if(group)toggleGroup(group);
    else toggleRow(row);
  }

  function onKey(event){
    if(event.key!=='Enter'&&event.key!==' ')return;
    var target=event.target;
    if(!target||!target.closest)return;
    if(target.closest(
      '#dbproReportCollapseAll,#ctReportsPane #ctRows > .ct-date-group,'+
      '#ctReportsPane #ctRows > .ct-entry-row'
    )){
      onClick(event);
    }
  }

  function wrapRender(){
    var current=window.ctRender;
    if(typeof current!=='function'||current.__dbproP842111)return;
    function wrapped(){
      var result=current.apply(this,arguments);
      openId=null;
      requestAnimationFrame(rebuild);
      return result;
    }
    wrapped.__dbproP842111=true;
    window.ctRender=wrapped;
  }

  function boot(){
    wrapRender();
    rebuild();
    /* Eventos isolados no painel of Relatórios.
       Nada é capturado no document ou nas demais telas. */
    var reportPane=pane();
    if(reportPane){
      reportPane.addEventListener('click',onClick,true);
      reportPane.addEventListener('keydown',onKey,true);
    }
    [150,500,1200].forEach(function(ms){
      setTimeout(function(){wrapRender();rebuild()},ms);
    });
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',boot,{once:true});
  }else{
    boot();
  }
})();