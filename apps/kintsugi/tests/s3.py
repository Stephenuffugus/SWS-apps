import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
from PIL import Image
async def mendone(pg):
    await drop(pg,600);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        await mendone(pg)
        await pg.click('#againBtn');await pg.wait_for_timeout(300)
        await pg.click('.metalBtn >> nth=0');await pg.wait_for_timeout(100)
        await mendone(pg);await pg.screenshot(path='c_done2.png')
        await pg.click('#keepBtn');await pg.wait_for_timeout(500);await pg.screenshot(path='c_pic.png');await pg.click('#closeSheet')
        await pg.click('#shelveBtn');await pg.wait_for_timeout(600);await pg.screenshot(path='c_shelf.png')
        await pg.click('.item >> nth=0');await pg.wait_for_timeout(400);await pg.screenshot(path='c_detail.png')
        await pg.click('#dClose')
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=pick]');await pg.wait_for_timeout(1500);await pg.screenshot(path='c_pick.png',full_page=False)
        await pg.evaluate("document.getElementById('studio').scrollTop=9999");await pg.wait_for_timeout(300);await pg.screenshot(path='c_pick2.png')
        print('errs',pg.errs);await b.close()
    ims=[Image.open(f) for f in ['c_done2.png','c_pic.png','c_shelf.png','c_detail.png','c_pick.png','c_pick2.png']]
    sh=Image.new('RGB',(390*6,844))
    for i,im in enumerate(ims): sh.paste(im.resize((390,844)),(i*390,0))
    sh.save('s3.jpg',quality=85)
asyncio.run(main())
