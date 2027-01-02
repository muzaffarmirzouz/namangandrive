; Namangan Drive o'rnatgichi (NSIS 3). Administrator huquqi so'ralmaydi: faqat shu foydalanuvchining o'ziga o'rnatiladi.
; makensis -DVERSIYA=1.0.0 -DMANBA=chiqish/win-unpacked -DCHIQISH=chiqish/NamanganDrive-1.0.0-ornatish.exe ornatish.nsi
Unicode true
!include "LogicLib.nsh"
!define NOM "Namangan Drive"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\NamanganDrive"
Name "${NOM}"
OutFile "${CHIQISH}"
InstallDir "$LOCALAPPDATA\Programs\${NOM}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
Icon "${BELGI}"
UninstallIcon "${BELGI}"
BrandingText "namangandrive.uz"
AutoCloseWindow true
ShowInstDetails nevershow
ShowUninstDetails nevershow
LoadLanguageFile "${NSISDIR}\Contrib\Language files\Uzbek.nlf"
VIProductVersion "${VERSIYA}.0"
VIAddVersionKey /LANG=${LANG_UZBEK} "ProductName" "${NOM}"
VIAddVersionKey /LANG=${LANG_UZBEK} "FileDescription" "${NOM}"
VIAddVersionKey /LANG=${LANG_UZBEK} "FileVersion" "${VERSIYA}"
VIAddVersionKey /LANG=${LANG_UZBEK} "LegalCopyright" "namangandrive.uz"
Caption "${NOM}"
SubCaption 3 ": o‘rnatilmoqda"
UninstallCaption "${NOM}"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
UninstallText "${NOM} kompyuterdan olib tashlanadi. Yutuqlaringiz va sozlamalaringiz qoladi: qayta o‘rnatsangiz, davom etasiz."

; o'yin ochiq turgan bo'lsa, fayllarini almashtirib bo'lmaydi
!macro YOPIQMI qayer
  ${qayer}:
  ${If} ${FileExists} "$INSTDIR\${NOM}.exe"
    ClearErrors
    FileOpen $0 "$INSTDIR\${NOM}.exe" a
    ${If} ${Errors}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "${NOM} ochiq turibdi. Uni yoping va «Qayta urinish»ni bosing." /SD IDCANCEL IDRETRY ${qayer}
      Abort
    ${EndIf}
    FileClose $0
  ${EndIf}
!macroend

Section
  !insertmacro YOPIQMI oldin
  ; eski nusxa butunlay almashadi. O'yin xotirasi bu papkada emas
  ${If} ${FileExists} "$INSTDIR\${NOM}.exe"
    RMDir /r "$INSTDIR"
  ${EndIf}
  SetOutPath "$INSTDIR"
  SetOverwrite on
  File /r "${MANBA}/*.*"
  WriteUninstaller "$INSTDIR\Olib tashlash.exe"
  CreateShortCut "$DESKTOP\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  CreateShortCut "$SMPROGRAMS\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  WriteRegStr HKCU "${REG}" "DisplayName" "${NOM}"
  WriteRegStr HKCU "${REG}" "DisplayVersion" "${VERSIYA}"
  WriteRegStr HKCU "${REG}" "DisplayIcon" "$INSTDIR\${NOM}.exe"
  WriteRegStr HKCU "${REG}" "Publisher" "Namangan Drive"
  WriteRegStr HKCU "${REG}" "URLInfoAbout" "https://namangandrive.uz"
  WriteRegStr HKCU "${REG}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REG}" "UninstallString" '"$INSTDIR\Olib tashlash.exe"'
  WriteRegStr HKCU "${REG}" "QuietUninstallString" '"$INSTDIR\Olib tashlash.exe" /S'
  WriteRegDWORD HKCU "${REG}" "NoModify" 1
  WriteRegDWORD HKCU "${REG}" "NoRepair" 1
SectionEnd
Function .onInstSuccess
  ${IfNot} ${Silent}
    Exec '"$INSTDIR\${NOM}.exe"'
  ${EndIf}
FunctionEnd

Section "Uninstall"
  !insertmacro YOPIQMI un_oldin
  ; faqat o'yin turgan papka o'chiriladi
  ${If} ${FileExists} "$INSTDIR\${NOM}.exe"
    RMDir /r "$INSTDIR"
  ${EndIf}
  Delete "$DESKTOP\${NOM}.lnk"
  Delete "$SMPROGRAMS\${NOM}.lnk"
  DeleteRegKey HKCU "${REG}"
SectionEnd
