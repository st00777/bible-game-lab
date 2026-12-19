#!/bin/zsh
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
 echo '找不到 Node.js。電腦可直接開啟旁邊的「曠野行記・雲起之時.html」。'
 exit 1
fi
printf "請保持這個視窗開啟。結束試玩時，按 Control+C 關閉分享。\n"
(sleep 1; open 'http://127.0.0.1:7872/phone') &
node tools/serve.cjs

