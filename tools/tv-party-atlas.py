import json, numpy as np, cv2
from PIL import Image
OUT='/home/claude/kids-arcade/games/lab/tv-party/assets/'
U='/mnt/user-data/uploads/Downloads/'
import importlib.util,sys
spec=importlib.util.spec_from_file_location('S',__import__('os').path.join(__import__('os').path.dirname(__file__),'tv-party-slice.py'));S=importlib.util.module_from_spec(spec);spec.loader.exec_module(S)
atlas={}  # sheetfile -> {key: {anims:{name:{frames:[[x,y,w,h]],fps,loop,align}}}}
def box_cell(boxes, align='b', pad=6, W=None, H=None):
    w=max(b[2] for b in boxes)+2*pad; h=max(b[3] for b in boxes)+2*pad; out=[]
    for b in boxes:
        cx=b[0]+b[2]/2; 
        y0=(b[1]+b[3]+pad-h) if align=='b' else (b[1]+b[3]/2-h/2)
        out.append([int(round(cx-w/2)),int(round(y0)),int(w),int(h)])
    return out
def cells(centers, y, w, h):  # fixed cells centered on x list
    return [[int(round(c-w/2)),int(y),int(w),int(h)] for c in centers]
def A(frames,fps=8,loop=True,align='b'): return {'frames':frames,'fps':fps,'loop':loop,'align':align}
def pick(fr,idx): return [fr[i] for i in idx]
def save_sheet(name,alpha_fn=None):
    out,alpha=S.key(U+name[1])
    if alpha_fn: alpha_fn(out,alpha)
    Image.fromarray(out).save(OUT+name[0]+'.webp','WEBP',quality=88,method=4)
    return out
def save_bg(src,dst):
    Image.open(U+src).convert('RGB').save(OUT+dst+'.webp','WEBP',quality=82,method=4)

# ---------------- kitchen ----------------
save_sheet(('kitchen','tvparty-raw-01-sheet.png'))
cc=[96+137.5*i for i in range(8)]
chef0=cells(cc,44,132,182); chef1=cells(cc,238,132,182)
caul=box_cell([[37,441,124,132],[176,441,124,132],[315,440,125,133],[455,446,124,127],[594,449,125,124],[734,455,125,118]])
fx=[87,196,305,415,523,636,743,853,961,1072]; fy=[648,718,787]
def food(i): return [[int(fx[i]-50),int(fy[r]-36),100,72] for r in range(3)]
K={
 'kitchen-chef':{'idle':A(pick(chef0,[0,2,3,2]),4,True),'wave':A([chef1[0],chef0[1]],5),'stir':A(pick(chef1,[1,2,3,2]),8),'chomp':A(pick(chef0,[4,5]),9),'dance':A([chef0[4],chef0[5],chef1[4],chef1[5]],8),'dizzy':A([chef0[6],chef0[7],chef1[6],chef1[7]],8)},
 'kitchen-cauldron':{'bubble':A(caul[:4],8),'splash':A(caul[4:6],10)},
 'kitchen-food':{('f%d'%i):A(food(i),7,True,'c') for i in range(7)},
 'kitchen-hazard':{'toast':A([food(8)[0],food(8)[1]],6,True,'c'),'bug':A([food(9)[0]],6,True,'c'),'poof':A([food(9)[1],food(9)[2]],8,False,'c')},
}
K['kitchen-food']['f7']=A([food(7)[0]],1,True,'c')
atlas['kitchen.webp']=K
save_bg('tvparty-raw-02-bg.png','bg-kitchen')

# ---------------- dragon ----------------
save_sheet(('dragon','tvparty-raw-03-sheet.png'))
egg=box_cell([[64,94,105,132],[204,94,119,131],[351,94,140,131],[524,94,104,132],[674,70,108,156],[810,73,130,153],[958,61,147,176]])
fly=box_cell([[51,279,148,129],[225,280,156,128],[400,291,163,116],[581,280,169,120],[780,283,138,121],[944,292,156,117],[57,462,142,124],[214,461,161,113]],'c')
sit=box_cell([[411,444,151,144],[585,448,162,142],[766,450,159,144],[952,443,152,156]],'b')
crys=[box_cell([[56,641,76,74]],'c'),box_cell([[157,641,76,73]],'c'),box_cell([[258,641,76,73]],'c'),box_cell([[360,641,76,73]],'c')]
crys2=[box_cell([b],'c')[0] for b in [[59,741,69,72],[160,741,70,71],[262,741,69,71],[364,741,69,71]]]
cloud=box_cell([[786,637,87,83],[896,635,88,88],[1008,636,90,89]],'c')
ring=box_cell([[475,678,69,97],[564,661,80,131],[666,644,90,162]],'c')
D={
 'dragon-egg':{'wobble':A(pick(egg,[0,1,0,2]),8),'crack':A(egg[3:5],5,False),'burst':A(egg[5:7],6,False)},
 'dragon-baby':{'flap':A(fly,12,True,'c'),'glide':A(pick(fly,[2,3]),4,True,'c'),'puff':A(sit[1:3],6,False),'cheer':A(sit[2:4],7),'dizzy':A([fly[7]],4,True,'c')},
 'dragon-crystal':{('c%d'%i):A([crys[i][0],crys2[i]],6,True,'c') for i in range(4)},
 'dragon-cloud':{'float':A(cloud[:1],4,True,'c'),'zap':A(cloud[1:3],8,True,'c')},
 'dragon-ring':{'spin':A(ring,6,True,'c')},
}
atlas['dragon.webp']=D
save_bg('tvparty-raw-04-bg.png','bg-dragon')

