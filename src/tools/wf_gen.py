# Generates the vote-page wireframe SVG (z-ui step 3). No real data: [DEMO] text only.
import sys
O=[]
def a(s): O.append(s)
BG='#16181c'; PANEL='#1e2127'; LINE='#5a606b'; GUIDE='#2a2e36'; TXT='#c9ced6'; FAINT='#7d8590'
GOLD='#e8b64a'; ZONE='#6b7a99'; RED='#c0392b'; NOTE='#8fb3e8'
F="font-family:Loma,'Noto Sans Thai',sans-serif"
def t(x,y,s,sz=13,c=TXT,anc='start',w='normal'):
    a(f'<text x="{x}" y="{y}" style="{F};font-size:{sz}px;font-weight:{w}" fill="{c}" text-anchor="{anc}">{s}</text>')
def r(x,y,w,h,fill='none',st=LINE,rx=8,sw=1.5,dash=None,extra=''):
    d=f' stroke-dasharray="{dash}"' if dash else ''
    a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{st}" stroke-width="{sw}"{d} {extra}/>')
def icon(x,y,path,c=TXT,s=1.0,circle=False):
    a(f'<g transform="translate({x},{y}) scale({s})" fill="none" stroke="{c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">')
    if circle: a('<circle cx="12" cy="12" r="9"/>')
    a(f'<path d="{path}"/></g>')
BACK='M15 6l-6 6 6 6'; NEXT='M9 6l6 6-6 6'; CHECK='M5 12l5 5 9-10'
HELP='M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14 M12 17h.01'
LINK='M14 4h6v6 M20 4l-9 9 M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'
LOCK='M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v9H5z'
SEND='M4 12l16-8-6 16-3-7z'
def note(x,y,s,tx,ty):
    a(f'<line x1="{x}" y1="{y}" x2="{tx}" y2="{ty}" stroke="{NOTE}" stroke-width="1" marker-end="url(#ar)"/>')
    t(x+4,y-4,s,11,NOTE)
def card(x,y,w,state='rest',label='[DEMO title]'):
    h=round(w*500/630)
    dy={'hover':1,'pressed':3}.get(state,0)
    y+=dy
    if state in('rest','hover','chosen','noimg','own'):
        a(f'<rect x="{x+2}" y="{y+(4 if state!="hover" else 2)}" width="{w}" height="{h+32}" rx="8" fill="#0b0c0e"/>')
    st=GOLD if state=='chosen' else LINE
    sw=3 if state=='chosen' else 1.5
    r(x,y,w,h+32,PANEL,st,8,sw)
    if state=='pressed': a(f'<rect x="{x+3}" y="{y+3}" width="{w-6}" height="{h+26}" rx="6" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="4"/>')
    if state=='noimg':
        r(x+8,y+8,w-16,h-8,'#23262d',LINE,4,1,'4 4'); t(x+w/2,y+h/2+8,'[DEMO #]',20,FAINT,'middle','bold')
    else:
        r(x+8,y+8,w-16,h-8,'#2b2f37',LINE,4,1)
        a(f'<path d="M{x+8} {y+h} L{x+w*0.4} {y+h*0.45} L{x+w*0.6} {y+h*0.7} L{x+w*0.75} {y+h*0.5} L{x+w-8} {y+h}" fill="none" stroke="{LINE}"/>')
        t(x+w/2,y+20,'[DEMO cover]',11,FAINT,'middle')
    t(x+8,y+h+20,label,13,TXT if state!='own' else FAINT)
    icon(x+w-26,y+h+6,LINK,FAINT,0.75)
    if state=='chosen':
        a(f'<circle cx="{x+w-14}" cy="{y+14}" r="13" fill="{GOLD}"/>'); icon(x+w-25,y+3,CHECK,'#16181c',0.9)
        a(f'<rect x="{x-4}" y="{y-4}" width="{w+8}" height="{h+40}" rx="11" fill="none" stroke="{GOLD}" stroke-opacity=".25" stroke-width="6"/>')
    if state=='own':
        a(f'<rect x="{x}" y="{y}" width="{w}" height="{h+32}" rx="8" fill="#16181c" fill-opacity=".62"/>')
        icon(x+w/2-16,y+h/2-20,LOCK,TXT,1.35)
    return h+32

