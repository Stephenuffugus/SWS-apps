import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        for (w,h) in [(390,844),(360,640)]:
            pg=await page(b,w,h)
            await pg.screenshot(path=f'a_whole_{w}.png')
            await pg.evaluate("__t.settings.diff=2;__t.loadPiece(__t.newPieceFromCard(3))")
            await drop(pg,1600)
            await pg.screenshot(path=f'a_master_{w}.png')
            info=await pg.evaluate('''(()=>{const t=__t;let bad=0;const B=[t.ev('BX0'),t.ev('BX1'),t.ev('BY0'),t.ev('BY1')];for(const g of t.groups.values()){const b=t.ev('groupBox')(g);if(b.x0<B[0]-1e-6||b.x1>B[1]+1e-6||b.y0<B[2]-1e-6||b.y1>B[3]+1e-6)bad++}return {n:t.groups.size,bad,B}})()''')
            print(w,h,info,pg.errs)
            await pg.click('#tidyBtn');await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'a_tidy_{w}.png')
            await pg.close()
        await b.close()
asyncio.run(main())
