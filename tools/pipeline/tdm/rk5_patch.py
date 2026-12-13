import sys
p=sys.argv[1];s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80];s=s.replace(a,b)
rep("""let rp=(S.rk&&S.rk.p)||0;try{const us=[];ents.forEach(([k,v])=>(v.uids||[]).forEach(u=>us.push(u)));
  const vs=await Promise.all(us.map(u=>u===me?Promise.resolve(rp):db.get('users/'+u+'/rk').catch(()=>null)));""",
"""const rk5m=((ents[0]&&ents[0][1].md)||'std')==='tdm'&&window.TDM;// 5v5 用 5v5 排位分
 let rp=rk5m?TDM.rk5().p:(S.rk&&S.rk.p)||0;try{const us=[];ents.forEach(([k,v])=>(v.uids||[]).forEach(u=>us.push(u)));
  const vs=await Promise.all(us.map(u=>u===me?Promise.resolve(rp):db.get('users/'+u+(rk5m?'/rk5':'/rk')).catch(()=>null)));""")
rep("AI 強度看段位。不能搜物資","AI 強度看 5v5 排位。不能搜物資")
rep("三種場只差進場要帶多少錢的總配置。'","三種場只差進場要帶多少錢的總配置。每場都算排位：贏了加分（擊殺、活到最後再多加），輸了扣分，和撤離段位分開計算。'")
n=open('/home/user/work/tdm.js').read().rstrip('\n')
st=s.index('<script>// ================= 5v5 槍戰（M9.0）');en=s.index('</script>',st)+len('</script>')
s=s[:st]+n+s[en:]
open(p,'w').write(s);print('ok')
