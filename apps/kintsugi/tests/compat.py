import asyncio,sys,json
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build()
    mid=json.load(open('v10_mid.json'));dust=json.load(open('v10_dust.json'))
    async with async_playwright() as p:
        b=await launch(p)
        pg=await page(b,store=mid['store'])
        g=await pg.evaluate('[...__t.groups.values()].map(g=>[g.pieces.slice().sort((a,b)=>a-b),+g.x.toFixed(3),+g.y.toFixed(3),+g.a.toFixed(3)])')
        want=mid['info']['groups']
        key=lambda L:sorted(map(json.dumps,L))
        print('v1.0 mid-mend: phase',await pg.evaluate('__t.phase'),'groups match',key(g)==key(want),len(g),'frac same',await pg.evaluate('JSON.stringify(__t.mend.frac)')==json.dumps(mid['info']['frac'],separators=(',',':')))
        print(' got',sorted(map(json.dumps,g)));print(' want',sorted(map(json.dumps,want)))
        print(' guide shown',await pg.is_visible('#guide'),'settings',await pg.evaluate('JSON.stringify([__t.settings.seal,__t.settings.metal,__t.settings.diff])'))
        await pg.screenshot(path='C_v10_mid.png')
        n=0
        while await pg.evaluate('__t.phase')=='broken' and n<60:
            n+=1
            if not await mouse_join(pg): await pg.click('#tidyBtn');await pg.wait_for_timeout(600)
        print(' finished mend by mouse:',await pg.evaluate('__t.phase'))
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(600)
        print(' shelf',await pg.evaluate('__t.shelf.length'),'requests',await pg.inner_text('#reqCount'))
        await pg.screenshot(path='C_v10_shelf.png')
        # open the old twice-mended piece and break it again
        idx=await pg.evaluate("__t.shelf.findIndex(p=>p.mends.length===2)")
        await pg.click(f'.item >> nth={idx}');await pg.wait_for_timeout(300);await pg.screenshot(path='C_v10_detail.png')
        await pg.click('#dAgain');await drop(pg,700);await pg.screenshot(path='C_v10_rebreak.png')
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(300)
        print(' draft strokes',await pg.evaluate('__t.ev("PS.strokes.length")'))
        await pg.screenshot(path='C_v10_draft.png')
        print(' errs',pg.errs);await pg.close()
        pg=await page(b,store=dust['store'])
        print('v1.0 mid-dusting: phase',await pg.evaluate('__t.phase'),'progress',round(await pg.evaluate('__t.dustProgress()'),3),'vs',round(dust['info']['progress'],3))
        await pg.screenshot(path='C_v10_dust.png')
        await rub_all(pg,1.0);await pg.wait_for_timeout(300)
        if await pg.evaluate('__t.phase')=='dusting': await pg.click('#dustAllBtn')
        await pg.wait_for_timeout(1800);print(' done',await pg.evaluate('__t.phase'),'errs',pg.errs)
        # legacy code from a v1.0 mend
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(300)
        idx=await pg.evaluate("__t.shelf.findIndex(p=>p.mends[0]&&!p.mends[0].frac&&p.art.kind!=='photo')")
        c=await pg.evaluate(f'__t.ev("makeCode")(__t.shelf[{idx}])');print(' legacy code ok',c['code'][:8],c['legacy'],await pg.evaluate('(c)=>!__t.ev("readCode")(c).err',c['code']))
        await b.close()
asyncio.run(main())
