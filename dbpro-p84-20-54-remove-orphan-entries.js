(function(){
  'use strict';
  var FLAG='dbpro_cleanup_orphan_entries_p842054_done';
  if(localStorage.getItem(FLAG)==='1') return;

  function readArray(key){
    try{var v=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}
  }
  function norm(v){return String(v==null?'':v).trim().toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  function employeeId(row){return String(row&&(row.helperId||row.helper_id||row.employeeId||row.employee_id||row.workerId||row.worker_id)||'');}
  function employeeName(row){return row&&(row.helperName||row.helper_name||row.employeeName||row.employee_name||row.workerName||row.worker_name||row.name)||'';}

  var helpers=readArray('dbproCrewAjudantesV1');
  var validIds=new Set(helpers.filter(Boolean).map(function(h){return String(h.id||'');}).filter(Boolean));
  var entries=readArray('dbproCrewEntriesV1');
  var removed=entries.filter(function(row){
    if(!row) return true;
    var id=employeeId(row), name=norm(employeeName(row));
    return name==='otavio' || name==='ex-funcionario' || name==='ex-funcionário' || (id && !validIds.has(id));
  });
  var kept=entries.filter(function(row){return removed.indexOf(row)===-1;});

  /* Explicitly authorize this one-time cleanup through both legacy guards. */
  window.__DBPRO_ALLOW_ENTRY_DELETE__=true;
  window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=true;
  try{localStorage.setItem('dbproCrewEntriesV1',JSON.stringify(kept));}
  finally{
    window.__DBPRO_ALLOW_ENTRY_DELETE__=false;
    window.__DBPRO_ALLOW_EXPLICIT_ENTRY_DELETE__=false;
  }

  /* Remove backups that could restore the deleted orphan records. */
  [
    'dbproCrewEntriesBackupP8420231',
    'dbproCrewEntriesBackupHistoryP8420231',
    'dbproCrewEntriesBackupsV1'
  ].forEach(function(key){try{localStorage.removeItem(key);}catch(_){}});

  try{sessionStorage.removeItem('dbpro_report_open_state');}catch(_){ }
  localStorage.setItem(FLAG,'1');
  localStorage.setItem('dbpro_orphan_entries_removed_count',String(removed.length));

  setTimeout(function(){
    try{if(typeof window.ctRender==='function') window.ctRender();}catch(_){ }
    location.reload();
  },80);
})();
