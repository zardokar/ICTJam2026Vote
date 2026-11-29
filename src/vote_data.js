/* GAME ICTJam_Vote — data: the 4 awards of the old Google Form "ICT DESIGN JAM 2026 VOTE" and the entries of the sheet
   "ตารางแบ่งกลุ่ม DesignJam2026.xlsx" (read only, read 2026-11-29 12:20). Every word on screen is a label here. */
ZG.configure({
  title: "ICT DESIGN JAM 2026 · Vote",
  input: { scheme: "plat", bindings: { attack: null, dash: null, heal: null } },
  camera: { rig: "side2d", side2d: { bounds: { x: 0, y: 0, w: 1280, h: 720 } } },
  look: "none",
  juice: true,
  text: {
    jam: "ICT DESIGN JAM 2026", date: "27–29 NOV", sid: "รหัสนักศึกษา", sidHint: "ตัวเลข 6–10 หลัก",
    review: "สรุปโหวต", send: "ส่งโหวต", sending: "กำลังส่ง", sent: "ส่งแล้ว", back: "ย้อนกลับ", next: "ถัดไป",
    open: "เปิดหน้าผลงาน", edit: "แก้", editVote: "แก้โหวต", account: "เปลี่ยนบัญชี", errTitle: "ERROR",
    errCfg: "ยังไม่ได้ตั้งค่าระบบโหวต", errFile: "ต้องเปิดผ่านเว็บ https", errGsi: "โหลดปุ่ม Google ไม่ได้",
    errNet: "ส่งไม่สำเร็จ ลองอีกครั้ง", errToken: "ล็อกอินหมดอายุ ล็อกอินใหม่", errSid: "รหัสไม่ถูกต้อง",
    errClosed: "ปิดโหวตแล้ว", errPick: "เลือกไม่ครบ", errDone: "Gmail นี้โหวตไปแล้ว",
    warnOnce: "ส่งแล้วแก้ไม่ได้", liveLine: "ปิดโหวตแล้ว · {n} บัตร · ผล ณ {at} น.", loading: "กำลังโหลดผล", results: "ผลโหวต", everyone: "ผลงานทั้งหมด", reveal: "เปิดผล",
    labels: { plat: { moveX: "เลื่อน", moveY: "ขึ้น / ลง", jump: "เลือก" } },
    keys: { Space: "Space" }
  }
});
window.ZG = window.ZG || {};
(function (ZG) {
  "use strict";
  /* ---- TYPES ---- */
  const Award = { id: "str", kind: "str", name: "str", en: "str" };
  const Entry = { id: "str", kind: "str", n: "int", title: "str", team: "str", link: "str" };
  const VoteData = { __module: "voteData", AWARDS: "Award[]", ENTRIES: "Entry[]" };

  /* ---- SETTINGS ---- */
  const AWARDS = [
    { id: "a1", kind: "G", name: "มันโดนเส้น", en: "Peak Game Design" },
    { id: "a2", kind: "G", name: "หน้าตาดีนะเนี่ย", en: "Good Visual Game Design" },
    { id: "a3", kind: "G", name: "ของโคตรดีย์ ทำต่อเถอะ", en: "Put it on Steam" },
    { id: "a4", kind: "A", name: "อนิเมทดีนะเราน่ะ", en: "Good taste Animation" }
  ];
  const ENTRIES = [
    { id: "G1", kind: "G", n: 1, title: "HUSS HUSS HUSS", team: "ชื่อนี้แหละดีแล้ว", link: "https://bonun.itch.io/huss-huss-huss" },
    { id: "G2", kind: "G", n: 2, title: "Paralight", team: "Barapell", link: "https://panelophia.itch.io/paralight" },
    { id: "G3", kind: "G", n: 3, title: "Just A Thought", team: "Gaem", link: "https://ggxdthai.itch.io/just-a-thog" },
    { id: "G4", kind: "G", n: 4, title: "JAMAIS VU", team: "Free For All", link: "https://nt2sayz.itch.io/jamais-vu" },
    { id: "G5", kind: "G", n: 5, title: "Another KOK", team: "กินจุกินแจม", link: "https://supachok0225.itch.io/another-kok" },
    { id: "G6", kind: "G", n: 6, title: "Super mega", team: "Middle Verse", link: "https://jirajiranl.itch.io/super-mega-bullet" },
    { id: "G7", kind: "G", n: 7, title: "Say Aaah!", team: "ขอเป็นผู้ช่วยหมอฟันร้านนี้หน่อยได้ไหมคะ", link: "https://plataotoey.itch.io/say-aaah" },
    { id: "G8", kind: "G", n: 8, title: "BAD LUCK", team: "MASSIVE CODE", link: "https://popp6727.itch.io/bad-luck" },
    { id: "G9", kind: "G", n: 9, title: "Outlaw Express", team: "Judai Watpaa", link: "https://sadsaki.itch.io/railly" },
    { id: "G10", kind: "G", n: 10, title: "Missing,Mystery", team: "กินเเจม", link: "https://icecie001.itch.io/missingmystery" },
    { id: "G11", kind: "G", n: 11, title: "Miko Tale", team: "Crazydev", link: "https://beemaloha.itch.io/miko" },
    { id: "G12", kind: "G", n: 12, title: "GO UP DOWN", team: "น้องโซรอยจูบ", link: "https://micaki.itch.io/go-up-down" },
    { id: "G13", kind: "G", n: 13, title: "XOII", team: "คนจูบน้องโซ", link: "https://nloobneon.itch.io/xoii" },
    { id: "G14", kind: "G", n: 14, title: "Running Pung", team: "ราชานมบูด", link: "https://syrinix.itch.io/running-pung" },
    { id: "G15", kind: "G", n: 15, title: "HAN/NAH", team: "Xpensive stream gift card", link: "https://aorgan.itch.io/han-nah" },
    { id: "G16", kind: "G", n: 16, title: "Truck-san Delivery", team: "อยาก AFK", link: "" },
    { id: "G17", kind: "G", n: 17, title: "Nang talung", team: "นันทบุเรง", link: "" },
    { id: "G18", kind: "G", n: 18, title: "Toilet Paradise", team: "มชก. สาขา1 (มาใช้กรรม)", link: "https://sorrowing129.itch.io/toiletparadise" },
    { id: "G19", kind: "G", n: 19, title: "Para - เร็ว", team: "มชก. สาขา2 (มาใช้กรรม)", link: "https://sorrowing129.itch.io/para-reo" },
    { id: "A1", kind: "A", n: 1, title: "KATA:", team: "Tara.Art", link: "https://drive.google.com/drive/folders/1UnRZlpioz_cTMu8tQA1lG2zc5znBsTuw?usp=sharing" },
    { id: "A2", kind: "A", n: 2, title: "ปลายราง กลางทุ่ง", team: "โอ๊ย!!!", link: "https://drive.google.com/drive/folders/1toyo9iIgK0g5Xplsd-Ds0d2S-eARu3ai?usp=sharing" },
    { id: "A3", kind: "A", n: 3, title: "PARALLAX", team: "coughing baby", link: "https://drive.google.com/drive/folders/15yshwqK7_CUx1_6E7fjmvnA-jNR5vBoS?usp=sharing" },
    { id: "A4", kind: "A", n: 4, title: "Crazy Train", team: "น้ำแดงน้ำเขียว", link: "https://drive.google.com/drive/folders/1UfQWAGbKTmd3duFCG8t_wfNxHfwX2oJc?usp=sharing" },
    { id: "A5", kind: "A", n: 5, title: "Noodle", team: "MAMABOYS", link: "https://drive.google.com/drive/folders/13k-nglU5za234J0Gd28wbwqj2OfacpfK?usp=sharing" }
  ];

  /* ---- LOGICAL ---- */
  ZG.voteData = { AWARDS, ENTRIES };
})(window.ZG);
