import asyncio,sys,json
sys.path.insert(0,'/home/claude/ktest')
from h import *
POLYS='JSON.stringify(__t.shards.filter(Boolean).map(p=>[p.id,p.poly.map(v=>[+v.x.toFixed(6),+v.y.toFixed(6)])]))'
REFUSE='''Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('no'))},configurable:true});document.execCommand=()=>false;'''
async def mend_and_copy(b,card=None,paint=False,master=False):
    ctx=await newctx(b,390,844);await ctx.grant_permissions(['clipboard-read','clipboard-write'])
    A=await page(b,ctx=ctx)
    if paint:
        await A.click('[data-tab=studio]');await A.click('[data-mode=paint]');await A.wait_for_timeout(200)
        await A.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await A.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await A.evaluate("document.getElementById('pSym').click();document.getElementById('pSym').click()")
        await A.mouse.move(cx-r*.5,cy);await A.mouse.down()
        for q in range(20): await A.mouse.move(cx-r*.5+q*r*.04,cy-q*4);await A.wait_for_timeout(8)
        await A.mouse.up();await A.click('[data-tool=dots]');await A.mouse.move(cx+r*.2,cy+r*.3);await A.mouse.down();await A.mouse.move(cx+r*.6,cy+r*.5,steps=3);await A.mouse.up()
        await A.click('[data-tool=stamp]');await A.mouse.move(cx,cy-r*.4);await A.mouse.down();await A.mouse.up();await A.click('#pPress')
        await A.click('#pDone');await A.wait_for_timeout(300)
    else:
        await A.evaluate(f'__t.loadPiece(__t.newPieceFromCard({card}))')
    if master: await A.click('#diffBtn');await A.click('#diffBtn')
    await drop(A,1100)
    polys=await A.evaluate(POLYS)
    await A.evaluate(SOLVE);await A.wait_for_timeout(1300);await A.click('#dustAllBtn');await A.wait_for_timeout(1800)
    await A.click('#codeBtn');await A.wait_for_timeout(400)
    toast=await A.inner_text('#toast');code=await A.evaluate('navigator.clipboard.readText()')
    await A.screenshot(path='B5_A_copied.png')
    return A,polys,code,toast
async def use_code(b,code,ms):
    ctx=await newctx(b,390,844);B=await page(b,ctx=ctx)
    await B.click('[data-tab=studio]');await B.click('[data-mode=code]');await B.wait_for_timeout(100)
    await B.click('#codeIn');await B.fill('#codeIn',code);await B.screenshot(path='B5_B_paste.png');await B.click('#codeGo');await B.wait_for_timeout(300)
    await B.screenshot(path='B5_B_table.png');hint=await B.inner_text('#hint')
    await drop(B,ms)
    return B,await B.evaluate(POLYS),hint
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        for label,kw in [('design',dict(card=5)),('master design',dict(card=10,master=True)),('painted',dict(paint=True))]:
            A,pa,code,toast=await mend_and_copy(b,**kw)
            print(label,'toast:',toast,'| code length',len(code),code[:40]+'...')
            B,pb,hint=await use_code(b,code,250)
            print('  B hint:',hint)
            print('  identical shard outlines:',pa==pb,'shards',len(json.loads(pa)),'diff A/B',await A.evaluate('__t.cur.mends[0].difficulty'),await B.evaluate('__t.mend.diff'))
            await B.screenshot(path=f'B5_B_broken_{label.replace(" ","_")}.png')
            print('  errs',A.errs,B.errs)
            await A.context.close();await B.context.close()
        # refusal path: clipboard refused -> selectable box
        ctx=await newctx(b,390,844);await ctx.add_init_script(REFUSE);A=await page(b,ctx=ctx)
        await drop(A,500);await A.evaluate(SOLVE);await A.wait_for_timeout(1300);await A.click('#dustAllBtn');await A.wait_for_timeout(1800)
        await A.click('#codeBtn');await A.wait_for_timeout(300)
        print('refused: box shown',await A.is_visible('#codeSheet'),'selected',await A.evaluate("(()=>{const o=document.getElementById('codeOut');return o.selectionEnd-o.selectionStart===o.value.length&&o.value.startsWith('KTG1-')})()"))
        await A.screenshot(path='B5_refused_box.png');code=await A.input_value('#codeOut');await A.click('#codeClose')
        # photo piece message
        await A.click('[data-tab=studio]');await A.click('[data-mode=photo]');await A.set_input_files('#phFile','/home/claude/ktest/photo.jpg');await A.wait_for_timeout(400);await A.click('#phDone')
        await drop(A,400);await A.evaluate(SOLVE);await A.wait_for_timeout(1300);await A.click('#dustAllBtn');await A.wait_for_timeout(1800);await A.click('#codeBtn');await A.wait_for_timeout(100)
        print('photo:',await A.inner_text('#toast'))
        # bad codes
        await A.click('[data-tab=studio]');await A.click('[data-mode=code]')
        import base64
        bodyj=json.loads(base64.urlsafe_b64decode(code.split('-')[1]+'=='))
        def mk(o):
            import hashlib
            s=base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
            return s
        cases={'empty':'','junk':'hello there','damaged':code[:30]+('A' if code[30]!='A' else 'B')+code[31:],'truncated':code[:-9],'newer':'KTG2-'+code[5:],
               'evil json (bad checksum)':'KTG1-'+mk({"v":1,"f":"round","n":"x","a":["d",0,1],"x":[1,0,0,10,1],"__proto__":{"polluted":1}})+'-zzzz'}
        for k,v in cases.items():
            await A.fill('#codeIn',v);await A.click('#codeGo');await A.wait_for_timeout(80)
            print(f'  {k}: "{await A.inner_text("#codeErr")}" still studio:',await A.evaluate('__t.ev("screen")')=='studio')
        # a well-formed checksum but hostile fields: compute checksum in page
        hostile=[{"v":1,"f":"round","n":"<img src=x onerror=alert(1)>"*3,"a":["d",999,1],"x":[1,0,0,10,1]},
                 {"v":1,"f":"zzz","n":"x","a":["d",0,1],"x":[1,0,0,10,1]},
                 {"v":1,"f":"round","n":"ok\u0007name","a":["p",0,[["b",0,0,0,0,[1,2]]]],"x":[1,0,0,10,1]},
                 {"v":1,"f":"round","n":"big","a":["d",3,5],"x":[1e12,99999,-99999,500,9]}]
        for o in hostile:
            c=await A.evaluate('(o)=>{const b=__t.ev("b64e")(JSON.stringify(o));return "KTG1-"+b+"-"+__t.ev("codeSum")(b)}',o)
            await A.fill('#codeIn',c);await A.click('#codeGo');await A.wait_for_timeout(80)
            sc=await A.evaluate('__t.ev("screen")')
            print('  hostile',o['a'][0],o['f'],'->',repr(await A.inner_text('#codeErr')) if sc=='studio' else ('accepted, clamped code '+json.dumps(await A.evaluate('__t.cur.code'))+' name '+await A.evaluate('__t.cur.name')))
            if sc!='studio': await A.click('[data-tab=studio]')
        await A.screenshot(path='B5_bad_code.png')
        print('errs',A.errs)
        sheet(['B5_A_copied.png','B5_B_paste.png','B5_B_table.png','B5_B_broken_painted.png','B5_refused_box.png','B5_bad_code.png'],'b5.jpg',cols=6,w=240)
        await b.close()
asyncio.run(main())
