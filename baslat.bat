@echo off
rem API'yi ve siteyi ayri pencerelerde baslatir, hazir olunca tarayicida acar.
cd /d "%~dp0"
if not exist node_modules call npm install
start "BKM API" cmd /k npm run api
start "BKM Site" cmd /k npm run dev
echo Site hazirlaniyor...
for /l %%i in (1,1,60) do (
  curl -s -f -o nul http://localhost:3000/ && goto ac
  ping -n 2 127.0.0.1 >nul
)
echo Site 1 dakikada acilmadi. "BKM API" ve "BKM Site" pencerelerindeki hataya bakin.
pause
exit /b 1
:ac
start "" http://localhost:3000
