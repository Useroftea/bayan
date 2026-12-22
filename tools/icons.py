#!/usr/bin/env python3
"""Draws the install icons from the same star as assets/icon.svg."""
import math
from PIL import Image,ImageDraw
def star(size,scale):
    k=4;n=size*k;im=Image.new('RGB',(n,n),'#0d2352');d=ImageDraw.Draw(im);c=n/2;R=n*scale
    d.polygon([(c+r*math.sin(math.radians(i*15)),c-r*math.cos(math.radians(i*15))) for i in range(24) for r in [R if i%2==0 else R*.68]],fill='#ffc247')
    r=R*.29;d.ellipse((c-r,c-r,c+r,c+r),fill='#45dccd');return im.resize((size,size),Image.LANCZOS)
for name,size,scale in (('icon-192',192,.44),('icon-512',512,.44),('icon-mask',512,.33),('icon-apple',180,.38)):star(size,scale).save(f'assets/{name}.png')
