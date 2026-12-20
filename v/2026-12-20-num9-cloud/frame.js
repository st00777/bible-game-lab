// 不授予同源、彈窗、表單或上層導覽權限。只傳遞列舉值，不傳遞其他網址參數。
const params = new URLSearchParams(location.search);
const version = ['A','S'].includes(params.get('v')) ? params.get('v') : 'B';
const size = ['sm','lg'].includes(params.get('size')) ? params.get('size') : 'md';
document.querySelector('iframe').src = 'page.html?v=' + version + '&size=' + size;
