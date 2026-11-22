import asyncio,sys,math,time
sys.path.insert(0,'/home/claude/ktest')
from h import *
COUNT='''window.__raf=0;const _r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(f){window.__raf++;return _r(f)};'''
async def idle(pg,label,ms=2000):
    await pg.wait_for_timeout(700)
    cdp=await pg.context.new_cdp_session(pg);await cdp.send('Performance.enable')
    m0={m['name']:m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    a=await pg.evaluate('window.__raf');await pg.wait_for_timeout(ms);b=await pg.evaluate('window.__raf')
    m1={m['name']:m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    print(f'idle {label}: rAF calls in {ms}ms = {b-a}, task time {round((m1["TaskDuration"]-m0["TaskDuration"])*1000,1)}ms')
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        ctx=await newctx(b,390,844);await ctx.add_init_script(COUNT)
        pg=await page(b,ctx=ctx)
        await idle(pg,'table whole')
        await pg.evaluate("__t.settings.diff=1");await drop(pg,1000)
        await idle(pg,'table broken')
        # select a shard by clicking it
        gid=await pg.evaluate('[...__t.groups.keys()][2]');gp=await grab(pg,gid)
        await pg.mouse.click(*gp);await pg.wait_for_timeout(150)
        vis=await pg.evaluate("getComputedStyle(document.getElementById('turnR')).visibility")
        a0=await pg.evaluate(f'__t.groups.get({gid}).a')
        await pg.click('#turnR');await pg.wait_for_timeout(80)
        a1=await pg.evaluate(f'__t.groups.has({gid})?__t.groups.get({gid}).a:null')
        print('turn button visible',vis,'tap delta deg',round(math.degrees(a1-a0),2) if a1 is not None else 'joined')
        await pg.screenshot(path='a_turn_sel.png')
        # hold to repeat
        bb=await pg.eval_on_selector('#turnL','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}')
        await pg.mouse.move(*bb);await pg.mouse.down();await pg.wait_for_timeout(1000);await pg.mouse.up();await pg.wait_for_timeout(400)
        a2=await pg.evaluate(f'__t.groups.has({gid})?__t.groups.get({gid}).a:null')
        if a2 is not None: print('hold delta deg',round(math.degrees(a2-a1),1),'(expect about -15*(1+ (1000-380)/90) = ~-120)')
        await idle(pg,'table broken selected')
        # clamp: drag a group onto the HUD row and release
        gp=await grab(pg,gid)
        if gp:
            await pg.mouse.move(*gp);await pg.mouse.down();await pg.mouse.move(gp[0],820,steps=8);await pg.mouse.up();await pg.wait_for_timeout(300)
            r=await pg.evaluate(f'''(()=>{{const t=__t,g=t.groups.get({gid});if(!g)return 'joined';const b=t.ev('groupBox')(g);return [b.y1,t.BY1(),(b.y1*t.R+t.plateY).toFixed(1),document.getElementById('hud').getBoundingClientRect().top]}})()''')
            print('clamped after drop to HUD (bottom unit, BY1, bottom px, hud top px):',r)
        # a joined big group: solve half, then drag the biggest group down
        await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()];ids.slice(0,ids.length/2|0).forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
        await pg.wait_for_timeout(600)
        big=await pg.evaluate('[...__t.groups.values()].sort((a,b)=>b.pieces.length-a.pieces.length)[0].id')
        gp=await grab(pg,big)
        await pg.mouse.move(*gp);await pg.mouse.down();await pg.mouse.move(gp[0]+120,gp[1]+300,steps=10);await pg.mouse.up();await pg.wait_for_timeout(400)
        r=await pg.evaluate(f'''(()=>{{const t=__t,g=t.groups.get({big});if(!g)return 'gone';const b=t.ev('groupBox')(g);return {{n:g.pieces.length,inside:b.x0>=t.ev('BX0')-1e-6&&b.x1<=t.ev('BX1')+1e-6&&b.y0>=t.BY0()-1e-6&&b.y1<=t.BY1()+1e-6}}}})()''')
        print('big group after drag down-right',r)
        await pg.screenshot(path='a_clamp_big.png')
        # finish and rename with Esc
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400)
        await idle(pg,'table dusting')
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1600)
        name=await pg.evaluate('__t.cur.name')
        await pg.click('#nameBtn');await pg.keyboard.press('Control+A');await pg.keyboard.type('Should Not Stick');await pg.keyboard.press('Escape');await pg.wait_for_timeout(100)
        print('esc rename finish card kept name',await pg.evaluate('__t.cur.name')==name,await pg.inner_text('#nameBtn'))
        await pg.wait_for_timeout(5600)
        await idle(pg,'table done (after gleam)')
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(300)
        await idle(pg,'shelf')
        await pg.click('.item >> nth=0');await pg.wait_for_timeout(200);await pg.click('#dRename');await pg.keyboard.press('Control+A');await pg.keyboard.type('Nope');await pg.keyboard.press('Escape');await pg.wait_for_timeout(100)
        print('esc rename detail kept',await pg.inner_text('#dName'),await pg.evaluate('__t.shelf[0].name')==name)
        await pg.click('#dClose')
        # studio paint: stamp adjust before pressing
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(300)
        await idle(pg,'studio paint')
        await pg.click('[data-tool=stamp]');await pg.click('#pStamps button >> nth=4')
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        n0=await pg.evaluate("__t.ev('PS.strokes.length')")
        await pg.mouse.move(cx-r*.3,cy);await pg.mouse.down();await pg.mouse.move(cx-r*.2,cy-r*.2,steps=4);await pg.mouse.up();await pg.wait_for_timeout(100)
        print('after drop: strokes',await pg.evaluate("__t.ev('PS.strokes.length')")-n0,'pending',await pg.evaluate("__t.ev('JSON.stringify(PS.pend)')"),'press enabled',not await pg.is_disabled('#pPress'))
        await pg.screenshot(path='a_stamp_pending.png')
        # drag it again
        await pg.mouse.move(cx-r*.2,cy-r*.2);await pg.mouse.down();await pg.mouse.move(cx+r*.2,cy+r*.1,steps=5);await pg.mouse.up();await pg.wait_for_timeout(100)
        print('moved pending',await pg.evaluate("__t.ev('JSON.stringify(PS.pend)')"))
        # size and turn sliders
        await pg.fill('#pStSize','40');await pg.fill('#pStRot','70');await pg.wait_for_timeout(100)
        await pg.screenshot(path='a_stamp_adjusted.png')
        await pg.click('#pPress');await pg.wait_for_timeout(100)
        st=await pg.evaluate("__t.ev('JSON.stringify(PS.strokes[PS.strokes.length-1])')")
        print('pressed: strokes',await pg.evaluate("__t.ev('PS.strokes.length')")-n0,st)
        # another stamp, then switch tool commits it
        await pg.mouse.move(cx,cy+r*.5);await pg.mouse.down();await pg.mouse.up();await pg.click('[data-tool=brush]')
        print('tool switch committed',await pg.evaluate("__t.ev('PS.strokes.length')")-n0)
        await pg.click('#pUndo');print('undo removes committed stamp',await pg.evaluate("__t.ev('PS.strokes.length')")-n0)
        await pg.screenshot(path='a_stamp_done.png')
        # photo pan
        await pg.click('[data-mode=photo]');await pg.wait_for_timeout(200)
        await pg.set_input_files('#phFile','/home/claude/ktest/photo.jpg');await pg.wait_for_timeout(500);await pg.click('[data-t=indigo]');await pg.wait_for_timeout(100)
        cx,cy=await pg.eval_on_selector('#phc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}')
        cdp=await pg.context.new_cdp_session(pg);await cdp.send('Performance.enable')
        m0={m['name']:m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        t0=time.time();await pg.mouse.move(cx,cy);await pg.mouse.down()
        for k in range(60): await pg.mouse.move(cx+30*math.sin(k/6),cy+20*math.cos(k/7))
        await pg.mouse.up();t1=time.time()
        m1={m['name']:m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        print('photo pan: 60 moves, task ms',round((m1['TaskDuration']-m0['TaskDuration'])*1000),'px,py',await pg.evaluate("__t.ev('[PH.px.toFixed(3),PH.py.toFixed(3)]')"))
        tm=await pg.evaluate("(()=>{const f=__t.ev('phDraw');const a=performance.now();for(let i=0;i<30;i++)f();return (performance.now()-a)/30})()")
        print('phDraw ms per frame',round(tm,2))
        await pg.screenshot(path='a_photo_pan.png')
        await idle(pg,'studio photo')
        print('errs',pg.errs)
        await b.close()
asyncio.run(main())
