import asyncio,sys
from playwright.async_api import async_playwright
src=open('/home/claude/kintsugi/index.html').read()
hook="window.__t={get groups(){return groups},get state(){return state},trySnap:trySnap,get pieces(){return pieces},get chips(){return chips},get seams(){return seams},setGlaze:function(g){glaze=g;newPlate(false)}};\n})();"
assert "requestAnimationFrame(frame);\n})();" in src
open('t.html','w').write(src.replace("requestAnimationFrame(frame);\n})();","requestAnimationFrame(frame);\n"+hook))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':800},device_scale_factor=2)
        errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto('file:///home/claude/ktest/t.html');await pg.wait_for_timeout(600)
        for g in range(4):
            await pg.evaluate(f'__t.setGlaze({g})');await pg.wait_for_timeout(150);await pg.screenshot(path=f'g{g}.png',clip={'x':0,'y':150,'width':390,'height':420})
        await pg.evaluate('__t.setGlaze(0)')
        await pg.mouse.move(210,340);await pg.mouse.down();await pg.wait_for_timeout(1000);await pg.screenshot(path='hold.png');await pg.mouse.up()
        await pg.wait_for_timeout(1300);await pg.screenshot(path='broken.png')
        info=await pg.evaluate('({n:__t.groups.size,chips:__t.chips.length,seams:__t.seams.length,state:__t.state})');print(info)
        # drag one piece with the mouse to check selection + handle
        pos=await pg.evaluate('(()=>{const g=[...__t.groups.values()][0];const c=Math.cos(g.a),s=Math.sin(g.a);return [g.x+c*g.cx-s*g.cy,g.y+s*g.cx+c*g.cy]})()')
        await pg.mouse.move(*pos);await pg.mouse.down();await pg.mouse.move(pos[0]+15,pos[1]+10,steps=4);await pg.mouse.up();await pg.wait_for_timeout(200);await pg.screenshot(path='sel.png')
        # solve half
        await pg.evaluate('''(()=>{const ids=[...__t.groups.keys()];let k=0;for(const id of ids){const g=__t.groups.get(id);if(!g)continue;if(k++>ids.length*0.6)break;g.x=195;g.y=330;g.a=0.1;}
          for(let r=0;r<5;r++)for(const id of [...__t.groups.keys()]){const g=__t.groups.get(id);if(g&&Math.abs(g.a-0.1)<1e-9)__t.trySnap(g)}})()''')
        await pg.wait_for_timeout(1200);await pg.screenshot(path='half.png');print(await pg.evaluate('__t.groups.size'))
        await pg.evaluate('''(()=>{for(let r=0;r<8;r++)for(const id of [...__t.groups.keys()]){const g=__t.groups.get(id);if(!g)continue;g.x=195;g.y=330;g.a=0.1;}
          for(let r=0;r<8;r++)for(const id of [...__t.groups.keys()]){const g=__t.groups.get(id);if(g)__t.trySnap(g)}})()''')
        await pg.wait_for_timeout(2600);print(await pg.evaluate('__t.state'),await pg.evaluate('__t.groups.size'));await pg.screenshot(path='done.png')
        await pg.click('#keepBtn');await pg.wait_for_timeout(500);await pg.screenshot(path='keep.png')
        print('errors',errs);await b.close()
asyncio.run(main())
