@echo off
title MediLife - Rural Health Bridge Dev Server
cd /d "%~dp0"
echo Starting MediLife at http://127.0.0.1:5173/ ...
echo Keep this window open while using the website.
start "" "http://127.0.0.1:5173/"
call npm.cmd run dev -- --port 5173 --host 127.0.0.1
pause
