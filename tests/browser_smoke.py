from pathlib import Path
import re,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text();html=re.sub(r'<link[^>]*>','',html);html=re.sub(r'<script[^>]*>.*?</script>','',html);html=html.replace('</head>','<style>'+(root/'style.css').read_text()+'</style></head>')
js='\n'.join(re.sub(r'^import .*?;\s*','',re.sub(r'\bexport (?=(?:const|function|class)\b)','',(root/f).read_text()),flags=re.M) for f in ['ui.mjs','progress.mjs','counter.mjs','cloud-core.mjs','cloud.mjs','social.mjs','app.mjs'])
js=js.replace("(await import('./cloud-config.mjs')).cloudConfig||cloudConfig","{url:'',key:'',vapidPublicKey:''}")
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':430,'height':932},is_mobile=True,has_touch=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html)
 page.evaluate('''()=>{const store=new Map();const today=new Date().toISOString().slice(0,10);store.set('rep-lab-01',JSON.stringify({workouts:[{day:today,at:new Date().toISOString(),reps:105,mode:'camera',sets:[30,25,25,25],ms:60000}],light:false}));Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}});}''')
 page.add_script_tag(content="(()=>{\n"+js+"\n})();");page.wait_for_timeout(600);print('errors',errors)
 assert page.locator('#today').inner_text()=='105'
 page.locator('#nav [data-nav=statistics]').click();page.wait_for_timeout(350);assert page.locator('#badges .badge').count()==4
 page.locator('#allBadges').click();assert page.locator('#badges .badge').count()==16
 page.locator('#badges .badge').first.click();assert page.locator('#badgeDialog').is_visible();assert 'Behaald op' in page.locator('#badgeDetailStatus').inner_text();page.locator('#closeBadge').click()
 page.locator('#badges').scroll_into_view_if_needed()
 page.locator('#nav [data-nav=preferences]').click();page.locator('#displayName').fill('Test');page.locator('#displayName').blur();page.locator('#motto').fill('Elke rep telt');page.locator('#motto').blur();page.locator('#themeMode').select_option('light');page.locator('[data-color="#82d9f6"]').click();page.locator('#defaultMode').select_option('touch');page.locator('#defaultTarget').fill('8');page.locator('#defaultTarget').blur();page.locator('#nav [data-nav=home]').click();assert page.locator('#homeName').inner_text()=='Hoi Test.';assert page.locator('#homeMotto').inner_text()=='Elke rep telt';assert page.locator('body').evaluate('(e)=>e.classList.contains("light")');page.locator('#nav [data-nav=training]').click();assert page.locator('[data-mode=touch]').get_attribute('aria-pressed')=='true';assert page.locator('#target').input_value()=='8';page.locator('#start').click();page.locator('#countArea').click();page.wait_for_timeout(450);page.locator('#countArea').click();page.locator('#finish').click();assert page.locator('#resultCount').inner_text()=='2';page.locator('#done').click();assert page.locator('#today').inner_text()=='107';page.locator('#openCalendar').click();assert page.locator('.dayreps').filter(has_text='107').count()==1;page.locator('#calendarBack').click();page.locator('#nav [data-nav=statistics]').click();assert page.locator('.history-heading').count()==1;assert page.locator('.historyrow').count()==2
 print('DOM tests passed, errors:',errors);assert not errors
 b.close()
