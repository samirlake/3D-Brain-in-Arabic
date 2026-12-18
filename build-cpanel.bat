@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul

echo ============================================================
echo   Compilation ^& Preparation cPanel - /3d-brain/
echo ============================================================
echo.

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERREUR] Node.js n'est pas installe ou introuvable dans le PATH.
  echo Telechargez Node.js LTS sur https://nodejs.org puis relancez ce script.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERREUR] npm est introuvable dans le PATH.
  pause
  exit /b 1
)

echo [1/6] Nettoyage des anciens fichiers de build...
if exist "dist" rmdir /s /q "dist"
if exist "3d-brain-cpanel.zip" del /f /q "3d-brain-cpanel.zip"

echo.
echo [2/6] Installation des dependances npm...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo [INFO] Nouvelle tentative avec --legacy-peer-deps...
  call npm install --legacy-peer-deps --no-audit --no-fund
  if errorlevel 1 (
    echo [ERREUR] Echec de npm install.
    pause
    exit /b 1
  )
)

echo.
echo [3/6] Verification TypeScript...
call npx tsc --noEmit
if errorlevel 1 (
  echo [ERREUR] Erreur de verification TypeScript.
  pause
  exit /b 1
)

echo.
echo [4/6] Compilation Vite pour le sous-dossier /3d-brain/ ...
call npx vite build --base=/3d-brain/
if errorlevel 1 (
  echo [ERREUR] Echec de la compilation Vite.
  pause
  exit /b 1
)

echo.
echo [5/6] Creation du fichier .htaccess pour Apache / cPanel...
(
  echo # Atlas Neuroanatomique 3D ^(20 structures, dont mesencephale, pont et bulbe^)
  echo ^<IfModule mod_mime.c^>
  echo   AddType image/webp .webp
  echo   AddType font/woff2 .woff2
  echo ^</IfModule^>
  echo.
  echo ^<IfModule mod_rewrite.c^>
  echo   RewriteEngine On
  echo   RewriteBase /3d-brain/
  echo   RewriteRule ^index\.html$ - [L]
  echo   RewriteCond %%{REQUEST_FILENAME} !-f
  echo   RewriteCond %%{REQUEST_FILENAME} !-d
  echo   RewriteRule . /3d-brain/index.html [L]
  echo ^</IfModule^>
  echo.
  echo ^<IfModule mod_deflate.c^>
  echo   AddOutputFilterByType DEFLATE text/html text/plain text/css application/javascript text/javascript application/json image/svg+xml
  echo ^</IfModule^>
  echo.
  echo ^<IfModule mod_expires.c^>
  echo   ExpiresActive On
  echo   ExpiresByType application/javascript "access plus 1 month"
  echo   ExpiresByType text/javascript "access plus 1 month"
  echo   ExpiresByType text/css "access plus 1 month"
  echo   ExpiresByType image/jpeg "access plus 1 month"
  echo   ExpiresByType image/webp "access plus 1 month"
  echo   ExpiresByType image/png "access plus 1 month"
  echo   ExpiresByType image/svg+xml "access plus 1 month"
  echo   ExpiresByType font/woff2 "access plus 1 year"
  echo ^</IfModule^>
) > "dist\.htaccess"

echo.
echo [6/6] Creation de l'archive ZIP prete pour cPanel...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-ChildItem -Path 'dist' -Force | Compress-Archive -DestinationPath '3d-brain-cpanel.zip' -Force"
if errorlevel 1 (
  echo [ATTENTION] Impossible de creer le fichier ZIP automatiquement.
  echo Vous pouvez compresser manuellement le contenu du dossier "dist\".
) else (
  echo Archive creee : 3d-brain-cpanel.zip
)

echo.
echo ============================================================
echo   COMPILATION TERMINEE AVEC SUCCES !
echo ============================================================
echo.
echo Etapes sur cPanel :
echo   1. Ouvrez cPanel ^> Gestionnaire de fichiers
echo   2. Allez dans public_html\3d-brain\  (creez le dossier s'il n'existe pas)
echo   3. Envoyez (Upload) le fichier : 3d-brain-cpanel.zip
echo   4. Clic droit sur 3d-brain-cpanel.zip ^> Extraire (Extract)
echo   5. Accedez a : https://votredomaine.com/3d-brain/
echo.
pause
