import sys, numpy as np
from paper import *
from concurrent.futures import ProcessPoolExecutor
OUT = '../site/img/'
INK, PAPER, RED, OCHRE, BLUE, DEEP, LEAF, PINK, LILAC, BRICK, SKY = '#1b2447', '#f7f3ea', '#e8472f', '#f3b233', '#2f6be0', '#1d47b0', '#4f9360', '#f3b3c3', '#b9a3e3', '#b4492f', '#a9d0ee'

def house(name, w, h, gable, wall, trim, cols, rows, door, seed, night=False):
    P = 26; s = Sheet(w + 2*P, h + P + 6, seed); x0, x1, b = P, P + w, h + P + 40; g = {'step': 120, 'neck': 150, 'bell': 140, 'spout': 120, 'flat': 34}[gable]; t = P + g; c = P + w/2
    if gable == 'step':
        n = 4; top = []; sw = (w/2 - 26) / n; sh = g / n
        L = []
        for i in range(n): L += [(x0 + i*sw, t - i*sh), (x0 + i*sw, t - (i+1)*sh), ]
        L = [(x0, b), (x0, t)] + [q for i in range(n) for q in ((x0 + (i+1)*sw if i else x0 + sw, t - i*sh), (x0 + (i+1)*sw, t - (i+1)*sh))]
        poly = L + [(2*c - x, y) for x, y in L[::-1]]
    elif gable == 'neck':
        nw = w*.27; poly = [(x0,b),(x0,t),(x0+w*.1,t-14),(c-nw,t-52),(c-nw,P+34),(c,P),(c+nw,P+34),(c+nw,t-52),(x1-w*.1,t-14),(x1,t),(x1,b)]
    elif gable == 'bell':
        L = [(x0,b),(x0,t)] + [(x0 + (w/2-38)*(1-np.cos(u))/2*1.0, t - (g-22)*(u/np.pi)**1.25) for u in np.linspace(.2, np.pi, 12)] + [(c-30,P)]
        poly = L + [(2*c - x, y) for x, y in L[::-1]]
    elif gable == 'spout': poly = [(x0,b),(x0,t),(c-26,P+14),(c-26,P),(c+26,P),(c+26,P+14),(x1,t),(x1,b)]
    else: poly = [(x0,b),(x0,P),(x1,P),(x1,b)]
    dark = night; W = {False: '#25305c', True: None}[night]
    s.add(poly, wall, amp=2.6, rim=4)
    if gable == 'flat': s.add(rect(x0-12, P+2, w+24, 26), trim, amp=2, rim=2)
    if gable in ('neck', 'spout', 'bell'): s.add(rect(c-32, P-1, 64, 13), trim, amp=1.5, rim=2)
    def win(x, y, ww, hh, r):
        s.add(rect(x-5, y-5, ww+10, hh+10), trim, amp=1.6, rim=1.5, shadow=(1,2,3,.25))
        glass = ('#ffd36b' if r.random() < .62 else '#33407a') if night else ('#2b3768' if r.random() < .75 else '#5b86c9')
        s.add(rect(x, y, ww, hh), glass, amp=1.2, rim=1, shadow=None)
        s.add(rect(x+ww/2-2, y, 4, hh), trim, amp=.6, rim=0, shadow=None); s.add(rect(x, y+hh*.38, ww, 4), trim, amp=.6, rim=0, shadow=None)
    r = np.random.default_rng(seed + 9)
    if g > 100: win(c-17, P+g*.52, 34, 46, r)
    ww = min(48, (w - 40) / cols - 16); gap = (w - cols*ww) / (cols+1); fh = (h - g - 128) / rows
    for j in range(rows):
        for i in range(cols): win(x0 + gap + i*(ww+gap), t + 22 + j*fh, ww, min(74, fh-26), r)
    y = h + P - 98; dx = x0 + gap if cols > 1 else c - 22
    s.add(rect(x0+6, y-16, w-12, 11), trim, amp=1.4, rim=1.5)
    s.add(rect(dx-2, y+4, 50, 130), door, amp=1.6, rim=2); s.add(rect(dx+7, y+13, 32, 20), '#ffd36b' if night else '#cfe2f3', amp=1, rim=1, shadow=None)
    win(dx + 74, y + 10, max(46, x1 - dx - 100), 52, r)
    s.save(OUT + name + ('-n' if night else '') + '.webp')

