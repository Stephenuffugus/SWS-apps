import asyncio,sys,base64
sys.path.insert(0,'/home/claude/ktest')
from h import *
JS='''(sz)=>{const ev=__t.ev,G=ev('GALLERY');const c=document.createElement('canvas');const cols=6,rows=Math.ceil(G.length/cols);c.width=cols*sz;c.height=rows*sz;const g=c.getContext('2d');g.fillStyle='#18202b';g.fillRect(0,0,c.width,c.height);
 G.forEach((cd,i)=>{const p={id:'card'+i,form:cd[1],art:{kind:'design',design:cd[0],seed:ev('cardSeed')(i)},mends:[]};g.drawImage(ev('renderPiece')(p,sz-10),(i%cols)*sz+5,Math.floor(i/cols)*sz+5)});return c.toDataURL('image/jpeg',.9)}'''
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        d=await pg.evaluate(JS,400);open('art_gallery.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        await b.close()
asyncio.run(main())
