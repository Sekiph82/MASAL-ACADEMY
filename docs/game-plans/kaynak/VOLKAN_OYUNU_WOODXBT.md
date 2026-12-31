# The volcano game: the prompts and how it was built

By wood (@woodxbt): https://x.com/woodxbt
The post: https://x.com/woodxbt/status/2137225763908616247

Hey! This is everything from my post: the full prompt "Volcano game".

It is all yours. Use it any way you like and make great games. If you want to say thank you, follow me on X.
https://x.com/woodxbt

## How to use this file

1. Send this file to your AI coding tool.
2. Write: "Help me build a game with this prompt."
3. Change the prompt: put in your own hero, place and rules.

## The prompt: Volcano game

### Page 2: The main prompt

Send this page first. It gives the idea, the rules and the order of work.

THE GAME:

Build a third-person volcano boarding game that runs in the browser. Use Three.js for the picture and Jolt for the physics. A woman rides a board down an erupting volcano while a wall of ash comes down behind her. She has to reach the rescue ship before the ash reaches her. Someone who sees one frame must understand it in one second.

THE RIDER:

Orange heat suit with worn knees, white helmet, mirrored goggles, breathing mask, gloves with five working fingers, heavy boots, a small pack with rope. The board is scratched plywood on a steel base. Knees and hips take the bumps, the upper body stays quiet. Her boots never leave the board during a ride.

THE RIDE:

Gravity gives the speed. Left and right set the board on its edge. A soft turn keeps speed, a hard turn brakes and throws up ash. Crouch to go faster, hold jump to go higher. In the air she can spin, flip and grab. Keyboard, gamepad and touch do the same things. The game answers a key within 50 ms and starts again in under a second.

THE DANGER:

The ash cloud moves on its own. First there is thunder, then the light turns brown and small stones roll past. When it swallows her, she has two seconds to boost out. Riding close to glowing cracks or grinding on steel fills the boost.

THE ROUTE:

One ride without cuts, 3.6 km long, plus a short ride of 1.1 km through the same places. 1: the crater rim at sunset with a lava lake on the left and the sea ahead. 2: a wide black slope with falling lava bombs, whose craters become ramps. 3: a river of lava with drifting slabs that tip when she lands. 4: a dead white forest with goats running beside her. 5: a turquoise lava tube with walls to ride up. 6: an empty village with roofs, a bus and a church bell. 7: a cliff over the sea and one long jump to the ship. Then the next island begins and the score goes on.

SCORE AND GEAR:

Points are metres times tricks, grinds and near misses. Touching lava burns the board for three seconds, then she falls. Distance unlocks boards, suits and times of day. Nothing is for sale. Everything is saved in the browser.

THE SCREEN:

The start screen is the living game behind the title, with Play, best score and gear. During the ride show one small number in a corner and nothing else.

THE ORDER OF WORK:

First build one beautiful black slope that is fun for ten minutes. Then the rider and her movement. Then the cloud and the lava. Then the other places, one by one. Tricks, score and sound come next. Keep the last fifth of the time for checks and repairs.

### Page 3: Eight prompts for the details

Send them one at a time, when the game reaches that part.

1. THE ASH:

Make the ground from fifty dark greys, violet in the shade, with fine glass that sparkles. Every edge cuts a track with raised borders. Dust hangs behind her and the fire shines through it. Use three sizes of detail: for 50 m, 5 m and half a metre. No visible tiling.

2. THE LAVA:

Slow dark plates of crust that drift, break and close. Only the cracks are bright. The light of the lava falls on the suit, the board and the rocks around it. Show heat in the air above it.

3. THE CLOUD:

Ray march a rolling volume at half resolution. The foot boils forward, the folds rise, lightning lights it from inside. It casts a real shadow. It may never look like flat smoke pictures.

4. THE LIGHT:

Two lights fight: cold blue evening from above, hot orange from below and behind. Low sun, long shadows, haze in the distance. Keep the rider bright on dark or dark on fire. She is never lost in the grey.

5. THE MOVEMENT:

Blend the poses, add springs to hips, spine, head and arms, then fix boots and glove with inverse kinematics. Measure every contact: 2 cm at most. Let her look back at the cloud, wipe her goggles and raise an arm after a good landing. In a fall Jolt takes over body and board.

6. THE CAMERA:

Low and close, 4 to 7 m behind her, with a wide lens. It looks ahead, leans into turns and opens up with speed. It never goes through a rock and no tree hides her. Twice it swings round with her look over the shoulder.

7. THE SOUND:

Compose original music from slow drums and voices without words. It grows when the cloud comes near. Add deep rolls, late booms, soft ash under the board and breath in the mask. During the last jump leave only the breath. No sharp hiss.

8. THE PHYSICS:

Run Jolt at a fixed 60 steps per second and blend the poses between two steps. Draw and collide with the same height grid. Reuse the ground behind her for the way ahead. Move the whole world back to zero every kilometre.

SEND THIS AFTER EVERY STEP:

Play the game and take screenshots in every place. Look at them in full size and step through the movement at quarter speed. Write down the ten weakest things, the worst first. Repair the first three. Take the same pictures again and compare them side by side. Go back if it is not better.

SEND THIS AT THE END:

Test a computer, a phone held flat and a phone held upright. Play for ten minutes: frame time and memory must stay flat. Aim for 60 frames per second in 1080p. Pack everything into one static website with no requests to other servers.

### Page 4: Finding the horizon

01     FIRST PLAYABLE SLOPE