W,H=1000,1990
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
a(f'<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="{NOTE}"/></marker></defs>')
a(f'<rect width="{W}" height="{H}" fill="{BG}"/>')
# red banner
a(f'<rect x="0" y="0" width="{W}" height="32" fill="{RED}"/>'); t(16,21,'ตัวอย่างแต่งขึ้น · wireframe wf_vote_1 · ข้อมูลทั้งหมดเป็น [DEMO]',13,'#fff',w='bold')
t(W-16,21,'1000 px desktop',11,'#fff','end')
# ---------- desktop frame ----------
FX,FY,FW,FH=24,56,952,700
r(FX,FY,FW,FH,'#121418','#3a3f48',12,1.5)
# guides (8 px scale, show 24 px columns faintly)
for gx in range(FX+24,FX+FW,24): a(f'<line x1="{gx}" y1="{FY}" x2="{gx}" y2="{FY+FH}" stroke="{GUIDE}" stroke-width=".5"/>')
# STATUS
r(FX+8,FY+8,FW-16,72,'none',ZONE,6,1,'6 4'); t(FX+16,FY+22,'STATUS',11,ZONE,w='bold')
t(FX+24,FY+56,'[DEMO JAM TITLE]',17,TXT,w='bold')
# stepper: 4 award pips
sx=FX+330
for i in range(4):
    x=sx+i*72
    done=i==0; cur=i==1
    fill=GOLD if done else ('#2b2f37' if cur else PANEL)
    a(f'<circle cx="{x+12}" cy="{FY+50}" r="14" fill="{fill}" stroke="{GOLD if cur else LINE}" stroke-width="{2 if cur else 1.5}"/>')
    if done: icon(x,FY+38,CHECK,'#16181c',1)
    else: t(x+12,FY+55,str(i+1),13,TXT,'middle',w='bold')
    if i<3: a(f'<line x1="{x+28}" y1="{FY+50}" x2="{x+56}" y2="{FY+50}" stroke="{LINE}" stroke-width="1.5"/>')
