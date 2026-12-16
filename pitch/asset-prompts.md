# Asset prompts — กราฟิกสไลด์ Local Story Hub (สำหรับ ChatGPT)

## ที่มาของข้อมูล

repo `Local-Story-Hub`: `CLAUDE.md`, `spec.md`, `README.md` และ CSS ของเว็บ
เว็บไม่มีไฟล์ `.css` แยก สีจึงมาจาก `:root` ที่ประกาศซ้ำในทุกหน้าใน `docs/02-design/01-prototypes/prototype-v2/*.html`

| บทบาท | ชื่อตัวแปร | hex | ใช้ที่ไหนบนเว็บ |
|---|---|---|---|
| **หลัก** | `--color-clay` | `#B0673F` | ปุ่มหลัก ลิงก์ สีเน้นหัวข้อ (ใช้บ่อยที่สุด) |
| **รอง** | `--color-moss` | `#6B7355` | ป้ายสถานะ ปุ่มรอง |
| **เน้น** | `--color-ochre` | `#C99A44` | จุดเน้นเล็ก ๆ |
| พื้น / เส้น | `--color-paper` / `--color-ink` | `#F3EEE4` / `#2E2A22` | พื้นหลังทั้งเว็บ / ตัวหนังสือ |

## วิธีใช้

1. วาง **prompt 0 (style card)** ใน ChatGPT แล้วบันทึกภาพที่ได้เป็น `style-card.png`
2. ทุกชิ้นถัดไป: แนบ `style-card.png` แล้ววาง prompt ของชิ้นนั้น
3. ขอ PNG พื้นโปร่งใส ถ้าได้พื้นทึบ ให้พิมพ์ต่อว่า `Make the background fully transparent and export as PNG.`
4. บันทึกตามชื่อไฟล์ใน shot list ไว้ที่ `pitch/assets/`

> ตอนนี้ `slides.html` ยังไม่ได้ใส่ภาพชุดนี้ ได้ภาพครบแล้วต้องวางลงสไลด์อีกขั้น

---

## 0) Style card prompt

```
Create a STYLE REFERENCE CARD for an illustration set. Flat vector style.

Context (do not write any of this as text in the image):
- App: "Local Story Hub", a web platform where rural Thai communities tell their local stories with AI help, so travellers can find them.
- Users: community members, university communication-arts students, and travellers.
- Core task: a community member types three keywords, AI writes a short caption and an English translation, the story is published, and a traveller finds it.

Palette, use ONLY these colours:
- Primary  #B0673F (clay)
- Secondary #6B7355 (moss)
- Accent   #C99A44 (ochre)
- Ink for outlines and dark details #2E2A22
- Light fill #F3EEE4 (paper)

Layout: a clean grid on a transparent background showing
(a) five flat round colour swatches in the order above,
(b) four small sample objects drawn in the final style: a handwoven fabric roll, a clay pot, a rice-terrace hill, a map pin,
(c) one faceless stylised person (simple head shape with no eyes, nose or mouth) wearing simple rural clothing,
(d) one sample of the sparkle shape used to mean "AI".

Style rules: flat vector shapes, no gradients, no textures, no 3D, no drop shadows; slightly rounded corners; outline stroke in #2E2A22 about 2% of the image width, used sparingly; calm and warm, crafted rather than corporate.

Strictly: no text, no letters, no numbers, no logos, no labels, no app screens or UI, no real human faces.
Transparent background PNG. Aspect ratio 3:2 landscape.
```

---

## Shot list (9 ชิ้น)

| # | ไฟล์ | ใช้แผ่น | วางตรงไหน | อัตราส่วน |
|---|---|---|---|---|
| 1 | `01-hero.png` | 1 ชื่อโปรเจกต์ | ฝั่งขวา คู่กับภาพหน้าจอ หรือแทนภาพหน้าจอ | 3:2 |
| 2 | `02-problem.png` | 2 ปัญหา | ฝั่งขวา แทนกล่องค้นหาจำลอง | 1:1 |
| 3 | `03-dt-1.png` | 3 Design Thinking ขั้น 1 คุย/สังเกต | กรอบภาพขั้น 1 | 1:1 |
| 4 | `03-dt-2.png` | 3 ขั้น 2 Insight | กรอบภาพขั้น 2 | 1:1 |
| 5 | `03-dt-3.png` | 3 ขั้น 3 ต้นแบบ | กรอบภาพขั้น 3 (ตอนนี้เป็นภาพหน้าจอจริง เลือกใช้อย่างใดอย่างหนึ่ง) | 1:1 |
| 6 | `03-dt-4.png` | 3 ขั้น 4 ทดสอบ → แก้ | กรอบภาพขั้น 4 | 1:1 |
| 7 | `05-ai.png` | 5 AI ทำอะไร/ระวังอะไร | ฝั่งซ้ายใต้การ์ด หรือหัวการ์ด "AI ทำ" | 1:1 |
| 8 | `06-next.png` | 6 การใช้ต่อ | ฝั่งซ้ายเหนือรายการ 3 ข้อ หรือพื้นหลังจาง ๆ | 3:2 |
| 9 | `bg-shapes.png` | 1, 2, 3, 5, 6 | มุมสไลด์ ตั้งความโปร่งใสประมาณ 15–25% · **ไม่ใช้แผ่น 4** (แผ่นเปิดคลิปต้องเรียบ) | 3:2 |

