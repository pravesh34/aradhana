; Windows installer. Build after electron-packager:
;   makensis -DVERSION=x.y.z build/installer.nsi
Unicode true
!include "MUI2.nsh"
Name "Aradhana"
OutFile "..\out\Aradhana-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Aradhana"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Aradhana"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Aradhana.exe"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

; An in-app update runs this silently: give the app a moment to close, and open it again afterwards.
Function .onInit
  IfSilent 0 +2
  Sleep 3000
FunctionEnd
Function .onInstSuccess
  IfSilent 0 +2
  Exec '"$INSTDIR\Aradhana.exe"'
FunctionEnd

Section
  SetOutPath "$INSTDIR"
  File /r "..\dist\Aradhana-win32-x64\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Aradhana.lnk" "$INSTDIR\Aradhana.exe"
  CreateShortcut "$SMPROGRAMS\Aradhana.lnk" "$INSTDIR\Aradhana.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Aradhana"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "Publisher" "Pravesh G Sharma"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Aradhana.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd

; Songs and screens live in %APPDATA%\Aradhana and are kept when uninstalling.
Section "Uninstall"
  Delete "$DESKTOP\Aradhana.lnk"
  Delete "$SMPROGRAMS\Aradhana.lnk"
  ; Remove only what this installer put there, in case the chosen folder holds other files.
  Delete "$INSTDIR\Aradhana.exe"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\icudtl.dat"
  Delete "$INSTDIR\vk_swiftshader_icd.json"
  Delete "$INSTDIR\version"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\LICENSES.chromium.html"
  RMDir /r "$INSTDIR\locales"
  RMDir /r "$INSTDIR\resources"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
