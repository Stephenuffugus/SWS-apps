import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        for (w,h) in [(390,844),(360,640)]:
            ctx=await newctx(b,w,h,touch=True)
            pg=await page(b,ctx=ctx,guide=True);cdp=await pg.context.new_cdp_session(pg)
            fs=[]
            async def shot(n):
                f=f'B1_{w}_{len(fs)}_{n}.png';await pg.screenshot(path=f);fs.append(f)
            vis=await pg.is_visible('#guide');print(w,'guide visible on clean profile',vis,await pg.inner_text('#guideText'),'diff',await pg.evaluate('__t.settings.diff'))
            await shot('step1')
            cx,cy=await pg.evaluate('[__t.W/2+__t.R*.15,__t.plateY]')
            await touch_hold(cdp,(cx,cy),800,pg);await pg.wait_for_timeout(1300)
            print(' after drop',await pg.evaluate('[__t.phase,__t.mend.diff,__t.groups.size]'),await pg.inner_text('#guideText'))
            # guide box never covers shards
            ov=await pg.evaluate('''(()=>{const t=__t,gb=document.getElementById('guide').getBoundingClientRect().bottom;let bad=0;for(const g of t.groups.values()){const b=t.ev('groupBox')(g);if(b.y0*t.R+t.plateY<gb)bad++}return bad})()''')
            print(' shards under the guide box',ov)
            await shot('step2')
            await touch_join(pg,cdp)
            print(' after first join',await pg.inner_text('#guideText'))
            await shot('joined')
            n=0
            while await pg.evaluate('__t.phase')=='broken' and n<30:
                n+=1;await touch_join(pg,cdp)
            await pg.wait_for_timeout(1400)
            print(' phase',await pg.evaluate('__t.phase'),await pg.inner_text('#guideText'));await shot('step3')
            segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
            sg=segs[0];await touch(cdp,'touchStart',[sg[0]])
            for q in sg[1:]: await touch(cdp,'touchMove',[q])
            await touch(cdp,'touchEnd',[]);await pg.wait_for_timeout(200)
            print(' after rub: guide hidden',not await pg.is_visible('#guide'),'toast',await pg.inner_text('#toast'),'diff now',await pg.evaluate('__t.settings.diff'),'guideDone',await pg.evaluate('__t.settings.guideDone'))
            await shot('finished')
            await pg.reload();await pg.wait_for_timeout(700)
            print(' after reload guide visible',await pg.is_visible('#guide'))
            pg=await page(b,ctx=await newctx(b,w,h,touch=True),guide=True)
            print(' clean profile again: guide',await pg.is_visible('#guide'))
            await pg.tap('#guideSkip');await pg.wait_for_timeout(100)
            await pg.reload();await pg.wait_for_timeout(600)
            print(' after skip+reload guide',await pg.is_visible('#guide'),'diff',await pg.evaluate('__t.settings.diff'),'errs',pg.errs)
            sheet(fs,f'b1_{w}.jpg',cols=5,w=260)
            await ctx.close()
        await b.close()
asyncio.run(main())
