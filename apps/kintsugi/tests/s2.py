import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await drop(pg,700)
        n0=await pg.evaluate('__t.groups.size');print('groups',n0)
        tries=0
        while await pg.evaluate('__t.phase')=='broken' and tries<80:
            before=await pg.evaluate('__t.groups.size')
            await mouse_join(pg);tries+=1
            after=await pg.evaluate('__t.groups.size') if await pg.evaluate('__t.phase')=='broken' else 0
            if after>=before: print('no join at try',tries,before)
            if tries==3: await pg.screenshot(path='b_mid.png')
        print('phase',await pg.evaluate('__t.phase'),'tries',tries)
        await pg.wait_for_timeout(1300)
        # rub seams with the mouse along each seam polyline
        segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
        import time;t0=time.time()
        for s in segs:
            await pg.mouse.move(*s[0]);await pg.mouse.down()
            for q in s[1:]: await pg.mouse.move(*q,steps=2)
            await pg.mouse.up()
            if await pg.evaluate('__t.phase')!='dusting':break
        print('after rub',await pg.evaluate('__t.phase'),round(await pg.evaluate('__t.dustProgress()'),3))
        await pg.screenshot(path='b_rub.png')
        print('errs',pg.errs);await b.close()
asyncio.run(main())
