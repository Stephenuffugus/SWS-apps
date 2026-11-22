import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
CHK='''(()=>{const t=__t;const out=[];for(const g of t.groups.values()){const b=t.ev('groupBox')(g);const B=[t.ev('BX0'),t.ev('BX1'),t.BY0(),t.BY1()];
 if(t.ev('isGhost')(g))continue;if(b.x0<B[0]-1e-3||b.x1>B[1]+1e-3||b.y0<B[2]-1e-3||b.y1>B[3]+1e-3)out.push([g.id,g.pieces.length,b,B])}return out})()'''
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await drop(pg,500)
        for i in range(60):
            if await pg.evaluate('__t.phase')!='broken':break
            await mouse_join(pg);await pg.wait_for_timeout(300)
            bad=await pg.evaluate(CHK)
            if bad: print(i,'OUT',bad);await pg.screenshot(path='dbg_out.png');break
        print(await pg.evaluate('[__t.phase,__t.groups.size]'))
        await b.close()
asyncio.run(main())
