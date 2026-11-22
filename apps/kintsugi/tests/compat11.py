import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build('/home/claude/ktest/v1.1.html','/home/claude/ktest/O_t.html');build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,url='/home/claude/ktest/O_t.html')
        for c in [4,10]:
            await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({c}))');await drop(pg,300);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()')
        await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(1))')
        await pg.evaluate("__t.ev(\"(function(){settings.style=2;var fr={seed:8,ix:.1,iy:.05,n:16};mend={frac:fr,diff:1,metal:1,style:2,hints:0,ms:0,daily:null};setupBreak(fr);phase='broken';updateHud();scatter(fr,.5);updateHud();saveSession()})\")()")
        await pg.wait_for_timeout(1200);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400);await pg.click('#borrowSeg button >> nth=1');await pg.click('#dustAllBtn');await pg.wait_for_timeout(2000)
        await pg.click('#againBtn');await drop(pg,500)
        await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()].slice(0,3);ids.forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
        await pg.wait_for_timeout(600);st=await dump(pg);n0=await pg.evaluate('__t.groups.size');print('v1.1 made: shelf',await pg.evaluate('__t.shelf.length'),'groups',n0,pg.errs)
        pg2=await page(b,store=st)
        print('v1.2 loads: phase',await pg2.evaluate('__t.phase'),'groups',await pg2.evaluate('__t.groups.size'),'shelf',await pg2.evaluate('__t.shelf.length'),
              'borrowed scar',await pg2.evaluate('__t.cur.mends[0].chips.some(c=>!Array.isArray(c)&&c.from)'),'style',await pg2.evaluate('__t.cur.mends[0].style'),'stats',await pg2.evaluate('JSON.stringify(__t.ev("stats.done"))'))
        await pg2.screenshot(path='C11_resumed.png');await pg2.click('[data-tab=shelf]');await pg2.wait_for_timeout(500);await pg2.screenshot(path='C11_shelf.png')
        print('errs',pg2.errs);await b.close()
asyncio.run(main())
