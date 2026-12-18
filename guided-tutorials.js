/* Community videos and chapter clips. Watch progress stays in this browser. */
(() => {
  'use strict';
  const root = document.getElementById('guided-tutorials');
  const walkthroughs = document.getElementById('tutorial-walkthroughs');
  const apps = {
    'zone-sketch': {name: 'Zone Sketch', icon: 'assets/tutorials/zone-sketch-icon.webp', url: 'https://william2535.github.io/apps/zone-sketch/'},
    jobs: {name: 'Jobs', icon: 'assets/jobs-authentic.webp', url: 'https://william2535.github.io/apps/jobs/'},
    findr: {name: 'FINDR', icon: 'assets/tutorials/findr-icon.png', url: 'https://william2535.github.io/apps/findr/app/'}
  };
  if (!root || !walkthroughs) return;
  const appTabs = walkthroughs.querySelector('.video-app-tabs');

  const pageTitle = document.title;
  let releaseFilm = () => {};
  const films = [...document.querySelectorAll('#tutorial-walkthroughs .tutorial-films a')].map(anchor => {
    const [, app, , slug] = anchor.id.split('/');
    const src = anchor.dataset.src || anchor.getAttribute('href');
    const href = '#' + anchor.id;
    anchor.removeAttribute('id');
    anchor.href = href;
    return {
      anchor, app, slug, href, src, pinned: !!anchor.closest('#tutorial-walkthroughs'), poster: src.replace(/\.mp4(?=[?#]|$)/, '.webp'),
      parts: Number(anchor.dataset.parts || 0), bytes: Number(anchor.dataset.bytes || 0),
      ratio: anchor.dataset.ratio || '16 / 9',
      title: anchor.querySelector('strong').textContent,
      duration: anchor.querySelector('small').textContent,
      description: anchor.querySelector('span').textContent
    };
  });
  const chapters = {
    'findr-community-guide': [[0,"Meet your field kit"],[43.667,"Find the exact panel"],[83.833,"Browse panel picture packs"],[125.833,"Search the full manual archive"],[167.75,"Save, import and manage PDFs"],[211.667,"Identify devices and accessories"],[252.083,"Look up wiring pictures"],[293.417,"Find a menu without guessing"],[336,"Start a Panel Pal"],[377.5,"Ask, check and keep the evidence"],[422.667,"Work through a guided fault"],[463,"Build a fault visit record"],[504.833,"Import a panel schedule"],[549.25,"Choose the right emulator"],[590.167,"Walk a model with hints"],[631.417,"Open the wider test bench"],[675.833,"Make an editable keypad"],[716.917,"Choose a fictional virtual site"],[760.583,"Build a cause and effect practice site"],[803.75,"Build a matrix in Panel Lab"],[845.75,"Practise loop diagnostics"],[885.667,"Log a loop on a visit"],[927,"Start a training course"],[968.5,"Practise reading evidence"],[1009.583,"Import and share practice"],[1051.417,"Run a short quiz"],[1090.167,"Try a mock or a full paper"],[1130,"Open the toolbox"],[1171.917,"Check battery capacity"],[1213.333,"Estimate voltage drop and resistance"],[1253.5,"Read resistor bands"],[1297.333,"Size CCTV storage and network loads"],[1341.917,"Find the other site calculators"],[1383.5,"Get the app ready for offline work"],[1428.583,"Adjust the app and keep your work"],[1473,"Your first full practice run"]],
    'jobs-community-guide': [[0,"Start on site"],[15.5,"Import the practice file"],[57.458,"Calendar and call-outs"],[108.542,"Desktop navigation"],[124.5,"Find a saved visit"],[168.875,"Sites and defaults"],[214.458,"Notes and checklists"],[266.875,"Tasks and materials"],[324.042,"Test from the plan"],[414.583,"Record a defect"],[455.167,"Draw a new floor"],[531.833,"Add equipment in bulk"],[557.208,"Maintenance forms"],[611.167,"Create a certificate"],[691.5,"Review, sign and export"],[739.583,"Clock in and out"],[793.25,"Complete a timesheet"],[845,"Return the day pack"],[893.708,"Toolbox and FINDR"],[935.833,"The office diary"],[994.5,"Assign a call-out"],[1032.333,"Build a job pack"],[1062.833,"Collect and return work"],[1097.292,"Confirm the handover"],[1135.5,"Check engineers’ hours"],[1190.958,"Settings and forms"],[1221.125,"Quote a repair"],[1288,"Price from a plan"],[1320.042,"Invoices and payments"],[1365.667,"Contracts and reports"],[1392.333,"Bring a property across"],[1426.542,"Add and pair an engineer"],[1473.5,"Install and back up"],[1527.667,"Create a starter file"],[1594.917,"Your first handover"]],
    "zone-sketch-community-guide": [[0.0,"Open your workspace"],[37.917,"Start the linework"],[75.083,"Bring in a source drawing"],[111.25,"Calibrate and measure"],[151.167,"Shape the floor"],[188.5,"Put in doors, windows and shutters"],[222.667,"Link stairs and floors"],[257.25,"Organise labels, layers and locks"],[295.833,"Add room detail and site evidence"],[332.333,"Draw Fire zones"],[368.75,"Place Fire devices"],[407.167,"Use presets, Favourites and batch placement"],[444.083,"Check Fire coverage without overclaiming"],[482.417,"Mark Fire doors, exits and signs"],[518.833,"Open the Fire as-fit"],[557.667,"Trace an addressable loop"],[592.833,"Record extensions and other existing work"],[633.167,"Edit height, bends and containment in 3D"],[670.75,"Get around the 3D view"],[706.5,"Manage walls and roofs"],[744.833,"Add three-dimensional objects"],[780.583,"Walk through the site and use the practice panel"],[816.083,"Fit equipment and run cables in first person"],[858.25,"Set up your first Fire drill"],[898.75,"Watch a practice Fire run"],[934.667,"Change people, alarms and smoke"],[978.0,"Link cause and effect"],[1017.667,"Keep a baseline and read the replay"],[1054.667,"Start the Intruder drawing"],[1091.833,"Edit Intruder coverage"],[1130.5,"Programme the Intruder plan and record runs"],[1167.0,"Review simulated Intruder detection"],[1206.75,"Set up the CCTV site"],[1245.5,"Aim the camera and check a target"],[1282.333,"Look through a camera"],[1321.917,"Link CCTV equipment"],[1358.5,"Trace CCTV as-fit and review planning tests"],[1395.75,"Place access-control equipment"],[1435.417,"Check access links and schedules"],[1472.917,"Review the Project Pack"],[1509.833,"Save a backup and export drawings"],[1549.0,"Hand work over to Jobs"],[1586.083,"Check settings and work offline"],[1624.25,"Your first complete Zone Sketch workflow"]],

  };

  const filmTopics = {
    'zone-sketch-community-guide': {duration:1660.2, groups:[
      [0,'Draw and calibrate'],[8,'Survey and Fire as-fit'],[18,'3D and first person'],[23,'Fire drills and replay'],[28,'Intruder'],[32,'CCTV'],[37,'Access control'],[39,'Export and handover']
    ]},
    'findr-community-guide': {duration:1514.2, groups:[
      [0,'Manuals and equipment'],[7,'Menu maps and fault finding'],[13,'Emulators and Panel Lab'],[22,'Training and quizzes'],[27,'Trade calculators'],[33,'Offline and settings']
    ]},
    'jobs-community-guide': {duration:1614.58, groups:[
      [0,'Getting started on site'],[6,'Job records and testing'],[10,'Plans and certificates'],[15,'Timesheets and handover'],[19,'Office and job packs'],[26,'Quotes, invoices and contracts'],[30,'Setup, pairing and backups']
    ]}
  };
  const clipLink = (film, i) => film.href + '/' + (i+1);
  const clipEnd = (film,i) => chapters[film.slug][i+1]?.[0] || filmTopics[film.slug].duration;
  const pinned = [];
  let seriesLabel;
  // XP uses the same completed clips as the progress rings, including the full video.
  const xpPerClip = 50;
  const totalClips = Object.keys(filmTopics).reduce((sum,slug) => sum + chapters[slug].length, 0);
  const maxXP = totalClips*xpPerClip;
  const formatXP = xp => xp.toLocaleString('en-GB')+' XP';
  const watchRanks = [
    [0, 'Bit Borrower', 'bit-borrower', 'Anybody got a PZ2?'],
    [250, 'Beep Patrol', 'beep-patrol', 'Which one’s chirping?'],
    [750, 'Cable Goblin', 'cable-goblin', 'Just one more metre.'],
    [1750, 'Ohm Ranger', 'ohm-ranger', 'It’s never the resistor.'],
    [3500, 'Tamper Tamer', 'tamper-tamer', 'Only goes off at 3am.'],
    [maxXP, 'Panel Whisperer', 'panel-whisperer', 'It behaved when I looked.']
  ];
  let libraryRank;
  let refreshFilmRank;
  const rankIconPath = slug => 'assets/tutorials/ranks/'+slug+'.svg';
  function rankIcon(className, size) {
    const icon = el('img',className);
    icon.alt='';
    icon.width=size;
    icon.height=size;
    return icon;
  }
  function watchRank() {
    const model = window.HubFilmProgress;
    const clips = Object.keys(filmTopics).reduce((sum,slug) => {
      const parts = model.get(slug);
      return sum + chapters[slug].filter(([start],i) => model.complete(parts,start,clipEnd({slug},i))).length;
    },0);
    const xp = clips*xpPerClip;
    const index = watchRanks.reduce((rank,[threshold],i) => xp >= threshold ? i : rank, 0);
    return {xp,clips,index,next:watchRanks[index+1]};
  }
  function rankBadge() {
    const details = el('details','watch-rank');
    const summary = el('summary');
    const mark = rankIcon('watch-rank-mark',34);
    const label = el('span','watch-rank-label','Rank 1');
    const name = el('strong','watch-rank-name');
    const identity = el('span','watch-rank-identity');
    identity.append(label,name);
    summary.append(mark,identity);
    const information = el('div','watch-rank-detail');
    const total = el('p','watch-rank-total');
    const next = el('p','watch-rank-next');
    const motto = el('p','watch-rank-motto');
    const meter = el('progress','watch-meter');
    meter.max = 100;
    meter.setAttribute('aria-label','Progress to next watch rank');
    const ladder = el('ol','watch-rank-ladder');
    const rows = watchRanks.map(([xp,title,slug]) => {
      const row = el('li');
      const patch = rankIcon('watch-rank-ladder-icon',24);
      patch.src=rankIconPath(slug);
      row.append(patch,el('span','',title),el('small','',formatXP(xp)));
      ladder.append(row);
      return row;
    });
    information.append(total,motto,meter,next,ladder,
      el('p','watch-rank-note','Earn 50 XP per completed clip across all three apps. Full videos count towards the same clips. No XP for repeats.'));
    details.append(summary,information);
    details.addEventListener('keydown', e => {
      if (details.open && e.key==='Escape') {
        e.preventDefault();details.open=false;summary.focus();
      }
    });
    let version = '';
    return {node:details,paint(rank){
      const {xp,clips,index,next:upcoming} = rank;
      const key = xp;
      if (version===key) return;
      version=key;
      const [from,title,slug,joke]=watchRanks[index];
      const path=rankIconPath(slug);
      if(mark.getAttribute('src')!==path) mark.src=path;
      motto.textContent='“'+joke+'”';
      label.textContent='Rank '+(index+1);
      name.textContent=title;
      total.textContent=formatXP(xp)+' · '+clips+'/'+totalClips+' clips';
      meter.value=upcoming ? Math.min(100,100*(xp-from)/(upcoming[0]-from)) : 100;
      next.textContent=upcoming
        ? formatXP(upcoming[0]-xp)+' to '+upcoming[1]
        : 'Top rank reached';
      rows.forEach((row,i) => {
        if (i===index) row.setAttribute('aria-current','step');
        else row.removeAttribute('aria-current');
      });
    }};
  }
  function watchRing() {
    const ring=el('span','watch-ring');
    ring.setAttribute('role','progressbar');
    ring.setAttribute('aria-valuemin','0');
    ring.setAttribute('aria-valuemax','100');
    ring.setAttribute('aria-valuenow','0');
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 26 26');
    svg.setAttribute('aria-hidden','true');
    for(const name of ['watch-ring-track','watch-ring-fill']) {
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx','13');c.setAttribute('cy','13');c.setAttribute('r','10');
      c.setAttribute('pathLength','100');c.setAttribute('class',name);
      svg.append(c);
    }
    ring.append(svg,el('span','watch-ring-check','✓'));
    return ring;
  }
  function paintRing(node,fraction,complete,description) {
    const percent=complete ? 100 : Math.max(0,Math.min(99.9,fraction*100));
    const value=String(Math.floor(percent));
    if(node.dataset.complete!==String(complete)) node.dataset.complete=String(complete);
    if(node.getAttribute('aria-valuenow')!==value) node.setAttribute('aria-valuenow',value);
    const label=description+' · '+value+'% watched';
    if(node.getAttribute('aria-label')!==label) node.setAttribute('aria-label',label);
    if(node.title!==label) node.title=label;
    node.style.setProperty('--watch-ring-offset',String(100-percent));
  }
  function paintClipXP(badge,complete) {
    const label = (complete ? '' : '+') + formatXP(xpPerClip);
    if (badge.textContent !== label) badge.textContent = label;
    badge.dataset.earned=String(complete);
    badge.setAttribute('aria-label',formatXP(xpPerClip)+(complete ? ' earned' : ' on completion'));
  }
  function topicMenu(film, choose) {
    const progress = window.HubFilmProgress;
    const groupData = filmTopics[film.slug];
    const steps = chapters[film.slug];
    const menu = el('details','watch-topics');
    menu.append(el('summary','','Browse chapter clips'));
    const list = el('div','watch-topic-list');
    groupData.groups.forEach(([first, name], groupIndex) => {
      const limit = groupData.groups[groupIndex+1]?.[0] ?? steps.length;
      const group = el('details','watch-topic');
      group.dataset.topicFirst=String(first);
      group.dataset.topicLimit=String(limit);
      group.dataset.topicName=name;
      const summary=el('summary');
      const clipCount = limit-first;
      const meta = el('span','watch-topic-meta');
      const totalXP = el('small','watch-topic-xp',formatXP(clipCount*xpPerClip)+' total');
      meta.append(el('small','watch-topic-count','0/'+clipCount),totalXP);
      summary.append(el('span','watch-topic-name',name),meta,watchRing());
      group.append(summary);
      for (let i=first;i<limit;i++) {
        const [seconds,title] = steps[i];
        const item = link('',clipLink(film,i),'watch-clip-link');
        item.dataset.clip = String(i);
        const meta = el('span','watch-clip-meta');
        meta.append(el('small','watch-length',progress.stamp(clipEnd(film,i)-seconds)),
          el('small','watch-clip-xp','+'+formatXP(xpPerClip)));
        item.append(el('small','watch-stamp',progress.stamp(seconds)),el('span','watch-clip-name',title),meta);
        item.append(watchRing());
        if (choose) item.addEventListener('click',e => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
          e.preventDefault();
          choose(i);
          menu.open = false;
        });
        group.append(item);
      }
      list.append(group);
    });
    menu.append(list);
    return menu;
  }
  function tickClips(menu,film,parts,current) {
    const model = window.HubFilmProgress;
    menu.querySelectorAll('[data-topic-first]').forEach(group => {
      const first=Number(group.dataset.topicFirst), limit=Number(group.dataset.topicLimit);
      let done=0;
      group.querySelectorAll('[data-clip]').forEach(item => {
        const i=Number(item.dataset.clip);
        const [start,title]=chapters[film.slug][i];
        const end=clipEnd(film,i);
        const complete=model.complete(parts,start,end);
        if(complete) done++;
        paintClipXP(item.querySelector('.watch-clip-xp'),complete);
        paintRing(item.querySelector('.watch-ring'),model.fraction(parts,start,end),complete,title);
        if (current === i) item.setAttribute('aria-current','true');
        else item.removeAttribute('aria-current');
      });
      const count=done+'/'+(limit-first);
      const counter=group.querySelector('.watch-topic-count');
      if(counter.textContent!==count) counter.textContent=count;
      paintRing(group.querySelector('summary .watch-ring'),model.fraction(parts,chapters[film.slug][first][0],clipEnd(film,limit-1)),done===limit-first,group.dataset.topicName);
    });
  }
  function paintPinned() {
    if (!seriesLabel) return;
    const model = window.HubFilmProgress;
    let sum = 0, done = 0;
    for(const {film,bar,industry,menu} of pinned) {
      const parts = model.get(film.slug);
      const length = filmTopics[film.slug].duration;
      const total = model.seconds(parts,0,length);
      const count = chapters[film.slug].filter(([start],i) => model.complete(parts,start,clipEnd(film,i))).length;
      sum += total; done += count;
      bar.value = 100*total/length;
      industry.textContent = total >= 1 ? model.stamp(total) + ' watched · ' + count + ' clips complete' : 'Not started';
      tickClips(menu,film,parts,null);
    }
    libraryRank?.paint(watchRank());
    seriesLabel.textContent = sum >= 1
      ? model.stamp(sum) + ' watched across the three guides · ' + done + ' clips complete'
      : 'Start with a full guide or pick a short clip by topic.';
  }
  function installPinned() {
    if (!walkthroughs || !window.HubFilmProgress) return;
    const list = walkthroughs.querySelector('.tutorial-walkthrough-list');
    if (!list) return;
    for(const film of films.filter(f => f.pinned && filmTopics[f.slug])) {
      const article = el('div','watch-card');
      film.anchor.dataset.guide = film.app;
      film.anchor.querySelector('div').append(el('span','watch-full-link','Watch full video'));
      film.anchor.before(article);
      const bar = el('progress','watch-meter');
      bar.max = 100;
      bar.setAttribute('aria-label',film.title + ' watched');
      const industry = el('p','watch-card-progress');
      const menu = topicMenu(film);
      article.append(film.anchor,bar,industry,menu);
      pinned.push({film,bar,industry,menu});
    }
    if (!pinned.length) return;
    libraryRank=rankBadge();
    walkthroughs.querySelector('.watch-library-heading').append(libraryRank.node);
    seriesLabel = el('p','watch-series');
    list.before(seriesLabel);
    const info = el('p','watch-privacy','Watch progress stays in this browser. No sign-in needed.');
    list.after(info);
    paintPinned();
  }
  function filmLearning({film,stage,video,heading,prepare,clipIndex}) {
    const model = window.HubFilmProgress;
    const content=chapters[film.slug], totalLength=filmTopics[film.slug].duration;
    let current = clipIndex;
    let start = -1, end = totalLength, pending = null, disposed = false, lastSave=0;
    let previousSeconds = model.seconds(model.get(film.slug),0,totalLength);
    let previousCount = content.filter(([a],i) => model.complete(model.get(film.slug),a,clipEnd(film,i))).length;
    let nextFrame=0, flashTimer=0, boundaryTimer=0, milestone = '';
    const panel = el('section','watch-panel');
    panel.setAttribute('aria-label','Watch progress');
    const bar=el('progress','watch-meter');bar.max=100;bar.setAttribute('aria-label','Full guide watched');
    const header = el('div','watch-panel-head');
    const count=el('span','watch-progress-count');
    const rank = rankBadge();
    let previousRank = watchRank().index;
    header.append(el('strong','','Your watch progress'),count,rank.node);
    const activity = el('p','watch-activity');
    activity.setAttribute('role','status');
    const confetti=el('span','watch-glow','✦');
    confetti.setAttribute('aria-hidden','true');
    const focus=el('p','watch-now');
    const activeRing=watchRing();
    const clipHighlight=el('div','watch-now-group');
    const activeXP=el('small','watch-clip-xp');
    clipHighlight.append(activeRing,focus,activeXP);
    const controls=el('div','watch-controls');
    const play=button('Play clip','watch-play'), next=button('Next clip','watch-next'), full=button('Full video','watch-full');
    const guidance=el('p','watch-privacy');
    controls.append(play,next,full);
    const menu=topicMenu(film,i => change(i,true));
    panel.append(header,bar,activity,confetti,clipHighlight,controls,menu,guidance);
    const caption=stage.querySelector('.film-load-controls');
    if(caption) caption.after(panel); else stage.append(panel);

    const pulse = text => {
      milestone=text;
      activity.textContent=text;
      panel.classList.remove('watch-celebrate');
      cancelAnimationFrame(nextFrame);
      nextFrame=requestAnimationFrame(() => panel.classList.add('watch-celebrate'));
      clearTimeout(flashTimer);
      flashTimer=setTimeout(() => panel.classList.remove('watch-celebrate'),1300);
    };
    const paint = (collecting=false,quiet=false) => {
      let parts=model.get(film.slug);
      if (collecting && video.played.length) {
        const runs=[];
        for(let i=0;i<video.played.length;i++){
          const a = Math.max(start,video.played.start(i));
          const b = Math.min(end,video.played.end(i));
          if(b>a) runs.push([a,b]);
        }
        if(runs.length) parts=model.mark(film.slug,runs,totalLength);
      }
      const total = model.seconds(parts,0,totalLength);
      const done = content.filter(([a],i) => model.complete(parts,a,clipEnd(film,i))).length;
      const percent = Math.min(100,Math.floor(total/totalLength*100));
      bar.value=100*total/totalLength;
      count.textContent=model.stamp(total)+' watched · '+percent+'%';
      const bumped = [60,300,600,1200].filter(n=>previousSeconds<n && total>=n).at(-1);
      const overall = watchRank();
      rank.paint(overall);
      if (!quiet && overall.index>previousRank) pulse('Rank up! You’re now '+watchRanks[overall.index][1]+'.');
      else if (!quiet && done>previousCount) pulse('+'+formatXP((done-previousCount)*xpPerClip)+' · '+(done === content.length ? 'Every chapter watched!' : 'Chapter complete!'));
      else if (!quiet && bumped) pulse(Math.round(bumped/60)+' '+(bumped===60?'minute':'minutes')+' watched! Nice work.');
      else if (!milestone && activity.textContent!==done+' of '+content.length+' clips watched') activity.textContent=done+' of '+content.length+' clips watched';
      previousSeconds=total;
      previousCount=done;
      previousRank=overall.index;
      guidance.textContent=model.persistent()
        ? 'Only the parts you play count. Progress is saved in this browser.'
        : 'Only the parts you play count. This browser cannot save progress.';
      if(current!==null) {
        const complete=model.complete(parts,start,end);
        paintClipXP(activeXP,complete);
        paintRing(activeRing,model.fraction(parts,start,end),complete,content[current][1]);
      }
      if (!collecting || menu.open || bumped || done !== Number(menu.dataset.complete)) {
        tickClips(menu,film,parts,current);
        menu.dataset.complete=Number(done);
      }
    };
    menu.addEventListener('toggle',()=>{if(menu.open) paint();});
    const flush = () => {
      paint(true);
      model.save();
      lastSave=Date.now();
    };
    const seek = () => {
      if (pending===null || !video.readyState || (!video.seekable.length && video.readyState<2)) return;
      const point=pending;
      try {video.currentTime=point;pending=null;} catch {}
    };
    const request = async at => {
      pending=at;
      if(prepare && !video.hasAttribute('src') && !await prepare()) return;
      if(disposed || (pending !== null && pending !== at)) return;
      seek();
      video.play().catch(error => {
        if(error.name!=='AbortError' && !disposed) announce('Press play on the video to start the selected clip.');
      });
    };
    const describe = () => {
      start=current===null ? 0 : content[current][0];
      end=current===null ? totalLength : clipEnd(film,current);
      heading.textContent=current===null ? film.title : content[current][1];
      focus.textContent=current===null ? '' : 'Clip '+(current+1)+' of '+content.length+' · '+model.stamp(start)+' to '+model.stamp(end);
      clipHighlight.hidden=current===null;
      play.hidden=current===null;
      next.hidden=current===null || current+1>=content.length;
      full.hidden=current===null;
      const launch=stage.querySelector('[data-action="load-full-video"]');
      if(launch) launch.hidden=current!==null || video.hasAttribute('src');
      play.textContent='Play clip';
      paint();
    };
    function change(i,startPlaying) {
      flush();
      video.pause();
      const here=video.currentTime;
      current=i;
      history.pushState(null,'',i===null ? film.href : clipLink(film,i));
      describe();
      if(startPlaying) request(i===null ? here : start);
      video.focus({preventScroll:true});
      video.scrollIntoView({block:'center',behavior:'instant'});
    }
    const checkBoundary = () => {
      clearTimeout(boundaryTimer);
      if(disposed || current===null || video.paused || pending!==null || video.seeking) return;
      const remaining=end-video.currentTime;
      if(remaining<=.014){
        video.pause();
        if(video.currentTime>end+.03){
          pending=Math.max(start,end-.035);
          seek();
        }
        play.textContent='Replay clip';
        announce('Clip ended. Choose Next clip when you’re ready.');
      } else {
        boundaryTimer=setTimeout(checkBoundary,Math.min(180,Math.max(8,remaining*1000/(video.playbackRate||1))));
      }
    };
    const onPlay = () => {
      if(current!==null && (video.currentTime<start-.06 || video.currentTime>=end-.12)) {
        pending=start;seek();
      }
    };
    const onTime = () => {
      if(disposed) return;
      paint(true);
      checkBoundary();
      if(Date.now()-lastSave>2500){model.save();lastSave=Date.now();}
    };
    const onSeeking = () => {
      if(current===null || disposed || pending!==null) return;
      if(video.currentTime<start-.1 || video.currentTime>end+.15) {
        video.pause();
        pending = video.currentTime<start ? start : end-.1;
        seek();
      }
    };
    play.addEventListener('click',()=>request(start));
    next.addEventListener('click',()=>{if(current!==null && current+1<content.length)change(current+1,true);});
    full.addEventListener('click',()=>change(null,true));
    video.addEventListener('loadedmetadata',seek);
    video.addEventListener('canplay',seek);
    video.addEventListener('play',onPlay);
    video.addEventListener('timeupdate',onTime);
    video.addEventListener('playing',checkBoundary);
    video.addEventListener('ratechange',checkBoundary);
    video.addEventListener('seeked',checkBoundary);
    video.addEventListener('seeking',onSeeking);
    video.addEventListener('pause',flush);
    video.addEventListener('ended',flush);
    window.addEventListener('pagehide',flush);
    describe();
    refreshFilmRank=()=>paint(false,true);
    return {close:() => {
      refreshFilmRank=undefined;
      disposed=true; flush(); window.removeEventListener('pagehide',flush);
      cancelAnimationFrame(nextFrame); clearTimeout(flashTimer); clearTimeout(boundaryTimer);
    }};
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function link(text, href, className) {
    const node = el('a', className, text);
    node.href = href;
    return node;
  }
  function button(text, action) {
    const node = el('button', '', text);
    node.type = 'button';
    node.dataset.action = action;
    return node;
  }
  function announce(text) {
    let region = document.getElementById('guided-announcement');
    if (!region) {
      region = el('p', 'guided-sr-only');
      region.id = 'guided-announcement';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.append(region);
    }
    region.textContent = text;
  }
  function focusHeading(node, scrollTarget = root) {
    node.tabIndex = -1;
    requestAnimationFrame(() => {
      node.focus({preventScroll: true});
      scrollTarget.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }
  function chapterList(video, steps, prepare) {
    const menu = el('details', 'film-chapters');
    menu.append(el('summary', '', 'Jump to a step'));
    // On mobile the first tap may be the request that loads the media.
    // Start playback within that gesture and seek when the browser is ready.
    let pending = null;
    const seek = () => {
      if (pending === null || !video.readyState || (!video.seekable.length && video.readyState < 2)) return;
      video.currentTime = pending;
      pending = null;
    };
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('canplay', seek);
    for (const [time, title] of steps) {
      const seconds = Math.round(time);
      const stamp = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      const jump = button('', 'chapter');
      jump.append(el('span', '', stamp), document.createTextNode(title));
      jump.addEventListener('click', () => {
        pending = time;
        const play = () => {
          video.play().catch(error => {
            if (error.name !== 'AbortError') announce('Press play to start the selected step.');
          });
          seek();
        };
        if (prepare && !video.hasAttribute('src')) prepare().then(ready => { if (ready) play(); });
        else play();
        menu.open = false;
        video.focus({preventScroll: true});
        video.scrollIntoView({block: 'center', behavior: 'instant'});
      });
      menu.append(jump);
    }
    return menu;
  }
  // Keep the chosen pace when moving between clips and full guides.
  const filmSpeeds = [1, 1.5, 2];
  let filmSpeed = 1;
  function filmSpeedControls(video) {
    const group = el('div', 'film-speeds');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Playback speed');
    const options = filmSpeeds.map(speed => {
      const control = button(speed + '×', 'film-speed');
      control.dataset.speed = speed;
      control.addEventListener('click', () => {
        filmSpeed = speed;
        apply();
      });
      group.append(control);
      return [speed, control];
    });
    const paint = () => {
      for (const [speed, control] of options) {
        control.setAttribute('aria-pressed', String(video.playbackRate === speed));
      }
    };
    const apply = () => {
      video.defaultPlaybackRate = filmSpeed;
      video.playbackRate = filmSpeed;
      paint();
    };
    video.addEventListener('loadedmetadata', apply);
    video.addEventListener('ratechange', () => {
      // A freshly attached source can emit a reset before its metadata arrives.
      if (video.readyState && filmSpeeds.includes(video.playbackRate)) filmSpeed = video.playbackRate;
      paint();
    });
    apply();
    return group;
  }

  function showFilm(film, focus, clipIndex = null) {
    const {app, title} = film;
    const name = apps[app].name;
    document.title = title + ' | Fire & Security App Hub';
    const top = el('nav', 'guided-player-top');
    top.setAttribute('aria-label', name + ' tutorial links');
    const open = link('Open ' + name + ' ↗', apps[app].url);
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.setAttribute('aria-label', 'Open ' + name + ' in a new tab');
    top.append(link('← ' + name + ' tutorials', '#learn/' + app), open);
    const longGuide = film.pinned && filmTopics[film.slug] && window.HubFilmProgress;
    const heading = el('h1', '', clipIndex === null ? title : chapters[film.slug][clipIndex][1]);
    heading.id = 'film-title';
    const header = el('header', 'guided-task-heading');
    const titleRow = el('div', 'film-title-row');
    header.append(el('p', 'tutorial-eyebrow', name + ' / Video · ' + film.duration), titleRow);
    const layout = el('div', 'film-layout');
    const stage = el('figure', 'film-stage');
    const video = el('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    titleRow.append(heading, filmSpeedControls(video));
    video.poster = film.poster;
    if (!film.parts) video.src = film.src;
    else video.controls = false;
    video.style.setProperty('--film-ratio', film.ratio);
    video.setAttribute('aria-labelledby', heading.id);
    video.setAttribute('aria-describedby', 'film-description');
    const description = el('figcaption', '', film.description);
    description.id = 'film-description';
    const file = link(film.parts ? 'Download full MP4' : 'Open MP4', film.parts ? '#' : film.src);
    const tools = el('div', 'guided-player-links');
    tools.append(file);
    let prepare;
    stage.append(video);
    if (film.parts) {
      const controller = new AbortController();
      const controls = el('div', 'film-load-controls');
      const launch = button('Load and play · ' + Math.ceil(film.bytes / 1000000) + ' MB', 'load-full-video');
      launch.className = 'guided-primary';
      const status = el('p', 'film-load-status', 'The full video loads once, then you can jump to any chapter.');
      status.setAttribute('role', 'status');
      controls.append(launch, status);
      stage.append(controls);
      let loading = null;
      let objectUrl = null;
      file.hidden = true;
      file.download = film.slug + '.mp4';
      releaseFilm = () => {
        controller.abort();
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
      prepare = () => {
        if (objectUrl) return Promise.resolve(true);
        if (loading) return loading;
        launch.disabled = true;
        status.textContent = 'Loading full video…';
        let done = 0;
        const prefix = film.src.replace(/\.mp4$/, '');
        loading = Promise.all(Array.from({length: film.parts}, async (_, i) => {
          const url = prefix + '/part-' + String(i).padStart(2, '0') + '.bin';
          const response = await fetch(url, {signal: controller.signal});
          if (!response.ok) throw new Error('Missing video part');
          const chunk = await response.arrayBuffer();
          const expected = Math.min(4500000, film.bytes - i * 4500000);
          if (chunk.byteLength !== expected) throw new Error('Incomplete video part');
          if (!controller.signal.aborted) status.textContent = 'Loading full video… ' + (++done) + ' of ' + film.parts + ' parts.';
          return chunk;
        })).then(chunks => {
          if (controller.signal.aborted) return false;
          objectUrl = URL.createObjectURL(new Blob(chunks, {type: 'video/mp4'}));
          video.src = objectUrl;
          video.preload = 'metadata';
          video.controls = true;
          file.href = objectUrl;
          file.hidden = false;
          launch.hidden = true;
          status.textContent = 'Video ready. Use the player or jump to a chapter.';
          return true;
        }).catch(error => {
          if (controller.signal.aborted) return false;
          launch.disabled = false;
          launch.textContent = 'Retry video';
          status.textContent = 'The video could not load. Try again when you have a connection.';
          return false;
        }).finally(() => { loading = null; });
        return loading;
      };
      launch.addEventListener('click', async () => {
        if (await prepare()) video.play().catch(error => {
          if (error.name !== 'AbortError') status.textContent = 'Video ready. Press play to begin.';
        });
      });
      video.addEventListener('error', () => { status.textContent = 'This browser could not play the video. Try Download full MP4.'; });
    } else {
      video.addEventListener('error', () => {
        announce('Video unavailable. Try opening the MP4 directly.');
        file.textContent = 'Playback failed. Open MP4 directly';
      });
    }
    if (longGuide) {
      const learning = filmLearning({film,stage,video,heading,prepare,clipIndex});
      const release = releaseFilm;
      releaseFilm = () => {learning.close(); release();};
    } else if (chapters[film.slug]) stage.append(chapterList(video, chapters[film.slug], prepare));
    stage.append(description, tools);
    layout.append(stage);
    root.append(top, header, layout);
    if (focus) focusHeading(heading);
  }
  // Old video bookmarks open the relevant part of the current walkthrough.
  const retiredVideos = new Map([
    ['learn/zone-sketch/video/roofs-cables', ['zone-sketch', 20]],
    ['learn/zone-sketch/video/walkthrough', ['zone-sketch']],
    ['learn/zone-sketch/video/overview', ['zone-sketch']],
    ['learn/zone-sketch/video/cable-edit', ['zone-sketch', 18]],
    ['learn/zone-sketch/video/tray', ['zone-sketch', 23]],
    ['learn/zone-sketch/video/fire', ['zone-sketch', 25]],
    ['learn/jobs/video/office', ['jobs', 22]]
  ]);
  function render(focus = false) {
    root.querySelector('video')?.pause();
    releaseFilm();
    releaseFilm = () => {};
    document.title = pageTitle;
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
    const replacement = retiredVideos.get(hash);
    if (replacement) {
      const [app,clip] = replacement;
      const current = films.find(film => film.app === app);
      if (current) {
        const next = clip ? clipLink(current, clip-1) : current.href;
        history.replaceState(history.state, '', next);
        hash = next.slice(1);
      }
    }
    const [, requestedApp, kind, slug, selectedClip] = hash.split('/');
    const film = kind === 'video' && films.find(item => item.app === requestedApp && item.slug === slug);
    const directApp = Object.hasOwn(apps, hash) ? hash
      : Object.keys(apps).find(app => hash.startsWith(app + '-'));
    const app = Object.hasOwn(apps, requestedApp) ? requestedApp : directApp || 'zone-sketch';
    root.dataset.app = app;
    root.replaceChildren();
    root.hidden = !film;
    walkthroughs.hidden = Boolean(film);
    document.body.classList.toggle('is-guided-tutorial', Boolean(film));
    if (film) {
      const clipIndex = /^[1-9]\d*$/.test(selectedClip || '') && filmTopics[film.slug] && window.HubFilmProgress
        && Number(selectedClip) <= (chapters[film.slug]?.length || 0) ? Number(selectedClip)-1 : null;
      return showFilm(film, focus, clipIndex);
    }
    walkthroughs.dataset.app = app;
    appTabs.hidden = false;
    for (const choice of appTabs.querySelectorAll('[data-video-app]')) {
      if (choice.dataset.videoApp === app) choice.setAttribute('aria-current', 'page');
      else choice.removeAttribute('aria-current');
    }
    for (const {film, menu} of pinned) {
      const card = film.anchor.closest('.watch-card');
      card.hidden = app !== film.app;
      if (app === film.app) menu.open = true;
    }
    if (seriesLabel) seriesLabel.hidden = true;
    paintPinned();
    if (focus && !appTabs.contains(document.activeElement)) focusHeading(document.getElementById('tutorial-walkthroughs-title'), walkthroughs);
  }
  installPinned();
  window.addEventListener('storage',e => {
    if (!window.HubFilmProgress?.syncOtherTab(e)) return;
    paintPinned();
    refreshFilmRank?.();
  });
  window.addEventListener('hashchange', () => render(true));
  render(false);
})();
