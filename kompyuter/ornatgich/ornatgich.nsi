; Namangan Drive o'rnatgichi (NSIS 3, Modern UI 2). Yig'ish: node yig.mjs
; Sahifalar: salom, papka, yorliqlar, o'rnatish, tayyor. Odatda administrator huquqi so'ralmaydi va dastur shu foydalanuvchining o'ziga o'rnatiladi.
; Tanlangan papkaga oddiy huquq bilan yozib bo'lmasa (masalan, Program Files), o'rnatgich Windows'dan ruxsat so'rab o'zini /admin bilan qayta ochadi va hamma foydalanuvchiga o'rnatadi.
; O'yin yangiliklari o'rnatilgan papkaga emas, foydalanuvchining AppData papkasiga yoziladi, shuning uchun qayerga o'rnatilsa ham yangilanaveradi.
Unicode true
!include "LogicLib.nsh"
!include "FileFunc.nsh"
!include "WinVer.nsh"
!include "x64.nsh"
!define NOM "Namangan Drive"
!define REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\NamanganDrive"
!define OCHIR "Olib tashlash.exe"
Name "${NOM}"
OutFile "${CHIQISH}"
InstallDir "$LOCALAPPDATA\Programs\${NOM}"
RequestExecutionLevel user
ManifestDPIAware true
CRCCheck force
SetCompressor lzma
BrandingText "namangandrive.uz"
ShowInstDetails nevershow
ShowUninstDetails nevershow

Var ADMIN    ; 1: administrator huquqi bilan qayta ochilgan
Var ESKI     ; oldin o'rnatilgan papka
Var ESKIHK   ; u qayerda yozilgan: HKCU yoki HKLM
Var YOL      ; macro va funksiyalar uchun papka
Var STOL
Var PUSK
Var bStol
Var bPusk
Var XOTIRA   ; 1: yutuqlar ham o'chiriladi
Var bXotira

!include "MUI2.nsh"
!define MUI_ICON "${BELGI}"
!define MUI_UNICON "${BELGI}"
!define MUI_WELCOMEFINISHPAGE_BITMAP "yon.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "yon.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_UNWELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "tepa.bmp"
!define MUI_HEADERIMAGE_BITMAP_STRETCH AspectFitHeight
!define MUI_ABORTWARNING

!define MUI_PAGE_CUSTOMFUNCTION_PRE AdminBolsaOt
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_PRE AdminBolsaOt
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE PapkaTekshir
!insertmacro MUI_PAGE_DIRECTORY
Page custom YorliqOch YorliqYop
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Ishga
!insertmacro MUI_PAGE_FINISH

UninstPage custom un.SavolOch un.SavolYop
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGEEX "til" "Uzbek"

VIProductVersion "${VERSIYA}.0"
VIFileVersion "${VERSIYA}.0"
VIAddVersionKey /LANG=${LANG_UZBEK} "ProductName" "${NOM}"
VIAddVersionKey /LANG=${LANG_UZBEK} "ProductVersion" "${VERSIYA}"
VIAddVersionKey /LANG=${LANG_UZBEK} "CompanyName" "${NOM}"
VIAddVersionKey /LANG=${LANG_UZBEK} "FileDescription" "${NOM} o‘rnatgichi"
VIAddVersionKey /LANG=${LANG_UZBEK} "FileVersion" "${VERSIYA}"
VIAddVersionKey /LANG=${LANG_UZBEK} "OriginalFilename" "NamanganDrive-${VERSIYA}-ornatish.exe"
VIAddVersionKey /LANG=${LANG_UZBEK} "LegalCopyright" "namangandrive.uz"

; O'yin fayllarini o'chirish. Papka butunlay emas, faqat o'zimiz qo'ygan fayllar o'chadi (ro'yxatni yig.mjs yozadi), papka bo'sh qolsagina u ham o'chadi
!macro FAYLLARNI_OCHIR
  !include "${ROYXAT}"
  Delete "$YOL\${OCHIR}"
  RMDir "$YOL"
!macroend

; O'yin ochiq turgan bo'lsa, fayllarini almashtirib bo'lmaydi. Jim rejimda 3-kod bilan chiqadi
!macro YOPIQMI un
Function ${un}Yopiqmi
  qayta:
  ${If} ${FileExists} "$YOL\${NOM}.exe"
    ClearErrors
    FileOpen $0 "$YOL\${NOM}.exe" a
    ${If} ${Errors}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "${NOM} hozir ochiq turibdi.$\r$\n$\r$\nO‘yinni yoping va «Повтор» (Retry) tugmasini bosing." /SD IDCANCEL IDRETRY qayta
      SetErrorLevel 3
      Quit
    ${EndIf}
    FileClose $0
  ${EndIf}
