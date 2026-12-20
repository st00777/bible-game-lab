// Engraved motifs for chapters without a painted token. Decorative, no inventory ids.
const fs=require('node:fs'),path=require('node:path')
const motifs={
 branch:'M42 85Q37 54 78 30M51 63Q63 69 80 54Q62 52 51 63M53 57Q41 54 46 35Q56 44 53 57M64 45Q77 46 87 35Q73 33 64 45 M43 77Q31 68 32 55Q44 62 43 77M44 77Q56 81 71 71Q56 68 44 77',
 loom:'M31 38L88 33L80 58L34 65Z M36 54L82 48 M34 45L85 40M39 65V80M46 64V87M53 63V79M60 62V85M67 61V77M74 60V82M80 59V74',
 rod:'M50 90L56 55Q64 47 63 32Q79 25 80 39Q80 49 71 50M48 85L54 53L61 35M55 60Q41 58 36 44Q50 44 55 60M56 65Q62 52 74 56Q70 67 56 65M52 74Q43 74 40 66Q48 66 52 74',
 censer:'M32 56Q60 50 88 56L80 68Q61 77 40 68ZM39 63Q57 60 82 62M54 74L49 82H71L66 74M51 47Q46 43 52 37Q55 32 51 28M60 48C72 39 51 38 64 26M72 49Q67 43 73 37',
 heart:'M60 86C53 79 25 61 32 44Q40 26 60 42Q78 25 88 44C95 61 66 79 60 86ZM60 45V67M50 54H70M38 53Q42 64 50 68',
 tent:'M26 80L60 32L94 80ZM44 80L60 44L75 80M60 32L54 25M60 32L66 25M60 44V78M34 67L26 68M86 67L94 68',
 tool:'M35 81L67 46L76 55L42 88ZM52 35L64 26L87 49L78 59ZM45 37Q32 42 33 55Q42 42 54 45ZM68 68L84 84L79 89L62 73',
 book:'M29 39Q47 32 60 44Q73 32 91 39V80Q75 72 60 85Q46 72 29 80ZM60 44V85M36 49Q45 46 53 53M36 58Q45 55 53 62M68 53Q76 46 84 49M68 62Q76 55 84 58',
 flame:'M60 27C78 39 60 55 79 50C93 72 78 87 60 87C42 87 26 68 44 48C43 57 50 62 51 55Q60 43 60 27ZM60 84C48 79 51 68 61 59Q60 67 69 71Q69 80 60 84Z',
 bowl:'M27 51Q60 43 93 51Q90 73 65 77H55Q30 73 27 51ZM28 52Q60 63 92 52M54 77L49 84H71L66 77M34 63Q62 73 85 63M50 39L46 33M60 38V30M70 39L74 33',
 star:'M60 24L67 51L93 60L68 67L60 94L52 67L27 60L52 52ZM60 43L64 55L76 60L64 64L60 77L56 64L44 60L56 56ZM38 37L45 44M75 44L82 37M38 82L45 75M75 75L82 82',
 hills:'M23 77L42 49L55 62L70 38L97 77ZM37 57L44 60L48 56M61 52L69 55L75 49L81 55M34 83H83M35 36L38 28L41 36L48 38L41 41L38 48L35 41L28 38Z'
}
let i=0
for(const [id,d] of Object.entries(motifs)){
 const col=['#186960','#633556','#303d79','#893f2b','#86334a','#3c5467'][i++%6]
 const ticks=Array.from({length:48},(_,j)=>'<path d="M60 8v'+(j%3?3:5)+'" transform="rotate('+j*7.5+' 60 60)"/>').join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120"><defs><radialGradient id="e" cx=".37" cy=".28" r=".79"><stop stop-color="'+col+'"/><stop offset=".86" stop-color="#122233"/><stop offset="1" stop-color="#08101e"/></radialGradient><linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#fff5af"/><stop offset=".27" stop-color="#d08730"/><stop offset=".51" stop-color="#ffdf87"/><stop offset=".78" stop-color="#b66d1e"/><stop offset="1" stop-color="#ffcf71"/></linearGradient></defs><circle cx="60" cy="60" r="56" fill="url(#e)" stroke="#663717" stroke-width="4"/><g fill="none" stroke="url(#g)"><circle cx="60" cy="60" r="55" stroke-width="4"/><circle cx="60" cy="60" r="45" stroke-width="2"/></g><g fill="none" stroke="#ecc075" stroke-width="2">'+ticks+'</g><path d="'+d+'" stroke="#321c19" stroke-width="6" stroke-linejoin="round" fill="none"/><path d="'+d+'" stroke="url(#g)" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" fill="none"/><path d="M24 37Q55 -6 97 38Q75 18 24 37" fill="#fff" opacity=".12"/></svg>'
 fs.writeFileSync(path.join(__dirname,'../art/seal-'+id+'.svg'),svg)
}
