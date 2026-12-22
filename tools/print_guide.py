"""Prints /tmp/guide.html (made by guide_pdf.mjs) to guide.pdf."""
import asyncio
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page();await g.goto('file:///tmp/guide.html');await g.evaluate('document.fonts.ready')
        await g.pdf(path='guide.pdf',prefer_css_page_size=True,print_background=True,display_header_footer=True,header_template='<i></i>',footer_template='<div style="font:8pt sans-serif;color:#465f8c;width:100%;text-align:center"><span class="pageNumber"></span></div>');await b.close()
asyncio.run(m())
