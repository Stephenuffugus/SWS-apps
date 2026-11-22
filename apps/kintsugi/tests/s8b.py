import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await drop(pg,500)
        a=await pg.evaluate('[...__t.groups.values()].map(g=>[g.id,+g.x.toFixed(3),+g.y.toFixed(3),+g.a.toFixed(3)])')
        await pg.reload();await pg.wait_for_timeout(800)
        c=await pg.evaluate('[...__t.groups.values()].map(g=>[g.id,+g.x.toFixed(3),+g.y.toFixed(3),+g.a.toFixed(3)])')
        for x,y in zip(a,c):
            if x!=y: print(x,y)
        await b.close()
asyncio.run(main())
