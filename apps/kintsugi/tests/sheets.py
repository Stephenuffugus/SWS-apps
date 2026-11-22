import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from kt import *
from PIL import Image,ImageDraw
def sheet(files,out,cols=5,w=300,labels=None):
    ims=[Image.open(f) for f in files];hh=[int(im.height*w/im.width) for im in ims];rows=math.ceil(len(ims)/cols);rh=max(hh)+22
    sh=Image.new('RGB',(cols*(w+8)+8,rows*rh+8),(34,34,38));d=ImageDraw.Draw(sh)
    for i,im in enumerate(ims):
        x=8+(i%cols)*(w+8);y=8+(i//cols)*rh;sh.paste(im.resize((w,hh[i])),(x,y));d.text((x+2,y+hh[i]+3),(labels[i] if labels else files[i]),fill=(220,220,220))
    sh.save(out,quality=86)
async def table(b,W=390,H=844,pre='T'):
    pg=await page(b,W,H);fs=[]
    async def shot(n):
        f=f'{pre}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
    await shot('whole')
    cx,cy=await pg.evaluate('[__t.W/2+__t.R*.2,__t.plateY]');await pg.mouse.move(cx,cy);await pg.mouse.down();await pg.wait_for_timeout(1000);await shot('lifting');await pg.mouse.up()
    await pg.wait_for_timeout(180);await shot('shatter');await pg.wait_for_timeout(1200);await shot('broken')
    gid=await pg.evaluate('[...__t.groups.keys()][1]');gp=await grab(pg,gid)
    if gp: await pg.mouse.click(*gp);await pg.wait_for_timeout(100);await shot('selected')
    for i in range(4): await mouse_join(pg)
    await pg.click('#hintBtn');await pg.wait_for_timeout(500);await shot('joins+hint')
    await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400);await shot('lacquer')
    segs=await pg.evaluate('__t.seams.map(s=>s.pts.map(p=>[__t.W/2+p.x*__t.R,__t.plateY+p.y*__t.R]))')
    for sgm in segs[:len(segs)//2]:
        await pg.mouse.move(*sgm[0]);await pg.mouse.down()
        for q in sgm[1:]: await pg.mouse.move(*q)
        await pg.mouse.up()
    await shot('dusting')
    await pg.click('#dustAllBtn');await pg.wait_for_timeout(300);await shot('dust rest');await pg.wait_for_timeout(1600);await shot('done')
    await pg.click('#nameBtn');await pg.keyboard.press('Control+A');await pg.keyboard.type('Blue Evening');await pg.keyboard.press('Enter');await pg.wait_for_timeout(100);await shot('renamed')
    await pg.click('#keepBtn');await pg.wait_for_timeout(500);await shot('picture');await pg.click('#closeSheet')
    await pg.click('#againBtn');await pg.click('#diffBtn');await pg.click('.metalBtn >> nth=0');await pg.wait_for_timeout(200);await shot('again gentle silver')
    await drop(pg,1400);await shot('gentle broken')
    await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800);await shot('twice mended')
    await pg.click('#newBtn');await pg.click('#diffBtn');await pg.wait_for_timeout(100);await drop(pg,1500);await shot('master broken')
    print(pre,'table errs',pg.errs);return fs
