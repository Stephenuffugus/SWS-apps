import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def run(b,w,h,tag):
    pg=await page(b,w,h);fs=[]
    async def shot(n):
        f=f'{tag}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
    for c in [2,5,13]:
        await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({c}))');await drop(pg,300);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(50)
    await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(1))');await pg.wait_for_timeout(200);await shot('whole')
    await pg.click('#diffBtn');await drop(pg,1600);await shot('master')
    await pg.click('#tidyBtn');await pg.wait_for_timeout(800);await shot('tidy')
    gid=await pg.evaluate('[...__t.groups.keys()][3]');gp=await grab(pg,gid)
    if gp: await pg.mouse.click(*gp);await pg.wait_for_timeout(100);await pg.click('#turnR');await pg.wait_for_timeout(300);await shot('turn')
    await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400);await rub_all(pg,.4);await shot('dusting')
    await pg.click('#dustAllBtn');await pg.wait_for_timeout(2000);await shot('done')
    await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.click('[data-tool=stamp]');await pg.wait_for_timeout(300);await shot('paint')
    await pg.click('[data-mode=code]');await pg.wait_for_timeout(100);await shot('code')
    await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(500);await shot('shelf')
    await pg.click('.item >> nth=1');await pg.wait_for_timeout(300);await shot('detail')
    print(tag,'errs',pg.errs);await pg.close();return fs
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        for (w,h) in [(360,640),(390,844),(820,1180),(1280,800)]:
            fs=await run(b,w,h,f'V11_{w}')
            sheet(fs,f'vp11_{w}.jpg',cols=6 if w<800 else 5,w=230 if w<800 else 300)
        # reduced motion
        ctx=await newctx(b,390,844,reduced_motion='reduce');pg=await page(b,ctx=ctx)
        await drop(pg,600);print('reduce busy',await pg.evaluate('__t.busyUntil<=performance.now()'));await pg.evaluate(SOLVE);await pg.click('#dustAllBtn');await pg.wait_for_timeout(200)
        print('reduce done',await pg.evaluate('__t.phase'),pg.errs)
        await b.close()
asyncio.run(main())