The board can already turn. Haze erases the sea and leaves the rider without a clear destination.

04     THE FIRST COASTLINE

The islands establish the drop. Sharp rocks on the right still take up much of the route.

10     THE LAVA LAKE

A fountain on the left puts warm light along the board. The ridge now separates the lake from the bay.

188     THE OPENING FRAME

The sun picks out a path across the water. A single rider, her shadow and the falling ground set the direction.

### Page 5: Where the rider touches down

01     THE FIRST RIG

A white helmet and orange suit let us test the silhouette while the rider was still a collection of simple shapes.

170     FROM HER LEFT SHOULDER

The face stays behind glass. A turn of the head, the visor reflection and the pull on the straps carry the gesture.

The board cuts a wide track. Her fingertips score a second line. We checked contact in slow motion and against terrain height.

57     A HARD LANDING

Jolt takes over the limbs when the rider hits. Body and board keep their own momentum as they slide apart.

### Page 6: One slope, two distances

FROM HEIGHTS TO TRIANGLES

The slope starts as a grid of heights. Each patch has 128 samples along each axis, half a metre apart. Adjacent patches share a row of heights, so the board can cross a seam without a step. Three.js draws the surface. Jolt reads the same heights for collisions. As the rider moves downhill, the game reuses distant patches behind her to build the route ahead.

DISTANCE FROM THE START TO THE DECK

1,535

2,050

2,580

3,120

3,570 1,090

Full descent Rush

A FIXED PHYSICS STEP

Jolt runs at 60 steps per second in WebAssembly. Between steps, the renderer blends the two latest poses. That keeps the board moving smoothly on a faster display.

KEEPING THE RIDER NEAR ZERO

Every kilometre, the game shifts the terrain and physics bodies together. Local coordinates stay small enough to preserve contact precision. The route still uses the full distance travelled.

### Page 7: Fire from below, ash from behind

Dark plates break up the surface. The brightest cracks cast warm light onto the board and the underside of the suit.

WEIGHT ON THE RAFT

A moving Jolt body lets the slab tip under the landing. The impact point sets where the first glowing fragments fly.

A shader samples a 128 x 128 x 128 volume along camera rays. Changing density gives the rolling cloud a solid leading edge.

On High, the renderer traces the cloud at half width and height. Scene depth keeps the nearest stones and the rider in front of it.

### Page 8: A change of light at speed

The canyon opens into a forest of pale trunks. Hoofbeats follow the animals' strides. A tree snaps across the route as the cloud reaches it.

We used the same openings in the roof to place light on the dust, the rider and the track. As she rides up the wall, her shadow climbs with her.

The exit frames the village against the sea. We added window frames and the accordion joint so the bus still reads as a vehicle under the ash.

### Page 9: The last jump

43.30 s    /    Play camera at the cliff edge

The camera looks down the arc early enough to show the deck between the steam columns. In a separate set of 82 launches at different speeds, 46 reached the ship and 36 fell short. We checked that the camera kept the rider in frame in both cases.

FROM THE BOARD TO THE CABLE

The landing starts a second phase of the ride. The board skids over wet metal until its nose meets the cable. The two winches pay out line, the brake clicks slow and the rider lifts her goggles. A turn back toward the volcano closes the shot.

### Page 10: What the rider hears

BREATH OVER THE SURF

At the cliff, a single control fades the music, the surf and even the echoes. Breath inside the mask stays audible until the board strikes the deck.

A BEAT FOR THE STEEL

The rail rings as the board slides. The bell sounds when its hinge swings. The 16-bar score changes tempo with speed and the distance to the ash front.

GAMEPLAY MIX    /    PEAK LEVEL IN EACH 0.1 S INTERVAL

### Page 11: The menu on a moving slope

ONE SET OF ACTIONS

The keyboard, gamepad and touch controls feed the same movement code. The game tracks each device separately. If a controller disconnects while a key is held, the rider keeps turning.

The wardrobe offers five boards, four suits and three times of day. A single browser profile stores the equipment and total distance. Each route keeps a separate best score.

### Page 12: Two cameras on one descent

14.01 S     PLAY CAMERA

The glow on the ground predicts the impact. A fresh lip under the board sends the rider over the crater.

The side view puts the rotation beside a falling rock. Two extra lights trace the fabric and the steel edge as the rider turns.

The sharp onset of the grind carries the cut from the roof to the bus.

3,339

55.65 s

Both recordings use the same timed inputs and the game's own sound.

### Page 13: Four rescues in ten minutes

Play camera during a keyboard test

Portrait layouts in Chromium

FRAME TIME   /   95TH PERCENTILE

One column per 15 seconds. The red line marks 17 ms.

ON THE TEST COMPUTER

The rider covered 14,695 m and reached a fifth island. The median frame took 8.3 ms. The slowest took 50 ms. After warmup, the scene held 196 geometries, 59 textures and 297 physics bodies. Reusing the first terrain tiles cut the slowest island change from 66.7 to 45.7 ms. In 32 simulated falls, the longest restart took 111 ms. The ten-minute test began with a 6.7 s cold start. We emulated touch and gamepad input in Chromium. Physical device latency remains unmeasured.

### Page 14: THE CABLE CATCHES

52.70 S    /    RESCUE

The camera settles behind the rider. The volcano that filled the opening frame now sits across the bay. Steam covers the change of island, and the next descent begins with the score intact.

Vite bundles the JavaScript and local assets into a static site. Three.js draws the world and Jolt runs the physics.

---

I share new repos and video prompts on X. See you there!
https://x.com/woodxbt
