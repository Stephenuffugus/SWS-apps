import asyncio,os,json,math
from playwright.async_api import async_playwright
SRC='/home/claude/kintsugi/index.html'
OUT='/home/claude/ktest/t.html'
HOOK='''window.__t={get groups(){return groups},get phase(){return phase},get pieces(){return shards},get shards(){return shards},get chips(){return chips},get seams(){return seams},
get cur(){return cur},get mend(){return mend},get R(){return R},get plateY(){return plateY},get W(){return W},get H(){return H},get shelf(){return shelf},get settings(){return settings},
get order(){return order},get selected(){return selected},get busyUntil(){return busyUntil},BY1:function(){return BY1},BY0:function(){return BY0},
trySnap:trySnap,toWorld:toWorld,loadPiece:loadPiece,newPieceFromCard:newPieceFromCard,setScreen:setScreen,finishDust:finishDust,dustProgress:dustProgress,
handlePos:handlePos,uni:uni,ev:function(s){return eval(s)}};
'''
def build(src=SRC,out=OUT):
    s=open(src).read()
    assert '/*HOOK*/' in s
    open(out,'w').write(s.replace('/*HOOK*/',HOOK))
async def launch(p):
    return await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
async def newctx(b,w=390,h=844,touch=False,**kw):
    return await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=touch,is_mobile=touch,**kw)
async def page(b,w=390,h=844,touch=False,clear=True,ctx=None,url=None,store=None,guide=False):
    if ctx is None: ctx=await newctx(b,w,h,touch)
    pg=await ctx.new_page()
    pg.errs=[];pg.fonterr=False
    def onc(m):
        if m.type=='error' and 'fonts.g' not in m.text and 'ERR_' not in m.text: pg.errs.append(m.text)
        elif m.type=='error': pg.fonterr=True
    pg.on('pageerror',lambda e:pg.errs.append('PAGEERROR '+str(e)))
    pg.on('console',onc)
    if store is not None:
        await pg.goto('file:///home/claude/ktest/blank.html')
        await pg.evaluate('(s)=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])}',store)
        await pg.goto('file://'+(url or OUT));await pg.wait_for_timeout(600)
        return pg
    await pg.goto('file://'+(url or OUT));await pg.wait_for_timeout(400)
    if clear:
        await pg.evaluate('localStorage.clear()')
        if store is not None:
            await pg.evaluate('(s)=>{for(const k in s)localStorage.setItem(k,s[k])}',store)
        elif not guide:
            await pg.evaluate('localStorage.setItem("kintsugi.settings",JSON.stringify({guideDone:true}))')
        await pg.reload();await pg.wait_for_timeout(500)
    return pg
async def dump(pg):
    return await pg.evaluate('(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o})()')
async def drop(pg,ms=900,at=None):
    if at is None:
        at=await pg.evaluate('[__t.W/2+__t.R*0.2,__t.plateY+__t.R*0.1]')
    await pg.mouse.move(*at);await pg.mouse.down();await pg.wait_for_timeout(ms);await pg.mouse.up()
    await pg.wait_for_timeout(1300)
SOLVE='''(()=>{const t=__t;for(let r=0;r<40&&t.phase==='broken';r++){for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(!g)continue;g.x=0;g.y=0;g.a=0;}
 for(const id of [...t.groups.keys()]){const g=t.groups.get(id);if(g&&t.phase==='broken')t.trySnap(g)}}return t.phase})()'''
PAIR='''(()=>{const t=__t;const ss=t.seams.slice().sort(()=>Math.random()-.5);for(const s of ss){if(s.len<0.08)continue;const a=t.shards[s.i],b=t.shards[s.j];if(a.g!==b.g){const A=t.groups.get(a.g),B=t.groups.get(b.g);return A.pieces.length<=B.pieces.length?{i:s.i,j:s.j,gi:a.g,gj:b.g,mx:s.mx,my:s.my}:{i:s.j,j:s.i,gi:b.g,gj:a.g,mx:s.mx,my:s.my}}}return null})()'''
GRAB='''(id)=>{const t=__t,g=t.groups.get(id);const top=t.ev('playTop'),bot=t.ev('BY1*R+plateY');for(const pid of g.pieces){const p=t.shards[pid];const w=t.toWorld(g,p.cx,p.cy);const x=t.W/2+w.x*t.R,y=t.plateY+w.y*t.R;
 const h=t.ev('hit('+x+','+y+')');if(h&&h.id===id&&x>5&&x<t.W-5&&y>top&&y<bot)return [x,y]}return null}'''
async def grab(pg,gid):
    return await pg.evaluate(GRAB,gid)
async def mouse_join(pg):
    pr=await pg.evaluate(PAIR)
    if not pr: return False
    gi,gj=pr['gi'],pr['gj']
    gp=await grab(pg,gi)
    if not gp: return False
    x,y=gp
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
async def rub_all(pg,frac=1.0):
    segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
    for sgm in segs[:max(1,int(len(segs)*frac))]:
        await pg.mouse.move(*sgm[0]);await pg.mouse.down()
        for q in sgm[1:]: await pg.mouse.move(*q)
        await pg.mouse.up()
        if await pg.evaluate('__t.phase')!='dusting': break
async def touch(cdp,typ,pts):
    await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
from PIL import Image,ImageDraw
def sheet(files,out,cols=5,w=300,labels=None):
    ims=[Image.open(f).convert('RGB') for f in files];hh=[int(im.height*w/im.width) for im in ims];rows=math.ceil(len(ims)/cols);rh=max(hh)+22
    sh=Image.new('RGB',(cols*(w+8)+8,rows*rh+8),(34,34,38));d=ImageDraw.Draw(sh)
    for i,im in enumerate(ims):
        x=8+(i%cols)*(w+8);y=8+(i//cols)*rh;sh.paste(im.resize((w,hh[i])),(x,y));d.text((x+2,y+hh[i]+3),(labels[i] if labels else os.path.basename(files[i])),fill=(220,220,220))
    sh.save(out,quality=86)

async def touch_join(pg,cdp):
    pr=await pg.evaluate(PAIR)
    if not pr: return False
    gi,gj=pr['gi'],pr['gj']
    await pg.evaluate(f"""(()=>{{const t=__t,a=t.groups.get({gi}),b=t.groups.get({gj});t.ev('rotateGroup')(a,b.a-a.a)}})()""")
    gp=await grab(pg,gi)
    if not gp:
        gi,gj=gj,gi;gp=await grab(pg,gi)
        if not gp: return False
        await pg.evaluate(f"""(()=>{{const t=__t,a=t.groups.get({gi}),b=t.groups.get({gj});t.ev('rotateGroup')(a,b.a-a.a)}})()""")
    d=await pg.evaluate(f"""(()=>{{const t=__t,gi=t.groups.get({gi}),gj=t.groups.get({gj});const w1=t.toWorld(gi,{pr['mx']},{pr['my']}),w2=t.toWorld(gj,{pr['mx']},{pr['my']});return [(w2.x-w1.x)*t.R,(w2.y-w1.y)*t.R]}})()""")
    await touch(cdp,'touchStart',[gp])
    for k in range(1,7): await touch(cdp,'touchMove',[(gp[0]+d[0]*k/6,gp[1]+d[1]*k/6)])
    await touch(cdp,'touchEnd',[]);await pg.wait_for_timeout(240)
    return True
async def touch_hold(cdp,pt,ms,pg):
    await touch(cdp,'touchStart',[pt]);await pg.wait_for_timeout(ms);await touch(cdp,'touchEnd',[])
