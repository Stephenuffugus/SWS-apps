import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        # daily: two sessions yield same fracture
        await pg.click('#dailyCard');await pg.wait_for_timeout(300)
        print('daily piece',await pg.evaluate('[__t.cur.id,__t.cur.form,__t.cur.art.design]'))
        await drop(pg,300)
        f1=await pg.evaluate('[__t.mend.frac,__t.groups.size,__t.mend.diff]');print('frac',f1)
        # partially solve: join a few via code
        await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()].slice(0,4);ids.forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
        n_before=await pg.evaluate('__t.groups.size');poses=await pg.evaluate('[...__t.groups.values()].map(g=>[g.pieces.length,+g.x.toFixed(2),+g.y.toFixed(2)])')
        await pg.reload();await pg.wait_for_timeout(800)
        print('after reload',await pg.evaluate('__t.phase'),n_before,await pg.evaluate('__t.groups.size'),
              poses==await pg.evaluate('[...__t.groups.values()].map(g=>[g.pieces.length,+g.x.toFixed(2),+g.y.toFixed(2)])'))
        await pg.screenshot(path='f_resumed.png')
        # resize mid-mend: every shard centroid stays inside viewport
        for (w,h) in [(360,640),(1280,800),(820,1180),(390,844)]:
            await pg.set_viewport_size({'width':w,'height':h});await pg.wait_for_timeout(300)
            out=await pg.evaluate('''(()=>{const t=__t;let bad=0;for(const g of t.groups.values()){const c=t.toWorld(g,g.cx,g.cy);const x=t.W/2+c.x*t.R,y=t.plateY+c.y*t.R;if(x<0||x>t.W||y<50||y>t.H-58)bad++}return bad})()''')
            print('resize',w,h,'offscreen',out)
            await pg.screenshot(path=f'f_rs_{w}.png')
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300)
        # reload during dusting, partially rubbed
        segs=await pg.evaluate('__t.seams.slice(0,3).map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
        for sgm in segs:
            await pg.mouse.move(*sgm[0]);await pg.mouse.down()
            for q in sgm[1:]: await pg.mouse.move(*q)
            await pg.mouse.up()
        pr=await pg.evaluate('__t.dustProgress()')
        await pg.reload();await pg.wait_for_timeout(800)
        print('dust resume',await pg.evaluate('__t.phase'),round(pr,2),round(await pg.evaluate('__t.dustProgress()'),2))
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
        print('daily state',await pg.evaluate('JSON.parse(localStorage.getItem("kintsugi.daily"))'),await pg.evaluate('__t.cur.daily'))
        await pg.click('#shelveBtn');await pg.wait_for_timeout(500);await pg.screenshot(path='f_shelf.png')
        print('chip',await pg.inner_text('#dailyChip'),await pg.is_disabled('#dailyChip'))
        # reopen from shelf and break again: both mends' seams
        await pg.click('.item >> nth=0');await pg.click('#dAgain');await pg.wait_for_timeout(300)
        print('after again',await pg.evaluate('[__t.phase,__t.cur.mends.length,__t.ev("dailyDone()")]'))
        await drop(pg,500);print('second frac differs',await pg.evaluate('__t.mend.frac.seed')!=f1[0]['seed'], await pg.evaluate('__t.mend.daily'))
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
        print('mends',await pg.evaluate('__t.cur.mends.length'),await pg.evaluate('__t.shelf.length'))
        await pg.screenshot(path='f_twice.png')
        print('errs',pg.errs)
        # second page same day: same daily fracture
        pg2=await page(b);await pg2.click('#dailyCard');await drop(pg2,1200)
        print('same daily',await pg2.evaluate('__t.mend.frac')==f1[0],await pg2.evaluate('__t.groups.size'))
        print('errs2',pg2.errs);await b.close()
asyncio.run(main())
