import asyncio,sys,base64
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,800,400)
        url=await pg.evaluate('''(()=>{const c=document.createElement('canvas');c.width=800;c.height=400;const g=c.getContext('2d');const S=__t.ev('STAMPS');
          S.forEach((m,i)=>{g.setTransform(1,0,0,1,0,0);g.fillStyle='#ece5d3';g.fillRect((i%4)*200,Math.floor(i/4)*200,198,198);g.setTransform(85,0,0,85,(i%4)*200+100,Math.floor(i/4)*200+100);m.draw(g,'#22457f','#ece5d3')});return c.toDataURL()})()''')
        open('stamps.png','wb').write(base64.b64decode(url.split(',')[1]));await b.close()
asyncio.run(main())
