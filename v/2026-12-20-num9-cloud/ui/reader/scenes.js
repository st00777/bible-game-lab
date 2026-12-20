// 民 9 專用實驗。觀察文字是場景說明，非經文引語。金句及導讀仍由 ctx 提供。
const cloudStudy = {
  v: 1, src: 'e0f275a3', art: 'camp',
  alt: '曠野裡，帳棚圍繞著一座有圍幕的帳幕。',
  spots: [
    { x: 70, y: 40, title: '雲彩停住', ref: '民 9:17–19、22',
      text: '雲停在哪裡，百姓就在哪裡搭起帳棚。無論等兩天、一個月，甚至一年，他們都等到雲彩升起才動身。' },
    { x: 70, y: 40, title: '夜間如火', ref: '民 9:15–16、21',
      text: '入夜時，雲彩看起來像火。雲的樣子變了，位置卻沒變，百姓仍留在營地等候。' },
    { x: 70, y: 17, title: '雲彩升起', ref: '民 9:17–18、21',
      text: '雲彩升高，離開了帳幕，百姓這才起行。雲彩再停下來，他們就在那裡安營。' },
  ],
  // 與 CC §7.5 產生器共用的引文清單。實驗不新增正式章節欄位。
  relation: { lead: { ref: '民 9:22' }, rules: [{ ref: '民 9:16' }, { ref: '民 9:17' }] },
};
if (typeof module !== 'undefined') module.exports = { READER_SCENES: { NUM9: cloudStudy } };
