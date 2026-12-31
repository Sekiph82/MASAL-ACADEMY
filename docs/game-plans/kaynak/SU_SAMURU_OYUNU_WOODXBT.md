# The otter game: the prompts and how it was built

By wood (@woodxbt): https://x.com/woodxbt
The post: https://x.com/woodxbt/status/2138323810407628885

Hey! This is everything from my post: the full prompt "Otter game".

It is all yours. Use it any way you like and make great games. If you want to say thank you, follow me on X.
https://x.com/woodxbt

## How to use this file

1. Send this file to your AI coding tool.
2. Write: "Help me build a game with this prompt."
3. Change the prompt: put in your own hero, place and rules.

## The prompt: Otter game

### Page 2: The main prompt: how it plays

Send pages 2, 3 and 4 first, as one text.

THE GAME:

Build a complete, original 3D browser runner. The first second should tell a joke. A damp little river otter called Pim tears down a sunlit quay with a stolen tangerine between his teeth. A furious goose appears at the bottom of the picture. Seven bright fruit are bouncing in a woven basket on Pim's back. Every bite of trouble makes the load taller.

HOW IT PLAYS:

Run forwards automatically along a bending street with three lines of travel. Switch with the arrow keys, the left stick or a horizontal swipe. A tap, Up, Space or A jumps. Down, Shift, B or a downward swipe puts Pim flat on his belly. Holding the slide on a wet stretch makes him accelerate. Link puddles together for a longer skid. Give a lane change about a sixth of a second, buffer a jump for 120 milliseconds and allow 100 milliseconds of grace past an edge. Show a short cue before the first unfamiliar action. Let an experienced player skip all instruction.

Each apple, plum, pear, banana, peach, cherry and tangerine adds to the load. Give each market a rare melon the size of Pim. Keep the current load in one small counter. A taller pile swings farther. A low gate shaves fruit off the top. A light hit spills some, and Pim can catch the loose fruit again for two seconds. A hard hit or a second stumble ends the run. Make the chase audible first. One goose becomes five. A fishmonger's cat, a chef on a tricycle and a whole brass band join in.

A friend waits in a little boat or cart. Jump beside the flag to throw the pile into the hold. These fruit are safe. Score the highest combined total of safe and carried fruit. Offer three rotating tasks and a shop where banked fruit buy visible basket upgrades, a stronger tail, longer slides, more help, extra stops, hats and capes. Save progress and settings locally. Restart in under a second.

### Page 3: The main prompt: the journey

DESIGN SIX DISTINCT JOURNEYS:

Start with wet stone, slatted decks, fish stalls, hanging nets and sailing ships in gold mist. Lift a boat over the road. Bend the quay past a lighthouse and waterfalls. Let a rainbow form in the spray.

Enter a vaulted spice bazaar at noon. Light shafts break through a patterned roof. Slide through seven heaps of pigment that cling to wet fur. Bounce up striped awnings, then open a parasol above domes and the sea.

Dive into a rainy canal at dusk. Reflect amber windows in indigo water. Put paddling duck feet, drifting bubbles, wavering light and a moment of near silence underwater. Surface on a passing gondola and shake off the drops.

Run through a glass palace with giant leaves, macaws and fountains. Break a skylight and bring rain inside. Balance on a rolling cheese and knock market stalls apart on the stairs.

At blue hour, show a mountain town with chimney smoke, warm kettles and frosted pines. Carve a trail in the snow, slide through a blue ice cave and fly over a gorge.

End the first circuit under paper lanterns. Put reflected fireworks in puddles. Run along a paper dragon past giant glowing animals. Let the player look back at the whole mob. When Pim hits a lantern post, release the tower in slow motion. He sits down, finds an apple, meets the viewer's eyes and takes a bite.

Give each place 25 to 40 seconds on the first circuit, with a new composition or challenge every eight to twelve seconds. Use a ferry, a slide, a barrel tunnel and a cable car between them. Raise speed in small steps with brief rests. Shuffle the next circuit. Include a shorter playable route as well. A tea tray, bees and a firework should change how the player moves or collects fruit.

