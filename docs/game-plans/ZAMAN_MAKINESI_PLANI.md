# Yapım yönergesi: G06-05-04 Zaman Makinesi, built on Looptown

Branch `zaman-makinesi`. Owner's decision 2027-01-01: Looptown is the source (it replaces Life Restart).

## Sources
- cxkki/looptown, commit f08aba3c5991483354fb63021234f1cce84e85d1, MIT, "Copyright (c) 2026 cxkki". Code may be used directly; ship its licence and three.js's in `game/licenses/`. All models, textures and sound are made in code.
- Method only: emollick/historical_fun (MIT): weigh the evidence, state the conclusion and how sure you are.

Take: third-person walk, rope swing and zip, doors opened anywhere, different world behind each door, seeing the other world through the door, speech bubbles, photo mode, notebook, round map, the clean outlined look of its people.
Remove: police, stealing cars, money, the gun shape. Doors are opened with a time compass. No "nothing to do": every door has a reason.
Rename and redraw: its hero, townspeople, jokes and worlds are its own; ours are ours.

## Learning (programme PDF p. 76-79, local yerel/MEB-kaynak)
- SB.6.3.1 Türkistan'da ilk Türk devletleri (Asya Hun, Göktürk, Uygur): short first doors only; the subject itself belongs to Bozkır Macerası (05-05).
- SB.6.3.3 İslamiyet'in kabulüyle sosyal ve kültürel değişim: analyse from sources, conditions of the time, compare with today (Karahanlı, Gazneli, Büyük Selçuklu).
- SB.6.3.4 XI-XIII. yüzyıllarda Anadolu: çözümle, sınıflandır (askerî / siyasi), etkisini yorumla. Named in the programme: Malazgirt, Haçlı Saldırıları (I, II, III), Miryokefalon, imar ve iskân çalışmaları.
Not here: trade roads (İpek Yolu 05-06), Islamic science (Medeniyet Kurucusu 05-07).

## The game
The town curls over the child's head like a clock: each quarter is an age, doors lead into it. Something in today's town is missing or wrong (a bridge, a caravanserai, a word, a pattern), because its cause in the past was lost. The child works out from evidence which age it comes from, opens the door there, finds out what happened, and brings back the explanation; the town repairs itself visibly.
Different small games, not one repeated form, e.g.: opening the right door from clues; comparing two sources that disagree; swinging between caravanserai roofs to put the events on a walkable time line; before/after of one street (what changed, what stayed, why); sorting campaigns and rebuilding work and linking cause to result by building the road between them; explaining to a townsperson in the child's own sentence.
A date is never the whole question: order AND cause. Wrong door: the age is real and consistent, and what the child sees there shows why the clue does not fit. Guessing doors must not pass. Swinging skill never decides mastery.

## Limits
- Battles are told through map, flags, letters and results; no fighting by the child, no blood, no enemy caricature. Crusaders, Byzantines and others with respect.
- No prophets, caliphs or other holy persons shown; belief is never scored; religion as social and cultural change, as the programme states it.
- Historical people only as the sources allow; no invented quotations. Every clothing item, building, date and cause has a source in the provenance file. What historians dispute is said as disputed.
- No clock while the child thinks. No 10-minute free play unless the owner asks.
- Question screens: what is wanted, what to do, done and left, within 3 seconds; terms explained in one line the first time.

## Weight and touch
Measured at 1280x800 on the owner's laptop while other agents were working: about 50 ms a frame in the middle, 100 ms at p95. Goal p95 < 25 ms at 1400x876. First step is therefore a lighter town (fewer houses per frame, cheaper bloom and outline), one age loaded at a time. It has no touch control: joystick, look by drag, jump, swing/zip on tap, door button.

Step 1 (stop, report): GDD, 20-level table (outcome step, evidence, action, true answer with source, wrong answers and reasons), lightened town, one age behind a door with two different small games, both outcomes, frames in both sizes, frame times before and after. Shown to the owner.
Step 2: 20 levels, tests, saves, KALAN_LEVELLER, independent review ≥ 75, each area ≥ 3.
