(() => {
 const dialog=document.getElementById('hubFilmDialog'),video=document.getElementById('hubFilmVideo'),title=document.getElementById('hubFilmTitle'),close=document.getElementById('hubFilmClose'),direct=document.getElementById('hubFilmOpen');
 if(!dialog||typeof dialog.showModal!=='function'||!video)return;
 let previous=null;
 const stop=()=>{video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load();if(previous?.isConnected)previous.focus({preventScroll:true});previous=null};
 document.addEventListener('click',event=>{
  const link=event.target.closest('.hub-film-card[data-film-title]');
  if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();previous=link;title.textContent=link.dataset.filmTitle;direct.href=link.href;
  video.setAttribute('poster',link.dataset.filmPoster);video.setAttribute('src',link.href);
  video.setAttribute('aria-label',link.dataset.filmTitle);dialog.showModal();video.play().catch(()=>{});close.focus({preventScroll:true});
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
 dialog.addEventListener('close',stop);
 window.addEventListener('pagehide',()=>{video.pause()});
})();
