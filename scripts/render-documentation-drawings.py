"""Render coordinated illustrative architectural sheets from shared geometry.
All dimensions describe fictional demo buildings, never permit/working drawings.
Uses the repository's Georgian font and Pillow; no external drawing assets.
"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
S = 2
FONT = ROOT / 'public/fonts/noto-georgian.ttf'
HOUSE = dict(width=12, depth=9, eaves=3.3, ridge=5.4, ceiling=2.9,
             windows=[(1.2, 3.6), (8.4, 10.8)], door=(5.4, 6.6))
SHOP = dict(width=18, depth=10, parapet=4.2, ceiling=3.6,
            windows=[(1, 6.8), (11.2, 17)], door=(8.2, 9.8), plot=(30, 24), origin=(6, 8))

class Sheet:
    def __init__(self, project, title, subtitle):
        self.im = Image.new('RGB', (1600*S, 1200*S), 'white')
        self.d = ImageDraw.Draw(self.im)
        self.project, self.title = project, title
        self.rect((42, 42, 1558, 1158), width=1)
        self.text((75, 84), title, 29)
        self.text((75, 128), subtitle, 17, color='#555555')
        self.text((1520, 84), 'საილუსტრაციო ნახაზი', 19, anchor='ra')
        self.line([(75, 160), (1520, 160)], .7)
        self.rect((1010, 1010, 1520, 1135), width=1.2)
        self.line([(1010, 1053), (1520, 1053)], .6)
        self.line([(1010, 1096), (1520, 1096)], .6)
        self.text((1030, 1021), project, 17)
        self.text((1030, 1063), title, 18)
        self.text((1030, 1107), 'საილუსტრაციო ნახაზი', 15)
        self.text((75, 1065), 'ზომები მოცემულია მილიმეტრებში.', 17, color='#555555')
        self.text((75, 1100), 'ფურცელი განკუთვნილია მხოლოდ დემონსტრაციისთვის.', 16, color='#555555')
    def line(self, pts, width=1, fill='#202020'):
        self.d.line([(round(x*S), round(y*S)) for x,y in pts], fill=fill, width=max(1,round(width*S)))
    def rect(self, box, fill=None, width=1, outline='#202020'):
        self.d.rectangle(tuple(round(v*S) for v in box), fill=fill, outline=outline, width=max(1,round(width*S)))
    def ellipse(self, box, fill=None, width=1, outline='#202020'):
        self.d.ellipse(tuple(round(v*S) for v in box), fill=fill, outline=outline, width=max(1,round(width*S)))
    def arc(self, box, start, end, width=1):
        self.d.arc(tuple(round(v*S) for v in box), start=start, end=end, fill='#202020', width=max(1,round(width*S)))
    def text(self, pos, text, size=18, anchor='la', color='#202020'):
        self.d.text(tuple(round(v*S) for v in pos), text, font=ImageFont.truetype(str(FONT), round(size*S)), fill=color, anchor=anchor)
    def dim_h(self, xs, y, base, labels):
        for x in xs:
            self.line([(x,base),(x,y+10)], .55, '#666666')
            self.line([(x-4,y+5),(x+4,y-5)], 1)
        self.line([(xs[0]-10,y),(xs[-1]+10,y)], .7)
        for i,label in enumerate(labels):
            self.text(((xs[i]+xs[i+1])/2,y-12), str(label), 17, 'ms')
    def dim_v(self, ys, x, base, labels):
        for y in ys:
            self.line([(base,y),(x-10,y)], .55, '#666666')
            self.line([(x-5,y+4),(x+5,y-4)], 1)
        self.line([(x,ys[0]-10),(x,ys[-1]+10)], .7)
        for i,label in enumerate(labels):
            self.text((x-12,(ys[i]+ys[i+1])/2), str(label), 17, 'rm')
    def save(self, service_slug, filename):
        directory = ROOT/'public/projects/documentation'/service_slug
        directory.mkdir(parents=True,exist_ok=True)
        self.im.save(directory/(filename+'.png'), optimize=True)
        self.im.save(directory/(filename+'.webp'), lossless=True, method=6)

def plan_frame(sheet, model, scale, origin):
    ox,oy=origin
    def point(x,y):return (ox+x*scale,oy-y*scale)
    def wall(a,b):sheet.line([point(*a),point(*b)], 10)
    def window(a,b):
        pa,pb=point(*a),point(*b)
        sheet.line([pa,pb], 12, 'white')
        if a[1]==b[1]:
            for d in [-4,0,4]:sheet.line([(pa[0],pa[1]+d),(pb[0],pb[1]+d)], .8)
            for p in [pa,pb]:sheet.line([(p[0],p[1]-6),(p[0],p[1]+6)],1.4)
        else:
            for d in [-4,0,4]:sheet.line([(pa[0]+d,pa[1]),(pb[0]+d,pb[1])], .8)
    def box(x,y,w,h,fill=None,width=.9):
        a=point(x,y+h);b=point(x+w,y);sheet.rect((*a,*b),fill,width)
    def label(x,y,text,size=17):sheet.text(point(x,y),text,size,'mm')
    w,d=model['width'],model['depth']
    wall((0,0),(w,0));wall((w,0),(w,d));wall((w,d),(0,d));wall((0,d),(0,0))
    for start,end in model['windows']:window((start,0),(end,0))
    a,b=model['door'];sheet.line([point(a,0),point(b,0)],14,'white')
    return point,wall,window,box,label

def house_plan():
    sh=Sheet('საცხოვრებელი სახლი','სართულის გეგმა','ერთსართულიანი სახლი · კონტური 12 000 × 9 000')
    sc=65;p,wall,window,box,label=plan_frame(sh,HOUSE,sc,(400,865))
    for x in [4.4,7.6]:wall((x,0),(x,9))
    wall((0,5.8),(12,5.8));wall((4.4,3.4),(7.6,3.4))
    # Interior door gaps and swings follow the section line A–A at y=2.8.
    for x in [4.4,7.6]:
        a,b=p(x,2.1),p(x,3.0);sh.line([a,b],13,'white')
        sh.line([a,(a[0]-sc*.9,a[1])],1)
        sh.arc((a[0]-sc*.9,a[1]-sc*.9,a[0]+sc*.9,a[1]+sc*.9),180,270)
    for x in [3.0,5.5,8.1]:
        a,b=p(x,5.8),p(x+.85,5.8);sh.line([a,b],13,'white');sh.line([a,(a[0],a[1]-sc*.85)],1)
        sh.arc((a[0]-sc*.85,a[1]-sc*.85,a[0]+sc*.85,a[1]+sc*.85),270,360)
    for a,b in HOUSE['windows']:window((a,9),(b,9))
    window((0,3.7),(0,5.1));window((12,3.7),(12,5.1))
    # Front door: 1200 mm, aligned to facade centre.
    a,b=p(5.4,0),p(6.6,0);sh.line([a,(a[0],a[1]-sc*1.2)],1.2)
    sh.arc((a[0]-sc*1.2,a[1]-sc*1.2,a[0]+sc*1.2,a[1]+sc*1.2),270,360)
    # Furniture and sanitary fixtures.
    box(.4,1.1,.85,2.2,'#f5f5f5');box(1.6,1.3,1.15,.7);box(.4,4.65,3.4,.6,'#f5f5f5')
    for x,y in [(8.4,1.0),(.85,6.7),(8.45,6.7)]:
        box(x,y,1.8,2.0,'#f5f5f5');box(x+.1,y+.1,.7,.4);box(x+1,y+.1,.7,.4)
    box(4.7,4.5,.6,1.05,'#f5f5f5');box(5.3,5.1,1.9,.6,'#f5f5f5');box(5.3,3.8,1.7,.65)
    box(4.75,6.3,1.4,.8);box(6.55,6.2,.7,.6)
    a=p(6.85,7.2);sh.ellipse((a[0]-15,a[1]-20,a[0]+15,a[1]+20),width=1)
    label(2.2,3.5,'მისაღები');label(9.8,3.8,'საძინებელი');label(6,1.6,'ჰოლი');label(6,4.8,'სამზარეულო',14)
    label(2.2,8.5,'საძინებელი');label(9.8,8.5,'საძინებელი');label(6,8.3,'სველი წერტილი',14)
    sh.dim_h([p(x,0)[0] for x in [0,4.4,7.6,12]],920,865,[4400,3200,4400]);sh.dim_h([400,1180],970,865,[12000])
    sh.dim_v([p(0,y)[1] for y in [9,5.8,0]],335,400,[3200,5800]);sh.dim_v([p(0,9)[1],865],270,400,[9000])
    y=p(0,2.8)[1]
    for x in range(355,1240,26):sh.line([(x,y),(x+13,y)], .7,'#777777')
    for x in [355,1225]:sh.text((x,y-14),'A',20,'ms');sh.line([(x,y-8),(x,y+12)],2)
    sh.save('residential-documentation','floor-plan')

def opening(sh,x1,x2,z1,z2,X,Y,door=False):
    sh.rect((X(x1),Y(z2),X(x2),Y(z1)),fill='white',width=1.6)
    sh.rect((X(x1)+5,Y(z2)+5,X(x2)-5,Y(z1)-5),width=.7)
    if door:sh.line([(X((x1+x2)/2),Y(z1)),(X((x1+x2)/2),Y(z2))],.7)
    else:sh.line([(X((x1+x2)/2),Y(z1)),(X((x1+x2)/2),Y(z2))],1)

def house_elevation():
    sh=Sheet('საცხოვრებელი სახლი','წინა ფასადი','სართულის გეგმასთან შეთანხმებული სამხრეთი ფასადი')
    X=lambda x:360+x*70;Y=lambda z:820-z*85
    sh.rect((X(0),Y(HOUSE['eaves']),X(12),Y(0)),fill='#fafafa',width=2)
    sh.line([(X(-.35),Y(3.3)),(X(6),Y(5.4)),(X(12.35),Y(3.3))],4)
    sh.line([(X(-.35),Y(3.2)),(X(6),Y(5.25)),(X(12.35),Y(3.2))],1)
    sh.line([(X(0),Y(3.3)),(X(12),Y(3.3))],1.4)
    for x1,x2 in HOUSE['windows']:opening(sh,x1,x2,.9,2.4,X,Y)
    opening(sh,*HOUSE['door'],0,2.4,X,Y,True)
    for i in range(8):sh.line([(X(0),Y(.1+i*.08)),(X(12),Y(.1+i*.08))],.45,'#bbbbbb')
    for z in [0,-.12,-.24]:sh.line([(X(5.1),Y(z)),(X(6.9),Y(z))],1)
    sh.line([(X(-1),Y(0)),(X(13),Y(0))],2)
    sh.dim_h([X(x) for x in [0,1.2,3.6,5.4,6.6,8.4,10.8,12]],915,820,[1200,2400,1800,1200,1800,2400,1200]);sh.dim_h([X(0),X(12)],970,820,[12000])
    sh.dim_v([Y(5.4),Y(3.3),Y(0)],275,X(0),[2100,3300])
    for z in [0,.9,2.4,3.3,5.4]:sh.text((X(12)+70,Y(z)),f'+{z:.2f}' if z else '±0.00',17,'lm')
    sh.save('residential-documentation','front-elevation')

def house_section():
    sh=Sheet('საცხოვრებელი სახლი','ჭრილი A–A','განივი ჭრილი სართულის გეგმაზე მითითებული ხაზის გასწვრივ')
    X=lambda x:360+x*70;Y=lambda z:810-z*85
    sh.rect((X(0),Y(0),X(12),Y(-.25)),fill='#dddddd',width=2)
    for x in [0,4.4,7.6,12]:
        sh.rect((X(x)-7,Y(2.9),X(x)+7,Y(0 if x in [0,12] else 2.15)),fill='#444444',width=1)
        sh.rect((X(x)-22,Y(-.25),X(x)+22,Y(-.65)),fill='#ddd',width=1.5)
        for xx in range(round(X(x)-18),round(X(x)+20),7):sh.line([(xx,Y(-.65)),(xx+15,Y(-.25))],.4,'#777')
    sh.rect((X(0),Y(3.1),X(12),Y(2.9)),fill='#ddd',width=2)
    sh.line([(X(-.35),Y(3.3)),(X(6),Y(5.4)),(X(12.35),Y(3.3))],4)
    sh.line([(X(-.35),Y(3.15)),(X(6),Y(5.2)),(X(12.35),Y(3.15))],1)
    sh.line([(X(0),Y(3.3)),(X(12),Y(3.3))],2)
    for x in [2,4,6,8,10]:sh.line([(X(x),Y(3.3)),(X(6),Y(5.25))],.8)
    sh.line([(X(-.7),Y(-.25)),(X(12.7),Y(-.25))],.7)
    for x in range(round(X(0)),round(X(12)),12):sh.line([(x,Y(-.25)),(x+12,Y(-.4))],.4,'#999')
    for x,t in [(2.2,'მისაღები'),(6,'ჰოლი'),(9.8,'საძინებელი')]:sh.text((X(x),Y(1.2)),t,18,'mm')
    sh.dim_h([X(x) for x in [0,4.4,7.6,12]],925,Y(0),[4400,3200,4400]);sh.dim_h([X(0),X(12)],975,Y(0),[12000])
    sh.dim_v([Y(5.4),Y(3.3),Y(2.9),Y(0)],275,X(0),[2100,400,2900])
    for z in [-.65,0,2.9,3.3,5.4]:sh.text((X(12)+65,Y(z)),f'{z:+.2f}' if z else '±0.00',17,'lm')
    sh.save('residential-documentation','section-aa')

def office_plan():
    sh=Sheet('კომერციული სივრცე','სივრცის გეგმა','ერთსართულიანი შენობა · კონტური 18 000 × 10 000')
    sc=50;p,wall,window,box,label=plan_frame(sh,SHOP,sc,(330,850))
    wall((13,0),(13,10));wall((0,6.8),(18,6.8));wall((5,6.8),(5,10));wall((15.5,6.8),(15.5,10));wall((13,4),(18,4))
    for x in [3.8,6.0,13.3,16.2]:sh.line([p(x,6.8),p(x+.9,6.8)],13,'white')
    sh.line([p(13,2),p(13,3)],13,'white');sh.line([p(13,5),p(13,6)],13,'white')
    for x1,x2 in SHOP['windows']:window((x1,10),(x2,10))
    window((0,2),(0,5.8));window((18,1),(18,3))
    a,b=p(*[SHOP['door'][0],0]),p(SHOP['door'][1],0)
    for x,angle in [(a[0],(270,360)),(b[0],(180,270))]:
        r=.8*sc;sh.line([(x,a[1]),(x,a[1]-r)],1);sh.arc((x-r,a[1]-r,x+r,a[1]+r),*angle)
    for x in [1.2,4.8,8.4]:
        for y in [1.3,4.2]:
            box(x,y,2.2,.85,'#f5f5f5')
            for dx in [.4,1.5]:
                a=p(x+dx,y-.35);sh.ellipse((a[0]-12,a[1]-12,a[0]+12,a[1]+12),width=.7)
    box(6.2,7.45,5.3,1.1,'#f5f5f5')
    for i in range(5):
        for y in [7.1,9.0]:
            a=p(6.7+i,y);sh.ellipse((a[0]-10,a[1]-10,a[0]+10,a[1]+10),width=.7)
    for y in [7.2,8.1,9]:box(.5,y,3.5,.4,'#f5f5f5')
    box(14,1.1,3,.6);box(16,7.6,1.3,.6);box(13.6,8.3,1,.8)
    label(6,3.2,'სამუშაო სივრცე',18);label(9,9.6,'შეხვედრის ოთახი',15)
    label(2.5,9.6,'სათავსო',15);label(15.5,3.1,'მისაღები',15);label(15.5,5.3,'დამხმარე სივრცე',14)
    label(14.2,9.5,'სველი წერტილი',12);label(16.7,9.5,'მინი-სამზარეულო',11)
    sh.dim_h([p(x,0)[0] for x in [0,5,13,18]],915,850,[5000,8000,5000]);sh.dim_h([330,1230],970,850,[18000])
    sh.dim_v([p(0,y)[1] for y in [10,6.8,0]],260,330,[3200,6800]);sh.dim_v([350,850],195,330,[10000])
    sh.save('commercial-documentation','space-plan')

def office_elevation():
    sh=Sheet('კომერციული სივრცე','ქუჩის ფასადი','ერთსართულიანი შენობა · მთავარი შესასვლელი ქუჩის მხრიდან')
    X=lambda x:270+x*55;Y=lambda z:790-z*95
    sh.rect((X(0),Y(4.2),X(18),Y(0)),fill='#fafafa',width=2)
    sh.line([(X(0),Y(3.9)),(X(18),Y(3.9))],1)
    sh.line([(X(0),Y(3.6)),(X(18),Y(3.6))],1)
    for a,b in SHOP['windows']:
        opening(sh,a,b,.35,3.2,X,Y)
        for i in range(1,4):
            x=a+(b-a)*i/4;sh.line([(X(x),Y(.35)),(X(x),Y(3.2))],.9)
    opening(sh,*SHOP['door'],0,3.2,X,Y,True)
    sh.line([(X(-.3),Y(0)),(X(18.3),Y(0))],2)
    sh.line([(X(7.5),Y(3.45)),(X(10.5),Y(3.45))],4)
    sh.dim_h([X(x) for x in [0,1,6.8,8.2,9.8,11.2,17,18]],900,790,[1000,5800,1400,1600,1400,5800,1000]);sh.dim_h([X(0),X(18)],965,790,[18000])
    sh.dim_v([Y(4.2),Y(3.2),Y(0)],190,X(0),[1000,3200])
    for z in [0,3.2,3.6,4.2]:sh.text((X(18)+65,Y(z)),f'+{z:.2f}' if z else '±0.00',17,'lm')
    sh.save('commercial-documentation','street-elevation')

def site_plan():
    sh=Sheet('კომერციული სივრცე','ნაკვეთზე განთავსება','პირობითი ნაკვეთი 30 000 × 24 000 · შენობა 18 000 × 10 000')
    sc=25;ox,oy=410,900
    p=lambda x,y:(ox+x*sc,oy-y*sc)
    def box(x,y,w,h,fill=None,width=1):sh.rect((*p(x,y+h),*p(x+w,y)),fill,width)
    box(0,0,30,24,width=2)
    box(0,-2.6,30,2.6,'#eeeeee',.6)
    sh.text(p(15,-1.3),'ქუჩა',20,'mm')
    box(1,1,28,6.1,'#f8f8f8',.6)
    for start in [1.5,18.1]:
        for i in range(4):
            x=start+i*2.6;box(x,1.5,2.6,5,width=.6);box(x+.4,2.1,1.8,3.5,width=.6)
            box(x+.55,4.5,1.5,.7,width=.5)
    box(14.2,0,1.6,8,'#eeeeee',.6)
    bx,by=SHOP['origin'];box(bx,by,18,10,'#eeeeee',3)
    box(bx+.25,by+.25,17.5,9.5,width=1)
    sh.text(p(15,13),'ერთსართულიანი შენობა',20,'mm')
    sh.text(p(15,11.8),'18 000 × 10 000',18,'mm')
    sh.line([p(bx+SHOP['door'][0],by),p(bx+SHOP['door'][1],by)],7,'white')
    sh.line([p(15,7.8),p(15,6.4)],1.2)
    sh.line([p(14.7,7.3),p(15,7.8),p(15.3,7.3)],1.2)
    for x,y in [(2.6,12),(2.6,19.5),(27.4,12),(27.4,19.5),(8,21),(22,21)]:
        cx,cy=p(x,y);sh.ellipse((cx-26,cy-26,cx+26,cy+26),width=.7)
        sh.line([(cx-17,cy),(cx+17,cy)],.5);sh.line([(cx,cy-17),(cx,cy+17)],.5)
    sh.dim_h([p(x,0)[0] for x in [0,6,24,30]],985,900,[6000,18000,6000])
    sh.dim_h([p(x,24)[0] for x in [0,30]],235,p(0,24)[1],[30000])
    sh.dim_v([p(0,y)[1] for y in [24,18,8,0]],345,410,[6000,10000,8000])
    sh.dim_v([p(0,24)[1],900],280,410,[24000])
    sh.line([(1315,400),(1315,280)],2);sh.line([(1302,305),(1315,280),(1328,305)],2)
    sh.text((1315,245),'ჩრდილოეთი',16,'mm')
    sh.save('commercial-documentation','site-plan')

if __name__=='__main__':
    house_plan();house_elevation();house_section();office_plan();office_elevation();site_plan()
    print('Rendered six coordinated 3200 × 2400 architectural sheets.')
