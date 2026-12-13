(function(){
// 圖示：game-icons.net（Lorc、Delapouite、sbed、Skoll，CC BY 3.0），以遮罩方式上色
const IC=__ICONS__;
let vars=':root{';for(const k in IC){const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="#fff" d="${IC[k]}"/></svg>`;vars+=`--i-${k}:url("data:image/svg+xml,${encodeURIComponent(svg)}");`}vars+='}';
const st=document.createElement('style');st.id='ui4css';st.textContent=vars+`__CSS__`;
document.head.appendChild(st);
// 之後才動態加入的樣式表一律排在 v4 前面，讓 v4 永遠最後生效
new MutationObserver(()=>{if(document.head.lastElementChild!==st&&[...document.head.children].indexOf(st)<document.head.children.length-1){const l=document.head.lastElementChild;if(l&&l.tagName==='STYLE')document.head.appendChild(st)}}).observe(document.head,{childList:true});
window.UI4={icon:(k,cls)=>`<i class="ui4i${cls?' '+cls:''}" style="--ic:var(--i-${k})"></i>`};
})();