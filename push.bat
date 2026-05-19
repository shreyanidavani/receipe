@echo off
cd /d "c:\Users\shrey\OneDrive\Desktop\recipe_manager"

echo Adding changes to Git...
git add -A

echo Committing changes...
git commit -m "Configure Vercel deployment settings"

echo Pushing to GitHub...
git push origin main

echo.
echo If you see an error about the branch name, try running: git push origin master
echo.
pause
