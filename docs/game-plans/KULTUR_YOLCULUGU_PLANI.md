# Yapım yönergesi: G06-05-03 Kültür Yolculuğu, "Şenlik Günü"

Branch `kultur-yolculugu`. Owner's decision 2027-01-01: play like the Kathmandu festival game, look from ai-portals, crowd from Waldo. Starts after Hazine Paylaşımı (01-05) and Harita Kaptanı (05-08). OpenMuseum is only an extra for the small town museum.

## Sources
| Source | Take | Right to use |
|---|---|---|
| nischal93-xyz/ek-din-kathmandu-ma | One festival day in an old town, morning to night, 7 missions, different small games in between, touch joystick, sunset and lights | NO licence: read and play for ideas and numbers only, our own code. Its people are crude: do not copy the look |
| emollick/ai-portals (local yerel kopya) | Worlds built in code: `thousand-kite-roofs`, `combed-sea` (ebru), `the-unspilling` (old Istanbul pastry kitchen), `shadow-theatre`; sky, water, building kit | CC BY-NC-SA 4.0. Non-commercial, credit, same licence for adapted parts. Put adapted files in their own folder `game/vendor-portals/` with licence, credit "Ethan Mollick / ai-portals" as the repo itself asks, and a list of changes. Read THIRD-PARTY-NOTICES.txt and the README's list of borrowed functions; drop pieces whose origin is unclear |
| gokayfem/waldo-stripes-soft | Crowd of animated people, stalls, carousel | MIT, licence text in `game/licenses/` |
| zDarius21/OpenMuseum | Walk-in museum room, guided close-up | MIT |
Never run install scripts of these repos on the machine outside a separate folder (`--ignore-scripts`).

## Learning: SB.6.1.2 (programme PDF p. 68-69, local yerel/MEB-kaynak)
"Kültürel bağlarımızın ve millî değerlerimizin toplumsal birliğe etkisini yorumlayabilme": a) inceler, b) bağlamdan kopmadan dönüştürür, c) nesnel, doğru ve anlamı değiştirmeden yeniden ifade eder.
The programme names the bonds: dil, din, tarih, sanat, gelenek-görenek; and cases of unity: millî ve dinî bayramlar, bayrak, afetlerde dayanışma. Cover all of them. Not 06-07 İyilik Şehri (helping as morals) and not 05-16 (Turkic world): here the question is always HOW a bond or value brings people together, and what happens without it.
A plain "match the custom to its name" is not the outcome.

## The game
A child prepares an Anatolian town (our own, no real town's name) for its festival day. The town is split at the start: streets do not visit each other, the square is dark. Every small game reconnects people, and the square fills, sounds and lights up. Walk between the games in the town itself, no menu chain.
Chain of different small games, 3-5 levels each, e.g.:
1. Davet: carry invitations door to door; choose words and language each neighbour understands (dil).
2. Yük: carry an old neighbour's load in balance through the steep lane (gelenek, yardımlaşma).
3. Aşure: cook from the recipe, share it out to the street (gelenek, paylaşma).
4. Ebru: make the pattern for the festival flag cloths (sanat); the combed sea as the big result.
5. Uçurtma: kite flying over the roofs among hundreds of kites, fair play (birlikte eğlenme).
6. Halay: davul rhythm, the line grows with every new person (ortak müzik, sanat).
7. Tören: national day in the square: flag, history tableau in the right order (tarih, bayrak).
8. İmece after the storm: the town repairs what the wind broke (afette dayanışma). No injuries, no fear scenes.
9. Meydan: light the whole square together; last level.
Learning sits in the action: a decision (whom to invite, who is left out, which custom answers this need) has a visible social result (the uninvited neighbour's window stays dark, the halay line breaks), then the child puts the link into words: picks or builds a sentence that keeps the meaning (c), later without help, later about a new town or case. Skill games never decide mastery. Random choice must not pass.

## Limits
- Religion only as a cultural bond: bayramlaşma, bayram visit, iftar table seen with respect. No worship scored, no holy persons, no verses or prayers.
- All regions and groups with respect; no stereotype, no "right" way of living, no political statement. Atatürk, flag and İstiklal Marşı only dignified and accurate; never as a game piece, prize or something that can be dropped or broken. Text of the anthem only from a verified official source, or leave it out.
- Customs must be true: source each one (Kültür Portalı, Kültür ve Turizm Bakanlığı, UNESCO list) in the provenance file. Kite, ebru, aşure, halay, imece: say where and when they belong.
- No time pressure while the child thinks. No 10-minute free play unless the owner asks. 12-year-olds, not babyish.
- Every question screen: what is wanted, what to do, what is done and left, within 3 seconds. Named things stand visible in the scene.

## Look
Clean and colourful like Messenger (messenger.abeto.co) for houses and people, kite sky and ebru sea from ai-portals. Graphics card 30 points with reasons. Visuals we lack: codex-imagegen. Measured on the owner's laptop while other work ran: kite world about 17 ms a frame, ebru sea about 33 ms at 1280x800: ebru needs lightening. Goal p95 < 25 ms at 1400x876.

Step 1 (stop, report): GDD, 20-level table with bond + decision + visible result + sentence for each, one corner of the town, TWO different small games with the walk between them (Davet and Uçurtma), right and wrong outcomes, frames in both sizes, frame times, side by side with the sources. I show this to the owner.
Step 2: 20 levels, tests, saves, KALAN_LEVELLER, independent review ≥ 75, each area ≥ 3.
