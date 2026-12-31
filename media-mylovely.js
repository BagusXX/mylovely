// Format data yang sama dengan arsip awal. Video hanya diminta setelah tombol putar diketuk.
(()=>{
  const parts = {v05:2,v06:2,v07:2,v08:4,v09:5};
  const photos = new Map();
  const pending = new Map();
  async function fetchMedia(path,signal) {
    const base = './assets-b64/'+path.slice(7)+'.b64';
    const n = path.endsWith('.mp4') && parts[path.split('/').pop().split('.')[0]];
    const urls = n ? Array.from({length:n},(_,i)=>base+'.part'+String(i).padStart(2,'0')) : [base];
    const raw = await Promise.all(urls.map(async u=>{
      const response = await fetch(u,{signal});
      if(!response.ok) throw Error('Media '+response.status);
      return response.text();
    }));
    const encoded=raw.join('').trim();
    let bytes;
    if(typeof Uint8Array.fromBase64==='function') bytes=Uint8Array.fromBase64(encoded);
    else {
      const binary=atob(encoded);
      bytes=new Uint8Array(binary.length);
      for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([bytes],{type:path.endsWith('.mp4')?'video/mp4':'image/webp'}));
  }
  const observer = new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(el);
      const path=el.dataset.preview;
      if(!photos.has(path))photos.set(path,fetchMedia(path).catch(err=>{photos.delete(path);throw err}));
      photos.get(path).then(url=>{
        if(!el.isConnected)return;
        if(el.tagName==='VIDEO')el.poster=url;
        else el.src=url;
      }).catch(()=>{
        if(el.tagName==='IMG'){
          el.alt='Foto belum dimuat. Buka lagi untuk mencoba.';
          if(el.closest('#lbMedia')&&el.isConnected){
            const retry=document.createElement('button');
            retry.textContent='Muat ulang foto';
            retry.onclick=()=>{retry.remove();observer.observe(el)};
            el.after(retry);
          }
        }
      });
    }
  },{rootMargin:'400px'});
  function release(video){
    pending.get(video)?.abort();pending.delete(video);
    const url=video.getAttribute('src');
    if(url?.startsWith('blob:')){
      video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
    }
    video.controls=false;
    const button=video.parentElement?.querySelector('.putar');
    if(button){button.hidden=false;button.disabled=false;button.textContent='▶ Putar'}
  }
  function bind(video){
    const btn=document.createElement('button');
    btn.type='button';btn.className='putar';btn.textContent='▶ Putar';
    const label=video.getAttribute('aria-label')||'video';
    btn.setAttribute('aria-label','Putar '+label);
    video.controls=false;
    video.after(btn);
    video.addEventListener('error',()=>{
      if(!video.getAttribute('src'))return;
      release(video);btn.textContent='Coba lagi';btn.setAttribute('aria-label','Coba lagi');
    });
    btn.onclick=async()=>{
      document.querySelectorAll('video[data-movie]').forEach(v=>{if(v!==video)release(v)});
      const controller=new AbortController();
      pending.set(video,controller);btn.disabled=true;btn.textContent='Memuat…';
      try{
        const url=await fetchMedia(video.dataset.movie,controller.signal);
        if(!video.isConnected||controller.signal.aborted){URL.revokeObjectURL(url);return}
        video.src=url;video.controls=true;btn.hidden=true;video.focus({preventScroll:true});
        try{await video.play()}catch{/* Kontrol bawaan tersedia jika browser menunda pemutaran. */}
      }catch(err){
        if(controller.signal.aborted)return;
        btn.textContent='Coba lagi';btn.setAttribute('aria-label','Coba lagi');
      }finally{
        if(pending.get(video)===controller){pending.delete(video);btn.disabled=false}
      }
    };
  }
  function watch(root){
    root.querySelectorAll('[data-preview]').forEach(el=>observer.observe(el));
    root.querySelectorAll('video[data-movie]').forEach(bind);
  }
  watch(document);
  for(const root of [document.getElementById('archive'),document.getElementById('lbMedia')]){
    new MutationObserver(changes=>{
      for(const change of changes)for(const node of change.removedNodes){
        if(node.nodeType!==1)continue;
        observer.unobserve(node);
        node.querySelectorAll('[data-preview]').forEach(el=>observer.unobserve(el));
        if(node.tagName==='VIDEO')release(node);
      }
      if(changes.some(change=>[...change.addedNodes].some(el=>el.matches?.('figure,img,video'))))watch(root);
    }).observe(root,{childList:true});
  }
  function pauseAll(){
    document.querySelectorAll('video').forEach(video=>{
      if(pending.has(video))release(video);
      else video.pause();
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseAll()});
  document.getElementById('lightbox').addEventListener('close',pauseAll);
  document.getElementById('lightbox').addEventListener('mylovely:open',pauseAll);
  if('serviceWorker' in navigator && window.isSecureContext){
    navigator.serviceWorker.register('./sw-mylovely.js',{scope:'./'}).catch(err=>console.warn('Mode luring tidak aktif',err));
  }
})();
