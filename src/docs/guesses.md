# Guesses — ICTJam_Vote (2026-11-29)

| missing | chosen | what it changes |
|---|---|---|
| where votes are stored | sheet ICTSUJam2026 via Apps Script (Koh 12:22, 12:24) | the source sheet stays read-only; Koh deploys the script |
| vote rules | as the old Google Form "ICT DESIGN JAM 2026 VOTE": 4 awards, 1 pick each (3 game + 1 animation), all required | 4 steps in the page |
| who can vote / identity | Koh 12:25: sign in with Gmail + a student id box | one ballot per Gmail, the last send wins |
| own group | Koh 12:27: may vote for own group | no lock |
| images | 16/19 games + 1/5 animations have a picture in the xlsx; image anchors in the sheet are off by a row for 4 pictures, so they were matched by looking at them | g2 Paralight = image11 (+ gif image15), g3 Just A Thought = image4, g8 BAD LUCK = image2.gif, g14 Running Pung = image18 (+ gif image16) |
| no picture | group 6 Super mega, 7 Say Aaah!, 16 Truck-san Delivery; animations 1,2,4,5 | card shows the group number |
| names | titles from the sheet (the old form says "Rail แหล่" for group 9; the sheet says "Outlaw Express") | sheet wins |

## Koh's decisions (2026-11-29)

| time | decision |
|---|---|
| 12:22 | votes go to a new Google Sheet |
| 12:24 | the sheet is `ICTSUJam2026` |
| 12:25 | students sign in with Gmail; the Gmail is recorded |
| 12:25 | a student id box stays |
| 12:26 | wireframe OK; theme art = the jam poster |
| 12:27 | a student may vote for their own group (no lock) |
| 12:30 | jam logo = the clean logo file; faculty logo: coming |

## Later guesses

| missing | chosen | what it changes |
|---|---|---|
| id check | 6–10 digits only; the server marks `in_roster` TRUE / FALSE from the sheet, never refuses | a typo still votes; Koh can filter |
| one id, two Gmails | both kept, the second row gets a note `same id` | Koh decides |
| G17 link | left out (it is an itch.io edit page, not public) | no open-link icon on Nang talung |
| sound | the engine's "coin" sfx on each pick, pitch up per pick | Claude cannot hear it |