### Page 4: The main prompt: the build

BUILD THE PICTURE:

Use Three.js, custom shaders and Jolt running at a fixed 60 Hz. Drive an actual collision body with target velocities. Keep about forty physical fruit in contact around a flexible support. Collapse older fruit into a cheap reserve. Use Jolt for impacts, constraints and debris. Check contact in slow motion and keep planted feet within two centimetres of their mark.

Sculpt a round otter with reflective eyes, whiskers, wet clumps of fur, a stitched teal rain cape and a heavy tail. Layer a gallop with spring motion, gaze, blink, recoil and a paw that braces the basket. Use a low, damped, wide camera. Cast ahead of it to avoid walls. Keep something close to the lens, a clear path through the middle and a recognisable distant silhouette.

Build physically shaded surfaces at three scales. Give every district its own hour, sky, dominant colour and reflected light. Render wet reflections, moving shadows, contact ripples and soft spray.

Compose an original little street orchestra with accordion, clarinet, low brass, plucked strings and hand drums. Each pickup advances a phrase. Change the footfalls with the surface.

WORK IN PASSES:

Spend at least seven productive hours. Start with one playable harbour. Prove the movement, then build each place separately. Divide the hero, environments, effects, interface and sound among specialists with clear file boundaries. After every pass, inspect real frames and short clips, compare with the last version and have a fresh reviewer rank ten faults. Fix the worst three and shoot again. Test keyboard, controller and touch. Measure frame pacing and memory over ten minutes. Aim for 60 frames per second on desktop and at least 30 on a phone. Deliver a self-contained static site with a live title screen, Play, best score and a copyable build prompt. Record the real game in one continuous take and make a separate short trailer with deliberate camera moves, extra light and no captions.

### Page 5: Prompts for Pim

Send them one at a time.

1. THE BODY:

A river otter the size of a dog. It runs on its hind legs and slides flat on its belly. Small round ears, a wet nose, whiskers and a thick tail that works as a rudder. 60 to 150 thousand triangles, with a near and a far version.

2. THE CLOTHES:

A short teal oilskin cape with stitched hems and drops of water. A wicker basket on leather straps.

3. THE EYES:

Dark and lively, with a real reflection. Eyes and brows show what Pim thinks. Pim never talks.

4. THE FUR:

Short and dense, in wet clumps. Use 24 to 40 layers of shells or fins near the camera and a map for the clumps. The fur gets wet in water and dries in the sun. Against the sun, light comes through the edges. Measure the cost in the first hour.

5. THE COMEDY:

Pim looks back over the shoulder with a guilty face, chews while running and catches a falling cherry with the mouth. He shakes off water like a dog, holds the tower of fruit with one paw when it leans and claps after a new record.

6. THE MOVEMENT:

A bouncing gallop with stretch and gather. The belly wobbles on a spring and the tail swings against the turn. Pim slides with spray, bounces off awnings and swims like a torpedo.

7. THE LAYERS:

Blend the poses with inertia. Add springs to hips, spine, head and arms, then fix the paws with inverse kinematics. The head looks where Pim is going. A small movement comes before every big one and another one follows it.

8. THE CONTACT:

Paws land exactly and do not slide or sink. The belly touches the ground in a slide. Measure every contact: 2 cm at most. Look at the clips at normal and at quarter speed, from all sides, near and far.

9. THE CRASH:

Pim clips a lantern pole and the tower comes down in half speed. He sits in the middle of the fruit, looks at the player and bites an apple. The next try starts in under a second.

### Page 6: Prompts for the run

The fruit, the tower, the chase and the shop.

1. THE PATH:

Pim runs forward on a path three bodies wide. A change of line takes 0.16 s and the body leans into it. Up jumps, down slides on the belly. On wet ground the slide gets faster, so water is the good thing to look for.