H = [('h1',250,560,'step',BRICK,PAPER,3,3,LEAF,11),('h2',210,640,'neck',OCHRE,PAPER,2,4,INK,12),('h3',240,520,'bell','#3d5a9e',PAPER,3,3,RED,13),
     ('h4',190,600,'spout',PINK,PAPER,2,4,DEEP,14),('h5',280,500,'flat',LEAF,PAPER,3,3,OCHRE,15),('h6',215,630,'step',RED,PAPER,2,4,INK,16),
     ('h7',230,550,'neck',LILAC,PAPER,3,3,BRICK,17),('h8',200,590,'bell','#f0dfc0','#8c5a3c',2,4,LEAF,18),('h9',255,530,'spout',SKY,PAPER,3,3,RED,19)]

def water(name, color, seed, amp, h, period):
    w = 2600; s = Sheet(w, h, seed); r = np.random.default_rng(seed)
    pts = []; x = -20
    while x < w + 20:
        for u in np.linspace(0, 1, 7, endpoint=False): pts.append((x + period*u, 34 - amp*np.sin(np.pi*u)))
        x += period
    s.add([(-40, h+60)] + [(-40, 34)] + pts + [(w+40, 34), (w+40, h+60)], color, amp=1.6, rim=4.5, shadow=(0,-3,7,.28)); s.save(OUT+name+'.webp', 80)

def boat():
    s = Sheet(420, 300, 5); 
    s.add([(208,24),(214,24),(214,170),(208,170)], '#8c5a3c', amp=.8, rim=0)
    s.add([(216,26),(292,46),(216,72)], RED, amp=1.6, rim=2)
    s.add([(122,190),(210,72),(300,190)], '#fffdf6', amp=1.5, rim=0); s.add([(210,72),(300,190),(210,190)], '#e4ded0', amp=1.2, rim=0, shadow=None)
    s.add([(26,150),(120,206),(300,206),(394,150),(322,268),(98,268)], '#fffdf6', amp=1.6, rim=0)
    s.add([(26,150),(210,268),(98,268)], '#e9e3d6', amp=1.2, rim=0, shadow=None)
    s.save(OUT+'boat.webp')

def lock():
    s = Sheet(260, 620, 21)
    for x in (24, 196): s.add(rect(x, 70, 40, 590), INK, amp=1.8, rim=3); s.add(rect(x-9, 50, 58, 30), RED, amp=1.8, rim=2.5)
    s.add(rect(10, 92, 240, 34), PAPER, amp=2, rim=2.5)
    s.add(ell(130, 109, 34), OCHRE, amp=1.6, rim=2.5); s.add(ell(130, 109, 11), INK, amp=1, rim=1)
    s.save(OUT+'lock.webp')
    g = Sheet(190, 400, 22)
    for i in range(4): g.add(rect(14 + i*41, 12 + (i%2)*5, 38, 372), '#9a6238' if i%2 else '#b57a48', amp=1.6, rim=2.5)
    for y in (60, 230): 
        g.add(rect(6, y, 178, 42), PAPER, amp=1.8, rim=2)
        for i in range(4): x = 12 + i*44; g.add([(x+16,y+1),(x+38,y+1),(x+22,y+41),(x,y+41)], RED, amp=1.1, rim=1, shadow=None)
    g.save(OUT+'gate.webp')

def extras():
    s = Sheet(280, 280, 31)
    for i in range(12): s.add(rot([(132,8),(148,8),(144,58),(136,58)], i*30, 140, 140), OCHRE, amp=1.5, rim=2)
    s.add(ell(140,140,70), OCHRE, amp=2, rim=3.5); s.save(OUT+'sun.webp')
    for n, (w, k) in enumerate(((380, 32), (300, 33))):
        s = Sheet(w, 170, k); s.add([(24,140)] + ell(w*.24, 108, w*.15, 40, 14, 170, 300) + ell(w*.5, 80, w*.2, 58, 18, 195, 340) + ell(w*.78, 110, w*.14, 38, 14, 240, 370) + [(w-26,140)], '#fffdf8', amp=2.5, rim=0, shadow=(2,6,8,.2)); s.save(OUT+f'cloud{n+1}.webp')
    s = Sheet(220, 330, 34); s.add([(100,170),(120,170),(126,326),(94,326)], '#8c5a3c', amp=1.6, rim=2)
    for cx, cy, r, c in ((76,150,56,'#3f7f51'),(146,146,58,LEAF),(110,86,68,'#66a873')): s.add(ell(cx,cy,r,r*.95), c, amp=4, rim=3.5)
    s.save(OUT+'tree.webp')
    # moored bicycle
    s = Sheet(330, 220, 35)
    for cx in (78, 250): s.add(ell(cx,140,62), INK, amp=1.2, rim=1.5, holes=[ell(cx,140,51)]); s.add(ell(cx,140,8), INK, amp=.6, rim=0)
    def bar(a, b, w=9, c=RED):
        a, b = np.array(a,float), np.array(b,float); n = np.array([-(b-a)[1],(b-a)[0]])/np.hypot(*(b-a))*w/2; s.add([a+n,b+n,b-n,a-n], c, amp=.7, rim=1, shadow=(1,2,2,.25))
    for a, b in (((78,140),(120,70)),((120,70),(212,70)),((78,140),(152,142)),((112,56),(152,142)),((152,142),(214,76)),((206,44),(250,140))): bar(a, b)
    bar((206,44),(232,34),8,INK); s.add([(90,44),(136,46),(132,58),(96,58)], '#8c5a3c', amp=1, rim=1.5); s.save(OUT+'bike.webp')
    # dock with flag
    s = Sheet(330, 470, 36); s.add(rect(150, 30, 12, 300), '#8c5a3c', amp=1, rim=1.5)
    s.add([(162,36),(306,52),(282,92),(308,136),(162,144)], LEAF, amp=2.2, rim=3.5)
    for x in (40, 160, 270): s.add(rect(x, 320, 26, 170), '#7b4e2f', amp=1.6, rim=2.5)
    s.add(rect(12, 304, 306, 34), '#b57a48', amp=2, rim=3); s.save(OUT+'dock.webp')

