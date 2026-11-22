import asyncio,os
from playwright.async_api import async_playwright
SRC='/home/claude/kintsugi/index.html'
OUT='/home/claude/ktest/t.html'
HOOK='''window.__t={get groups(){return groups},get phase(){return phase},get pieces(){return shards},get shards(){return shards},get chips(){return chips},get seams(){return seams},
get cur(){return cur},get mend(){return mend},get R(){return R},get plateY(){return plateY},get W(){return W},get H(){return H},get shelf(){return shelf},get settings(){return settings},
get order(){return order},get selected(){return selected},get busyUntil(){return busyUntil},BY1:function(){return BY1},BY0:function(){return BY0},
trySnap:trySnap,toWorld:toWorld,loadPiece:loadPiece,newPieceFromCard:newPieceFromCard,setScreen:setScreen,finishDust:finishDust,dustProgress:dustProgress,
handlePos:handlePos,uni:uni,ev:function(s){return eval(s)}};
'''
def build():
    s=open(SRC).read()
    assert '/*HOOK*/' in s
    open(OUT,'w').write(s.replace('/*HOOK*/',HOOK))
class Ctx:
    pass
async def launch(p):
    return await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
async def page(b,w=390,h=844,touch=False,clear=True,ctx=None):
    if ctx is None:
        ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=touch,is_mobile=touch)
    pg=await ctx.new_page()
    pg.errs=[]
    def onc(m):
        if m.type=='error' and 'fonts.g' not in m.text and 'ERR_' not in m.text: pg.errs.append(m.text)
        elif m.type=='error': pg.fonterr=True
    pg.on('pageerror',lambda e:pg.errs.append('PAGEERROR '+str(e)))
    pg.on('console',onc)
    await pg.goto('file://'+OUT);await pg.wait_for_timeout(500)
    if clear:
        await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(500)
    return pg
async def screen_xy(pg,gid=None):
    return await pg.evaluate('''(id)=>{const t=__t;const g=id==null?[...t.groups.values()][0]:t.groups.get(id);const c=t.toWorld(g,g.cx,g.cy);return [t.W/2+c.x*t.R,t.plateY+c.y*t.R]}''',gid)
async def drop(pg,ms=900,at=None):
    if at is None:
        at=await pg.evaluate('[__t.W/2+__t.R*0.2,__t.plateY+__t.R*0.1]')
    await pg.mouse.move(*at);await pg.mouse.down();await pg.wait_for_timeout(ms);await pg.mouse.up()
    await pg.wait_for_timeout(1300)
SOLVE='''(()=>{const t=__t;for(let r=0;r<40&&t.phase==='broken';r++){for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(!g)continue;g.x=0;g.y=0;g.a=0;}
 for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(g&&t.phase==='broken')t.trySnap(g)}}return t.phase})()'''

import math
PAIR='''(()=>{const t=__t;const ss=t.seams.slice().sort(()=>Math.random()-.5);for(const s of ss){if(s.len<0.08)continue;const a=t.shards[s.i],b=t.shards[s.j];if(a.g!==b.g){const A=t.groups.get(a.g),B=t.groups.get(b.g);return A.pieces.length<=B.pieces.length?{i:s.i,j:s.j,gi:a.g,gj:b.g,mx:s.mx,my:s.my}:{i:s.j,j:s.i,gi:b.g,gj:a.g,mx:s.mx,my:s.my}}}return null})()'''
async def mouse_join(pg):
    pr=await pg.evaluate(PAIR)
    if not pr: return False
    gi,gj=pr['gi'],pr['gj']
    gp=await grab(pg,gi)
    if not gp: return False
    x,y=gp
    # select
    await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.up();await pg.wait_for_timeout(60)
    if not await pg.evaluate(f'__t.groups.has({gi})'): return True
    da=await pg.evaluate(f'(()=>{{const a=__t.groups.get({gj}).a-__t.groups.get({gi}).a;let d=(a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d}})()')
    if abs(da)>0.05:
        hp=await pg.evaluate(f'__t.handlePos(__t.groups.get({gi}))')
        a0=math.atan2(hp['y']-hp['cy'],hp['x']-hp['cx']);rad=math.hypot(hp['y']-hp['cy'],hp['x']-hp['cx'])
        await pg.mouse.move(hp['x'],hp['y']);await pg.mouse.down()
        n=12
        for k in range(1,n+1):
            a=a0+da*k/n;await pg.mouse.move(hp['cx']+math.cos(a)*rad,hp['cy']+math.sin(a)*rad)
        await pg.mouse.up();await pg.wait_for_timeout(60)
        if not await pg.evaluate(f'__t.groups.has({gi})'): return True
    d=await pg.evaluate(f'''(()=>{{const t=__t,gi=t.groups.get({gi}),gj=t.groups.get({gj});const w1=t.toWorld(gi,{pr['mx']},{pr['my']}),w2=t.toWorld(gj,{pr['mx']},{pr['my']});return [(w2.x-w1.x)*t.R,(w2.y-w1.y)*t.R]}})()''')
    gp=await grab(pg,gi)
    if not gp: return False
    x,y=gp
    await pg.mouse.move(x,y);await pg.mouse.down()
    for k in range(1,9): await pg.mouse.move(x+d[0]*k/8,y+d[1]*k/8)
    await pg.mouse.up();await pg.wait_for_timeout(250)
    return True

GRAB='''(id)=>{const t=__t,g=t.groups.get(id);for(const pid of g.pieces){const p=t.shards[pid];const w=t.toWorld(g,p.cx,p.cy);const x=t.W/2+w.x*t.R,y=t.plateY+w.y*t.R;
 const h=t.ev('hit('+x+','+y+')');if(h&&h.id===id&&x>5&&x<t.W-5&&y>55&&y<t.H-60)return [x,y]}return null}'''
async def grab(pg,gid):
    return await pg.evaluate(GRAB,gid)
