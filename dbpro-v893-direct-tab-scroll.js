/* DB Pro v893 — navegação direta entre as áreas da equipe */
(function(){
  'use strict';

  function paneFor(name){
    if(name==='teamsHours'||name==='overview') name='team';
    return document.getElementById('ct'+name.charAt(0).toUpperCase()+name.slice(1)+'Pane');
  }

  function headerOffset(){
    var candidates=[
      document.querySelector('.topbar'),
      document.querySelector('.app-header'),
      document.querySelector('header'),
      document.querySelector('.bottom-nav')
    ];
    var offset=16;
    candidates.forEach(function(el){
      if(!el)return;
      var style=getComputedStyle(el);
      if(style.position==='fixed'||style.position==='sticky'){
        var rect=el.getBoundingClientRect();
        if(rect.top<=1&&rect.height>0) offset=Math.max(offset,Math.ceil(rect.height)+12);
      }
    });
    return Math.min(offset,140);
  }

  function directScrollToPane(pane,behavior){
    if(!pane)return;
    requestAnimationFrame(function(){
      var y=Math.max(0,Math.round((window.pageYOffset||document.documentElement.scrollTop||0)+pane.getBoundingClientRect().top-headerOffset()));
      window.scrollTo({top:y,left:0,behavior:behavior||'smooth'});
    });
  }

  function install(){
    if(window.__dbproV893DirectTabScroll)return;
    var page=document.getElementById('crewtimePage');
    if(!page||typeof window.ctOpenTab!=='function')return;

    window.ctOpenTab=function(name){
      if(name==='teamsHours'||name==='overview') name='team';
      document.querySelectorAll('#crewtimePage .ct-tab').forEach(function(button){
        button.classList.toggle('active',button.dataset.tab===name);
      });
      document.querySelectorAll('#crewtimePage .ct-pane').forEach(function(pane){
        pane.classList.remove('active');
      });
      var pane=paneFor(name);
      if(pane)pane.classList.add('active');
      directScrollToPane(pane,'smooth');
    };

    // O assistente inicial também usa exatamente a mesma navegação direta.
    document.addEventListener('click',function(event){
      var guideButton=event.target.closest&&event.target.closest('#dbproV892Guide [data-go]');
      if(!guideButton)return;
      var name=guideButton.getAttribute('data-go');
      setTimeout(function(){directScrollToPane(paneFor(name),'smooth')},0);
    },true);

    window.__dbproV893DirectTabScroll=true;
  }

  function start(){
    install();
    setTimeout(install,300);
    setTimeout(install,1000);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