แผ่น 3 ขั้น 1, 2, 4 ควรใช้ภาพหลักฐานจริงจากการลงพื้นที่ ถ้ามีภาพจริง ให้ใช้ภาพจริงแทนภาพประกอบ

---

## Prompts ทีละชิ้น

ทุก prompt ขึ้นต้นด้วยบรรทัดเดียวกันให้ ChatGPT ยึดสไตล์จาก style card ที่แนบ

### 1) `01-hero.png` · แผ่น 1 · 3:2

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred with generous empty margin: a small northern-Thai village on gentle rice-terrace hills. In front, a faceless community member holds up a handwoven fabric; small sparkle shapes in #C99A44 drift from the fabric along a dotted path toward a faceless traveller with a backpack, who looks at a single map pin. The scene reads as "a local story travelling to a visitor".

Primary colour #B0673F dominant, secondary #6B7355 for hills and plants, accent #C99A44 only for sparkles and the pin, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no logos, no app screens or UI, no phones or laptops showing screens, no real human faces (faces are blank shapes).
Transparent background PNG, subject centred. Aspect ratio 3:2 landscape.
```

### 2) `02-problem.png` · แผ่น 2 · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: a faceless traveller standing at a crossroads of several faint dotted paths that lead nowhere; around them float scattered, disconnected blank cards and an empty speech bubble, and one map pin lies on its side. Behind, a small village with a clay pot and woven fabric sits partly hidden behind a soft hill. Mood: "good stories exist, but nobody can find them". Calm, not dramatic.

Primary #B0673F for the hidden village, secondary #6B7355 for hills, accent #C99A44 used only on the fallen pin, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no question marks, no logos, no app screens or UI, no real human faces.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 3) `03-dt-1.png` · แผ่น 3 ขั้น 1 คุย/สังเกต · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: two faceless figures sitting on low stools under a simple wooden house eave, one a village elder holding a clay pot, the other a student holding a blank notebook and listening. Between them, an empty speech bubble in #F3EEE4 with a #2E2A22 outline.

Primary #B0673F, secondary #6B7355, accent #C99A44 small details only, outlines #2E2A22.

Strictly: no text, no letters, no numbers, no writing in the notebook or bubble, no logos, no app screens or UI, no real human faces.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 4) `03-dt-2.png` · แผ่น 3 ขั้น 2 Insight · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: several scattered blank sticky-note shapes and a few abandoned blank page frames converge into one bright simple lightbulb; the bulb glows in accent #C99A44. Small woven-fabric and clay-pot motifs sit on two of the notes to show they come from the community.

Primary #B0673F, secondary #6B7355, accent #C99A44 for the bulb glow only, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no writing on the notes, no logos, no app screens or UI, no human figures.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 5) `03-dt-3.png` · แผ่น 3 ขั้น 3 ต้นแบบ · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: simple building blocks being stacked into a small story-card shape, with a pencil and a ruler beside them, and a small sparkle shape on top block. It suggests "we built a first working version" without showing any screen.

Primary #B0673F for the blocks, secondary #6B7355 for tools, accent #C99A44 for the sparkle only, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no logos, no app screens, no UI elements, no devices with screens, no human figures.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 6) `03-dt-4.png` · แผ่น 3 ขั้น 4 ทดสอบ → แก้ · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: a faceless community member and a faceless student side by side; the community member points at a blank story card, and the student adjusts it with a small wrench; a curved arrow loops around them to show iteration.

Primary #B0673F, secondary #6B7355, accent #C99A44 on the arrow only, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no check marks with words, no logos, no app screens or UI, no real human faces.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 7) `05-ai.png` · แผ่น 5 · 1:1

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: three small simple keyword tokens (rounded pebbles, one with a woven-fabric pattern, one with a clay-pot shape, one with a leaf) pass through a gentle sparkle in #C99A44 and come out as two blank speech bubbles of different colours side by side (one #B0673F, one #6B7355) to mean "two languages". A small faceless hand rests beside the bubbles holding a pencil, to show a person checks the result.

Outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers, no flags, no logos, no robots, no app screens or UI, no real human faces.
Transparent background PNG, subject centred. Aspect ratio 1:1 square.
```

### 8) `06-next.png` · แผ่น 6 · 3:2

```
Use exactly the same flat vector style, palette and line weight as the attached style card.

Subject, centred: a winding path leads from the viewer up gentle rice-terrace hills to a small village; at the start of the path stands a blank pennant flag on a short pole (pilot site), and three stepping stones in a row lead toward it. Faceless figures of a community member, a student and a traveller walk together on the path.

Primary #B0673F for the flag and roofs, secondary #6B7355 for hills, accent #C99A44 for the three stepping stones, outlines #2E2A22, light fills #F3EEE4.

Strictly: no text, no letters, no numbers on the stones or flag, no logos, no app screens or UI, no real human faces.
Transparent background PNG, subject centred. Aspect ratio 3:2 landscape.
```

### 9) `bg-shapes.png` · แผ่น 1, 2, 3, 5, 6 · 3:2

```
Use exactly the same flat vector style and palette as the attached style card.

Subject: a loose set of decorative background shapes only, arranged mostly near the four corners with the centre left empty: soft organic hill curves, a woven-pattern strip, small leaves, dotted path lines and a few tiny sparkles. Low visual weight, meant to sit behind slide content.

Colours: #B0673F, #6B7355, #C99A44 and #F3EEE4 only; no outlines.

Strictly: no text, no letters, no numbers, no logos, no app screens or UI, no human figures.
Transparent background PNG. Aspect ratio 3:2 landscape.
```
