# ICTJam_Vote — วิธีเปิดใช้ (สำหรับ Koh)

หน้าโหวต `ICTJam_Vote.html` ไฟล์เดียว + Apps Script `server/Code.gs` ที่เขียนโหวตลงชีต **ICTSUJam2026** แท็บ **Sheet1** (gid=0) และนับคะแนนในแท็บ `tally`.
ชีต `ตารางแบ่งกลุ่ม DesignJam2026.xlsx` ไม่ได้ถูกแก้ (อ่านอย่างเดียว ข้อมูลฝังในหน้าแล้ว).

ต้องตั้ง 3 อย่าง: **OAuth Client ID** (ปุ่ม Sign in with Google), **Apps Script web app** (ที่รับโหวต), **ที่วางหน้าเว็บ https**.

## 1. OAuth Client ID (Google Cloud Console)

1. https://console.cloud.google.com → สร้าง project ใหม่ (เช่น `ictjam-vote`)
2. **APIs & Services → OAuth consent screen**: User type = **External**, ใส่ชื่อแอป + อีเมล
   - Scopes ไม่ต้องเพิ่ม (ใช้แค่ email / profile พื้นฐาน จึงไม่ต้องให้ Google ตรวจ)
   - **Publishing status → Publish app (In production)** ถ้าค้างไว้ที่ Testing จะล็อกอินได้เฉพาะ test users
3. **Credentials → Create credentials → OAuth client ID** → Application type = **Web application**
   - **Authorized JavaScript origins** = origin ของหน้าเว็บ เช่น `https://<ชื่อ>.github.io` (ไม่มี path, ไม่มี `/` ท้าย)
4. คัดลอก **Client ID** (`xxxx.apps.googleusercontent.com`)

## 2. Apps Script (ชีต ICTSUJam2026)

1. เปิดชีต ICTSUJam2026 → **Extensions → Apps Script**
2. ลบโค้ดเดิม วางทั้งไฟล์ `server/Code.gs` แก้บรรทัด `const CLIENT_ID = "…"` เป็น Client ID จากข้อ 1
3. เลือกฟังก์ชัน **setup** → **Run** → อนุญาตสิทธิ์ (ครั้งเดียว) → Sheet1 ได้หัวตาราง และมีแท็บใหม่ `tally`
4. **Deploy → New deployment → Web app**: Execute as = **Me**, Who has access = **Anyone** → Deploy
5. คัดลอก **Web app URL** (ลงท้าย `/exec`)

แก้ Code.gs ครั้งไหน ต้อง **Deploy → Manage deployments → แก้ไข → Version: New version** ทุกครั้ง (URL เดิม).
ปิดโหวต: `const OPEN = false;` แล้ว deploy version ใหม่.

## 3. ใส่ค่าในหน้าเว็บ

แบบ A (แนะนำ): เปิด `ICTJam_Vote.html` ใน text editor ค้นหา 2 บรรทัดนี้ แล้วใส่ค่า

```
const CLIENT_ID = "";
const API_URL = "";
```

แบบ B (ไม่แก้ไฟล์): ต่อท้ายลิงก์ `?cid=<Client ID>&api=<Web app URL>` — หน้าเว็บรับ `api` เฉพาะ URL ที่ขึ้นต้น
`https://script.google.com/macros/s/` และลงท้าย `/exec` (กันลิงก์ปลอมที่ส่ง token ไปเครื่องอื่น)

## 4. วางหน้าเว็บบน https

ดับเบิลคลิกเปิดไฟล์ในเครื่องจะล็อกอินไม่ได้ (Google ต้องการ origin https). ทางที่ง่าย: **GitHub Pages**
— repo ใหม่ → อัปโหลดไฟล์เป็น `index.html` → Settings → Pages → Deploy from branch `main`
→ ได้ `https://<ชื่อ>.github.io/<repo>/` (origin ที่ต้องใส่ในข้อ 1.3 คือ `https://<ชื่อ>.github.io`).
itch.io ไม่แนะนำ: หน้าอยู่ใน iframe ปุ่ม Google อาจไม่ขึ้น.

## 5. ทดสอบก่อนแจก

1. เปิดลิงก์ → ล็อกอิน Gmail ตัวเอง → ใส่รหัส → เลือกครบ 4 รางวัล → ส่งโหวต
2. ดู **Sheet1**: มี 1 แถว (เวลา, email, ชื่อ, รหัส, in_roster, กลุ่ม, 4 รางวัล, sends, note)
3. ดูชีต `tally`: ช่อง votes ของผลงานที่เลือกเป็น 1
4. ส่งซ้ำ: แถวเดิมถูกแทน `sends` = 2

## Sheet1 (โหวต) อ่านยังไง

| คอลัมน์ | ความหมาย |
|---|---|
| email | Gmail ที่ Google รับรอง (ไม่ใช่ที่หน้าเว็บพิมพ์) |
| student_id / in_roster / groups | รหัสที่กรอก, อยู่ในรายชื่อแจมไหม, กลุ่มของรหัสนั้น |
| sends | ส่งกี่ครั้ง (นับครั้งล่าสุด) |
| note | `same id` = รหัสนี้ถูกใช้กับ Gmail อื่นแล้ว |

## Reset โหวต (เฉพาะ Koh)

ไม่มีปุ่ม reset บนหน้าเว็บ (Koh 13:01) ใช้ `server/reset_votes.bat` ในเครื่อง Koh เท่านั้น อย่าอัปโหลดไฟล์นี้ขึ้นเว็บ

1. รัน `setup()` แล้วเปิด **Executions** (หรือ Logs) จะเห็น `ADMIN_KEY for reset_votes.bat: …` รหัสนี้เก็บใน Script Properties
2. เปิด `reset_votes.bat` ด้วย Notepad ใส่ `API_URL` (Web app URL) และ `ADMIN_KEY` แล้วบันทึก
3. ดับเบิลคลิก → พิมพ์ `y` → Enter (ตัวอื่น = ยกเลิก)

ผล: โหวตทั้งหมดถูก**คัดลอกไปแท็บใหม่ `reset_<วันที่_เวลา>` ก่อน** แล้ว Sheet1 เหลือแค่หัวตาราง (กู้คืนได้จากแท็บนั้น)
ถ้ารหัสหลุด: Apps Script → Project Settings → Script Properties → แก้ค่า `ADMIN_KEY` เป็นค่าใหม่ แล้วแก้ใน .bat ตาม

## ภาพปก (Koh 14:24)

ภาพปกเป็นไฟล์ `covers/<id>.jpg` ใน repo (G1–G19 = เกม, A1–A5 = แอนิเมชัน) หน้าเว็บโหลดตอนเปิด ไม่ต้อง build ใหม่
ผลงานที่ไม่มีไฟล์จะขึ้นเลขกลุ่มแทน

นักศึกษาวางรูปใหม่ในชีตแล้ว: บอก "อัปเดตรูป" กับ Claude หรือรันเอง (ต้องมี Python + Pillow + openpyxl)

```
python src/tools/update_covers.py covers                # ดู covers/_board.png ก่อน ภาพ NEW = ภาพใหม่ ตรวจว่าตรงกลุ่ม
python src/tools/update_covers.py covers --write        # เขียนไฟล์ (ภาพที่วางผิดแถว: --fix <hash>=G3)
```

แล้ว commit + push โฟลเดอร์ `covers/`
