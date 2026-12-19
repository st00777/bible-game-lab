const paths={
 book:'M12 6Q7 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q17 3 12 6V20',
 journal:'M5 3h15v18H6a2 2 0 0 1-2-2V5q0-2 2-2M4 18q1-1 3-1h13M9 3v8l2.5-2 2.5 2V3',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
 cloud:'M7 17a4.5 4.5 0 1 1 0-9A6 6 0 0 1 18 10a3.5 3.5 0 1 1 0 7H7M6 20h9M2 13h5q3-3 5 0',
 flag:'M5 22V3m0 2Q9 1 14 5q3 2 7 0l-3 5 3 4q-4 3-9 0t-7 0',
 x:'M5 5l14 14M5 19 19 5',left:'m14 5-7 7 7 7M7 12h15',right:'m10 5 7 7-7 7M17 12H2',
 chevron:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',check:'M4 12l5 5L20 6',
 audio:'M3 9h4l5-5v16l-5-5H3V9M16 9q3 3 0 6M19 5q6 7 0 14',
 muted:'M3 9h4l5-5v16l-5-5H3V9M16 9l6 6M16 15l6-6',
 layers:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 pen:'M3 21l5-1L21 7q1-1-3-4-1-1-2 0L4 16Z M13 6l5 5 M4 16l4 4M13 21h8',
 desk:'M3 12h18v3H3zM5 15v6M19 15v6M5 11V4h5v7m5 0 1-7 4 1-1 6',
 move:'M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4',
 star:'M12 1Q13 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z',
 map:'m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3V5M9 2v17M15 5v17',
 leaf:'M4 20C4 7 14 4 21 3 20 14 16 21 4 20Zm-2 2L15 9m-5 5h6',
 external:'M13 3h8v8M21 3 10 14M9 5H4v15h15v-5',
 lamp:'M7 8h10l2 11H5ZM6 21h12M6 8l6-5 6 5M10 4a2 2 0 1 1 4 0M12 11q-4 6 0 6t0-6Z',
 text:'M2 19 8 5l6 14M5 14h6m4-3q7-3 6 3v5m0-5q-9 0-6 4 3 2 6-1',
 home:'M2 18 12 3l10 15H2Zm6 0 4-8 4 8M10 2l2 2 2-2',
 eye:'M2 12Q12-2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 pin:'M6 3h12v18l-6-4-6 4z',
 reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6'
};
function ic(k,s=20){return '<svg width="'+s+'" height="'+s+'" class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const crest='<svg aria-hidden="true" viewBox="0 0 54 48" class="crest" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2 34Q12 32 27 40Q40 32 52 34M3 37Q13 36 27 44Q39 37 51 37M5 30L17 15 25 24 33 12 49 30Q39 29 27 36Q16 29 5 30Z"/><path d="M15 28l4-6 5 7 8-11 4 5 2-2M18 10l7 2 2 7 2-7 7-2-7-2-2-7-2 7Z" fill="currentColor" stroke="none"/></svg>';
function token(c,cls=''){return '<span class="token '+cls+' t'+c.n+'">'+ic(c.motif,28)+'</span>'}

