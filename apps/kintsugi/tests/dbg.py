import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);ctx=await newctx(b,390,844,touch=True);pg=await page(b,ctx=ctx,guide=True)
        await drop(pg,500);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate("__t.ev('guideEnd(true)')");await pg.evaluate('__t.finishDust()')
        await pg.reload();await pg.wait_for_timeout(600)
        await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(600)
        print(await pg.evaluate("__t.ev('[firstRun,!!guide,phase,screen]')"),await pg.is_visible('#guide'),await pg.evaluate("document.getElementById('guide').hidden"))
        await b.close()
asyncio.run(main())
