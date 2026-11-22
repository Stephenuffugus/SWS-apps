import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(5))')
        cx,cy=await pg.evaluate('[__t.W/2,__t.plateY]');await pg.mouse.move(cx,cy);await pg.mouse.down()
        t=await pg.evaluate('''new Promise(r=>{let n=0,t0=performance.now();function f(){n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else r(n)}requestAnimationFrame(f)})''')
        print('fps while lifting',t)
        await pg.mouse.up()
        for ms in [60,120,200,300]:
            await pg.wait_for_timeout(60 if ms==60 else ms-[60,120,200,300][[60,120,200,300].index(ms)-1]);await pg.screenshot(path=f'h_{ms}.png')
        t=await pg.evaluate('''new Promise(r=>{let n=0,t0=performance.now();function f(){n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else r(n)}requestAnimationFrame(f)})''')
        print('fps broken',t, await pg.evaluate('__t.groups.size'))
        await b.close()
asyncio.run(main())