FunctionEnd
!macroend
!insertmacro YOPIQMI ""
!insertmacro YOPIQMI "un."

; $YOL papkasiga yozib bo'ladimi: $0 = 1 yoki 0
!macro YOZILADIMI un
Function ${un}Yoziladimi
  StrCpy $0 0
  ClearErrors
  CreateDirectory "$YOL"
  GetTempFileName $1 "$YOL"
  ${If} ${FileExists} "$1"
    ClearErrors
    FileOpen $2 "$1" w
    ${IfNot} ${Errors}
      FileClose $2
      StrCpy $0 1
    ${EndIf}
    Delete "$1"
  ${EndIf}
  RMDir "$YOL"
FunctionEnd
!macroend
!insertmacro YOZILADIMI ""
!insertmacro YOZILADIMI "un."

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "${NOM} uchun 64 bitli Windows 10 yoki Windows 11 kerak." /SD IDOK
    SetErrorLevel 4
    Quit
  ${EndIf}
  SetRegView 64
  StrCpy $STOL 1
  StrCpy $PUSK 1
  ReadRegStr $ESKI HKCU "${REG}" "InstallLocation"
  StrCpy $ESKIHK HKCU
  ${If} $ESKI == ""
    ReadRegStr $ESKI HKLM "${REG}" "InstallLocation"
    StrCpy $ESKIHK HKLM
  ${EndIf}
  ${IfNot} ${FileExists} "$ESKI\${NOM}.exe"
    StrCpy $ESKI ""
  ${EndIf}
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/admin" $1
  ${IfNot} ${Errors}
    StrCpy $ADMIN 1
    SetShellVarContext all
  ${ElseIf} $ESKI != ""
  ${AndIf} $INSTDIR == "$LOCALAPPDATA\Programs\${NOM}"
    StrCpy $INSTDIR $ESKI
  ${EndIf}
  ${If} ${Silent}
    Call PapkaTogirla
    Call Huquq
    ${If} $0 != 1
      SetErrorLevel 2
      Quit
    ${EndIf}
  ${EndIf}
FunctionEnd

Function AdminBolsaOt
  ${If} $ADMIN == 1
    Abort
  ${EndIf}
FunctionEnd

