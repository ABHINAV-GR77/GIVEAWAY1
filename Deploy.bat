@echo off
cd /d "%~dp0"
echo This publishes SpinLive to Netlify. Choose a NEW site when prompted.
echo Press Ctrl+C to cancel.
pause
call npm ci || goto end
call node check.mjs || goto end
call npx --yes netlify-cli login || goto end
call npx --yes netlify-cli deploy --prod --open
:end
pause
