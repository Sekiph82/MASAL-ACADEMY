# 30-technique graphics table (ERA standard)

What this game uses of `docs/ERA_GAME_GRAPHICS.md`. Frame rate and look on a real SM-X810 tablet are not measured.

| # | Technique | Here | Where / why not |
|---|---|---|---|
| 1 | Procedural Noise | used | day/places.js std() with ERA noise, normal and roughness maps |
| 2 | Normal Mapping | used | day/places.js std() with ERA noise, normal and roughness maps |
| 3 | Roughness Map | used | day/places.js std() with ERA noise, normal and roughness maps |
| 4 | Ambient Occlusion | approximated | contact shadow patch under every figure and thing (places.js contact); no screen-space AO |
| 5 | Soft Directional Shadows | used | soft shadow map from the sun (ERA configureDirectionalShadow) |
| 6 | High Poly Mesh / LOD | approximated | sculpted figures from lathes (day/kid.js); no LOD levels, few figures |
| 7 | Clearcoat | used | clearcoat on glossy materials (roughness < 0.35) |
| 8 | Planar Reflection | not used | no water or mirror surface in the school day |
| 9 | Volumetric Fog | not used | near scenes; fog would dull the named things |
| 10 | Motion Blur | not used | would blur the thing to be touched |
| 11 | Bloom | not used | no light source that a child has to see glow |
| 12 | ACES Tone Mapping | used | ACES tone mapping; painted backdrops and lettering excluded (toneMapped false) |
| 13 | HDRI Lighting | not used | tried: PMREM environment map cost about 0.5 s blocking at opening |
| 14 | PBR Materials | used | MeshStandard/Physical materials |
| 15 | Subsurface Scattering | not used | no close-up skin or leaves |
| 16 | Caustics | not used | no water |
| 17 | GPU Particles | not used | no dust or sparks in a classroom |
| 18 | Color Grading | not used | colours carry meaning (doors, tables) |
| 19 | Global Illumination | approximated | hemisphere light |
| 20 | Fresnel Rim Light | not used | not added |
| 21 | Depth of Field | not used | nothing asked about may be blurred |
| 22 | Camera Damping | used | camera damping when the view is dragged (day/main.js loop) |
| 23 | Squash and Stretch | used | thing answers a touch with squash and stretch (day/main.js act) |
| 24 | Coyote Time | not used | no jumping |
| 25 | Hitstop + Impact Frames | not used | no hits |
| 26 | Decals | not used | no marks left on surfaces |
| 27 | GPU Instancing | not used | too few repeated objects to matter |
| 28 | Vertex Wind | not used | no grass in 3D |
| 29 | Gerstner Waves | not used | no water |
| 30 | Secondary Motion | used | secondary motion of the bell |
