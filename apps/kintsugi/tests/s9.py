import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def touch(cdp,typ,pts):
    await cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,touch=True);cdp=await pg.context.new_cdp_session(pg)
        cx,cy=await pg.evaluate('[__t.W/2,__t.plateY]')
        await touch(cdp,'touchStart',[(cx+20,cy)]);await pg.wait_for_timeout(800);await touch(cdp,'touchEnd',[]);await pg.wait_for_timeout(1300)
        print('touch drop',await pg.evaluate('[__t.phase,__t.groups.size]'))
        gid=await pg.evaluate('[...__t.groups.keys()][0]');gp=await grab(pg,gid)
        if not gp:
            gid=await pg.evaluate('[...__t.groups.keys()][1]');gp=await grab(pg,gid)
        a0=await pg.evaluate(f'__t.groups.get({gid}).a');x0=await pg.evaluate(f'__t.groups.get({gid}).x')
        # drag with one finger
        await touch(cdp,'touchStart',[gp])
        for k in range(1,6): await touch(cdp,'touchMove',[(gp[0]+k*6,gp[1]+k*4)])
        # second finger twist
        f2=(gp[0]+30+60,gp[1]+20)
        await touch(cdp,'touchStart',[(gp[0]+30,gp[1]+20),f2])
        for k in range(1,11):
            ang=k*0.06;await touch(cdp,'touchMove',[(gp[0]+30,gp[1]+20),(gp[0]+30+60*math.cos(ang),gp[1]+20+60*math.sin(ang))])
        await touch(cdp,'touchEnd',[(gp[0]+30,gp[1]+20)]);await touch(cdp,'touchEnd',[]);await pg.wait_for_timeout(200)
        if await pg.evaluate(f'__t.groups.has({gid})'):
            print('twist da',round(await pg.evaluate(f'__t.groups.get({gid}).a')-a0,3),'moved',round(await pg.evaluate(f'__t.groups.get({gid}).x')-x0,3))
        # hint button by touch tap
        await pg.tap('#hintBtn');print('hints',await pg.evaluate('__t.mend.hints'),await pg.evaluate('!!__t.ev("hintFx")'))
        await pg.wait_for_timeout(400);await pg.screenshot(path='g_hint.png')
        # solve fully with touch drags
        tries=0
        while await pg.evaluate('__t.phase')=='broken' and tries<60:
            tries+=1;pr=await pg.evaluate(PAIR)
            if not pr: break
            gi,gj=pr['gi'],pr['gj']
            await pg.evaluate(f'''(()=>{{const t=__t,a=t.groups.get({gi}),b=t.groups.get({gj});t.ev('rotateGroup')(a,b.a-a.a)}})()''')
            gp=await grab(pg,gi)
            if not gp: continue
            d=await pg.evaluate(f'''(()=>{{const t=__t,gi=t.groups.get({gi}),gj=t.groups.get({gj});const w1=t.toWorld(gi,{pr['mx']},{pr['my']}),w2=t.toWorld(gj,{pr['mx']},{pr['my']});return [(w2.x-w1.x)*t.R,(w2.y-w1.y)*t.R]}})()''')
            await touch(cdp,'touchStart',[gp])
            for k in range(1,7): await touch(cdp,'touchMove',[(gp[0]+d[0]*k/6,gp[1]+d[1]*k/6)])
            await touch(cdp,'touchEnd',[]);await pg.wait_for_timeout(220)
        print('touch solve',await pg.evaluate('__t.phase'),tries);await pg.wait_for_timeout(1300)
        segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
        import time;t0=time.time()
        for sgm in segs:
            await touch(cdp,'touchStart',[sgm[0]])
            for q in sgm[1:]: await touch(cdp,'touchMove',[q])
            await touch(cdp,'touchEnd',[])
            if await pg.evaluate('__t.phase')!='dusting':break
        print('touch rub',await pg.evaluate('__t.phase'),'seams',len(segs))
        print('errs',pg.errs)
        # wheel rotate with mouse in a desktop page
        pg2=await page(b,1280,800);await drop(pg2,500)
        gid=await pg2.evaluate('[...__t.groups.keys()][2]');gp=await grab(pg2,gid)
        await pg2.mouse.click(*gp);a0=await pg2.evaluate(f'__t.groups.get({gid}).a')
        await pg2.mouse.wheel(0,100);await pg2.wait_for_timeout(100)
        print('wheel da',round(await pg2.evaluate(f'__t.groups.has({gid})?__t.groups.get({gid}).a:0')-a0,3))
        await pg2.screenshot(path='g_desk.png')
        print('errs2',pg2.errs);await b.close()
asyncio.run(main())