def props():
    # laptop, model, tool, envelope for the agent section
    s = Sheet(420, 330, 41); s.add(rect(62,22,296,204), INK, amp=2, rim=3); s.add(rect(80,40,260,168), SKY, amp=1.6, rim=2)
    for i, (w, c) in enumerate(((150,PAPER),(104,RED),(180,PAPER),(76,OCHRE))): s.add(rect(100, 62+i*34, w, 15), c, amp=1.2, rim=1, shadow=(1,2,2,.2))
    s.add([(30,232),(390,232),(414,286),(6,286)], '#c9c3b8', amp=2, rim=3); s.add([(170,250),(250,250),(256,270),(164,270)], '#a8a196', amp=1, rim=1, shadow=None); s.save(OUT+'laptop.webp')
    s = Sheet(380, 380, 42)
    for i in range(5):
        for a in (0,90,180,270): s.add(rot(rect(112+i*36, 18, 15, 60), a, 190, 190), OCHRE, amp=1.2, rim=1.5)
    s.add(rect(66,66,248,248), LEAF, amp=2.6, rim=4)
    s.add(rot(rect(126,126,128,128), 0,190,190), PAPER, amp=2.2, rim=0)
    s.add(ell(166,184,9,12), INK, amp=.7, rim=0, shadow=None); s.add(ell(214,184,9,12), INK, amp=.7, rim=0, shadow=None)
    s.add(ell(190,206,26,18,16,15,165)+ell(190,202,24,8,12,165,15), RED, amp=.7, rim=0, shadow=None); s.save(OUT+'model.webp')
    s = Sheet(420, 330, 43); s.add(rot(rect(196,20,24,170), 24, 208, 190), '#9aa3b5', amp=1.6, rim=2.5); s.add(rot(ell(208,34,36,34,30), 24, 208, 190), '#9aa3b5', amp=1.6, rim=2.5, holes=[rot(rect(196,-10,24,44),24,208,190)])
    s.add(rot(rect(150,60,20,140), -20, 160, 190), OCHRE, amp=1.4, rim=2); s.add(rot(rect(154,16,12,56), -20, 160, 190), '#9aa3b5', amp=1, rim=1.5)
    s.add(rect(140,120,140,20), INK, amp=1.6, rim=2); s.add(rect(140,120,18,50), INK, amp=1.4, rim=2); s.add(rect(262,120,18,50), INK, amp=1.4, rim=2)
    s.add(rect(48,166,324,136), RED, amp=2.4, rim=4); s.add(rect(48,166,324,38), '#c93a25', amp=2, rim=3); s.add(rect(184,190,52,32), OCHRE, amp=1.4, rim=2); s.save(OUT+'tool.webp')
    s = Sheet(250, 180, 44); s.add(rect(18,18,212,142), '#fffdf6', amp=1.8, rim=0); s.add([(18,18),(230,18),(124,104)], '#ece5d6', amp=1.5, rim=0); s.add(ell(124,100,17), RED, amp=1.5, rim=2); s.save(OUT+'envelope.webp')
    # crate and bottle
    s = Sheet(900, 330, 45); s.add(rect(20,40,860,270), '#c9502f', amp=2.6, rim=4.5).add(rect(330,92,240,46), '#5e2413', amp=1.8, rim=0, shadow=None)
    s.add(rect(20,180,860,30), '#a83f24', amp=2, rim=3); s.add(rect(300,222,300,60), PAPER, amp=2, rim=2.5); s.save(OUT+'crate.webp')
    for n, glass in (('bottle', '#2f6b45'),):
        s = Sheet(150, 480, 46); s.add([(56,70),(94,70),(96,170)] + ell(75,214,48,50,10,-40,0) + [(124,470),(26,470)] + ell(75,214,48,50,10,180,220) + [(54,170)], glass, amp=1.8, rim=3)
        s.add(rect(53,28,44,70), OCHRE, amp=1.6, rim=2.5); s.add(rect(32,268,86,96), PAPER, amp=1.6, rim=1.5); s.add(rect(46,290,58,12), RED, amp=1, rim=0, shadow=None); s.add(rect(46,314,42,8), INK, amp=.8, rim=0, shadow=None); s.save(OUT+n+'.webp')

