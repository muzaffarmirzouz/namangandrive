#!/bin/sh
# Yomg'ir ovozlarini tayyorlash: sh yasa/yomgir.sh kocha.wav tom.wav momo1.wav momo2.wav
# Halqa: oxiri boshiga 1 soniya qo'shilib o'tadi, keyin boshi oxiriga yana 0,8 soniya takrorlanadi (mp3 chetidagi jimlik eshitilmasligi uchun)
set -e
halqa(){ ffmpeg -loglevel error -y -i "$1" -ac 1 -filter_complex "[0]aresample=44100,asplit=3[a][b][c];[a]atrim=1.5:$(($3)).5,asetpts=PTS-STARTPTS[m];[b]atrim=$(($3)).5:$(($3+1)).5,asetpts=PTS-STARTPTS[t];[c]atrim=0.5:1.5,asetpts=PTS-STARTPTS[h];[t]afade=t=out:d=1:curve=qsin[t2];[h]afade=t=in:d=1:curve=qsin[h2];[t2][h2]amix=inputs=2:normalize=0[x];[m][x]concat=n=2:v=0:a=1,atrim=0:$3,asplit[p][q];[q]atrim=0:0.8,asetpts=PTS-STARTPTS[r];[p][r]concat=n=2:v=0:a=1,loudnorm=I=$4:TP=-3" -ar 44100 -b:a 96k "$2"; }
# momaqaldiroqning eng past qismi telefon karnayida eshitilmaydi, shuning uchun o'rta qismi kuchaytiriladi
momo(){ ffmpeg -loglevel error -y -i "$1" -ac 1 -af "volume=6dB,asoftclip=type=tanh,lowshelf=f=110:g=-7,equalizer=f=420:t=o:w=2:g=9,afade=t=in:d=0.05,afade=t=out:st=6:d=2,loudnorm=I=-18:TP=-2" -ar 44100 -b:a 80k "$2"; }
halqa "$1" yomgir/kocha.mp3 11 -20
halqa "$2" yomgir/tom.mp3 9 -20
momo "$3" yomgir/momo1.mp3
momo "$4" yomgir/momo2.mp3
