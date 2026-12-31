# The parachute game: the prompts and how it was built

By wood (@woodxbt): https://x.com/woodxbt
The post: https://x.com/woodxbt/status/2137595760917045716

Hey! This is everything from my post: the full prompt "Parachute game".

It is all yours. Use it any way you like and make great games. If you want to say thank you, follow me on X.
https://x.com/woodxbt

## How to use this file

1. Send this file to your AI coding tool.
2. Write: "Help me build a game with this prompt."
3. Change the prompt: put in your own hero, place and rules.

## The prompt: Parachute game

### Page 2: The main prompt

Send this page first. It gives the idea, the rules and the order of work.

THE GAME:

Build a third-person wingsuit game that runs in the browser. Use Three.js for the picture and Jolt for the physics. A red parachute pack slips out of an open plane door. The pilot misses it by a finger and jumps after it. He has to catch it in the air, put it on and open it as low as he dares. Someone who sees one frame must understand it in one second.

THE CHASE:

The race is against the ground. No rings, no gates, no arrows in the sky. The pack is always the only pure red thing in the picture, with a blinking light and a long ribbon. It waits a little when it is far away and runs a little when it is near. The player must never notice that.

THE FLIGHT:

Work in metres. Gravity, lift and drag come from the pose of the body. Diving trades height for speed, up to 280 km/h. Flaring slows him down and costs energy. Flying close to rock, trees or water pushes air under the suit and makes him faster. So the dangerous line is the fast one.

THE CONTROLS:

Left and right bank. Down dives, up flares. Space rolls, B reaches, E opens the parachute. Keyboard, gamepad and two thumbs on a phone do the same things. The game answers a key within 50 ms and remembers it for 120 ms.

THE CATCH:

When the glove touches the pack, slow down for half a second. Fingers open, the cloth slips, the second grip holds. He swings it onto his back, two straps, click. The music stops.

THE SCORE:

Only now show one large falling number: metres above the ground. The lower he opens and still lands, the better the record. Every second he waits pays more.

THE CHAIN:

After the landing a plane comes in low with a hook and pulls him into the next jump. Each jump lasts 40 to 70 seconds and is harder than the last. Too low means a white screen and a new try in less than a second. No blood.

THE SCREEN:

The start screen is the living game behind the title, with Play, best height and gear. In flight show nothing except the number after the catch. Save records and gear in the browser. Nothing is for sale.

THE ORDER OF WORK:

First build one descent that is exciting with a plain body: canyon walls, flight, pack, catch. Then the pilot, his suit, his hands and the landing. Then the six places, one by one. Then the chain, score and sound. Keep the last fifth of the time for checks and repairs.

### Page 3: Prompts for the movement

The pilot, the pack, the canopy and the camera. Send them one at a time.

1. THE PILOT:

An athletic man in a dark blue wingsuit with worn white arm panels, a helmet with a mirrored visor, gloves with five working fingers and scuffed boots. On his back an empty harness with loose buckles. The missing pack must be seen at once.

2. THE SUIT:

The cloth is tight under pressure, trembles along its back edges and folds when he pulls in his arms. Take the strength and the speed of the trembling from the real air speed. It may never look like a loop.

3. THE BODY:

Blend the poses and add springs to hips, spine, head and arms. The head turns before the body banks. Arms sweep back to dive, legs correct, the shoulder braces before a hit. He nods to himself, checks the ground and flinches at rocks.

4. THE HANDS:

Fix the hands to the strap with inverse kinematics. The fingers close around it and nothing passes through. Measure every contact: 2 cm at most. Look at it at quarter speed.

5. THE CANOPY:

Red and white, opened cell by cell in less than half a second. The lines go tight, the legs swing forward, the sun shines through the cloth. Behind him it sinks onto the grass and crumples.

6. THE LANDING:

Three to five running steps, each foot planted once. No sliding. The grass bends, the heels leave marks. His shadow grows as he comes down and meets his boots at touchdown.

7. THE CAMERA:

4 to 6 m behind him and slightly above, one take without cuts. It leans by a third of his bank and opens from 55 to 80 degrees with speed. The middle stays sharp, only the edges blur. Add a setting for less movement.

8. THE PHYSICS:

Run Jolt at a fixed 60 steps per second and blend between two steps. The pack is a real body: it tumbles, bounces off rock and slides over roofs. Switch on continuous collision for fast bodies. After a light hit he spins and recovers, after a hard one Jolt takes over the whole body.

### Page 4: Prompts for the world

Six falls from the sky to the ground. In every place the pack escapes in a new way.

1. FJORD AT SUNRISE:

A sea of clouds, then a wall of 1000 m with climbers in a hanging tent, a waterfall the pack falls through, a narrow stone arch, boats, a village and a meadow.

2. CANYON AT NOON:

Red sandstone, light bouncing between the walls, dust. The pack lands on the roof of a freight train. Catch it before the tunnel.

3. STORM AT SEA:

Inside a thundercloud: hail, rising air, lightning that shows the pack for a blink. Below, a lighthouse and a carrier to land on.

4. CITY AFTER RAIN:

Between wet towers at night, over a street full of car lights. Guests at a dinner turn their heads. The pack slides down a glass roof. Then under the bridge.

5. BLUE ICE:

A narrow crevasse with light inside the ice, a faint aurora above, an avalanche that carries the pack.

6. THE SINKHOLE:

Steaming rain forest, birds that rise from the rim, then straight down into a round hole with a turquoise lake. Here the lowest records are made.

THE LIGHT:

One low sun with long shadows and haze, layer behind layer. Real mountains in the distance, no painted background. Every place gets one leading colour.

THE FEELING OF HEIGHT:

Put small things everybody knows on the ground: sheep, cars, boats, houses. Let his own shadow race over the land. Rock passes 2 to 4 m from the wing, sharp and huge.

THE SOUND:

Compose your own music from low strings and piano. Add deep wind, the drumming of the suit, breath and a heartbeat near the ground. The pack calls with two soft notes, faster when it is close. One full chord when the canopy opens. No sharp hiss.

SEND THIS AFTER EVERY STEP:

Play the game and take screenshots in every place. Look at them in full size and step through the movement at quarter speed. Write down the ten weakest things, the worst first. Repair the first three. Take the same pictures again and compare.

SEND THIS AT THE END:

Test a computer, a phone held flat and a phone held upright. Play for ten minutes: frame time and memory must stay flat. Aim for 60 frames per second in 1080p. Pack everything into one static website with no requests to other servers.

### Page 5: Three moments, two builds

Each row follows one camera position. At the door, look at the gap between the glove and the pack. In the valley, watch the shadow change size.

Two green lamps and a yellow threshold frame the exit.

Rock ledges close in on one wing. The other wing hangs over the valley.

Dense grass and the moving shadow give the last few metres a visible scale.

### Page 6: The second grip

The mirror finish on the visor catches the red pack. Below, the first grip slips. Watch the right shoulder move forward as the glove reaches again.

01    /    OVER THE WAGONS

02    /    CLEAR OF THE TUNNEL

Jolt advances in steps of 1/60 s. The hand follows the strap through the slow catch, then the pack moves onto the pilot's back. At the catch the music drops away.

### Page 7: Building the shoreline

From the air, the fjord needs a coastline that reads in a glance. We shaped the headlands along the flight path and cut a wider channel where the fishing boats turn.

FJORD     /     THE CLIFF AT WING HEIGHT

At the rock face

A few seconds earlier, that same coast fills the screen. We broke the wall into ledges and planted tufts on the flatter faces. The pilot's shadow skips from shelf to shelf as the gap closes. For the high setting, we packed 582,752 terrain triangles into ten meshes before the game loads.

### Page 8: Through the waterfall

We drew the stream and the detached spray along the same curve. At the lip, the water hugs the rock. Lower down, the crosswind pulls it apart into threads.

FJORD     /     THE FIRST CLEAR FRAME

A moment of white

At the crossing, a sheet of spray briefly hides the pack. The wind drops out of the mix. As the view clears, a rainbow arcs over the opening in the rock. The red ribbon comes back into view just ahead of the pilot.

### Page 9: Fjord and canyon

The cloud deck opens onto a sunlit wall and a long drop to the water.

A freight train carries the pack toward a tunnel. Dive to catch up.

### Page 10: Storm and city

Lightning picks out the ribbon. A carrier waits below the storm.

With the pack secured, the pilot dives under the bridge.

### Page 11: Glacier and sinkhole

The walls of blue ice funnel the pilot down a narrowing crevasse.

Birds scatter over the rim. Follow the pack into the basin below.

### Page 12: Grass under pressure

High over the valley, a field reads as bands of colour. At boot height, individual blades have to move. We divided the meadow into cells and used five densities of grass.

FINAL APPROACH     /     THE SHADOW CATCHES UP

Where the boots land

The closest blades bend under the opening canopy. Each heel leaves a mark at a fixed point in the field, so the footprints stay put as the camera moves. When the aircraft returns, its propellers send two bands of wind through the meadow.

### Page 13: A ten-minute flight test

TOUCH LAYOUT     /     390 x 844     /     BROWSER EMULATION

78,145

8.3 ms

12.5 ms

4.3 s

At 1920 x 1080 on High, the six routes filled the cache with 383 geometries and 89 textures. Those counts held steady on return visits. The browser reported no errors or external requests. Five frames exceeded 50 ms. Three came at startup, one on the first result (91.6 ms) and one on return to the plane (162.5 ms). The phone checks above cover framing and controls. They do not measure performance on a physical handset.

### Page 14: Lighting the trailer

The city windows made the dark suit hard to follow. For the trailer we attached two lights to the falling pilot. A warm edge picks out the sleeves and a cool reflection separates the helmet from the glass.

STORM     /     A FLASH ABOVE THE SEA

Two moving lights

We positioned both lights relative to the camera. In the storm, the warm edge turns blue to match the lightning. Across 23 shots the lighting changes with each location, while the flight still runs on the same Three.js and Jolt simulation.

### Page 15: Eleven metres

In the uninterrupted take, the pilot pulls at 40.70 seconds. The canopy fills, the lines go taut and the boots touch down less than two seconds later.

01    /    THE AIRCRAFT RETURNS

02    /    BACK INTO THE AIR

50.55 s

52.05 s

SIX ROUTES IN THE TRAILER

60 fps

1920 x 1080   /   STEREO

---

I share new repos and video prompts on X. See you there!
https://x.com/woodxbt