async def studio(b,W=390,H=844,pre='S'):
    pg=await page(b,W,H);fs=[]
    async def shot(n):
        f=f'{pre}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
    await pg.click('[data-tab=studio]');await pg.click('[data-mode=pick]');await pg.wait_for_timeout(1200);await shot('pick')
    await pg.click('[data-mode=paint]');await pg.wait_for_timeout(200);await shot('paint blank')
    async def bx():
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        return await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
    await pg.click('#pBase');await pg.click('#pSym');await pg.click('#pSym');await pg.click('#pSym');await pg.click('#pSym')
    cx,cy,r=await bx()
    for k in range(3):
        await pg.mouse.move(cx+r*.15,cy-r*(.2+k*.2));await pg.mouse.down()
        for q in range(14): await pg.mouse.move(cx+r*(.15+q*.02),cy-r*(.2+k*.2)-q*3);await pg.wait_for_timeout(12)
        await pg.mouse.up()
    await pg.click('#pSym');await pg.click('#pWheel');await pg.click('#pPal button >> nth=3');cx,cy,r=await bx()
    await pg.mouse.move(cx+r*.9,cy);await pg.mouse.down();await pg.wait_for_timeout(1900);await pg.mouse.up()
    await pg.mouse.move(cx+r*.25,cy);await pg.mouse.down();await pg.wait_for_timeout(700);await shot('wheel spinning');await pg.mouse.up();await pg.click('#pWheel')
    await pg.click('[data-tool=stamp]');await pg.click('#pPal button >> nth=1');cx,cy,r=await bx()
    for i,(dx,dy) in enumerate([(-.5,.1),(.0,.5),(.5,.1),(-.05,-.05)]):
        await pg.click(f'#pStamps button >> nth={[0,1,5,6][i]}');cx,cy,r=await bx()
        await pg.mouse.move(cx,cy);await pg.mouse.down();await pg.mouse.move(cx+dx*r,cy+dy*r,steps=4)
        if i==3: await shot('stamp preview')
        await pg.mouse.up()
    await shot('stamps')
    await pg.click('[data-tool=dots]');cx,cy,r=await bx()
    await pg.mouse.move(cx-r*.3,cy+r*.5);await pg.mouse.down();await pg.mouse.move(cx-r*.7,cy+r*.75,steps=3);await pg.mouse.up();await shot('splatter')
    await pg.click('#pDone');await pg.wait_for_timeout(300);await shot('painted on table')
    await drop(pg,800);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800);await shot('painted mended')
    await pg.click('[data-tab=studio]');await pg.click('[data-mode=photo]');await pg.wait_for_timeout(200);await shot('photo empty')
    await pg.set_input_files('#phFile','/home/claude/ktest/photo.jpg');await pg.wait_for_timeout(400);await pg.click('[data-t=indigo]');await pg.wait_for_timeout(100);await shot('photo indigo')
    print(pre,'studio errs',pg.errs);return fs
async def shelf(b,W=390,H=844,pre='H'):
    pg=await page(b,W,H);fs=[]
    async def shot(n):
        f=f'{pre}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
    await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(200);await shot('empty')
    for i in [0,3,5,9,10,12,13]:
        await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({i}))');await pg.evaluate("__t.setScreen('table')")
        await drop(pg,400);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1200);await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(100)
    await pg.click('#dailyCard') if await pg.is_visible('#dailyCard') else None
    await pg.click('[data-tab=table]');await pg.evaluate("__t.ev('openDaily()')");await drop(pg,400);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1200);await pg.evaluate('__t.finishDust()')
    await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(600);await shot('shelf')
    await pg.fill('#sealIn','sw');await pg.click('#sealSave');await pg.evaluate("document.getElementById('shelf').scrollTop=9999");await pg.wait_for_timeout(100);await shot('seal')
    await pg.evaluate("document.getElementById('shelf').scrollTop=0")
    await pg.click('.item >> nth=0');await pg.wait_for_timeout(300);await shot('detail daily')
    await pg.click('#dClose');await pg.click('.item >> nth=2');await pg.wait_for_timeout(300)
    await pg.click('#dRename');await pg.keyboard.press('Control+A');await pg.keyboard.type('Grandmother Bowl');await pg.keyboard.press('Enter');await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(200);await shot('renamed detail')
    await pg.click('#dKeep');await pg.wait_for_timeout(400);await shot('picture with seal');await pg.click('#closeSheet')
    await pg.click('#dRemove');await shot('confirm remove');await pg.click('#cYes');await pg.wait_for_timeout(300);await shot('after remove')
    await pg.click('.item >> nth=0');await pg.click('#dAgain');await pg.wait_for_timeout(300);await shot('reopened on table')
    print(pre,'n',await pg.evaluate('__t.shelf.length'),'shelf errs',pg.errs);return fs
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        which=sys.argv[1] if len(sys.argv)>1 else 'all'
        if which in('all','table'):
            fs=await table(b);sheet(fs,'sheet-table.jpg',labels=[f.split('_',2)[2][:-4] for f in fs])
        if which in('all','studio'):
            fs=await studio(b);sheet(fs,'sheet-studio.jpg',labels=[f.split('_',2)[2][:-4] for f in fs])
        if which in('all','shelf'):
            fs=await shelf(b);sheet(fs,'sheet-shelf.jpg',labels=[f.split('_',2)[2][:-4] for f in fs])
        await b.close()
asyncio.run(main())
