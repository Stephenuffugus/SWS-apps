import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    open('/home/claude/ktest/frame.html','w').write('<!doctype html><html><body style="margin:0;height:100vh"><iframe id="f" sandbox="allow-scripts" src="t.html" style="border:0;width:390px;height:844px"></iframe></body></html>')
    async with async_playwright() as p:
        b=await launch(p);ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
        await pg.goto('file:///home/claude/ktest/frame.html');await pg.wait_for_timeout(1000)
        fr=pg.frames[1]
        print('ls throws',await fr.evaluate('(()=>{try{localStorage.getItem("x");return false}catch(e){return true}})()'))
        await pg.mouse.move(200,400);await pg.mouse.down();await pg.wait_for_timeout(800);await pg.mouse.up();await pg.wait_for_timeout(1300)
        print(await fr.evaluate('__t.phase'),await fr.evaluate(SOLVE));await pg.wait_for_timeout(1300)
        await fr.click('#dustAllBtn');await pg.wait_for_timeout(1800);await fr.click('#keepBtn');await pg.wait_for_timeout(300)
        print('picture',await fr.evaluate('document.getElementById("sheet").classList.contains("on")'));await fr.click('#closeSheet')
        await fr.click('#shelveBtn');await pg.wait_for_timeout(300);print('shelf note',await fr.inner_text('#shelfNote'),await fr.evaluate('__t.shelf.length'))
        await pg.screenshot(path='i_sandbox.png')
        await fr.click('[data-tab=studio]');await fr.click('[data-mode=paint]');await fr.click('#pUndo') if False else None
        print('sandbox errs',errs)
        ctx2=await b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');pg2=await ctx2.new_page();e2=[]
        pg2.on('pageerror',lambda e:e2.append(str(e)))
        await pg2.goto('file:///home/claude/ktest/t.html');await pg2.wait_for_timeout(500)
        print('reduce',await pg2.evaluate('__t.ev("reduce")'))
        await pg2.mouse.move(200,400);await pg2.mouse.down();await pg2.wait_for_timeout(800);await pg2.mouse.up();await pg2.wait_for_timeout(100)
        print(await pg2.evaluate('__t.phase'),await pg2.evaluate('__t.busyUntil<=performance.now()'));await pg2.evaluate(SOLVE);await pg2.click('#dustAllBtn');await pg2.wait_for_timeout(300)
        print('reduce done',await pg2.evaluate('__t.phase'),e2)
        await b.close()
asyncio.run(main())
