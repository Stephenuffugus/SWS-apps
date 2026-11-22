import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def box(pg):
    await pg.evaluate("document.getElementById('studio').scrollTop=0");await pg.wait_for_timeout(30)
    b=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width]}');return b
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(300)
        x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        print('stage',x0,y0,S)
        # slow wavy brush stroke (medium)
        await pg.mouse.move(cx-r*.7,cy+r*.3);await pg.mouse.down()
        for k in range(40):
            await pg.mouse.move(cx-r*.7+k*r*1.3/40,cy+r*.3+math.sin(k/6)*r*.2);await pg.wait_for_timeout(16 if k<20 else 4)
        await pg.mouse.up()
        # banding wheel ring with brush held still
        await pg.click('#pWheel');await pg.click('[data-size="0"]');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        await pg.mouse.move(cx+r*.82,cy);await pg.mouse.down();await pg.wait_for_timeout(1900);await pg.mouse.up()
        # spiral
        await pg.click('[data-size="1"]');await pg.click('#pPal button >> nth=3');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        await pg.mouse.move(cx+r*.15,cy);await pg.mouse.down()
        for k in range(60):
            await pg.mouse.move(cx+r*(.15+k*.008),cy);await pg.wait_for_timeout(30)
        await pg.mouse.up();await pg.click('#pWheel')
        await pg.screenshot(path='d_wheel.png')
        # dots: tap and flick
        await pg.click('[data-tool=dots]');await pg.click('#pPal button >> nth=1');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        for k in range(4): await pg.mouse.click(cx-r*.3+k*18,cy-r*.45)
        await pg.mouse.move(cx+r*.2,cy-r*.4);await pg.mouse.down();await pg.mouse.move(cx+r*.5,cy-r*.6,steps=3);await pg.mouse.up()
        # stamps: several motifs
        await pg.click('[data-tool=stamp]');await pg.click('#pPal button >> nth=0')
        n=0
        for i,(dx,dy) in enumerate([(-.45,-.1),(0,.55),(.45,.3),(-.1,-.1)]):
            await pg.click(f'#pStamps button >> nth={i*2}');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
            await pg.mouse.move(cx,cy);await pg.mouse.down();await pg.mouse.move(cx+dx*r,cy+dy*r,steps=5);await pg.mouse.up()
        await pg.fill('#pStRot','60');await pg.dispatch_event('#pStRot','input')
        await pg.click('#pStamps button >> nth=4');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45;await pg.mouse.move(cx+r*.5,cy-r*.15);await pg.mouse.down();await pg.mouse.up()
        await box(pg);await pg.screenshot(path='d_stamps.png')
        # resist wipe
        await pg.click('[data-tool=resist]');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        await pg.mouse.move(cx-r*.8,cy-r*.05);await pg.mouse.down();await pg.mouse.move(cx-r*.2,cy+r*.1,steps=10);await pg.mouse.up()
        # symmetry 6 fold brush
        await pg.click('[data-tool=brush]');await pg.click('#pSym');await pg.click('#pSym');await pg.click('#pSym');x0,y0,S=await box(pg);cx,cy=x0+S/2,y0+S/2;r=S*.45
        await pg.mouse.move(cx+r*.3,cy+r*.1);await pg.mouse.down();await pg.mouse.move(cx+r*.55,cy+r*.2,steps=10);await pg.mouse.up()
        n=await pg.evaluate('__t.ev("PS.strokes.length")');print('strokes',n)
        await box(pg);await pg.screenshot(path='d_paint.png')
        await pg.click('#pUndo');await pg.click('#pUndo');n2=await pg.evaluate('__t.ev("PS.strokes.length")');await pg.click('#pRedo');n3=await pg.evaluate('__t.ev("PS.strokes.length")')
        print('undo/redo',n,n2,n3)
        # reload keeps draft
        await pg.wait_for_timeout(400);await pg.reload();await pg.wait_for_timeout(500)
        await pg.click('[data-tab=studio]');await pg.wait_for_timeout(300)
        print('after reload',await pg.evaluate('__t.ev("PS.strokes.length")'))
        await pg.screenshot(path='d_reload.png')
        # determinism: render twice
        print('deterministic',await pg.evaluate('''(()=>{const a={kind:'paint',base:__t.ev('PS.base'),strokes:__t.ev('PS.strokes')};const p1={id:'x1',form:'round',art:a,mends:[]},p2={id:'x2',form:'round',art:JSON.parse(JSON.stringify(a)),mends:[]};
           return __t.ev('renderPiece')(p1,300).toDataURL()===__t.ev('renderPiece')(p2,300).toDataURL()})()'''))
        await pg.click('#pDone');await pg.wait_for_timeout(400);await pg.screenshot(path='d_table.png')
        print('art',await pg.evaluate('__t.cur.art.kind'),await pg.evaluate('__t.cur.art.strokes.length'))
        print('errs',pg.errs);await b.close()
asyncio.run(main())
