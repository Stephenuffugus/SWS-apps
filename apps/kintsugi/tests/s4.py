import asyncio,sys,base64
sys.path.insert(0,'/home/claude/ktest')
from kt import *
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,1200,900)
        url=await pg.evaluate('''(()=>{const c=document.createElement('canvas');c.width=1200;c.height=1200;const g=c.getContext('2d');g.fillStyle='#18202b';g.fillRect(0,0,1200,1200);
          const G=__t.ev('GALLERY');G.forEach((cd,i)=>{const p=__t.newPieceFromCard(i);const im=__t.ev('renderPiece')(p,290);g.drawImage(im,(i%4)*300+5,Math.floor(i/4)*300+5,290,290)});return c.toDataURL()})()''')
        open('designs.png','wb').write(base64.b64decode(url.split(',')[1]))
        await b.close()
asyncio.run(main())