def treats():
    s = Sheet(240, 240, 51); s.add(ell(120,120,88), '#f4e6b8', amp=2, rim=2.5)
    for x, y, r in ((92,92,17),(148,112,12),(108,152,14),(152,160,8)): s.add(ell(x,y,r), '#dcc98d', amp=1.2, rim=1.5, shadow=None)
    s.save(OUT+'moon.webp')
    s = Sheet(280, 280, 52); s.add(ell(140,140,112), '#c98236', amp=2.6, rim=3)
    import math
    for a in (0, 90):
        for d in range(-84, 85, 28):
            half = math.sqrt(104**2 - d*d); s.add(rot(rect(140-half, 136+d, 2*half, 8), a+20, 140, 140), '#9a5b22', amp=1, rim=.6, shadow=(1,1,1,.2))
    s.save(OUT+'waffle.webp')
    s = Sheet(300, 300, 53); s.add(ell(226,176,46,44), PAPER, amp=1.6, rim=2, holes=[ell(226,176,26,24)])
    s.add([(52,92),(222,92),(204,262),(70,262)], RED, amp=2.4, rim=3.5); s.add(ell(137,92,86,20), PAPER, amp=1.6, rim=1.5); s.add(ell(137,93,70,13), '#5b3218', amp=1.2, rim=0, shadow=None)
    s.add([(64,150),(214,150),(208,196),(69,196)], PAPER, amp=2, rim=2); s.save(OUT+'coffee.webp')
    s = Sheet(110, 110, 54); s.add([p for i in range(5) for p in (rot([(55,8)], i*72, 55, 55)[0], rot([(55,36)], i*72+36, 55, 55)[0])], OCHRE, amp=1, rim=2); s.save(OUT+'star.webp')

def jar():
    s = Sheet(260, 300, 71)
    s.add([(44,82),(216,82),(226,112),(222,262),(204,282),(56,282),(38,262),(34,112)], '#b9763a', amp=2.4, rim=3.5)
    s.add([(52,112),(120,100),(160,122),(210,108),(212,136),(48,138)], '#d79a58', amp=1.6, rim=0, shadow=None)
    s.add(rect(46,34,168,52), RED, amp=2, rim=3); s.add(rect(46,56,168,7), '#b93320', amp=1, rim=0, shadow=None)
    s.add(rect(38,158,184,88), PAPER, amp=2, rim=1.5)
    for x, y in ((104,190),(148,190)): s.add(rot(ell(x,y+12,22,19), 0, x, y), '#c98236', amp=1.4, rim=1.5)
    s.add(rect(112,192,30,20), '#c98236', amp=1, rim=0, shadow=None)
    s.save(OUT+'jar.webp')

