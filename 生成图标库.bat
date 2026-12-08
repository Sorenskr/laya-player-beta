@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 正在将 SuSu.png 转换为免跨域安全编码并无损更新 logos.js 头部图标（保留内置 340+ 头像与表情精灵库）...

node -e "const fs=require('fs'); const b64='data:image/png;base64,'+fs.readFileSync('SuSu.png').toString('base64'); fs.copyFileSync('SuSu.png','Laya.png'); fs.copyFileSync('SuSu.png','Laya2.png'); const lines=fs.readFileSync('logos.js','utf8').split(/\r?\n/); const idx=lines.findIndex(l=>l.startsWith('window.LAYA_APP_ASSETS')); const head=['// SuSu Player 内置高清平台 Logo 与 340+ 海外华人真人离线 Base64 头像库','const __SUSU_BUILTIN_LOGO_B64 = '+JSON.stringify(b64)+';','window.LOCAL_LOGOS = {','  \"SuSu.png\": __SUSU_BUILTIN_LOGO_B64,','  \"Laya.png\": __SUSU_BUILTIN_LOGO_B64,','  \"Laya2.png\": __SUSU_BUILTIN_LOGO_B64','};','']; fs.writeFileSync('logos.js', head.concat(lines.slice(idx)).join('\n'), 'utf8');"

echo ✅ 已成功将 SuSu.png 无损更新至 logos.js！
pause