; Ichida boshqa narsalar bor papka (yoki diskning o'zi) tanlansa, uning ichidan alohida papka ochiladi
Function PapkaTogirla
  StrCpy $0 $INSTDIR 1 -1
  ${If} $0 == "\"
    StrCpy $INSTDIR $INSTDIR -1
  ${EndIf}
  StrLen $0 $INSTDIR
  StrCpy $1 0
  ${If} $0 < 4
    StrCpy $1 1
  ${ElseIf} ${FileExists} "$INSTDIR\kochma.txt"
    StrCpy $1 1
  ${ElseIfNot} ${FileExists} "$INSTDIR\${NOM}.exe"
    ${DirState} "$INSTDIR" $2
    ${If} $2 == 1
      StrCpy $1 1
    ${EndIf}
  ${EndIf}
  ${If} $1 == 1
    StrCpy $INSTDIR "$INSTDIR\${NOM}"
  ${EndIf}
FunctionEnd

; $0 = 1: shu huquq bilan o'rnatsa bo'ladi
Function Huquq
  StrCpy $YOL $INSTDIR
  Call Yoziladimi
  ${If} $0 == 1
  ${AndIf} $ESKI != ""
  ${AndIf} $ADMIN != 1
    ${If} $ESKIHK == HKLM
      StrCpy $0 0
    ${ElseIf} $ESKI != $INSTDIR
      StrCpy $YOL $ESKI
      Call Yoziladimi
    ${EndIf}
  ${EndIf}
FunctionEnd

Function PapkaTekshir
  Call PapkaTogirla
  ${NSD_SetText} $mui.DirectoryPage.Directory $INSTDIR ; sahifa yopilishida NSIS yo'lni shu maydondan qayta o'qiydi
  Call Huquq
  ${If} $0 == 1
    Return
  ${EndIf}
  ${If} $ADMIN == 1
    MessageBox MB_OK|MB_ICONEXCLAMATION "Bu papkaga yozib bo‘lmadi:$\r$\n$INSTDIR$\r$\n$\r$\nBoshqa papkani tanlang."
    Abort
  ${EndIf}
  MessageBox MB_OKCANCEL|MB_ICONINFORMATION "Bu papkaga o‘rnatish uchun administrator ruxsati kerak:$\r$\n$INSTDIR$\r$\n$\r$\nOK ni bosing va Windows so‘raganda ruxsat bering. Ruxsatsiz o‘rnatish uchun boshqa papkani tanlang." IDOK davom
  Abort
  davom:
  ClearErrors
  ExecShell "runas" "$EXEPATH" '/admin /D=$INSTDIR'
  ${If} ${Errors}
    Abort
  ${EndIf}
  Quit
FunctionEnd

Function YorliqOch
  !insertmacro MUI_HEADER_TEXT "Yorliqlar" "O‘yinni qayerdan ochishni tanlang."
  nsDialogs::Create 1018
  Pop $0
  ${NSD_CreateLabel} 0 0 100% 12u "${NOM} shu papkaga o‘rnatiladi:"
  Pop $0
  ${NSD_CreateText} 0 13u 100% 13u "$INSTDIR"
  Pop $0
  SendMessage $0 ${EM_SETREADONLY} 1 0
  ${NSD_CreateCheckbox} 0 40u 100% 12u "&Ish stolida yorliq yaratilsin"
  Pop $bStol
  ${NSD_SetState} $bStol $STOL
  ${NSD_CreateCheckbox} 0 56u 100% 12u "«&Пуск» (Start) menyusiga qo‘shilsin"
  Pop $bPusk
  ${NSD_SetState} $bPusk $PUSK
  ${NSD_CreateLabel} 0 82u 100% 24u "O‘rnatishni boshlash uchun «O‘rnatish» tugmasini bosing."
  Pop $0
  nsDialogs::Show
FunctionEnd
Function YorliqYop
  ${NSD_GetState} $bStol $STOL
  ${NSD_GetState} $bPusk $PUSK
FunctionEnd

; Administrator huquqi bilan ochilgan o'rnatgichdan o'yin oddiy huquqda ochilishi uchun explorer orqali
Function Ishga
  SetOutPath "$INSTDIR"
  UserInfo::GetAccountType
  Pop $0
  ${If} $0 == "Admin"
    Exec '"$WINDIR\explorer.exe" "$INSTDIR\${NOM}.exe"'
  ${Else}
    Exec '"$INSTDIR\${NOM}.exe"'
  ${EndIf}
FunctionEnd

Section
  StrCpy $YOL $INSTDIR
  Call Yopiqmi
  ${If} $ESKI != ""
    ; oldingi nusxa shu yerda yoki boshqa papkada: fayllari va yorliqlari olinadi, yutuqlar joyida qoladi
    StrCpy $YOL $ESKI
    Call Yopiqmi
    !insertmacro FAYLLARNI_OCHIR
    ${If} $ESKIHK == HKLM
      SetShellVarContext all
      DeleteRegKey HKLM "${REG}"
    ${Else}
      SetShellVarContext current
      DeleteRegKey HKCU "${REG}"
    ${EndIf}
    Delete "$DESKTOP\${NOM}.lnk"
    Delete "$SMPROGRAMS\${NOM}.lnk"
    ${If} $ADMIN == 1
      SetShellVarContext all
    ${Else}
      SetShellVarContext current
    ${EndIf}
  ${EndIf}
  StrCpy $YOL $INSTDIR
  ${If} ${FileExists} "$INSTDIR\${NOM}.exe"
    !insertmacro FAYLLARNI_OCHIR
  ${EndIf}
  SetOverwrite on
  SetOutPath "$INSTDIR"
  File /r "${MANBA}\*.*"
  WriteUninstaller "$INSTDIR\${OCHIR}"
  ${If} $STOL == 1
    CreateShortCut "$DESKTOP\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  ${EndIf}
  ${If} $PUSK == 1
    CreateShortCut "$SMPROGRAMS\${NOM}.lnk" "$INSTDIR\${NOM}.exe"
  ${EndIf}
  WriteRegStr SHCTX "${REG}" "DisplayName" "${NOM}"
  WriteRegStr SHCTX "${REG}" "DisplayVersion" "${VERSIYA}"
  WriteRegStr SHCTX "${REG}" "DisplayIcon" "$INSTDIR\${NOM}.exe"
  WriteRegStr SHCTX "${REG}" "Publisher" "${NOM}"
  WriteRegStr SHCTX "${REG}" "URLInfoAbout" "https://namangandrive.uz"
  WriteRegStr SHCTX "${REG}" "InstallLocation" "$INSTDIR"
  WriteRegStr SHCTX "${REG}" "UninstallString" '"$INSTDIR\${OCHIR}"'
  WriteRegStr SHCTX "${REG}" "QuietUninstallString" '"$INSTDIR\${OCHIR}" /S'
  SectionGetSize 0 $0
  WriteRegDWORD SHCTX "${REG}" "EstimatedSize" $0
  WriteRegDWORD SHCTX "${REG}" "NoModify" 1
  WriteRegDWORD SHCTX "${REG}" "NoRepair" 1
SectionEnd

; ---------- Olib tashlash ----------
; Oyna har doim oddiy huquqda ochiladi. Papka administrator huquqini so'rasa, faqat fayllarni o'chirish /ichki bilan alohida bajariladi
Function un.onInit
  SetRegView 64
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/ichki" $1
  ${IfNot} ${Errors}
    StrCpy $ADMIN 1
  ${EndIf}
FunctionEnd

Function un.SavolOch
  !insertmacro MUI_HEADER_TEXT "${NOM}’ni olib tashlash" "O‘yin shu kompyuterdan olib tashlanadi."
  nsDialogs::Create 1018
  Pop $0
  ${NSD_CreateLabel} 0 0 100% 12u "${NOM} shu papkadan olib tashlanadi:"
  Pop $0
  ${NSD_CreateText} 0 13u 100% 13u "$INSTDIR"
  Pop $0
  SendMessage $0 ${EM_SETREADONLY} 1 0
  ${NSD_CreateCheckbox} 0 40u 100% 12u "&Shu kompyuterda saqlangan yutuq va sozlamalar ham o‘chirilsin"
  Pop $bXotira
  ${NSD_CreateLabel} 12u 54u 95% 34u "Belgilamasangiz, ular qoladi va qayta o‘rnatganda davom etasiz. Akkauntingizdagi pul va mashinalar serverda turadi, ularga tegilmaydi."
  Pop $0
  nsDialogs::Show
FunctionEnd
Function un.SavolYop
  ${NSD_GetState} $bXotira $XOTIRA
FunctionEnd

Section "Uninstall"
  StrCpy $YOL $INSTDIR
  ${IfNot} ${FileExists} "$INSTDIR\${NOM}.exe"
    Goto yozuvlar
  ${EndIf}
  ${If} $ADMIN != 1
    ReadRegStr $3 HKLM "${REG}" "InstallLocation"
    Call un.Yoziladimi
    ${If} $0 != 1
    ${OrIf} $3 == $INSTDIR
      UserInfo::GetAccountType
      Pop $1
      ${If} $1 != "Admin"
        ${If} ${Silent}
          SetErrorLevel 2
          Quit
        ${EndIf}
        ClearErrors
        ExecShellWait "runas" "$EXEPATH" '/S /ichki _?=$INSTDIR'
        ${If} ${FileExists} "$INSTDIR\${NOM}.exe"
          MessageBox MB_OK|MB_ICONEXCLAMATION "${NOM} olib tashlanmadi: administrator ruxsati berilmadi yoki o‘yin ochiq turibdi."
          SetErrorLevel 2
          Quit
        ${EndIf}
        Goto xotira
      ${EndIf}
    ${EndIf}
  ${EndIf}
  Call un.Yopiqmi
  !insertmacro FAYLLARNI_OCHIR
  yozuvlar:
  ReadRegStr $3 HKLM "${REG}" "InstallLocation"
  ${If} $3 == $INSTDIR
    SetShellVarContext all
    Delete "$DESKTOP\${NOM}.lnk"
    Delete "$SMPROGRAMS\${NOM}.lnk"
    DeleteRegKey HKLM "${REG}"
  ${EndIf}
  SetShellVarContext current
  ReadRegStr $3 HKCU "${REG}" "InstallLocation"
  ${If} $3 == $INSTDIR
    Delete "$DESKTOP\${NOM}.lnk"
    Delete "$SMPROGRAMS\${NOM}.lnk"
    DeleteRegKey HKCU "${REG}"
  ${EndIf}
  xotira:
  ${If} $ADMIN != 1
    SetShellVarContext current
    ; yuklab olingan yangiliklar doim o'chadi, yutuq va sozlamalar faqat so'ralsa
    RMDir /r "$APPDATA\${NOM}\nusxa"
    ${If} $XOTIRA == 1
      RMDir /r "$APPDATA\${NOM}"
    ${EndIf}
  ${EndIf}
SectionEnd
