import asyncio,sys,base64
sys.path.insert(0,'/home/claude/ktest')
from h import *
JS='''()=>{const t=__t,ev=t.ev;const out={};
 const pieces=[[14,'square'],[15,'round'],[16,'bowl'],[14,'hexagon'],[15,'platter'],[0,'hexagon']];
 const c=document.createElement('canvas');c.width=1800;c.height=620;const g=c.getContext('2d');g.fillStyle='#18202b';g.fillRect(0,0,1800,620);
 pieces.forEach((pc,i)=>{const p={id:'x'+i,form:pc[1],art:{kind:'design',design:pc[0],seed:1009+i*77},mends:[]};const im=ev('renderPiece')(p,290);g.drawImage(im,i*300,0)});
 // stamps 8..11 and a couple of old ones, big
 const S=ev('STAMPS'),I=ev('INKS'),B=ev('BASES');
 [8,9,10,11,1,4].forEach((k,i)=>{g.save();g.fillStyle='#ece5d3';g.beginPath();g.arc(150+i*300,460,140,0,6.283);g.fill();g.setTransform(110,0,0,110,150+i*300,460);S[k].draw(g,I[[0,3,1,2,6,0][i]].c,'#ece5d3');g.restore()});
 out.a=c.toDataURL('image/png');
 const c2=document.createElement('canvas');c2.width=1800;c2.height=330;const h=c2.getContext('2d');h.fillStyle='#18202b';h.fillRect(0,0,1800,330);
 [8,9].forEach((b,i)=>{const p={id:'b'+i,form:i?'hexagon':'platter',art:{kind:'paint',base:b,strokes:[{t:'m',c:5,y:0,k:9,p:[.2,.1,.3,.3]},{t:'m',c:4,y:3,k:11,p:[.5,0,0,.18]}]},mends:[]};h.drawImage(ev('renderPiece')(p,300),i*310,10)});
 const small=document.createElement('canvas');
 [8,9,10,11].forEach((k,i)=>{h.save();h.setTransform(1,0,0,1,0,0);h.fillStyle='#ece5d3';h.beginPath();h.arc(700+i*90,60,37,0,6.283);h.fill();h.setTransform(30,0,0,30,700+i*90,60);S[k].draw(h,I[0].c,'#ece5d3');h.restore()});
 out.b=c2.toDataURL('image/png');return out}'''
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        o=await pg.evaluate(JS)
        for k,v in o.items(): open(f'art_{k}.png','wb').write(base64.b64decode(v.split(',')[1]))
        print(pg.errs);await b.close()
asyncio.run(main())
