import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
BREAK='''(fr)=>__t.ev("(function(fr){mend={frac:fr,diff:1,metal:settings.metal,style:settings.style|0,hints:0,ms:0,daily:null};setupBreak(fr);phase='broken';updateHud();scatter(fr,.5);updateHud();saveSession()})")(fr)'''
FINDCHIP='''(n)=>{const t=__t,f=t.ev('formOf(cur.form)');for(let s=1;s<4000;s++){const r=t.ev('fracture')(f,s,0.1,0.05,n);if(r.chips.length>=1)return {seed:s,ix:0.1,iy:0.05,n:n}}return null}'''
async def quick_mend(pg,card,style=None):
    await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({card}))');await drop(pg,400);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(100)
async def pick_style(pg,i):
    await pg.click('#rowDust .metalBtn' if await pg.is_visible('#rowDust') else '#rowWhole .metalBtn');await pg.wait_for_timeout(150)
    await pg.click(f'#pkBody .pkSec >> nth=1 >> button >> nth={i}');await pg.wait_for_timeout(100)
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        fs=[]
        async def shot(n,clip=None):
            f=f'B2_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
        for c in [4,10,12]: await quick_mend(pg,c)
        await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(1))')
        fr=await pg.evaluate(FINDCHIP,16);print('chip seed',fr)
        await pg.evaluate(BREAK,fr);await pg.wait_for_timeout(1200)
        print('chips',await pg.evaluate('__t.chips.length'))
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1500)
        print('borrow row visible',await pg.is_visible('#rowBorrow'));await shot('dust metal')
        await pg.click('#borrowSeg button >> nth=1');await pg.wait_for_timeout(300)
        print('borrowed from',await pg.evaluate('__t.chips.map(c=>c.from&&[c.from.form,c.from.art.kind,c.from.art.design])'));await shot('borrowed')
        await pg.click('#borrowAgain');await pg.wait_for_timeout(300);await shot('try another')
        print('rerolled',await pg.evaluate('__t.chips.map(c=>c.from&&[c.from.form,c.from.art.kind,c.from.art.design,c.from.o])'))
        # seam picker: choose maki-e by real clicks
        await pg.click('#rowDust .metalBtn');await pg.wait_for_timeout(200);await shot('picker')
        await pg.click('#pkBody .pkSec >> nth=1 >> button >> nth=2');await pg.wait_for_timeout(150);await pg.click('#pkClose')
        print('style',await pg.evaluate('__t.mend.style'),await pg.inner_text('#rowDust .metalBtn'))
        await rub_all(pg,.6);await shot('rubbing maki')
        # zoomed crop around a chip
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800);await shot('done borrowed maki')
        m=await pg.evaluate('JSON.stringify(__t.cur.mends[__t.cur.mends.length-1].chips.map(c=>Array.isArray(c)?"metal":{from:c.from.art.kind,n:(c.from.art.strokes||[]).length}))')
        print('stored chips',m,'style',await pg.evaluate('__t.cur.mends[__t.cur.mends.length-1].style'))
        # reload: borrowed scar survives from storage
        await pg.reload();await pg.wait_for_timeout(700)
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(500);await shot('shelf thumbs')
        await pg.click('.item >> nth=0');await pg.wait_for_timeout(300);await shot('detail')
        await pg.click('#dAgain');await pg.wait_for_timeout(300);await shot('again whole')
        await drop(pg,900);await shot('rebroken scars')
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400)
        await pick_style(pg,1);await pg.click('#pkBody .pkSec >> nth=0 >> button >> nth=1');await pg.click('#pkClose')
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800);await shot('twice fine silver')
        await pg.click('#keepBtn');await pg.wait_for_timeout(500);await shot('picture');await pg.click('#closeSheet')
        # the three styles on the same design, gold, side by side
        for st in [0,1,2]:
            await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(0))');await pg.wait_for_timeout(100)
            await pick_style(pg,st);await pg.click('#pkBody .pkSec >> nth=0 >> button >> nth=0');await pg.click('#pkClose')
            await drop(pg,700);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400);await rub_all(pg,1.0);await pg.wait_for_timeout(300)
            if await pg.evaluate('__t.phase')=='dusting':
                await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
            await pg.wait_for_timeout(5600)
            f=f'B2_style{st}.png';await pg.screenshot(path=f);fs.append(f)
            print('style',st,await pg.evaluate('__t.cur.mends[0].style'))
        print('errs',pg.errs)
        sheet(fs,'b2.jpg',cols=6,w=240)
        await b.close()
asyncio.run(main())
