# O'rnatgichni haqiqiy Windows'da sinash: powershell -File sinov/ornatgich.ps1 -exe <o'rnatgich> -zip <zip> -rasm <papka>
# Sahifalarni bosib o'tadi va rasmga oladi, kirillcha va bo'sh joyli papkaga o'rnatadi, o'yinni ochadi, ustidan qayta o'rnatadi, ko'chiradi, olib tashlaydi.
param([string]$exe,[string]$zip,[string]$rasm,[switch]$oyinsiz)
$ErrorActionPreference='Stop';New-Item -ItemType Directory -Force $rasm|Out-Null
Add-Type -AssemblyName System.Drawing,System.Windows.Forms
Add-Type -ReferencedAssemblies System.Drawing @'
using System;using System.Text;using System.Collections.Generic;using System.Drawing;using System.Runtime.InteropServices;
public static class W{delegate bool P(IntPtr h,IntPtr l);
[DllImport("user32.dll")]static extern bool EnumWindows(P p,IntPtr l);[DllImport("user32.dll")]static extern bool EnumChildWindows(IntPtr h,P p,IntPtr l);
[DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr h,StringBuilder s,int n);[DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int n);
[DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);[DllImport("user32.dll")]public static extern bool IsWindowEnabled(IntPtr h);[DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
[DllImport("user32.dll")]static extern int GetDlgCtrlID(IntPtr h);[DllImport("user32.dll")]public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
[DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern IntPtr SendMessage(IntPtr h,uint m,IntPtr w,string l);[DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern IntPtr SendMessage(IntPtr h,uint m,IntPtr w,StringBuilder l);
[DllImport("user32.dll")]static extern bool PrintWindow(IntPtr h,IntPtr dc,uint f);[DllImport("user32.dll")]static extern bool GetWindowRect(IntPtr h,out R r);[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();
public struct R{public int a,b,c,d;}
public class O{public IntPtr h;public string t,c;public uint p;public int id;}
static O o(IntPtr h){var s=new StringBuilder(1024);GetWindowText(h,s,1024);var k=new StringBuilder(256);GetClassName(h,k,256);uint p;GetWindowThreadProcessId(h,out p);return new O{h=h,t=s.ToString(),c=k.ToString(),p=p,id=GetDlgCtrlID(h)};}
public static List<O> T(){var l=new List<O>();EnumWindows((h,x)=>{if(IsWindowVisible(h))l.Add(o(h));return true;},IntPtr.Zero);return l;}
public static List<O> B(IntPtr w){var l=new List<O>();EnumChildWindows(w,(h,x)=>{if(IsWindowVisible(h)){var q=o(h);var s=new StringBuilder(2048);SendMessage(h,13,(IntPtr)2048,s);if(s.Length>0)q.t=s.ToString();l.Add(q);}return true;},IntPtr.Zero);return l;}
public static void S(IntPtr h,string f){R r;GetWindowRect(h,out r);using(var b=new Bitmap(r.c-r.a,r.d-r.b)){using(var g=Graphics.FromImage(b)){var d=g.GetHdc();PrintWindow(h,d,2);g.ReleaseHdc(d);}b.Save(f,System.Drawing.Imaging.ImageFormat.Png);}}}
'@
$nom='Namangan Drive';$reg='Software\Microsoft\Windows\CurrentVersion\Uninstall\NamanganDrive';$xato=0
function Tek($n,$ok){if($ok){Write-Host "ok   $n"}else{$script:xato++;Write-Host "XATO $n";Write-Host "::error::$n"}}
function Oyna($sarlavha,$s=40){for($i=0;$i -lt $s*5;$i++){$w=[W]::T()|?{$_.c -eq '#32770' -and $_.t -like $sarlavha}|select -First 1;if($w){return $w};Start-Sleep -Milliseconds 200};throw "oyna chiqmadi: $sarlavha"}
function Yozuv($w){([W]::B($w.h)|%{$_.t}|?{$_}) -join ' | '}
function Kut($w,$matn,$s=300){for($i=0;$i -lt $s*5;$i++){if((Yozuv $w) -like "*$matn*"){Start-Sleep -Milliseconds 400;return};Start-Sleep -Milliseconds 200};throw "sahifa chiqmadi: $matn. Bor: $(Yozuv $w)"}
function Bos($w,$id=1){$b=[W]::B($w.h)|?{$_.id -eq $id}|select -First 1;if(!$b){throw "tugma yo'q: $id"};for($i=0;$i -lt 50 -and ![W]::IsWindowEnabled($b.h);$i++){Start-Sleep -Milliseconds 200};[void][W]::PostMessage($w.h,0x111,[IntPtr]$id,$b.h)}
function Rasm($w,$n){[W]::S($w.h,(Join-Path $rasm "$n.png"));Write-Host "--- $n : $(Yozuv $w)"}
function Jim($f,$a){$p=Start-Process $f -ArgumentList $a -PassThru;$p.WaitForExit();Write-Host "     $(Split-Path $f -Leaf) $a -> $($p.ExitCode)";$p.ExitCode}
function Kutyoq($f){for($i=0;$i -lt 150 -and (Test-Path -LiteralPath $f);$i++){Start-Sleep -Milliseconds 200};!(Test-Path -LiteralPath $f)}
function OyinYop{for($i=0;$i -lt 20;$i++){$q=Get-Process $nom -ea 0;if(!$q){break};$q|Stop-Process -Force -ea 0;Start-Sleep 1};Write-Host "     o'yin yopildi ($i s)"}
function Kutkalit($k){for($i=0;$i -lt 100 -and (Test-Path $k);$i++){Start-Sleep -Milliseconds 200};!(Test-Path $k)}
function Ekran($n){$b=New-Object Drawing.Bitmap ([Windows.Forms.Screen]::PrimaryScreen.Bounds.Width),([Windows.Forms.Screen]::PrimaryScreen.Bounds.Height);$g=[Drawing.Graphics]::FromImage($b);$g.CopyFromScreen(0,0,0,0,$b.Size);$b.Save((Join-Path $rasm "$n.png"))}
function Yiqildi($e){Tek "$($e.Exception.Message) (qator $($e.InvocationInfo.ScriptLineNumber))" $false;try{Ekran "xato-$xato"}catch{};Get-Process 'NamanganDrive*',$nom,'Un_*','Un.exe' -ea 0|Stop-Process -Force;Start-Sleep 1}
$stol=[Environment]::GetFolderPath('Desktop')+"\$nom.lnk";$pusk=[Environment]::GetFolderPath('Programs')+"\$nom.lnk";$joy="$env:APPDATA\$nom"
Write-Host "Windows: $([Environment]::OSVersion.VersionString), foydalanuvchi: $([Environment]::UserName)"

# 1. Zip Windows'ning o'zida ochiladi, ichidagi nom .exe
try{
if($zip){$d=Join-Path $env:TEMP 'nd zip';ri $d -Recurse -Force -ea 0;[void](mkdir $d);$sh=New-Object -ComObject Shell.Application;$sh.NameSpace($d).CopyHere($sh.NameSpace((Resolve-Path $zip).Path).Items(),0x614)
  for($i=0;$i -lt 300;$i++){if((Test-Path "$d\NamanganDrive-ornatish.exe") -and (Test-Path "$d\OQING.txt") -and (gi "$d\NamanganDrive-ornatish.exe").Length -eq (gi $exe).Length){break};Start-Sleep -Milliseconds 200}
  Start-Sleep 1;Tek "zip Explorer orqali ochildi va fayl butun" ((Get-FileHash "$d\NamanganDrive-ornatish.exe").Hash -eq (Get-FileHash $exe).Hash);$exe="$d\NamanganDrive-ornatish.exe"}
$vi=(gi $exe).VersionInfo;Write-Host "fayl haqida: $($vi.ProductName) | $($vi.CompanyName) | $($vi.FileDescription) | $($vi.FileVersion)";Tek "versiya ma'lumoti to'liq" ($vi.CompanyName -and $vi.FileDescription -and $vi.ProductName)
}catch{Yiqildi $_}

# 2. Sahifalar: ichida boshqa fayl bor kirillcha papka tanlanadi
try{
$p0="$env:SystemDrive\nd sinov\Ўйинлар папкаси";[void](mkdir $p0 -Force);'menga tegma'|sc "$p0\begona.txt" -Encoding UTF8;$p1="$p0\$nom"
$P=Start-Process $exe -PassThru;$w=Oyna "*$nom*";Kut $w 'xush kelibsiz';Rasm $w '1-salom';Bos $w
Kut $w 'Qayerga';$e=[W]::B($w.h)|?{$_.id -eq 1019};Write-Host "standart papka: $($e.t)";[void][W]::SendMessage($e.h,12,[IntPtr]::Zero,$p0);Start-Sleep 1;Rasm $w '2-papka';Bos $w
Kut $w 'Ish stolida';Tek "begona fayli bor papka ichidan alohida papka ochiladi" ((Yozuv $w) -like "*$p1*");Rasm $w '3-yorliqlar';Bos $w
Kut $w 'yozilmoqda' 20;Start-Sleep 4;Rasm $w '4-ornatilmoqda';Kut $w 'kompyuteringizga o*rnatildi';Rasm $w '5-tayyor'
$och=[W]::B($w.h)|?{$_.c -eq 'Button' -and $_.t -like '*och*'}|select -First 1;if($oyinsiz){[void][W]::SendMessage($och.h,0xF1,[IntPtr]::Zero,'')};Bos $w;[void]$P.WaitForExit(20000)
Tek 'dastur tanlangan papkada' (Test-Path -LiteralPath "$p1\$nom.exe");Tek 'ish stolida yorliq' (Test-Path $stol);Tek 'Pusk menyusida yorliq' (Test-Path $pusk)
$r=gp "HKCU:\$reg";Write-Host ($r|select DisplayName,DisplayVersion,Publisher,InstallLocation,EstimatedSize,UninstallString|fl|Out-String);Tek "Windows ro'yxatida bor" ($r.InstallLocation -eq $p1 -and $r.EstimatedSize -gt 300000)
}catch{Yiqildi $_}

# 3. O'yin ochiladi va xotirasi AppData'da
try{
if(!$oyinsiz){$ok=$false;Start-Sleep 25;Ekran '6-oyin-ochilishi';[Windows.Forms.SendKeys]::SendWait('{TAB}{ENTER}');for($i=0;$i -lt 240;$i++){if((Test-Path "$joy\jurnal.txt") -and (gc "$joy\jurnal.txt" -Raw) -match 'yin ochildi'){$ok=$true;break};Start-Sleep 1}
  Start-Sleep 8;Ekran '6-oyin'
  Write-Host (gc "$joy\jurnal.txt" -Raw -Encoding UTF8 -ea 0);Tek "o'yin tayyor sahifadan ochildi ($i s)" $ok
  # ochiq turganda o'rnatib bo'lmaydi
  Tek "o'yin ochiq bo'lsa o'rnatish to'xtaydi (3)" ((Jim $exe "/S /D=$p1") -eq 3);Tek "o'yin fayllari joyida qoldi" (Test-Path -LiteralPath "$p1\$nom.exe")
  OyinYop}
[void](mkdir "$joy\nusxa" -Force);'x'|sc "$joy\nusxa\eski.txt";'yutuq'|sc "$joy\sinov-yutuq.txt"
}catch{Yiqildi $_}

# 4. Ustidan qayta o'rnatish va boshqa papkaga ko'chirish
try{
ri -LiteralPath "$p1\OQING.txt";Tek "ustidan qayta o'rnatish" ((Jim $exe "/S /D=$p1") -eq 0 -and (Test-Path -LiteralPath "$p1\OQING.txt"))
$p2="$env:SystemDrive\nd sinov\Boshqa joy\$nom";Tek "boshqa papkaga ko'chirish" ((Jim $exe "/S /D=$p2") -eq 0 -and (Test-Path "$p2\$nom.exe") -and !(Test-Path -LiteralPath $p1));Tek 'begona fayl joyida' (Test-Path -LiteralPath "$p0\begona.txt")
Tek "ro'yxatda yangi papka" ((gp "HKCU:\$reg").InstallLocation -eq $p2);'begona'|sc "$p2\ozimniki.txt"
}catch{Yiqildi $_}

# 5. Olib tashlash oynasi: yutuqlar qoladi
try{
Start-Process "$p2\Olib tashlash.exe";$w=Oyna '*olib tashlash*';Kut $w 'yutuq va sozlamalar';Rasm $w '7-olib-tashlash';Bos $w;Kut $w 'kompyuteringizdan olib tashlandi';Rasm $w '8-olib-tashlandi';Bos $w;Start-Sleep 2
Tek 'dastur olib tashlandi' (Kutyoq "$p2\$nom.exe");Tek 'yorliqlar olindi' (!(Test-Path $stol) -and !(Test-Path $pusk));Tek "ro'yxatdan olindi" (Kutkalit "HKCU:\$reg");Tek 'yutuqlar qoldi' (Test-Path "$joy\sinov-yutuq.txt");Tek 'yuklangan yangiliklar tozalandi' (!(Test-Path "$joy\nusxa"));Tek "papkadagi o'zganing fayli joyida" (Test-Path "$p2\ozimniki.txt")
Write-Host "papkada qolgani: $((gci "$p2" -Recurse -ea 0).FullName -join ', ')"
}catch{Yiqildi $_}

# 6. Yutuqlar bilan birga olib tashlash
try{
ri "$p2\ozimniki.txt" -ea 0;[void](Jim $exe "/S /D=$p2");Start-Process "$p2\Olib tashlash.exe";$w=Oyna '*olib tashlash*';Kut $w 'yutuq va sozlamalar';$c=[W]::B($w.h)|?{$_.t -like '*yutuq va sozlamalar*'}|select -First 1;[void][W]::PostMessage($c.h,0xF5,[IntPtr]::Zero,[IntPtr]::Zero);Start-Sleep 1;Bos $w;Kut $w 'kompyuteringizdan olib tashlandi';Bos $w
Tek "belgilansa yutuqlar ham o'chadi" (Kutyoq $joy)
}catch{Yiqildi $_}

# 7. Hamma foydalanuvchiga, Program Files (administrator huquqi bilan qayta ochilgandagi yo'l)
try{
$p3="$env:ProgramFiles\$nom";Tek "Program Files'ga o'rnatish" ((Jim $exe "/admin /S /D=$p3") -eq 0 -and (Test-Path "$p3\$nom.exe") -and (Test-Path "HKLM:\$reg") -and (Test-Path ([Environment]::GetFolderPath('CommonDesktopDirectory')+"\$nom.lnk")))
[void](Jim "$p3\Olib tashlash.exe" '/S');Tek 'Program Files dan olib tashlandi' ((Kutyoq "$p3\$nom.exe") -and (Kutkalit "HKLM:\$reg"))
}catch{Yiqildi $_}

# 7. Oddiy foydalanuvchi: Program Files uchun administrator so'raladi, o'z papkasi uchun so'ralmaydi
try{
$u='ndoddiy';$pw='Nd-'+[guid]::NewGuid().ToString('N').Substring(0,8)+'!a';net user $u $pw /add|Out-Null;$cr=New-Object Management.Automation.PSCredential($u,(ConvertTo-SecureString $pw -AsPlainText -Force));$ex2="$env:SystemDrive\nd sinov\ornat.exe";cp $exe $ex2
function Oddiy($f,$a){$o=@{};if($a){$o.ArgumentList=$a};$q=Start-Process $f @o -Credential $cr -WorkingDirectory "$env:SystemDrive\" -PassThru -LoadUserProfile;$null=$q.Handle;$q}
function OddiyJim($f,$a){$q=Oddiy $f $a;$q.WaitForExit();Write-Host "     oddiy foydalanuvchi: $a -> $($q.ExitCode)";$q.ExitCode}
Tek "oddiy foydalanuvchi Program Files'ga jim o'rnata olmaydi (2)" ((OddiyJim $ex2 "/S /D=$env:ProgramFiles\Boshqa") -eq 2)
$p4="$env:SystemDrive\O'yinlar\$nom";Tek "oddiy foydalanuvchi o'z papkasiga administratorsiz o'rnatadi" ((OddiyJim $ex2 "/S /D=$p4") -eq 0 -and (Test-Path "$p4\$nom.exe"))
[void](OddiyJim "$p4\Olib tashlash.exe" '/S');Tek "oddiy foydalanuvchi olib tashlaydi" (Kutyoq "$p4\$nom.exe")
$P=Oddiy $ex2;$w=Oyna "*$nom*";Kut $w 'xush kelibsiz';Bos $w;Kut $w 'Qayerga';$e=[W]::B($w.h)|?{$_.id -eq 1019};[void][W]::SendMessage($e.h,12,[IntPtr]::Zero,"$env:ProgramFiles\$nom");Start-Sleep 1;Bos $w
$m=$null;for($i=0;$i -lt 50 -and !$m;$i++){Start-Sleep -Milliseconds 200;$m=[W]::T()|?{$_.p -eq $w.p -and $_.h -ne $w.h -and (Yozuv $_) -like '*administrator ruxsati*'}|select -First 1};Tek 'administrator ruxsati so''raladi' ($m -ne $null);if($m){Rasm $m '9-ruxsat'};Stop-Process -Id $w.p -Force
}catch{Yiqildi $_}finally{net user ndoddiy /delete|Out-Null}


# 8. Defender bilan shu kompyuterning o'zida tekshirish. Fayl hech qayerga yuborilmasa bajariladi
try{
try{$m=Get-MpPreference;$s=Get-MpComputerStatus;Write-Host "Defender: yoqiq=$($s.AntivirusEnabled) baza=$($s.AntivirusSignatureVersion) $($s.AntivirusSignatureLastUpdated) MAPS=$($m.MAPSReporting) namuna=$($m.SubmitSamplesConsent)"
  if($m.MAPSReporting -eq 0 -or $m.SubmitSamplesConsent -eq 2){$k="$env:ProgramFiles\Windows Defender\MpCmdRun.exe";foreach($f in $ex2,$(if($zip){(Resolve-Path $zip).Path})|?{$_}){$o=& $k -Scan -ScanType 3 -File $f -DisableRemediation;$kod=$LASTEXITCODE;Write-Host "$f : $kod $($o -join ' ')";if($kod -eq 2 -and ($o -join ' ') -match 'Threat'){Tek "Defender tekshiruvi: $f" $false}elseif($kod -eq 0){Tek "Defender tekshiruvi toza: $(Split-Path $f -Leaf)" $true}}}else{Write-Host 'Defender tekshiruvi o''tkazib yuborildi: namuna yuborish yoqiq'}}catch{Write-Host "Defender: $_"}
}catch{Yiqildi $_}

# 9. Rasmlar jurnalga yoziladi (jpg, base64), alohida yuklab olmasdan ko'rish uchun
$jc=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{$_.MimeType -eq 'image/jpeg'};$jp=New-Object Drawing.Imaging.EncoderParameters 1;$jp.Param[0]=New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality,[long]85)
if($env:CI){foreach($f in gci $rasm *.png){$b=[Drawing.Image]::FromFile($f.FullName);$o=New-Object IO.MemoryStream;$b.Save($o,$jc,$jp);$b.Dispose();$t=[Convert]::ToBase64String($o.ToArray());for($i=0;$i -lt $t.Length;$i+=4000){Write-Host "RASM $($f.BaseName) $($t.Substring($i,[Math]::Min(4000,$t.Length-$i)))"}}}
Write-Host "jami xato: $xato";exit [Math]::Min($xato,1)