2. THE FRUIT:

Fruit is the score: apples, tangerines, plums, bananas, cherries, pears and peaches. Every place has one rare melon as big as Pim. Each fruit flies to the basket and lands on the tower as a real body.

3. THE TOWER:

Keep up to 40 real bodies on the tower. The pile below them is one cheap shape and the counter goes on. Weak springs join the fruit to a hidden spine, so the tower sways and does not explode. A taller tower swings wider.

4. THE BANK:

Friends wait beside the path in rowing boats and carts. A jump past them throws the whole tower over and the fruit is safe. The player always has a choice: go on or bank it.

5. THE MISTAKES:

After a light hit some fruit falls and Pim has two seconds to catch part of it. A hard hit or a second stumble ends the run. Low gates knock the top off the tower.

6. THE CHASE:

First one goose, then five, then a fishmonger's cat, a chef on a delivery tricycle and a brass band. The player hears them before he sees them. They come into the picture when Pim stumbles.

7. THE FEEL:

The first response comes within 50 ms. Remember a key for 120 ms and allow a jump 100 ms after the edge. Hit boxes are 15 percent smaller than they look.

8. THE HELPERS:

Each one changes the movement for 6 to 10 seconds. Umbrella: glide over roofs.
Tea tray: surf on stairs and water. Rolling cheese: balance on top and flatten everything. Bees: collect fruit. Firework: skip a street in one jump.

9. THE SHOP:

Banked fruit buys better baskets, a longer slide, a stronger tail, longer helpers and a second friend's boat. Every upgrade is visible on Pim. Capes and hats are earned only by playing.

10. THE PACE:

The run is endless. It gets faster in steps, with a short rest after each one. Show three small tasks at a time, for example: slide 300 m without standing up. After a crash show how many fruit were missing to the record.

### Page 7: Six prompts for six markets

Between them: a chute, a cable car and a ferry.

1. The harbour:

Wet cobbles, fish crates, ropes, sails, golden mist and gulls. Hazards: rolling barrels, swinging nets and a crane load. Surprise: a whole boat is lifted over Pim.

2. The spice bazaar:

Shafts of sun through holes in the vault, heaps of spice, brass lamps and carpets. Hazards: porters and falling carpet rolls. Surprise: a slide through seven hills of colour that stay on the fur.

3. The canal town:

Lit windows, reflections, bridges and washing lines. Gondolas are moving platforms. Surprise: Pim dives and runs along the bottom in silence, with light from above.

4. The glass palace:

Iron and glass, giant leaves, fountains and parrots.
Hazards: gardeners' carts and falling panes. The sprinklers are good. Surprise: the glass roof bursts and the rain comes in.

5. The snow market:

Lanterns, breath in the cold air, steam from kettles and ice slides. Surprise: the whole street is one icy slide with a jump over the valley.

6. The night festival:

Paper lanterns by the thousand, fireworks in the puddles and a parade of huge paper animals.
Surprise: Pim runs along the back of a paper dragon.

### Page 8: Prompts for picture and sound

Send them one at a time.

1. THE LIGHT:

One low sun with long shadows and a sky that matches it in direction and colour. Add ambient occlusion and bounce light. Dark things stand near the camera, bright haze far away. Shadows are deep but never black.

2. THE MATERIALS:

Physically based, with three sizes of detail: for 50 m, 5 m and half a metre. Break every repetition with stains, random turns and wetness. Edges are bevelled and worn. Fur, cloth, leaves and fruit let the light through.

3. THE COLOUR:

The strongest colour belongs to the fruit. Everything else is calmer. Each place has one leading tone. The path is always the easiest thing to see.

4. THE DEPTH:

Something large passes close to the lens. Pim and the path are in the middle. Far away stands a huge world with a shape people remember, with birds, smoke, boats and moving clouds.

5. THE GROUND:

It changes all the time: tracks, spray, chips, wet reflections and moving shadows.

