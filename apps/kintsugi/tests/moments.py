import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,390,844);fs=[]
        async def shot(n):
            f=f'M_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
        await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(9))')
        x,y=await pg.evaluate('[__t.W/2+__t.R*.2,__t.plateY+__t.R*.1]')
        await pg.mouse.move(x,y);await pg.mouse.down();await pg.wait_for_timeout(900);await pg.mouse.up()
        for ms in [230,60,60,90,150,500]:
            await pg.wait_for_timeout(ms);await shot(f'break+{ms}')
        await pg.wait_for_timeout(800)
        await mouse_join(pg);await pg.wait_for_timeout(120);await shot('join ring')
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400)
        segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
        sg=segs[3];await pg.mouse.move(*sg[0]);await pg.mouse.down()
        for q in sg[1:]: await pg.mouse.move(*q)
        await shot('brush mid rub')
        await pg.mouse.up()
        await pg.click('#dustAllBtn')
        for ms in [900,500,700,800,1200]:
            await pg.wait_for_timeout(ms);await shot(f'finish+{ms}')
        print(pg.errs);sheet(fs,'moments.jpg',cols=7,w=230)
        await b.close()
asyncio.run(main())
