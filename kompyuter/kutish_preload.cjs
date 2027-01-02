const{contextBridge:C,ipcRenderer:R}=require('electron');
C.exposeInMainWorld('KUT',{hol:f=>{R.on('hol',(_,h)=>f(h))},eski:()=>R.send('eski'),chiq:()=>R.send('chiq')});
