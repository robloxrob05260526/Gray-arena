function ambient(dt){ambT-=dt;AMB.birdT-=dt;
 if(AMB.birdT<=0){AMB.birdT=rnd(7,22);if(SB.bird0&&ENVS.k!=='in'&&ENVS.k!=='urb'||Math.random()<.25&&ENVS.k==='urb')vPlay(sbPick('bird',4),{v:rnd(.08,.2)*(ENVS.k==='forest'?1.4:1),pan:rnd(-.9,.9),rate:rnd(.95,1.05),pri:1,send:.1})}
 if(ambT>0)return;ambT=rnd(22,45);const pan=rnd(-1,1);
 if(SB.firefight&&Math.random()<.4){vPlay('firefight',{v:rnd(.08,.16)*(ENVS.inn?.5:1),pan,lp:ENVS.inn?900:rnd(1600,2800),rate:rnd(.92,1.05),pri:1,send:.3});return}
 const ks=['k47','ar','smg','sv','k74','l46'],gk=ks[(Math.random()*ks.length)|0],d=rnd(260,620),n=rnd(2,7)|0,gap=GSPEC[gk][3]==='heavy'?rnd(700,1400):rnd(85,140);
 for(let i=0;i<n;i++)setTimeout(()=>{if(running)gunSnd('enemy',.35,pan,1,false,null,{k:gk,d,amb:1})},i*gap+rnd(0,300))}
