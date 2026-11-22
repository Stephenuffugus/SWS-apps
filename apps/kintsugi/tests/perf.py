import asyncio,sys,json,statistics
sys.path.insert(0,'/home/claude/ktest')
from h import *
OLDSRC=sys.argv[2] if len(sys.argv)>2 else '/home/claude/ktest/v1.0.html'
MEAS='''([n,pre])=>{const t=__t,dt=t.ev('drawTable'),ctx=t.ev('ctx');const f=pre?t.ev('(function(){'+pre+'})'):null;const out=[];for(let i=0;i<n;i++){if(f)f();const a=performance.now();dt(a+i*16);ctx.getImageData(0,0,1,1);out.push(performance.now()-a)}return out}'''
NEW=False
async def run(b,url,w,h):
    pg=await page(b,w,h,url=url)
    await pg.evaluate("__t.settings.diff=2;__t.loadPiece(__t.newPieceFromCard(3))")
    await pg.evaluate("(()=>{__t.ev('doBreak')(0.1,0.1,1)})()");await pg.wait_for_timeout(1500)
    n=await pg.evaluate('__t.shards.filter(Boolean).length')
    res={}
    # select a group so the ring handle draws
    await pg.evaluate("__t.ev('selected=[...groups.keys()][0]')")
    res['broken']=await pg.evaluate(MEAS,[80,''])
    isnew=await pg.evaluate("__t.ev('typeof still')!=='undefined'")
    if isnew:
        res['b_drag1']=await pg.evaluate(MEAS,[80,"var g=groups.get(selected);drag={mode:'move',g:g,id:9,lx:0,ly:0};g.x+=0.002"])
        await pg.evaluate("__t.ev('drag=null')")
        res['b_allmove']=await pg.evaluate(MEAS,[80,"still.key='x'+Math.random()"])
    # half joined
    await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()];ids.slice(0,ids.length/2|0).forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
    await pg.wait_for_timeout(1200)
    res['half']=await pg.evaluate(MEAS,[80,''])
    await pg.evaluate(SOLVE);await pg.wait_for_timeout(1500)
    await pg.evaluate("__t.seams.forEach((s,i)=>{for(let k=0;k<s.cov.length;k++)s.cov[k]=((i+k)%3)/2.5})")
    if await pg.evaluate("!!__t.ev('typeof dustDirty!==\"undefined\"')"): await pg.evaluate("__t.ev('dustDirty=true')")
    res['dusting']=await pg.evaluate(MEAS,[80,''])
    if isnew: res['d_rubbing']=await pg.evaluate(MEAS,[80,"metalL.dirty=true"])
    await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(1200)
    res['done']=await pg.evaluate(MEAS,[80,''])
    out={k:(round(statistics.median(v[5:]),2),round(statistics.mean(v[5:]),2),round(max(v[5:]),2)) for k,v in res.items()}
    print(url.split('/')[-1],w,h,'shards',n,out,pg.errs)
    await pg.close()
async def main():
    which=sys.argv[1] if len(sys.argv)>1 else 'both'
    if which in('both','old'): build(OLDSRC,'/home/claude/ktest/v10t.html')
    if which in('both','new'): build()
    async with async_playwright() as p:
        b=await launch(p)
        for (w,h) in [(390,844),(360,640)]:
            if which in('both','old'): await run(b,'/home/claude/ktest/v10t.html',w,h)
            if which in('both','new'): await run(b,OUT,w,h)
        await b.close()
asyncio.run(main())
