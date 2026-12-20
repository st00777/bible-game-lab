(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  let variant = query.get('v') === 'A' ? 'A' : 'B';
  let size = ['lg', 'sm'].includes(query.get('size')) ? query.get('size') : 'md';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let staticView = query.get('v') === 'S' || reduce.matches;
  const host = get('reader-host'), end = get('end'), dialog = document.querySelector('dialog');
  let handle;
  function panel(title, text) {
    get('label').textContent = title;
    get('detail').textContent = text;
    dialog.showModal();
  }
  get('dismiss').onclick = () => dialog.close();
  function leave(proceed) {
    handle.unmount();
    end.hidden = false;
    const heading = end.querySelector('h2');
    heading.textContent = proceed ? '今日情境' : '民數記 第9章';
    get('scene').textContent = proceed ? nextPage.scene : '已收起閱讀頁。可以切換版本，再看一次同一章。';
    get('question').textContent = proceed ? nextPage.q : '';
    get('back').textContent = proceed ? '回到閱讀頁' : '重新打開';
    heading.focus();
    window.scrollTo(0, 0);
  }
  const actions = {
    track() {},
    markRead() {},
    close() { leave(false); },
    proceed() { leave(true); },
    openFeedback() { panel('曠野呼聲', '這是獨立試讀頁，沒有連接留言服務，不會收集或送出任何內容。'); },
    openBookIntro() { panel('民數記', sample.bookIntro.summary); },
    openFontSize() {
      panel('字級', '');
      for (const [key, label] of [['sm','小'],['md','中'],['lg','大']]) {
        const button = document.createElement('button');
        button.textContent = label;
        button.setAttribute('aria-pressed', String(size === key));
        button.onclick = () => {
          size = key;
          document.documentElement.dataset.size = size;
          dialog.close();
        };
        get('detail').append(button);
      }
    },
  };
  // 場景無法核實時仍顯示正文，與正式轉接器一樣採用五欄指紋。
  let valid = false;
  async function verify() {
    if (typeof cloudStudy === 'undefined' || !globalThis.READER_VERSES || !globalThis.crypto?.subtle) return false;
    const { guide, verse, verseRef } = sample;
    const hash = async text => {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(bytes).slice(0,4), n => n.toString(16).padStart(2,'0')).join('');
    };
    const refs = [];
    JSON.stringify(cloudStudy,(name,value) => {
      if (name === 'ref') refs.push(value);
      return value;
    });
    const source = globalThis.READER_VERSES;
    return cloudStudy.v === 1 && source.v === 1 &&
      cloudStudy.src === await hash([verse,verseRef,guide.intro,guide.focus,guide.hard].join('\u0001')) &&
      source.src === await hash(refs.sort().join('')) &&
      ['9:16','9:17','9:22'].every(k => source.verses?.NUM9?.[k]?.trim());
  }
  function render() {
    handle?.unmount();
    end.hidden = true;
    document.documentElement.dataset.size = size;
    for (const btn of document.querySelectorAll('[data-v]')) btn.setAttribute('aria-pressed', String(variant === btn.dataset.v));
    const source = globalThis.READER_VERSES;
    const scene = variant === 'A' ? sample.scene : valid ? cloudStudy : null;
    const verses = Object.freeze(valid && scene === cloudStudy ? { ...source.verses.NUM9 } : {});
    const ctx = Object.freeze({ ...sample, scene, verses,
      reducedMotion: reduce.matches, fontSize: size });
    handle = JourneyReader.mount(host, ctx, actions);
    if (valid && scene === cloudStudy && staticView && !host.querySelector('.jr-static')) {
      host.querySelector('[data-act="still"]').click();
    }
    window.scrollTo(0, 0);
  }
  host.addEventListener('click', event => {
    if (event.target.closest('[data-act="still"]')) staticView = !!host.querySelector('.jr-static');
  });
  for (const button of document.querySelectorAll('[data-v]')) {
    button.onclick = () => {
      if (button.dataset.v === variant && end.hidden) return;
      variant = button.dataset.v;
      render();
    };
  }
  get('back').onclick = render;
  verify().then(ok => { valid = ok; }, () => { valid = false; }).finally(render);
})();
