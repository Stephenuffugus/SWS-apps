import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from h import *
from PIL import Image
SRC=sys.argv[1];PRE=sys.argv[2]
async def main():
    out=f'/home/claude/ktest/{PRE}_t.html';build(SRC,out)
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,390,844,url=out)
        await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(9))')
        await pg.evaluate("__t.ev(\"(function(){var fr={seed:4242,ix:.1,iy:.05,n:9};mend={frac:fr,diff:1,metal:0,style:0,hints:0,ms:0,daily:null};setupBreak(fr);phase='broken';updateHud();scatter(fr,.3);updateHud()})\")()")
        await pg.wait_for_timeout(1500)
        gid=await pg.evaluate('[...__t.groups.values()].sort((a,b)=>__t.shards[b.pieces[0]].area-__t.shards[a.pieces[0]].area)[0].id')
        crops=[]
        for k,a in enumerate([0,1.571,3.1416]):
            await pg.evaluate(f'''(()=>{{const t=__t,g=t.groups.get({gid});g.a={a};const c=Math.cos(g.a),s=Math.sin(g.a);g.x=0-(c*g.cx-s*g.cy);g.y=0-(s*g.cx+c*g.cy);
              t.order.splice(t.order.indexOf({gid}),1);t.order.push({gid});t.ev('kick()')}})()''')
            await pg.wait_for_timeout(150)
            cx,cy=await pg.evaluate('[__t.W/2,__t.plateY]')
            await pg.screenshot(path=f'{PRE}_rot{k}.png',clip={'x':cx-110,'y':cy-110,'width':220,'height':220})
            crops.append(Image.open(f'{PRE}_rot{k}.png'))
        sh=Image.new('RGB',(3*440+16,440),(30,30,34))
        for k,c in enumerate(crops): sh.paste(c.resize((440,440)),(k*448,0))
        sh.save(f'{PRE}_rot.png');print(pg.errs);await b.close()
asyncio.run(main())