6. THE CAMERA:

At knee height, 4 to 7 m behind Pim, 24 to 28 mm. It looks ahead, leans into turns and opens from 55 to 80 degrees with speed. One take without cuts. It never goes through a wall. Add a setting for less shake.

7. THE EFFECTS:

Soft particles that take the light of the place, thick near the source. Little motion blur, more at the edges.

8. THE SOUND:

A small street orchestra with its own music: clarinet, accordion, pizzicato, tuba and light hand drums. Every fruit plays the next note of the tune. Paws sound different on stone, wood, snow and water. The honking of the geese is the threat. No sharp hiss and no shakers.

9. NOT ALLOWED:

Grey boxes, flat painted backgrounds, visible tiling, milky haze over the whole picture, crushed blacks, glowing outlines, plastic skin, neon menus, advertising and texts that float in the world.

10. OUR OWN WORLD:

Own name, hero, places, music and sounds. No brands and no known characters. If something starts to look like a known game or film, change it.

### Page 9: From the quay to the canal

One line for every shot of a run.

The theft

Find the tangerine between Pim's teeth. Bring the first goose in low on the left.

Under the stall

Skim the stones, miss the vendor's hands and catch the falling cherries.

A turn too fast

Lean away from the heavy basket. Keep the barrels and suspended boat in view.

Seven colours

Cross from shade into dust. Let each heap leave its colour on the next slide.

Above the roofs

Bounce off both awnings. Hold the high view just long enough to see the sea.

The dive

Give the runner a second in the blue. Rise, land and shake off the canal.

### Page 10: From the boat to the bite

One line for every shot of a run.

The handoff

Jump at the apple flag. Arc the fruit into Pip's boat and show the deposit.

A rare melon

Let the macaw lead the turn. Drop the heaviest fruit onto a fresh stack.

On the wheel

Roll through the furniture. Leave space at both edges for the broken pieces.

The pursuers

Climb the dragon and turn the camera to reveal the growing crowd.

One last bite

Clip the lantern post. Settle the avalanche in slow motion. Look up and take a bite.

CONTINUOUS TAKE:

50.4 seconds

The bot used player controls on the shorter Express course. The camera, light and physics ran in the game. The only overlay is the live fruit tally and its deposit receipt.

### Page 11: Prompts for the work

The order, the team and the checks.

THE ORDER OF WORK:

First one market with 30 seconds of play: hero, camera, light, one hazard and one reward. Make it feel right with plain shapes, then make it beautiful. Then the hero and the movement. Then the other markets. Then score, upgrades, sound and touch. Use the rest of the time for checks and repairs.

THE TEAM:

If your AI tool can run several agents, give each one its own part: hero, movement and camera, one for each market, light, effects, game loop and screen, sound. Two agents never write the same file. Agree on names, units and axes first.

A TASK FOR AN AGENT:

Say the goal in one sentence. Name the shot it serves, the files it may write and the pictures it must deliver.

THE PHYSICS:

Use Jolt for everything that moves by force, at a fixed 60 steps per second. Keep fewer than 250 awake bodies. Prepare broken pieces beforehand, swap them in at the moment of the hit and hand over the speed.

THE BUDGET:

At 1920 x 1080: 250 draw calls, 2.5 million triangles and no frame above 50 ms after the first seconds. The first download stays below 40 MB. Build the street from pieces and reuse them behind the player. Move the world back to zero every 1000 m.

THE SCREEN:

The start screen is the living game behind the title, with Play and the best score. During the run show one number in a corner. No account. Records stay in the browser.

SEND THIS AFTER EVERY STEP:

Take pictures of every place and film 5 to 10 seconds of movement. What is flat, repeated, plastic, empty, floating or sliding? Write down the ten weakest things, the worst first. Repair the first three. Take the same pictures again and compare them side by side. Go back if it is not better.

SEND THIS FOR THE MARKS:

Give marks from 1 to 10 for hero, ground, distance, light, motion, effects, feel and sound. Someone who did not build it gives the marks. Everything below 8 is the next job.

SEND THIS AT THE END:

Play for ten minutes: frame time and memory must stay flat. Test a computer and a phone, held flat and upright. Pack everything into one static website with no requests to other servers.

### Page 12: The first second

01  /  FIRST HARBOUR BUILD

02  /  RELEASE CAMERA

What did Pim steal, and who saw it?

BEFORE THE TURN:

The first camera followed the basket. From that angle the otter was almost anonymous. Even the tangerine was invisible. The pale mist also put the fruit, masts and distant buildings on the same plane.

THE NEW OPENING:

We moved the camera off the centre line, turned the head into the light and brought one furious goose into the foreground. Dark shop fronts frame a bright strip of wet road. The first fruit trail begins on that strip.

### Page 13: The guilty look

FACE STUDY   /   RIM LIGHT AND REFLECTED SKY

SLIDE   /   RECOVERY AND COUNTERWEIGHT

PROMPT:

Sculpt a damp river otter with a stitched teal rain cape. Let the cheeks swell around the stolen fruit. Keep the eyes on the escape route until the stack starts to tilt.

ANIMATION PASS:

The legs follow a gallop cycle while a second layer steers the head and tail. A planted paw holds its mark through the stride. The fur shader bends neighbouring hairs into clumps, then changes their sheen as water and dye accumulate.

### Page 14: How much can Pim carry?

67 FRUIT ON BOARD

PROMPT:

Let a player feel the weight of the prize. Stack every new fruit above the basket. Let the load swing wide on a turn, give the otter a chance to steady it and let a hard collision send everything flying.

JOLT AT 60 HZ:

Jolt simulates up to 40 fruit in the visible pile. Older fruit move to a reserve hidden below the rim and still count towards the score. Jump at the apple flag to send the stack to Pim's friend Pip. That fruit stays safe even if Pim crashes.

1.6 m

120 ms

100 ms

GRACE AT THE EDGE

2 s

### Page 15: Daybreak Quay

354 m

0 TO 354 M

PROMPT:

Put a square sail close to the camera. Lift a boat across the road. Turn the quay towards a lighthouse and let the waterfall throw a rainbow into the runner's path.

STONE, SPRAY AND THE TIDE:

A second camera renders a smaller reflection for puddles. Ripples spread from the planted toes. The crane and rigging move above the running line while the lighthouse stays visible across the bay.

### Page 16: The Saffron Exchange

372 m

354 TO 726 M

PROMPT:

Lead Pim through seven heaps of colour under a patterned vault. Keep the dye on the fur. Let two lengths of striped canvas carry the chase up to the tiled domes.

FROM CLOTH TO FLIGHT:

The fabric and the feet share one compression curve. A slow replay showed rolls of cloth poking through the first awning. Lowering its shelf by 19 cm kept the fabric clear at full stretch.

### Page 17: Lantern Canals

392 m

726 TO 1,118 M

PROMPT:

Reflect the amber windows in indigo water. Follow Pim below the paddling ducks, then bring the camera up as the otter lands on a passing boat and shakes off the rain.

AT THE WATERLINE:

Rain dimples the water above a second, blue world of paving and bubbles. We checked two moving decks against the paws with 82,800 ray paths. The largest sampled toe error was just over a millimetre.

### Page 18: The Crystal Orangery

403 m

1,118 TO 1,521 M

PROMPT:

Race a macaw under a glass roof. Put a whole melon at the top of the basket. Ride a cheese wheel down the steps, straight through the nursery carts.

TWO WAYS DOWN THE STAIRS:

The wheel grows to fill the gap beneath the feet. At impact, prepared pieces replace a solid cart and Jolt takes over. Miss the wheel and the fruit veers to the walkable side of the chairs.

### Page 19: Frostflower Pass

422 m

1,521 TO 1,943 M

PROMPT:

Start among glowing kettles and smoking chimneys. Duck under the tea stall, drop into a blue cave and clear the whole valley in one long jump.

A CLEAR FACE ABOVE THE GORGE:

Reflections follow the slope of the ice. Snow kicks up at each footfall. During the jump we aimed the breath lower so that a turn of the head still reveals the eyes against the sky.

### Page 20: Moonkite Parade

448 m

1,943 TO 2,391 M

PROMPT:

Fly above lanterns on a firework. Land near the paper dragon and climb between its fins. Give the player one safe moment to turn and count the pursuers.

A MOVING CROWD:

The spine climbs more than six metres above the street. A clear stretch of scales leaves room for a backward glance. The geese now have a cat, a chef and an entire brass band for company.

### Page 21: A different way back

TEA TRAY   /   SURF

PROMPT:

Make every helper change a decision. A tray should let Pim surf. Bees should bring fruit across lanes. A firework should lift Pim above the market to reach a second line of fruit.

THE RETURN JOURNEY:

A circuit covers 2,391 metres. On later circuits, the district order and up to five sections per market change. We shift fruit, hazards and steering instructions together so the player can still read a way through.

FIRST CIRCUIT   /   TARGET SPEED IN METRES PER SECOND

Quay

9.00 to 10.15

Bazaar

10.10 to 11.25

Canals

11.10 to 12.20

Orangery

12.00 to 13.26

Pass

13.00 to 14.08

Parade

13.95 to 15.18

### Page 22: What survives a crash

PROMPT:

Keep one number in the corner. Let three errands run in parallel. Bank fruit with Pip and spend it on a stronger tail, a deeper basket or another stop. Show each purchase on the otter.

AT THE OUTFITTERS:

A better basket saves more fruit after a stumble. Each slide upgrade buys 0.15 seconds. The helper upgrade adds 0.48 seconds per level. Six capes and five choices of headwear include the original teal cape and bare ears.

STEER:

Arrows, stick or swipe

JUMP:

Space, A or tap

SLIDE:

Down, B or swipe down

LOOK BACK:

E, X or touch and hold

### Page 23: The quietest second

PROMPT:

Let a clarinet lead a street band. Add accordion and plucked strings, then a cornet at the parade. Turn pickups into a rising phrase. Take a breath with the diver and leave room for a last crisp bite.

EIGHT SECONDS OF THE GAMEPLAY MIX:

This waveform comes from the stereo mix. Below the surface, air and music give way to bubbles. The mixer takes 800 audio samples per channel for each film frame. The final run measures -14.6 LUFS with a true peak of -2.1 dBTP.

### Page 24: Light for the second camera

TRAILER PROMPT:

Start on the culprit's face. Follow the fruit, the pursuer and the horizon across six markets. End with the bite. Keep the film free of titles.

CAMERA AND LIGHT:

Each shot uses the game scene with a dedicated camera move. Two extra lights separate wet fur from the street. Amber and blue trade places as the chase crosses the water.

### Page 25: What the browser runs

GAME AND FILM MEASUREMENTS

Gameplay frames

3,024

Peak draw calls in Express

Peak triangles in Express

2,327,953

Static site

14.0 MiB

Sound

48 kHz stereo

Trailer

52.27 seconds

RENDERING AND SIMULATION:

Three.js supplies WebGL rendering. Half-float colour passes through ambient occlusion, bloom, ACES tone mapping and edge smoothing on high quality. The next district starts loading 200 m before the crossing. Jolt runs in WebAssembly.

REVIEW PROMPT:

Replay a fixed route with the bot. Look for an unreadable turn, a slipping paw or fruit passing through the weave. Compare the same frames after each change. Check touch, keyboard and controller input, then repeat under sustained load.

All images are captures from the game or its in-engine trailer. The two shore materials use CC0 textures from Poly Haven. The build includes software notices, texture credits and a plain-text copy of the complete prompt.

---

I share new repos and video prompts on X. See you there!
https://x.com/woodxbt
