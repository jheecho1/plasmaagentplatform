/* Plasma Agent Platform — site v2 */
(function(){
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // reveal on scroll
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(e){var sib=e.parentElement?Array.prototype.indexOf.call(e.parentElement.querySelectorAll(':scope > .rv'),e):0; if(sib>0) e.style.setProperty('--d',(Math.min(sib,6)*0.25)+'s'); io.observe(e)});
  } else els.forEach(function(e){e.classList.add('in')});

  // pipeline highlight
  var nodes = document.querySelectorAll('.flow .node');
  if (nodes.length && !RM) { var k=0; setInterval(function(){nodes.forEach(function(n,i){n.classList.toggle('on',i===k)}); k=(k+1)%nodes.length;},1800); }

  // duty / compare toggle
  document.querySelectorAll('[data-toggle]').forEach(function(box){
    var data = JSON.parse(box.getAttribute('data-toggle'));
    var btns = box.querySelectorAll('.toggle button');
    function show(key){
      btns.forEach(function(b){b.classList.toggle('on',b.dataset.k===key)});
      var d = data[key];
      box.querySelectorAll('.bar').forEach(function(bar){
        var m = bar.dataset.m, v = d[m], max = +bar.dataset.max, lim = +bar.dataset.lim, dir = bar.dataset.dir;
        var i = bar.querySelector('i'), out = bar.querySelector('.v');
        var num = +v, pass = dir==='ge' ? num>=lim : num<=lim;
        i.style.width = Math.min(100, num/max*100) + '%'; i.classList.toggle('bad', !pass);
        out.textContent = v + (bar.dataset.u||'');
      });
      var note = box.querySelector('.verdict'); if (note) { note.innerHTML = d.note; note.className = 'verdict ' + (d.pass?'ok':'na'); }
    }
    btns.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.k)})});
    show(box.dataset.start);
  });

  // feature-scale etch animation (illustration)
  var cv = document.getElementById('etch');
  if (cv) {
    var L = (document.documentElement.lang||'ko').slice(0,2)==='ko';
    var c = cv.getContext('2d'), W = 720, H = 420, dpr = Math.min(2, window.devicePixelRatio||1);
    cv.width = W*dpr; cv.height = H*dpr; c.scale(dpr,dpr);
    var maskTop = 170, filmTop = 196, filmBot = 352, under = 372;
    var open = [40,230], slots = [[300,326],[372,398],[444,470],[516,542],[588,614]];
    var t0 = performance.now(), P = [], dur = 18000;
    function depth(t){ var u = Math.min(1, t/14400); return u*(filmBot-filmTop); }
    function surf(x, d0, ds){
      if (x>=open[0] && x<=open[1]) return filmTop + d0;
      for (var s=0;s<slots.length;s++) if (x>=slots[s][0] && x<=slots[s][1]) return filmTop + ds;
      if (x<open[0] || x>650) return filmTop + d0;
      return maskTop;
    }
    function inSlot(x){ for (var s=0;s<slots.length;s++) if (x>=slots[s][0]-0.5 && x<=slots[s][1]+0.5) return slots[s]; return null; }
    function spawn(){
      if (Math.random()<.55) P.push({k:'i',x:20+Math.random()*680,y:110,vx:(Math.random()-.5)*.25,vy:2.1});
      else { var a=(Math.random()-.5)*Math.PI*.9; P.push({k:'r',x:20+Math.random()*680,y:112,vx:Math.sin(a)*.8,vy:Math.abs(Math.cos(a))*.8+.1,life:440}); }
    }
    function frame(now){
      var t = (now - t0) % dur, d0 = depth(t), ds = d0*0.92, taper = Math.min(3, d0/50);
      c.clearRect(0,0,W,H);
      // plasma band
      var g = c.createLinearGradient(0,0,0,120); g.addColorStop(0,'rgba(124,108,240,.55)'); g.addColorStop(1,'rgba(124,108,240,0)');
      c.fillStyle = g; c.fillRect(0,0,W,120);
      c.fillStyle='#C9C2FF'; c.font='600 13px "Noto Sans KR",sans-serif';
      c.fillText(L?'플라즈마 — 엔진이 푼 이온 · 라디칼 선속':'Plasma — ion and radical fluxes from the engine',16,24);
      c.strokeStyle='rgba(201,194,255,.35)'; c.setLineDash([4,6]); c.beginPath(); c.moveTo(0,104); c.lineTo(W,104); c.stroke(); c.setLineDash([]);
      c.fillStyle='rgba(201,194,255,.7)'; c.font='12px "Noto Sans KR",sans-serif'; c.fillText(L?'쉬스':'sheath',W-50,98);
      // under layer + film
      c.fillStyle='#2B3A57'; c.fillRect(0,filmBot,W,under-filmBot+40);
      c.fillStyle='#3E5C8A'; c.fillRect(0,filmTop,W,filmBot-filmTop);
      // mask
      c.fillStyle='#8892A6';
      var mx = [[open[1],slots[0][0]]]; for (var s=0;s<slots.length-1;s++) mx.push([slots[s][1],slots[s+1][0]]); mx.push([slots[slots.length-1][1],650]);
      mx.forEach(function(m){c.fillRect(m[0],maskTop,m[1]-m[0],filmTop-maskTop)});
      // etched regions
      c.fillStyle='#0E1628';
      c.fillRect(open[0],filmTop-1,open[1]-open[0],d0+1);
      slots.forEach(function(sl){ c.beginPath(); c.moveTo(sl[0],maskTop); c.lineTo(sl[1],maskTop); c.lineTo(sl[1]-taper,filmTop+ds); c.lineTo(sl[0]+taper,filmTop+ds); c.closePath(); c.fill(); });
      // sidewall deposition hint
      c.strokeStyle='rgba(255,176,102,.55)'; c.lineWidth=1.5;
      slots.forEach(function(sl){ c.beginPath(); c.moveTo(sl[0]+.8,filmTop); c.lineTo(sl[0]+taper+.8,filmTop+ds); c.moveTo(sl[1]-.8,filmTop); c.lineTo(sl[1]-taper-.8,filmTop+ds); c.stroke(); });
      c.lineWidth=1;
      // particles
      for (var n=0;n<2;n++) spawn();
      for (var q=P.length-1;q>=0;q--){
        var p=P[q]; p.x+=p.vx; p.y+=p.vy; var sl = inSlot(p.x);
        if (p.k==='r'){ p.life--; if (sl && p.y>maskTop){ if(p.x<sl[0]){p.x=sl[0];p.vx=Math.abs(p.vx); if(Math.random()<.25){P.splice(q,1);continue;}} if(p.x>sl[1]){p.x=sl[1];p.vx=-Math.abs(p.vx); if(Math.random()<.25){P.splice(q,1);continue;}} }
          if (Math.random()<.04){ p.vx+= (Math.random()-.5)*1.2; } }
        var sy = surf(p.x,d0,ds);
        if (p.y>=sy || p.y>H || p.x<0 || p.x>W || (p.k==='r'&&p.life<0)) { if (p.y>=sy && p.y<H){ c.fillStyle = p.k==='i'?'rgba(120,240,230,.9)':'rgba(255,176,102,.9)'; c.beginPath(); c.arc(p.x,sy,2.6,0,6.3); c.fill(); } P.splice(q,1); continue; }
        if (p.k==='i'){ c.strokeStyle='rgba(120,240,230,.95)'; c.beginPath(); c.moveTo(p.x,p.y-6); c.lineTo(p.x,p.y); c.stroke(); }
        else { c.fillStyle='rgba(255,176,102,.95)'; c.beginPath(); c.arc(p.x,p.y,1.8,0,6.3); c.fill(); }
      }
      // labels
      c.fillStyle='#AEB9CF'; c.font='12px "Noto Sans KR",sans-serif';
      c.fillText(L?'넓은 곳':'open area',open[0]+6,filmTop-10);
      c.fillText(L?'좁은 패턴':'narrow features',slots[0][0],maskTop-10);
      c.fillText(L?'마스크':'mask',660,maskTop+18);
      c.fillText(L?'식각 막':'film',660,filmTop+40);
      // micro-loading marker
      var y0 = filmTop+d0, y1 = filmTop+ds;
      if (d0>30){ c.strokeStyle='#FFD08A'; c.setLineDash([3,3]); c.beginPath(); c.moveTo(open[1],y0); c.lineTo(slots[0][0]+12,y0); c.stroke(); c.setLineDash([]);
        c.fillStyle='#FFD08A'; c.fillText(L?'깊이 차 = 마이크로 로딩':'depth gap = micro-loading',open[1]-150,y0+16); }
      // time bar
      c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(16,H-18,W-32,4); c.fillStyle='#2FC4BC'; c.fillRect(16,H-18,(W-32)*Math.min(1,t/14400),4);
      if (!RM) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();
