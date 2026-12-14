from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1700,'height':1200},device_scale_factor=2)
    pg.goto('file:///home/claude/mfm/tools/covers/index.html'); pg.wait_for_timeout(1500)
    pg.locator('#book').screenshot(path='/tmp/cv/book.png'); pg.locator('#pack').screenshot(path='/tmp/cv/pack.png')
    b.close()
