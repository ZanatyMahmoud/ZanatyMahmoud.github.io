"""Render the bilingual share card. Requires Pillow with RAQM and Noto fonts (OFL-1.1)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
S=2
im=Image.new('RGB',(1200*S,630*S),'#161918');d=ImageDraw.Draw(im)
def font(name,size):return ImageFont.truetype('/usr/share/fonts/truetype/noto/'+name+'.ttf',size*S)
def text(x,y,value,size,color='#f4f2ec',arabic=False,bold=False,anchor='lt'):
 f=font(('NotoSansArabic' if arabic else 'NotoSans')+('-Bold' if bold else '-Regular'),size)
 d.text((x*S,y*S),value,font=f,fill=color,anchor=anchor,direction='rtl' if arabic else 'ltr',language='ar' if arabic else 'en')
d.rectangle((32*S,32*S,1168*S,598*S),outline='#3b413b',width=2)
d.rectangle((1094*S,78*S,1100*S,460*S),fill='#d7bd85')
text(88,86,'MZ',52,'#d7bd85',bold=True)
text(1050,100,'المحاسبة والمالية',23,'#d7bd85',arabic=True,anchor='rt')
text(1050,203,'محمود أحمد الزناتي',64,arabic=True,bold=True,anchor='rt')
text(1050,310,'محاسب، المحاسبة المالية',31,'#d7bd85',arabic=True,anchor='rt')
text(1050,388,'Mahmoud Ahmed El Zanaty',32,anchor='rt')
text(1050,437,'Accountant | Financial Accounting',23,'#b8beb8',anchor='rt')
d.line((88*S,513*S,1100*S,513*S),fill='#3b413b',width=2)
text(88,540,'zanatymahmoud.github.io',22,'#b8beb8')
text(1100,533,'الرياض، السعودية',22,'#b8beb8',arabic=True,anchor='rt')
(ROOT/'assets').mkdir(exist_ok=True)
im.resize((1200,630),Image.Resampling.LANCZOS).save(ROOT/'assets/og-preview.png',optimize=True)
print('Rendered 1200x630 PNG')