t(sx+12,FY+76,'award 1-4 (3 เกม + 1 แอนิเมชัน)',11,FAINT)
r(FX+FW-232,FY+34,160,32,PANEL,LINE,16,1.2); t(FX+FW-216,FY+55,'[DEMO 68131xxxx]',13,FAINT)
icon(FX+FW-56,FY+38,HELP,FAINT,1,True)
# CONTENT
CY=FY+88
r(FX+8,CY,FW-16,520,'none',ZONE,6,1,'6 4'); t(FX+16,CY+14,'CONTENT',11,ZONE,w='bold')
t(FX+24,CY+46,'[DEMO award name]',20,TXT,w='bold'); t(FX+24,CY+68,'[DEMO award english]',13,FAINT)
# grid 5 cols
cw=168; gap=16; gx0=FX+24; gy0=CY+88
states=['rest','chosen','rest','own','rest','rest','rest','noimg','rest','rest']
for i,s in enumerate(states):
    cx=gx0+(i%5)*(cw+gap); cy=gy0+(i//5)*(132+32+gap)
    card(cx,cy,cw,s)
# third row partly + fade = scroll inside
a(f'<defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121418" stop-opacity="0"/><stop offset="1" stop-color="#121418"/></linearGradient></defs>')
for i in range(5):
    cx=gx0+i*(cw+gap); r(cx,gy0+2*(164+gap),cw,48,PANEL,LINE,8,1.5)
a(f'<rect x="{FX+10}" y="{gy0+2*(164+gap)-10}" width="{FW-20}" height="70" fill="url(#fd)"/>')
# scrollbar themed
a(f'<rect x="{FX+FW-20}" y="{gy0}" width="4" height="400" rx="2" fill="#2a2e36"/><rect x="{FX+FW-20}" y="{gy0}" width="4" height="150" rx="2" fill="{LINE}"/>')
# COMMANDS
KY=FY+FH-84
r(FX+8,KY,FW-16,76,'none',ZONE,6,1,'6 4'); t(FX+16,KY+14,'COMMANDS',11,ZONE,w='bold')
for bx,p in ((FX+24,BACK),(FX+FW-80,NEXT)):
    a(f'<rect x="{bx+2}" y="{KY+22}" width="56" height="44" rx="10" fill="#0b0c0e"/>')
    r(bx,KY+18,56,44,'#2b2f37',LINE,10,1.5); icon(bx+16,KY+28,p,TXT,1)
# picked summary in the middle (thumb + name)
r(FX+FW/2-130,KY+22,260,36,PANEL,LINE,18,1.2); r(FX+FW/2-122,KY+28,40,24,'#2b2f37',GOLD,4,1.5); t(FX+FW/2-72,KY+45,'[DEMO picked title]',13,TXT)
# notes on the side
note(FX+520,CY+50,'MAIN INPUT: cover card · กดเลือก 1 ใบต่อรางวัล',gx0+cw+gap+cw-30,gy0-2)
# ---------- state strip ----------
SY=FY+FH+56
t(24,SY+8,'STATE STRIP · cover card',15,TXT,w='bold')
labels=[('rest','พัก'),('hover','hover −1px'),('pressed','กด −3px inset'),('chosen','เลือกแล้ว'),('own','กลุ่มตัวเอง'),('noimg','ไม่มีภาพ')]
for i,(s,lab) in enumerate(labels):
    x=24+i*160; card(x,SY+24,140,s); t(x,SY+24+142+22,lab,11,FAINT)
# commands states
CY2=SY+220
t(24,CY2,'COMMANDS · back / next / send',15,TXT,w='bold')
def btn(x,y,p,st='rest',w=56,label=None):
    dy={'hover':1,'pressed':3}.get(st,0)
    if st!='pressed': a(f'<rect x="{x+2}" y="{y+(4 if st!="hover" else 2)}" width="{w}" height="44" rx="10" fill="#0b0c0e"/>')
    fill={'end':'#1a1c21','main':GOLD}.get(st,'#2b2f37')
    col={'end':'#4a4f58','main':'#16181c'}.get(st,TXT)
    r(x,y+dy,w,44,fill,'#3a3f48' if st=='end' else (GOLD if st=='main' else LINE),10,1.5)
    icon(x+16 if not label else x+16,y+10+dy,p,col,1)
    if label: t(x+48,y+28+dy,label,15,col,w='bold')
bl=[(BACK,'rest','พัก'),(BACK,'hover','hover'),(BACK,'pressed','กด'),(BACK,'end','ข้อ 1: dim'),(NEXT,'end','ยังไม่เลือก: dim')]
for i,(p,s,lab) in enumerate(bl):
    x=24+i*100; btn(x,CY2+16,p,s); t(x,CY2+80,lab,11,FAINT)
btn(560,CY2+16,SEND,'main',w=150,label='ส่งโหวต'); t(560,CY2+80,'หน้าสรุปเท่านั้น: ปุ่มหลัก icon + คำ',11,FAINT)
# ---------- small screens ----------
MY=CY2+120
t(24,MY,'SCREENS · ลำดับ  ① รหัส  →  ② รางวัล 1-4  →  ③ สรุป  →  ④ ส่งแล้ว',15,TXT,w='bold')
# 1 ID
x0,y0,w0,h0=24,MY+16,300,330
r(x0,y0,w0,h0,'#121418','#3a3f48',10); t(x0+12,y0+22,'① รหัสนักศึกษา',13,FAINT)
t(x0+150,y0+92,'[DEMO JAM TITLE]',17,TXT,'middle','bold')
r(x0+40,y0+130,220,48,PANEL,GOLD,10,2); t(x0+56,y0+160,'[DEMO 9 หลัก]',15,FAINT)
btn(x0+122,y0+200,NEXT,'rest'); t(x0+150,y0+290,'ไม่อยู่ในรายชื่อ: ช่องแดง + toast สั้น',11,FAINT,'middle')
# 3 review
x1=x0+w0+24
r(x1,y0,300,h0,'#121418','#3a3f48',10); t(x1+12,y0+22,'③ สรุป',13,FAINT)
for i in range(4):
    yy=y0+44+i*56
    t(x1+16,yy+20,f'[DEMO award {i+1}]',11,FAINT)
    r(x1+16,yy+26,48,24,'#2b2f37',LINE,4,1); t(x1+72,yy+43,'[DEMO title]',13,TXT)
    icon(x1+256,yy+24,'M4 20h4l10-10-4-4L4 16z',FAINT,0.8)
btn(x1+75,y0+272,SEND,'main',w=150,label='ส่งโหวต')
# 4 done
x2=x1+324
r(x2,y0,300,h0,'#121418','#3a3f48',10); t(x2+12,y0+22,'④ ส่งแล้ว',13,FAINT)
a(f'<circle cx="{x2+150}" cy="{y0+140}" r="44" fill="{GOLD}"/>'); icon(x2+122,y0+112,CHECK,'#16181c',2.3)
t(x2+150,y0+222,'[DEMO ส่งแล้ว]',17,TXT,'middle','bold'); t(x2+150,y0+250,'เปิดใหม่ = เห็นที่เลือกไว้ แก้ได้',11,FAINT,'middle')
# mobile
MY2=y0+h0+40
t(24,MY2,'MOBILE 390 px · grid 2 คอลัมน์ · commands ติดล่าง',15,TXT,w='bold')
mx,my,mw,mh=24,MY2+16,195,390
r(mx,my,mw,mh,'#121418','#3a3f48',14)
for i in range(4):
    a(f'<circle cx="{mx+40+i*38}" cy="{my+24}" r="8" fill="{GOLD if i==0 else PANEL}" stroke="{LINE}"/>')
t(mx+12,my+56,'[DEMO award]',13,TXT,w='bold')
for i in range(6):
    cx=mx+10+(i%2)*92; cy=my+68+(i//2)*84
    r(cx,cy,84,76,PANEL,GOLD if i==1 else LINE,6,2 if i==1 else 1.2); r(cx+4,cy+4,76,52,'#2b2f37',LINE,3,.8)
r(mx,my+mh-56,mw,56,'#1a1c21','#3a3f48',0); icon(mx+16,my+mh-40,BACK,TXT,1); icon(mx+mw-40,my+mh-40,NEXT,TXT,1)
# references
RX=250; RY=MY2+16
t(RX,RY+10,'REFERENCES (pattern เท่านั้น)',13,NOTE,w='bold')
refs=['The Game Awards ballot: 1 โหวตต่อรางวัล, การ์ดภาพปก, สถานะ "Vote Placed"',
      'r/anime Awards voting UX: ทีละรางวัล + ตัวบอกความคืบหน้า, คิดเผื่อจอมือถือ',
      'itch.io jam entries: ภาพปกอัตราส่วน 630×500 เรียงเป็น grid',
      'Google Form เก่า ICT DESIGN JAM 2026 VOTE: 4 รางวัล, required, Submit',
      'z-ui: hover −1px / กด −3px inset 80-120 ms, ปุ่ม back/next เป็น icon',
      'สีทอง = "เลือกแล้ว" สีเดียวบนหน้า (TGA ใช้ทองบนพื้นดำ)']
for i,s in enumerate(refs): t(RX,RY+36+i*22,'• '+s,11,TXT)
t(RX,RY+180,'OPEN (รอ Koh)',13,GOLD,w='bold')
opens=['ห้ามโหวตกลุ่มตัวเอง? (ฟอร์มเก่าไม่มีข้อนี้ — โบเดา: ห้าม)',
       'ยืนยันตัวด้วยรหัสนักศึกษาจากชีต แทน Google sign-in',
       '3 เกมไม่มีภาพในชีต (กลุ่ม 6, 7, 16) / แอนิเมชันมีภาพ 1 เรื่อง',
       'ข้อความหัวรางวัลใช้ชื่อจากฟอร์มเก่า (ไทย + อังกฤษเล็ก)']
for i,s in enumerate(opens): t(RX,RY+204+i*22,'• '+s,11,TXT)
a('</svg>')
open(sys.argv[1],'w',encoding='utf-8').write('\n'.join(O))
