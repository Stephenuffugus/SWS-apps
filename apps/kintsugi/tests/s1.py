import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await pg.screenshot(path='a_whole.png')
        await pg.mouse.move(200,400);await pg.mouse.down();await pg.wait_for_timeout(900);await pg.screenshot(path='a_hold.png');await pg.mouse.up()
        await pg.wait_for_timeout(1400);await pg.screenshot(path='a_broken.png')
        print(await pg.evaluate('({phase:__t.phase,n:__t.groups.size,chips:__t.chips.length,seams:__t.seams.length})'))
        print(await pg.evaluate('__t.phase'),await pg.evaluate(SOLVE))
        await pg.wait_for_timeout(1500);await pg.screenshot(path='a_dust.png')
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(2500);await pg.screenshot(path='a_done.png')
        print(await pg.evaluate('__t.phase'),await pg.evaluate('__t.shelf.length'))
        print('errs',pg.errs);await b.close()
asyncio.run(main())