def crew():
    # the team on the quay, and Yaser's jumper (his photo goes on top)
    for n, (shirt, skin, hair, style, seed) in enumerate([(RED,'#e9b08a','#5b3218','bun',81), (LEAF,'#8a5636','#1b1410','short',82), (LILAC,'#f2cdb0','#d9862f','long',83)], 1):
        s = Sheet(200, 290, seed)
        if style == 'long': s.add([(56,58),(144,58),(154,150),(46,150)], hair, amp=2, rim=2)
        if style == 'bun': s.add(ell(100,24,20), hair, amp=1.6, rim=2)
        s.add(rect(66,214,26,66), INK, amp=1.4, rim=2); s.add(rect(108,214,26,66), INK, amp=1.4, rim=2)
        s.add([(140,146),(172,86),(190,96),(162,176)], shirt, amp=1.6, rim=2); s.add(ell(181,84,13), skin, amp=1.2, rim=1.5)
        s.add([(60,136),(140,136),(156,228),(44,228)], shirt, amp=2, rim=3)
        s.add(ell(100,82,42), skin, amp=1.6, rim=2.5)
        s.add([(58,78),(62,46),(84,32),(118,32),(138,46),(142,78),(122,58),(84,56)], hair, amp=1.8, rim=1.5)
        for x in (85,115): s.add(ell(x,84,4.5), INK, amp=.5, rim=0, shadow=None)
        s.add([(84,98),(116,98),(108,110),(92,110)], RED if style != 'bun' else '#b93320', amp=.8, rim=0, shadow=None)
        s.save(OUT+f'mate{n}.webp')
    s = Sheet(200, 200, 84)
    s.add(rect(66,122,26,68), INK, amp=1.4, rim=2); s.add(rect(108,122,26,68), INK, amp=1.4, rim=2)
    s.add([(140,54),(172,-2),(190,8),(162,84)], OCHRE, amp=1.6, rim=2)
    s.add([(56,30),(144,30),(158,136),(42,136)], OCHRE, amp=2, rim=3); s.save(OUT+'jumper.webp')
    s = Sheet(1000, 220, 85)
    for x in (70, 330, 600, 880): s.add(rect(x,40,34,200), '#7a4a2a', amp=1.8, rim=2.5)
    for i in range(5): s.add(rect(14+i*195, 18+(i%2)*4, 190, 44), '#b57a48' if i%2 else '#9a6238', amp=1.8, rim=2.5)
    s.save(OUT+'quay.webp')

def padel():
    s = Sheet(330, 330, 61)
    pts = lambda q: rot(q, 32, 165, 165)
    s.add(pts(rect(150, 214, 30, 92)), INK, amp=1.6, rim=2.5)
    s.add(pts([(118,176),(150,232),(180,232),(212,176)]), RED, amp=1.6, rim=2)
    s.add(pts(ell(165,112,82,94)), RED, amp=2.4, rim=3.5)
    s.add(pts(ell(165,110,66,77)), '#f08a6f', amp=1.6, rim=1.2, shadow=None)
    for y in range(58, 170, 21):
        for x in range(118, 214, 19):
            if ((x-165)/56)**2 + ((y-110)/67)**2 < 1: s.add(pts(ell(x,y,5)), '#8f2415', amp=.5, rim=0, shadow=None)
    s.save(OUT+'padel.webp')
    s = Sheet(110, 110, 62); s.add(ell(55,55,38), '#d6e34b', amp=1.6, rim=2.5)
    import math
    for cx, a0, a1 in ((6,-48,48),(104,132,228)):
        arc = [(cx+36*math.cos(math.radians(a)), 55+36*math.sin(math.radians(a))) for a in range(a0,a1+1,8)]
        arc += [(cx+31*math.cos(math.radians(a)), 55+31*math.sin(math.radians(a))) for a in range(a1,a0-1,-8)]
        s.add(arc, PAPER, amp=.4, rim=0, shadow=None)
    s.save(OUT+'ball.webp')

def textures():
    # a neutral light map, laid over flat colour in CSS with blend modes
    w = 1200; a = SHADE[:w, :w]; f = np.clip((a + .5) * 255, 0, 255)
    b = 200; m = np.clip(np.minimum(np.arange(w), b) / b, 0, 1)   # fade edges into a mirrored copy so it tiles
    f = f * m[None] + f[:, ::-1] * (1 - m[None]) ; f = f * m[:, None] + f[::-1] * (1 - m[:, None])
    Image.fromarray(f.astype('uint8')).convert('RGB').save(OUT + 'crumple.webp', quality=72, method=6)

JOBS = {'houses': [(house, h) for h in H] + [(house, h + (True,)) for h in H], 'scene': [(water, ('water1', BLUE, 61, 15, 300, 88)), (water, ('water2', '#4d86ee', 62, 13, 240, 74)), (water, ('water3', DEEP, 63, 17, 300, 104)), (boat, ()), (lock, ()), (extras, ())], 'props': [(props, ())], 'texture': [(textures, ())], 'treats': [(treats, ())], 'padel': [(padel, ())], 'crew': [(crew, ())]}
if __name__ == '__main__':
    todo = [j for k in (sys.argv[1:] or JOBS) for j in JOBS[k]]
    with ProcessPoolExecutor(4) as ex:
        for f in [ex.submit(fn, *a) for fn, a in todo]: f.result()
