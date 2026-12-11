// 核心金庫的 3 個保險箱（固定容器，每局重置；AI 玩家不會去搜）
CT.core={n:'核心保險箱',ic:'safebox',gw:5,gh:3,n0:4,n1:6,pool:['gold','gold','diamond','jade','statue','vase','core','phase','heart','sample','chip','tablet','gpu','docs','thermal','drone','moonr','spinst','dagger','bronze','bust','pwatch'].filter(k=>DEF[k]),sp:1.6,up:2};
COREC.safes=[[120.5,'safe_heavy'],[126,'vault_a'],[131.5,'safe_kp']].map(([x,vk])=>{const c=mkCont('safe',x,-305.75,'up',.31,0,vk);c.type='core';c.name=CT.core.n;c.lock=1;c.vault=1;return c});
DEF.kcard={n:'核心區門禁卡',t:'loot',r:4,w:1,h:1,min:9000,max:14000,ic:'kcard',price:11500,key:'kcard',desc:'打開核心金庫大門，用一次就會被讀卡機回收'};
ICONS.kcard=['0 0 32 32','M3 8h26v17H3zM6 12h7v6H6zM8 13h3v1H8zM8 15h3v1H8zM15 12h11v2H15zM15 16h8v1H15zM15 19h10v1H15zM5 22h22v1H5z'];
