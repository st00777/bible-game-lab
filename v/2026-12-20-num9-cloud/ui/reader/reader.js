(() => {
  'use strict';

  function el(tag, name, ...children) {
    const node = document.createElement(tag);
    if (name) node.className = 'jr-' + name;
    node.append(...children);
    return node;
  }

  function button(act, name, ...children) {
    const node = el('button', name, ...children);
    node.type = 'button';
    node.dataset.act = act;
    return node;
  }


  // M5 試作只佔原插畫的位置。圖層切換與動畫完全留在這次 mount。
  function mountCloud(figure, ctx, actions, signal) {
    const spots = ctx.scene.spots;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const visual = [
      ['雲柱', '安營等候', '雲彩停在帳幕上，營裡的帳棚留在原處。'],
      ['火柱', '繼續等候', '夜色裡，同一片雲形狀如火，仍停在帳幕上。'],
      ['雲彩升起', '收營起行', '雲彩和帳幕之間出現空隙，一行人開始動身。'],
    ];
    const paths = [
      'M2 16a5 5 0 0 1 4-5 6 6 0 0 1 12 0 4 4 0 0 1 0 8H6a4 4 0 0 1-4-3Z',
      'M20 15a9 9 0 1 1-11-12 9 9 0 0 0 11 12Z M17 3v6m-3-3h6',
      'M3 19a4 4 0 0 1 3-7 6 6 0 0 1 2-4 M16 8a6 6 0 0 1 2 4 4 4 0 0 1 3 7 M12 17V3 M7 8l5-5 5 5',
    ];
    function icon(i) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      const path = document.createElementNS(svg.namespaceURI, 'path');
      svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('aria-hidden','true');
      path.setAttribute('d', paths[i]);
      svg.append(path);
      return svg;
    }
    let current = 0, still = ctx.reducedMotion || media.matches, ready = false, failed = false;
    let motions = [];
    const swap = button('still', 'swap');
    const intro = el('div', 'question',
      el('div', 'label', el('h3', 'ask', '什麼時候該出發？'), swap),
      el('p', 'key', '圖中圍起來的帳棚是帳幕。耶和華用上方的雲彩指引百姓。白天看見雲柱，夜裡同一片雲看起來像火柱。'));
    const rail = el('div', 'choices');
    rail.setAttribute('role','group');
    rail.setAttribute('aria-label','切換同一座營地的景象');
    const words = el('div', 'explain');
    words.setAttribute('role', 'status');
    words.setAttribute('aria-atomic', 'true');
    const images = new Set();
    function image(file, name) {
      const img = el('img', name);
      img.alt = '';
      img.decoding = 'async';
      img.dataset.file = file;
      images.add(img);
      return img;
    }
    function tableau() {
      const sky = el('div','sky',image('camp','land'),el('div','twilight'),el('div','stars'),el('div','hearth'));
      const pillar = el('div','pillar',image('pillar','white-cloud'),image('pillar','bright-cloud'),el('div','flame'));
      const group = el('div','travellers');
      for (const kind of [2,1,0]) {
        const walker = el('div','person',el('div','cel',image('journey','cycle')));
        walker.dataset.kind = kind;
        group.append(walker);
      }
      const name = el('span','callout');
      const tent = el('span','tent','帳幕');
      const frame = el('div','illustration',sky,pillar,group,name,tent);
      frame.setAttribute('role','img');
      return { frame, name, group };
    }
    const view = tableau();
    function paint(target, i) {
      target.frame.dataset.view = i;
      target.frame.setAttribute('aria-label', ctx.scene.alt + visual[i][2]);
      target.name.textContent = visual[i][0];
    }
    function stop() {
      for (const item of motions) item.cancel();
      motions = [];
    }
    // 每一圈 12 幀，腳掌每圈前進 54/104 個人物框寬。先有雲底的間隙，才出現腳步。
    function walk() {
      for (const person of view.group.children) {
        const index = Number(person.dataset.kind);
        const timing = { duration: 880 + index * 30, iterations: 2, delay: 540 + index * 60 };
        const gait = person.querySelector('img').animate(
          [{transform:'translateX(0)'},{transform:'translateX(-100%)'}],
          { ...timing, easing:'steps(12, end)' });
        const stride = person.animate([
          { transform:'translate(-103.85%, 15.15%)', opacity:0 },
          { opacity:1, offset:.17 },
          { transform:'translate(0, 0)', opacity:1 },
        ], {duration:timing.duration * 2, delay:timing.delay, fill:'backwards', easing:'linear'});
        motions.push(gait, stride);
      }
    }
    function source(i) {
      const { lead, rules } = ctx.scene.relation;
      const { ref } = [lead,...rules][i];
      const text = ctx.verses[ref.replace(/^民 /,'')];
      const note = el('details','passage',el('summary','summary','讀這一節 · ' + ref));
      if (text) note.append(el('blockquote','passage-text', text));
      return note;
    }
    function describe(i) {
      const point = spots[i];
      return [el('div','label',el('strong','result',visual[i][1]),el('span','ref',point.ref)),
        el('p','explanation',point.text), source(i)];
    }
    const controls = spots.map((point,i) => {
      const btn = button('view','choice',icon(i),el('span','condition',point.title));
      btn.dataset.view = i;
      rail.append(btn);
      return btn;
    });
    function select(i, motion) {
      stop();
      current = i;
      const animate = motion && ready && !still && !ctx.reducedMotion && !media.matches && !document.hidden;
      view.frame.classList.toggle('jr-moving', animate);
      paint(view,i);
      controls.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i === j)));
      words.replaceChildren(...describe(i));
      if (animate && i === 2 && typeof view.group.animate === 'function') walk();
    }
    figure.className = 'jr-cloud';
    const stage = el('div','stage',view.frame,rail,words);
    const plates = el('div','plates');

    function mode() {
      stop();
      figure.classList.toggle('jr-static', still);
      stage.hidden = still;
      plates.hidden = !still;
      if (still && !plates.childElementCount) {
        for (const [i,point] of spots.entries()) {
          const stillView = tableau();
          paint(stillView,i);
          const heading = el('h4','still-title',icon(i),point.title,' · ',visual[i][1]);
          const detail = el('div','still-detail',heading,el('p','explanation',point.text),source(i));
          plates.append(el('div','plate',stillView.frame,detail));
          for (const img of stillView.frame.querySelectorAll('img')) img.src = fileURL(img);
        }
      }
      swap.textContent = still ? '逐景切換' : '靜態並讀';
      select(current,false);
    }
    function reduceChanged() {
      if (failed) return;
      if (media.matches) still = true;
      mode();
    }
    function fileURL(img) { return 'img/reader/' + img.dataset.file + '.webp'; }
    function cleanup() {
      stop();
      clearTimeout(deadline);
      for (const img of images) img.removeAttribute('src');
    }
    function fallback(reason) {
      if (failed || signal.aborted) return;
      failed = true;
      cleanup();
      swap.remove();
      figure.replaceChildren(intro, ...spots.map((spot,i) =>
        el('div','plain',el('strong','result',spot.title + ' · ' + visual[i][1]),
          el('p','explanation',spot.text),el('span','ref',spot.ref))));
      actions.track('reader_art_fail',{chapter:ctx.key, reason});
    }
    figure.append(intro,stage,plates);
    const options = { signal };
    const limit = performance.now() + 4000;
    const deadline = setTimeout(() => fallback('timeout'),4000);
    const initial = [...images];
    let pending = initial.length;
    for (const img of initial) {
      img.addEventListener('error',()=>fallback('load'),options);
      img.addEventListener('load',()=>{
        if (failed || --pending) return;
        if (performance.now() >= limit) return fallback('timeout');
        clearTimeout(deadline);
        ready = true;
        figure.classList.add('jr-ready');
      },options);
      img.src = fileURL(img);
    }
    mode();
    figure.addEventListener('click',event=>{
      if (failed) return;
      const target = event.target.closest('button');
      if (target === swap) {
        still = !still;
        mode();
        const top = figure.getBoundingClientRect().top;
        if (top < -32) figure.scrollIntoView({block:'start',behavior:'instant'});
      } else if (target?.dataset.act === 'view') {
        const next = Number(target.dataset.view);
        if (next !== current) select(next,event.detail > 0);
      }
    },options);
    media.addEventListener('change',reduceChanged,options);
    document.addEventListener('visibilitychange',()=>{
      if (document.hidden) { stop(); view.frame.classList.remove('jr-moving'); }
    },options);
    signal.addEventListener('abort',cleanup,{once:true});
  }

  function guidePanels({ outline, hard }) {
    const panels = el('div', 'panels');
    if (outline?.length) {
      panels.append(el('details', 'panel',
        el('summary', 'summary', '段落大綱（共 ' + outline.length + ' 段）'),
        ...outline.map(({ nodes, text }) => el('p', 'detail', el('strong', 'ref', nodes), text))));
    }
    if (hard?.length) {
      const preview = Array.from(hard[0]).slice(0, 20).join('');
      panels.append(el('details', 'panel',
        el('summary', 'summary', '難處說明（共 ' + hard.length + ' 條）',
          el('span', 'preview', preview + (preview === hard[0] ? '' : '…'))),
        ...hard.map(text => el('p', 'detail', text))));
    }
    return panels;
  }

  function mount(host, ctx, actions) {
    const { key, guide = {}, scene } = ctx;
    const start = performance.now();
    const events = new AbortController();
    const options = { signal: events.signal };
    const root = el('div', 'root');
    root.tabIndex = -1;
    if (ctx.isNight) root.classList.add('jr-night');
    const header = el('header', 'header',
      el('div', 'title', el('h2', 'chapter', ctx.full), el('span', 'time', '約 ' + ctx.readTime + ' 分鐘')),
      el('div', 'tools', button('close', 'tool', '收起'), button('font', 'tool', 'Aa 字級'),
        button('feedback', 'tool', '💬 曠野呼聲')));
    const body = el('div', 'body');
    const verse = el('blockquote', 'verse', el('p', 'quote', ctx.verse), el('cite', 'ref', ctx.verseRef));
    const figure = el('figure', 'figure');
    const study = key === 'NUM9' && scene?.art === 'camp';
    body.append(verse);
    if (guide.intro) body.append(el('p', 'intro', guide.intro));
    if (guide.focus) body.append(el('section', 'focus', el('h3', 'heading', '今天看這裡'), el('p', 'text', guide.focus)));

    const list = el('section', 'spots', el('h3', 'heading', ctx.isNight ? '觀察點' : '畫裡的觀察點'),
      el('span', 'optional', '可自由選讀'));
    const points = [];
    let timer, image;
    if (study) {
      const direct = button('direct', 'direct', '直讀金句 ↓');
      header.querySelector('.jr-title').append(direct);
      verse.tabIndex = -1;
      direct.addEventListener('click', () => {
        verse.focus({ preventScroll: true });
        verse.scrollIntoView({ block: 'start', behavior: 'instant' });
      }, options);
      mountCloud(figure, ctx, actions, events.signal);
    } else if (scene) {
      image = el('img', 'art');
      image.alt = scene.alt;
      image.style.visibility = 'hidden';
      image.decoding = 'async';
      figure.append(image);
      scene.spots.forEach(({ x, y, title, ref, text }, idx) => {
        const no = String(idx + 1);
        const marker = button('spot', 'marker', el('span', 'disc', no));
        marker.style.left = x + '%';
        marker.style.top = y + '%';
        marker.setAttribute('aria-label', no + ' ' + title);
        const seen = el('span', 'seen');
        const entry = button('spot', 'entry', el('span', 'disc', no), title, seen, el('span', 'ref', ref));
        const note = el('p', 'observation', text);
        note.id = 'jr-' + key + '-spot-' + no;
        note.hidden = true;
        for (const control of [marker, entry]) {
          control.dataset.idx = idx;
          control.setAttribute('aria-expanded', 'false');
          control.setAttribute('aria-controls', note.id);
        }
        marker.hidden = true;
        figure.append(marker);
        list.append(entry, note);
        points.push({ marker, entry, seen, note });
      });
      list.style.visibility = 'hidden';
      body.append(list);
    }
    body.append(guidePanels(guide));
    body.append(button('proceed', 'proceed', '往下：今日情境 ↓'));
    if (ctx.bookIntro) body.append(button('book', 'book', '書卷介紹'));
    root.append(header);
    if (scene) root.append(figure);
    root.append(body);

    function finish(next) {
      if (next) {
        actions.track('reader_proceed', { chapter: key });
        actions.proceed();
      } else {
        actions.track('reader_close', { chapter: key, dwellSec: Math.floor((performance.now() - start) / 1000) });
        actions.close();
      }
    }

    function toggle(control) {
      const idx = Number(control.dataset.idx);
      const { marker, entry, seen, note } = points[idx];
      const open = control === marker || note.hidden;
      note.hidden = !open;
      for (const item of [marker, entry]) item.setAttribute('aria-expanded', String(open));
      if (!seen.textContent) {
        seen.textContent = '已看';
        marker.setAttribute('aria-label', marker.getAttribute('aria-label') + '，已看');
        marker.classList.add('jr-seen-marker');
        actions.track('reader_spot', { chapter: key, idx });
      }
      if (control === marker) {
        entry.focus({ preventScroll: true });
        entry.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }

    root.addEventListener('click', event => {
      const control = event.target.closest('[data-act]');
      if (!control) return;
      switch (control.dataset.act) {
        case 'close': return finish(false);
        case 'proceed': return finish(true);
        case 'font': return actions.openFontSize();
        case 'feedback': return actions.openFeedback();
        case 'book': return actions.openBookIntro();
        case 'spot': return toggle(control);
      }
    }, options);
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.stopPropagation();
        finish(false);
      }
    }, options);

    host.replaceChildren(root);
    if (navigator.userActivation?.isActive) root.focus({ preventScroll: true });
    if (image) {
      const deadline = performance.now() + 4000;
      let settled = false;
      function settle(reason) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (reason) {
          image.removeAttribute('src');
          figure.remove();
          list.remove();
          actions.track('reader_art_fail', { chapter: key, reason });
        } else {
          image.style.visibility = '';
          for (const { marker } of points) marker.hidden = false;
          list.style.visibility = '';
        }
      }
      image.addEventListener('load', () => settle(performance.now() >= deadline ? 'timeout' : null), options);
      image.addEventListener('error', () => settle('load'), options);
      timer = setTimeout(() => settle('timeout'), 4000);
      image.src = 'img/reader/' + scene.art + '.webp';
    }
    return {
      unmount() {
        if (events.signal.aborted) return;
        events.abort();
        clearTimeout(timer);
        image?.removeAttribute('src');
        root.remove();
      },
    };
  }

  window.JourneyReader = { version: '1', mount };
})();
