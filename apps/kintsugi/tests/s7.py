import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=photo]');await pg.wait_for_timeout(200)
        await pg.screenshot(path='e_empty.png')
        await pg.set_input_files('#phFile','/home/claude/ktest/photo.jpg');await pg.wait_for_timeout(500)
        bx=await pg.eval_on_selector('#phc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}')
        await pg.mouse.move(*bx);await pg.mouse.down();await pg.mouse.move(bx[0]-60,bx[1]+10,steps=6);await pg.mouse.up()
        await pg.fill('#phZoom','160');await pg.dispatch_event('#phZoom','input');await pg.wait_for_timeout(100)
        await pg.screenshot(path='e_asis.png')
        await pg.click('[data-t=indigo]');await pg.wait_for_timeout(100);await pg.screenshot(path='e_indigo.png')
        await pg.click('#phForm');await pg.click('[data-t=sepia]');await pg.wait_for_timeout(100);await pg.screenshot(path='e_sepia.png')
        await pg.click('#phDone');await pg.wait_for_timeout(600);await pg.screenshot(path='e_table.png')
        print(await pg.evaluate('[__t.cur.art.kind,__t.cur.art.dataUrl.length,__t.cur.form]'))
        await drop(pg,600);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
        await pg.screenshot(path='e_done.png');print(await pg.evaluate('__t.shelf.length'))
        await pg.reload();await pg.wait_for_timeout(800);await pg.screenshot(path='e_reload.png')
        print('errs',pg.errs);await b.close()
asyncio.run(main())