# ---------------- shadow (+mascot) ----------------
def wall_alpha(out,alpha):
    for bx in [[52,313,155,157],[237,313,178,157],[438,306,168,167],[626,299,215,173],[856,306,255,168]]:
        x,y,w,h=bx; sub=out[y:y+h,x:x+w]; mn=sub[:,:,:3].min(axis=2)
        m=(mn>=224); sub[:,:,3][m]=0
save_sheet(('shadow','tvparty-raw-05-sheet.png'),wall_alpha)
tot=box_cell([[60,63,145,203],[230,61,165,205],[433,62,132,204],[599,50,132,216],[760,65,161,201],[942,54,159,212]])
walls=box_cell([[52,313,155,157],[237,313,178,157],[438,306,168,167],[626,299,215,173],[856,306,255,168]],'c',0)
wallsized=[[52,313,155,157],[237,313,178,157],[438,306,168,167],[626,299,215,173],[856,306,255,168]]
sp=box_cell([[298,724,96,91]],'b')+box_cell([[400,706,79,91]],'b')+box_cell([[474,706,97,106]],'b')
sp=[box_cell([b],'b')[0] for b in [[295,724,96,91],[400,706,79,91],[474,706,97,106]]]
torch=box_cell([[498,510,55,149],[567,521,58,138]],'b')
burst=box_cell([[47,707,113,106],[170,710,102,98]],'c')
conf=box_cell([[606,704,127,106]],'c')
Sh={
 'ui-mascot':{'idle':A(pick(tot,[0,1]),3),'wave':A(pick(tot,[0,1]),6),'cheer':A(tot[4:6],7),'clap':A([tot[2]],4),'dizzy':A([tot[3]],4)},
 'shadow-wall':{('w%d'%i):A([[b[0],b[1],b[2],b[3]]],1,True,'c') for i,b in enumerate(wallsized)},
 'shadow-spirits':{'s0':A([sp[0]],1),'s1':A([sp[1]],1),'s2':A([sp[2]],1)},
 'shadow-fx':{'torch':A(torch,6,True,'b'),'burst':A(burst,10,False,'c'),'confetti':A(conf,6,False,'c')},
}
atlas['shadow.webp']=Sh
save_bg('tvparty-raw-06-bg.png','bg-temple')

# ---------------- bubble ----------------
save_sheet(('bubble','tvparty-raw-07-sheet.png'))
bub=box_cell([[44,110,40,40],[105,100,59,60],[187,84,91,91],[302,60,138,139],[464,82,95,96],[586,77,61,105],[667,97,70,65],[756,98,64,64],[837,83,78,92],[926,78,93,101]],'c',4)
spl=[box_cell([b],'c')[0] for b in [[588,286,84,115],[678,288,78,107],[768,284,81,118],[857,285,79,119],[948,286,77,109],[1033,286,79,91]]]
puf=box_cell([[39,489,150,112],[216,487,170,112],[409,487,151,115],[591,489,152,114]],'c')
poof=box_cell([[771,478,149,134]],'c')
B={
 'bubble-pop':{'float':A(pick(bub,[3,4,3,5]),6,True,'c'),'pop':A(bub[6:10],14,False,'c'),'small':A(bub[1:3],4,True,'c')},
 'bubble-splat':{('s%d'%i):A([spl[i]],1,True,'c') for i in range(6)},
 'bubble-puff':{'float':A([puf[0]],4,True,'c'),'tease':A(puf[1:3],6,True,'c'),'dizzy':A([puf[3]],4,True,'c'),'poof':A(poof,8,False,'c')},
}
atlas['bubble.webp']=B
save_bg('tvparty-raw-08-bg.png','bg-story-forest')

# ---------------- jungle ----------------
save_sheet(('jungle','tvparty-raw-09-sheet.png'))
rows={'toucan':[[55,49,142,135],[265,42,177,142],[493,40,151,144],[727,49,155,133],[950,44,151,140]],
 'frog':[[66,214,126,137],[290,214,129,137],[511,214,132,137],[727,215,145,122],[971,225,115,123]],
 'monkey':[[49,377,162,150],[273,377,159,150],[492,364,172,163],[729,376,144,149],[948,377,149,149]],
 'sloth':[[51,549,162,150],[276,550,159,151],[525,549,132,146],[753,548,93,147],[956,550,136,146]]}
J={}
for n,bx in rows.items():
    c=box_cell(bx,'b'); J[n]=A(pick(c,[0,1]),3); J[n+'play']=A(pick(c,[1,2]),8); J[n+'cheer']=A(c[3:5],7)
orbs=[[43+61*i,722,57,57] for i in range(3)]+[[43,783,53,57],[104,783,52,56],[165,783,50,56]]
oc=[box_cell([b],'c')[0] for b in orbs]
Jn={('o%d'%i):A([oc[i]],1,True,'c') for i in range(6)}
atlas['jungle.webp']={'jungle-animals':J,'jungle-notes':Jn}
save_bg('tvparty-raw-10-bg.png','bg-jungle')
json.dump(atlas,open('/home/claude/work/atlas.json','w'))
js='/* GENERATED by atlas.py from the Gemini sheets: frame rects per animation (x,y,w,h in the keyed WebP). */\nTVAssets.ATLAS='+json.dumps(atlas,separators=(',',':'))+';\n'
open('/home/claude/kids-arcade/games/lab/tv-party/js/atlas.js','w').write(js)
print('ok',len(js))
