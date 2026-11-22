import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from kt import *

async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await drop(pg,700)
        for t in range(6):
            pr=await pg.evaluate(PAIR);gi,gj=pr['gi'],pr['gj']
            x,y=await screen_xy(pg,gi)
            info=await pg.evaluate(f'''(()=>{{const t=__t;const g=t.groups.get({gi});return {{hit:(function(){{const r=t.ev('hit({x},{y})');return r?r.id:null}})(),gi:{gi},rad:g.rad,n:g.pieces.length,a:g.a}}}})()''')
            print(t,pr,info)
            await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.up();await pg.wait_for_timeout(60)
            print(' selected',await pg.evaluate('__t.selected'))
            # join via code to progress
            await pg.evaluate(f'''(()=>{{const t=__t,gi=t.groups.get({gi}),gj=t.groups.get({gj});gi.a=gj.a;const w1=t.toWorld(gi,{pr['mx']},{pr['my']}),w2=t.toWorld(gj,{pr['mx']},{pr['my']});gi.x+=w2.x-w1.x;gi.y+=w2.y-w1.y;t.trySnap(gi)}})()''')
        await pg.screenshot(path='b_dbg.png');await b.close()
asyncio.run(main())
