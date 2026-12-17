/* Small, self-paced tasks. Progress belongs only to this guide, never to the apps. */
(() => {
  'use strict';
  const root = document.getElementById('guided-tutorials');
  const reference = document.getElementById('tutorial-reference');
  const walkthroughs = document.getElementById('tutorial-walkthroughs');
  const returnLink = document.getElementById('guided-return');
  const tasks = window.TutorialTasks;
  const apps = {
    'zone-sketch': {name: 'Zone Sketch', icon: 'assets/tutorials/zone-sketch-icon.webp', url: 'https://william2535.github.io/apps/zone-sketch/'},
    jobs: {name: 'Jobs', icon: 'assets/jobs-authentic.webp', url: 'https://william2535.github.io/apps/jobs/'},
    findr: {name: 'FINDR', icon: 'assets/tutorials/findr-icon.png', url: 'https://william2535.github.io/apps/findr/app/'}
  };
  // If a data script fails to load, keep the complete reference available.
  if (!root || !reference || !tasks || Object.keys(apps).some(app => !Array.isArray(tasks[app]) || !tasks[app].length)) return;

  // The reference links are the catalogue. Without JS, each opens its MP4 directly.
  const pageTitle = document.title;
  let releaseFilm = () => {};
  const films = [...document.querySelectorAll('#tutorial-walkthroughs .tutorial-films a, #tutorial-reference .tutorial-films a')].map(anchor => {
    const [, app, , slug] = anchor.id.split('/');
    const src = anchor.dataset.src || anchor.getAttribute('href');
    const href = '#' + anchor.id;
    anchor.removeAttribute('id');
    anchor.href = href;
    return {
      app, slug, href, src, pinned: !!anchor.closest('#tutorial-walkthroughs'), poster: src.replace(/\.mp4(?=[?#]|$)/, '.webp'),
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
    office: [
      [4, 'Switch to Office'], [8, 'Add a property'], [20, 'Plan a visit'],
      [32, 'Book the visit'], [40, 'Tap the Jobs logo to go back'], [44, 'Choose the engineer'],
      [48, 'Build a job pack'], [56, 'Share or save'], [60, 'Import on the phone'],
      [64, 'Collect the pack'], [68, 'Find the visit in Saved jobs'],
      [72, 'Tap the logo to return to Saved jobs']
    ],
    walkthrough: [
      [0, 'Zone Sketch community update'], [8, 'Walk the office, cabin and warehouse'],
      [14.75, 'Fit a call point and a ceiling detector'], [26, 'Check device positions in 3D'],
      [30, 'Compare CCTV and PIR presets'], [38, 'Connect devices across rooms'],
      [50, 'Edit a cable in first person'], [58, 'Clips, glands and containment'],
      [68, 'Redraw a route on the as-fit plan'], [80, 'Move, lift, orbit and snap to tray'],
      [96, '22 panels and keypads with FINDR'], [105, 'Test the intruder system'],
      [108, 'Operate a Gent Vigilon'], [120, 'Fire drill with 23 occupants'],
      [126, 'First-person evacuation and damage'], [136, 'Replay and results'], [144, 'Try Zone Sketch']
    ]
  };

  const storageKey = 'hub-tutorial-progress-v1';
  let state = {version: 1, tasks: {}, last: {}};
  let storageAvailable = true;
  try {
    let saved = null;
    const raw = localStorage.getItem(storageKey);
    try { saved = JSON.parse(raw || 'null'); } catch { /* A corrupt old record must not block learning. */ }
    if (saved?.version === 1 && saved.tasks && typeof saved.tasks === 'object' && !Array.isArray(saved.tasks)) {
      // Accept only known task and step IDs, and clamp old cursors after content updates.
      for (const [app, list] of Object.entries(tasks)) {
        for (const task of list) {
          const key = app + '/' + task.id;
          const record = saved.tasks[key];
          if (!record || typeof record !== 'object') continue;
          const done = Array.isArray(record.done) ? task.steps.filter(step => record.done.includes(step.id)).map(step => step.id) : [];
          const cursor = Number.isInteger(record.cursor) ? Math.max(0, Math.min(task.steps.length - 1, record.cursor)) : 0;
          state.tasks[key] = {done, cursor};
        }
        const last = saved.last?.[app];
        if (typeof last === 'string' && list.some(task => task.id === last)) state.last[app] = last;
      }
    }
    const probe = storageKey + '-probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch { storageAvailable = false; }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { storageAvailable = false; }
    document.querySelectorAll('.guided-storage-note').forEach(node => {
      node.textContent = storageAvailable ? 'Your tutorial progress saves on this device.' : 'Progress works here, but cannot be saved in this browser.';
    });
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
  function path(app, task, step = 0) {
    return '#learn/' + app + (task ? '/' + task.id + '/' + (step === 'done' ? 'done' : step + 1) : '');
  }
  function progress(app, task) {
    return state.tasks[app + '/' + task.id] || {done: [], cursor: 0};
  }
  function remember(app, task, cursor) {
    const record = progress(app, task);
    state.tasks[app + '/' + task.id] = {...record, cursor};
    state.last[app] = task.id;
    save();
  }
  function navigate(hash, replace = false) {
    if (replace) {
      history.replaceState(null, '', hash);
      render(true);
    } else if (location.hash === hash) render(true);
    else location.hash = hash;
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
  function appNav(app) {
    const nav = el('nav', 'guided-apps');
    nav.setAttribute('aria-label', 'Choose an app to learn');
    for (const [id, info] of Object.entries(apps)) {
      const choice = link('', path(id));
      choice.dataset.learnApp = id;
      if (id === app) choice.setAttribute('aria-current', 'page');
      const icon = el('img');
      icon.src = info.icon;
      icon.alt = '';
      icon.width = icon.height = 32;
      choice.append(icon, el('span', '', info.name));
      nav.append(choice);
    }
    return nav;
  }
  function referenceLink(app, task) {
    return link(task?.reference ? 'Read the full explanation' : 'Full reference guide', '#' + (task?.reference || app), 'guided-reference-link');
  }
  function storageNote() {
    return el('p', 'guided-storage-note', storageAvailable ? 'Your tutorial progress saves on this device.' : 'Progress works here, but cannot be saved in this browser.');
  }
  function filmCard(film) {
    const card = link('', film.href, 'film-card');
    const thumbnail = el('span', 'film-thumbnail');
    const image = el('img');
    image.loading = 'lazy';
    image.src = film.poster;
    image.alt = '';
    thumbnail.append(image);
    const caption = el('span');
    caption.append(el('small', '', 'Video · ' + film.duration), el('strong', '', film.title));
    card.append(thumbnail, caption);
    return card;
  }
  function filmPicker(app, catalog) {
    const list = films.filter(film => film.app === app && !film.pinned);
    if (!list.length) return () => 0;
    const picker = el('nav', 'film-picker');
    picker.setAttribute('aria-label', apps[app].name + ' video tutorials');
    const cards = list.map(filmCard);
    const more = button('', 'more-films');
    const extras = el('div', 'film-grid');
    extras.id = 'more-films';
    extras.append(...cards.slice(1));
    more.setAttribute('aria-controls', extras.id);
    const expand = open => {
      extras.hidden = !open;
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Show fewer videos' : (cards.length - 1) + ' more videos';
    };
    more.addEventListener('click', () => expand(extras.hidden));
    picker.append(cards[0]);
    if (cards.length > 1) picker.append(more, extras);
    catalog.append(picker);
    expand(false);
    return query => {
      const words = query.split(/\s+/);
      cards.forEach((card, i) => {
        const text = ['video', apps[app].name, list[i].title, list[i].description].join(' ').toLowerCase();
        card.hidden = !words.every(word => text.includes(word));
      });
      const count = cards.filter(card => !card.hidden).length;
      picker.hidden = !count;
      more.hidden = !!query;
      expand(!!query && cards.slice(1).some(card => !card.hidden));
      return count;
    };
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
  function showFilm(film, focus) {
    const {app, title} = film;
    const name = apps[app].name;
    document.title = title + ' | Fire & Security App Hub';
    const top = el('nav', 'guided-player-top');
    top.setAttribute('aria-label', name + ' tutorial links');
    const open = link('Open ' + name + ' ↗', apps[app].url);
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    open.setAttribute('aria-label', 'Open ' + name + ' in a new tab');
    top.append(link('← Tutorials', path(app)), open);
    const heading = el('h1', '', title);
    heading.id = 'film-title';
    const header = el('header', 'guided-task-heading');
    header.append(el('p', 'tutorial-eyebrow', name + ' / Video · ' + film.duration), heading);
    const layout = el('div', 'film-layout');
    const stage = el('figure', 'film-stage');
    const video = el('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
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
    tools.append(referenceLink(app), file);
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
    if (chapters[film.slug]) stage.append(chapterList(video, chapters[film.slug], prepare));
    stage.append(description, tools);
    layout.append(stage);
    const others = films.filter(item => item.app === app && item !== film);
    if (others.length) {
      const more = el('nav', 'film-related');
      const label = 'More ' + name + ' videos';
      more.setAttribute('aria-label', label);
      more.append(el('h2', '', label), ...others.map(filmCard));
      layout.append(more);
    }
    root.append(top, header, layout);
    if (focus) focusHeading(heading);
  }
  function catalog(app, focus) {
    const intro = el('header', 'guided-intro');
    intro.append(el('p', 'tutorial-eyebrow', 'APP HUB / GUIDED TUTORIALS'));
    const heading = el('h1', '', 'One small task at a time.');
    intro.append(heading, el('p', '', films.some(film => film.app === app) ? 'Watch a video or follow a guided task.' : 'Choose a task and follow the steps.'));
    root.append(intro, appNav(app));
    const catalog = el('div');
    catalog.id = 'guided-catalog';
    const last = tasks[app].find(task => task.id === state.last[app]);
    if (last && progress(app, last).done.length < last.steps.length) {
      const record = progress(app, last);
      const resume = el('section', 'guided-resume');
      resume.append(el('p', 'tutorial-eyebrow', 'PICK UP WHERE YOU LEFT OFF'), el('h2', '', last.title), el('p', '', record.done.length + ' of ' + last.steps.length + ' steps ticked off. No rush.'));
      resume.append(link('Continue task', path(app, last, record.cursor), 'guided-primary'));
      catalog.append(resume);
    }
    const search = el('div', 'guided-search');
    const label = el('label', '', 'What would you like to do in ' + apps[app].name + '?');
    label.htmlFor = 'guided-search';
    const input = el('input');
    input.id = 'guided-search';
    input.type = 'search';
    input.placeholder = app === 'zone-sketch' ? 'Try delete, rooms or loops' : app === 'jobs' ? 'Try assets, tests or certificates' : 'Try manuals, panels or quizzes';
    input.autocomplete = 'off';
    input.setAttribute('aria-controls', 'guided-categories');
    search.append(label, input);
    catalog.append(search);
    const filterFilms = filmPicker(app, catalog);
    let communityPack = null;
    if (app === 'jobs' && document.getElementById('jobs-community-pack')) {
      communityPack = el('section', 'guided-resume');
      communityPack.append(el('p', 'tutorial-eyebrow', 'PRACTICE DOWNLOAD'),
        el('h2', '', 'Jobs Community Pack: From site to office'),
        el('p', '', 'A fictional office loadout, chapter list, transcript and subtitles for practising a whole job handover.'),
        link('Get the Community Pack', '#jobs-community-pack', 'guided-primary'));
      catalog.append(communityPack);
    }
    const categories = el('div', 'guided-categories');
    categories.id = 'guided-categories';
    const groups = [...new Set(tasks[app].map(task => task.group))];
    const groupNodes = [];
    for (const [index, group] of groups.entries()) {
      const details = el('details', 'guided-group');
      details.open = index === 0;
      const summary = el('summary');
      const list = tasks[app].filter(task => task.group === group);
      summary.append(el('span', '', group), el('small', '', list.length + (list.length === 1 ? ' task' : ' tasks')));
      const grid = el('div', 'guided-task-grid');
      const cards = [];
      for (const task of list) {
        const record = progress(app, task);
        const done = record.done.length === task.steps.length;
        const card = link('', path(app, task, done ? 'done' : record.cursor), 'guided-task');
        card.dataset.taskId = task.id;
        const status = done ? 'Completed' : record.done.length ? record.done.length + ' steps done' : index === 0 && cards.length === 0 ? 'Start here' : 'Guided task';
        card.append(el('span', 'guided-task-status', status), el('h3', '', task.title), el('p', '', task.goal), el('small', '', task.steps.length + ' small steps'));
        cards.push({card, text: [task.title, task.goal, task.group, ...task.steps.map(step => step.title + ' ' + step.instruction)].join(' ').toLowerCase()});
        grid.append(card);
      }
      details.append(summary, grid);
      categories.append(details);
      groupNodes.push({details, cards, defaultOpen: index === 0});
    }
    const empty = el('div', 'guided-empty');
    empty.hidden = true;
    empty.append(el('p', '', 'No matches. Try a shorter word or clear the search.'));
    const clear = button('Clear search', 'clear-search');
    clear.addEventListener('click', () => { input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); });
    empty.append(clear);
    input.addEventListener('input', () => {
      const query = input.value.trim().toLowerCase();
      let count = filterFilms(query);
      if (query) count += films.filter(film => film.pinned && query.split(/\s+/).every(word => [film.title, film.description].join(' ').toLowerCase().includes(word))).length;
      if (communityPack) {
        const matchesPack = query.split(/\s+/).every(word => communityPack.textContent.toLowerCase().includes(word));
        communityPack.hidden = !matchesPack;
        if (matchesPack) count++;
      }
      for (const group of groupNodes) {
        let matches = 0;
        for (const item of group.cards) {
          item.card.hidden = Boolean(query) && !query.split(/\s+/).every(word => item.text.includes(word));
          if (!item.card.hidden) matches++;
        }
        group.details.hidden = matches === 0;
        group.details.open = query ? matches > 0 : group.defaultOpen;
        count += matches;
      }
      empty.hidden = count !== 0;
      announce(query ? count + (count === 1 ? ' result' : ' results') : 'All task categories shown');
    });
    catalog.append(categories, empty);
    const utility = el('div', 'guided-utility');
    utility.append(storageNote(), referenceLink(app));
    catalog.append(utility);
    root.append(catalog);
    if (focus) focusHeading(heading, walkthroughs || root);
  }
  function player(app, task, stepIndex, focus) {
    const record = progress(app, task);
    const complete = record.done.length === task.steps.length;
    const requestedEnd = stepIndex === 'done';
    if (requestedEnd && !complete) stepIndex = task.steps.findIndex(step => !record.done.includes(step.id));
    const box = el('div');
    box.id = 'guided-player';
    const top = el('div', 'guided-player-top');
    const backToTasks = link('All tasks', path(app));
    backToTasks.dataset.action = 'tasks';
    const practice = link('Open app', apps[app].url);
    practice.target = '_blank';
    practice.rel = 'noopener noreferrer';
    practice.setAttribute('aria-label', 'Open ' + apps[app].name + ' browser app in a new tab');
    top.append(backToTasks, practice);
    box.append(top);
    const title = el('header', 'guided-task-heading');
    title.append(el('p', 'tutorial-eyebrow', apps[app].name.toUpperCase() + ' / GUIDED TASK'), el('h1', '', task.title));
    box.append(title);
    if (requestedEnd && complete) {
      const end = el('section', 'guided-complete');
      end.id = 'guided-complete';
      const heading = el('h2', '', 'Task complete. Nicely done.');
      end.append(heading, el('p', '', 'You ticked off all ' + task.steps.length + ' steps. Stop here, or choose another small task.'));
      const actions = el('div', 'guided-complete-actions');
      actions.append(link('Choose another task', path(app), 'guided-primary'), link('Review the steps', path(app, task, 0)));
      end.append(actions);
      box.append(end);
      root.append(box);
      if (focus) focusHeading(heading);
      announce(task.title + ': all steps completed.');
    } else {
      stepIndex = Math.max(0, Math.min(task.steps.length - 1, stepIndex));
      remember(app, task, stepIndex);
      const step = task.steps[stepIndex];
      const label = el('p', 'guided-progress-label', 'Step ' + (stepIndex + 1) + ' of ' + task.steps.length);
      const meter = el('progress');
      meter.max = task.steps.length;
      meter.value = record.done.length;
      meter.setAttribute('aria-label', record.done.length + ' of ' + task.steps.length + ' steps ticked off');
      box.append(label, meter);
      const card = el('section', 'guided-step');
      const heading = el('h2', '', step.title);
      heading.id = 'guided-step-title';
      card.setAttribute('aria-labelledby', heading.id);
      card.append(heading, el('p', 'guided-instruction', step.instruction));
      if (step.check) {
        const check = el('p', 'guided-check');
        check.append(el('strong', '', 'Look for: '), document.createTextNode(step.check));
        card.append(check);
      }
      if (step.image) {
        const figure = el('figure', 'guided-example');
        const shot = link('', step.image.src, 'screenshot-link');
        shot.dataset.caption = step.image.caption || step.image.alt;
        shot.setAttribute('aria-label', 'Enlarge example: ' + step.image.alt);
        const image = el('img');
        image.src = step.image.src;
        image.alt = step.image.alt;
        image.decoding = 'async';
        shot.append(image, el('span', 'guided-image-label', 'Tap to enlarge example'));
        figure.append(shot);
        if (step.image.caption) figure.append(el('figcaption', '', step.image.caption));
        card.append(figure);
      }
      if (step.hint) {
        const help = el('details', 'guided-hint');
        help.append(el('summary', '', 'Need a hand?'), el('p', '', step.hint));
        card.append(help);
      }
      box.append(card);
      const actions = el('div', 'guided-step-actions');
      const back = button('Back', 'back');
      back.disabled = stepIndex === 0;
      back.addEventListener('click', () => navigate(path(app, task, stepIndex - 1)));
      const next = button(stepIndex === task.steps.length - 1 ? 'Done, finish task' : 'Done, next', 'next');
      next.className = 'guided-primary';
      next.addEventListener('click', () => {
        const current = progress(app, task);
        if (!current.done.includes(step.id)) current.done.push(step.id);
        state.tasks[app + '/' + task.id] = current;
        const nextIndex = stepIndex + 1 < task.steps.length ? stepIndex + 1 : task.steps.findIndex(item => !current.done.includes(item.id));
        remember(app, task, nextIndex >= 0 ? nextIndex : stepIndex);
        navigate(path(app, task, nextIndex < 0 ? 'done' : nextIndex));
      });
      actions.append(back, next);
      box.append(actions);
      const list = el('details', 'guided-step-list');
      list.append(el('summary', '', 'See the ' + task.steps.length + ' steps'));
      const ol = el('ol');
      task.steps.forEach((item, index) => {
        const li = el('li');
        const jump = link(item.title, path(app, task, index));
        if (index === stepIndex) jump.setAttribute('aria-current', 'step');
        li.append(jump, el('small', '', record.done.includes(item.id) ? 'Done' : index === stepIndex ? 'You are here' : 'To do'));
        ol.append(li);
      });
      list.append(ol);
      box.append(list);
      root.append(box);
      if (focus) focusHeading(heading);
      announce('Step ' + (stepIndex + 1) + ' of ' + task.steps.length + ': ' + step.title);
    }
    const links = el('div', 'guided-player-links');
    links.append(referenceLink(app, task));
    const restart = button('Restart this task', 'restart');
    restart.addEventListener('click', () => {
      state.tasks[app + '/' + task.id] = {done: [], cursor: 0};
      state.last[app] = task.id;
      save();
      navigate(path(app, task, 0));
    });
    links.append(restart);
    box.append(links, el('p', 'guided-practice-note', 'Practise in the app, then tap Done here. These ticks only track your learning. Use a practice site or example data.'), storageNote());
  }
  function render(focus = false) {
    root.querySelector('video')?.pause();
    releaseFilm();
    releaseFilm = () => {};
    document.title = pageTitle;
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
    const guided = !hash || hash === 'tutorial-main' || hash.startsWith('learn/');
    if (walkthroughs) walkthroughs.hidden = false;
    root.hidden = !guided;
    reference.hidden = guided;
    returnLink.hidden = guided;
    document.body.classList.toggle('is-guided-tutorial', guided);
    if (!guided) {
      const target = document.getElementById(hash);
      const app = target?.closest('.tutorial-guide')?.id || 'zone-sketch';
      returnLink.href = path(app);
      if (target && focus) requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
      return;
    }
    const [, requestedApp, taskId, requestedStep] = hash.split('/');
    const app = Object.hasOwn(apps, requestedApp) ? requestedApp : 'zone-sketch';
    root.dataset.app = app;
    root.replaceChildren();
    const film = taskId === 'video' && films.find(item => item.app === requestedApp && item.slug === requestedStep);
    const task = tasks[app].find(item => item.id === taskId);
    if (walkthroughs) walkthroughs.hidden = Boolean(film || task);
    if (film) return showFilm(film, focus);
    if (!task) catalog(app, focus);
    else {
      const step = requestedStep === 'done' ? 'done' : /^\d+$/.test(requestedStep || '') ? Math.min(task.steps.length - 1, Math.max(0, Number(requestedStep) - 1)) : progress(app, task).cursor;
      player(app, task, step, focus);
    }
  }
  let referenceWasHidden = false;
  window.addEventListener('beforeprint', () => {
    referenceWasHidden = reference.hidden;
    reference.hidden = false;
  });
  window.addEventListener('afterprint', () => { reference.hidden = referenceWasHidden; });
  window.addEventListener('hashchange', () => render(true));
  render(false);
})();
