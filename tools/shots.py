"""Pictures for the PDF guide. Needs a local server on 8099 and playwright."""
import asyncio,json,sys
from playwright.async_api import async_playwright
ST=json.load(open(sys.argv[1]));O='docs/shots/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        s=ST['origins'][0]['localStorage'];S={x['name']:x['value'] for x in s};a=json.loads(S['bayan-app']);a['s'].update({'theme':'day','motion':False,'name':'Amina','auto':False})
        import datetime
        for i in range(0,9):a['log'][(datetime.date.today()-datetime.timedelta(days=i)).isoformat()]=20+i*7%30
        for i in range(260):a['cards']['v%d'%i]={'d':99999,'i':20,'e':2.4,'r':4,'l':0}
        a['steps'].update({f'u{n}.{k}':1 for n in range(1,18) for k in('lesson','quran','hadith','terms','imam','speak','drill','test','majlis')});a['steps']['sweep']=1;a['drill']={'case':[31,40],'verb':[38,42],'type':[40,41]};a['today']={'d':'','ids':[]}
        S['bayan-app']=json.dumps(a)
        c=await b.new_context(viewport={'width':1180,'height':760},device_scale_factor=1.6);await c.add_init_script(f"if(!sessionStorage.x){{sessionStorage.x=1;const s={json.dumps(S)};for(const k in s)localStorage.setItem(k,s[k])}}");g=await c.new_page();await g.goto('http://localhost:8099/#today');await g.wait_for_timeout(1500)
        for r,n in(('today','today'),('words','words'),('quran/112','quran'),('hadith/n:7','hadith'),('learn/lessons/n4','learn'),('speak/0','speak'),('library/imams','library'),('me/road','me'),('words/theme/food','theme'),('feedback','feedback')):
            await g.evaluate(f"location.hash='{r}'");await g.wait_for_timeout(900)
            if n=='quran':await g.click('.w >> nth=3');await g.wait_for_timeout(900)
            await g.screenshot(path=O+n+'.jpg',type='jpeg',quality=82)
        c=await b.new_context(viewport={'width':390,'height':800},device_scale_factor=2);await c.add_init_script(f"const s={json.dumps(S)};for(const k in s)localStorage.setItem(k,s[k])");g=await c.new_page();await g.goto('http://localhost:8099/#today');await g.wait_for_timeout(1300);await g.screenshot(path=O+'phone1.jpg',type='jpeg',quality=82);await g.evaluate("location.hash='words/theme/food/match'");await g.wait_for_timeout(900);await g.screenshot(path=O+'phone2.jpg',type='jpeg',quality=82);await g.evaluate("location.hash='hadith'");await g.wait_for_timeout(900);await g.screenshot(path=O+'phone3.jpg',type='jpeg',quality=82);await b.close()
asyncio.run(main())
