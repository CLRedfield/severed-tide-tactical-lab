@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在启动《深渊：断潮》五国卡牌交互验收网站...
start "" "http://127.0.0.1:8765/CardReviewSite/index.html"
python server.py 8765
pause
