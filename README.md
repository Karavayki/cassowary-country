# Cassowary Country

**Play it at https://karavayki.github.io/cassowary-country/** (desktop with mouse and keyboard
is best; phones and tablets get on-screen controls).

Defend a little sheep farm in the Australian bush from cassowaries, armed with twenty tennis
balls, a few boomerangs and Blue, your Australian Shepherd. One kick and it's over.

![The farmer and Blue in the long dry grass in front of a Queenslander homestead with a striped curved verandah roof, golden-hour light](docs/screenshot.png)

A soft, cel-shaded 3D game written with [three.js](https://threejs.org/). The whole game is one
static HTML page (the two character models are embedded in it) with no servers or downloads
beyond three.js itself.

## How to play

Cassowaries keep wandering out of the gum trees onto your sheep run, a few more every minute.
They spread themselves evenly over the farm, so as their numbers grow they have to come closer
to you. The ones nearest to you get more and more worked up until one charges. Bounce tennis
balls and boomerangs off them to shoo them back into the scrub.

- **Twenty balls in hand.** You can carry at most 20 tennis balls. Every throw stays where it
  lands, so you have to walk over the balls to pick them up again. Loose balls glow faintly in
  the grass under a pale beam of light.
- **The house store.** A basket on the homestead verandah holds 300 spare balls for the whole
  game. Walk up to it to top up to 20. Once they're gone they're gone: a new level does not
  refill it.
- **Boomerangs from level 2.** Each new level gives you a fresh set of boomerangs. Every level's
  boomerangs fly farther and hit harder than the last, but you get fewer of them (ten at
  level 2, then eight, six and so on, down to two). A boomerang thrown close to a cassowary bends in
  toward it, more surely the nearer the crosshair is to the bird and the closer the bird is; aim
  wide or at the edge of its reach and it may sail past. When a hit is all but certain, a dotted
  line of the flight and a ring on the bird fade gently in. Then it loops left and comes back to
  you. If it hits a bird or a tree it drops under an orange beam, and you have to go and fetch it.
- **A fighting staff from level 5.** For close quarters the farmer can take up a long hardwood
  staff and work it kung fu style. Each click is the next move in a flowing combo: a wide sweep,
  an overhead strike, then a straight jab. One hit stuns a bird. Two hits in quick succession
  convince it to give up the attack and scurry away.
- **Close hits count more.** The nearer you are to the bird when a ball or boomerang hits it,
  the more it hurts its pride. Any hit from 3 m or less sends it running.
- **Listen.** A bird that starts a charge at you lets out a deep, booming rumble. A hit bird
  squawks, from a short grunt for a light knock to a wild cry for a hard close one, and a bird
  that turns tail from Blue gives a frightened eek. Blue answers your whistle with a happy
  arf-arf, growls as she sets off after a bird and barks a few times as she runs it down.
- **Where everything is.** A column at the right edge of the screen shows the way and the
  distance to the nearest loose ball, the nearest dropped boomerang, the house, the nearest
  cassowary and Blue. A flashing red row warns you when a bird is chasing you from behind. A
  small compass floats just above the farmer's head (or above the crosshair in first person) and
  points to the three nearest cassowaries: the nearest is the
  boldest line, the others thinner and fainter, and a line turns red while its bird is charging.
- **Blue the sheepdog.** The birds are afraid of Blue and never kick her. Whistle and she comes
  running (stopping a couple of yards short of you), then chases the nearest cassowary off the farm. She has a short attention span and
  wanders off afterwards. Every call tires her a bit more, so she runs slower. When she's tired
  she finds a shady tree for a nap, and she only gets her speed back if you leave her
  undisturbed for a while. From level 3 she grows more helpful, a little more each level: she
  wakes from her naps on her own more often, trots over now and then to check on you, and goes
  after a bird that gets close to kicking distance without waiting for the whistle. From level 5
  she is clearly more of a partner: she looks in on you more often and stays longer, steps in on
  her own from farther off so you need the whistle less, tires less from each run, and gets her
  strength back about twice as fast with fewer naps.
- **The sheep and the dog are safe.** Cassowaries never harm them. You are another matter.
- **Rivals.** When two birds close in on you together, one of them sometimes loses heart and
  walks back twenty-odd metres before it tries again.
- **Other locals.** Emus graze in small mobs, wallabies hop about and wombats waddle through the
  bush, more of them as dusk falls; some of each are in sight of the verandah, just past the
  sheep paddock. They keep their distance and none of them is your enemy. Galahs wheel over the
  bush by day, and a few flocks skim low over the homestead and paddocks. From twilight to
  dawn they roost, and mobs of flying foxes, big fruit bats with a metre of wing, flap slowly
  and low over your head, chattering as they go. About nine pigs sleep
  around the property and now and then trot off somewhere else. Bump one, or hit it with a ball,
  a boomerang, Blue or a bird, and it wakes up with an oink. Every few minutes a small bush
  plane drones across the sky.
- **The flock grows fast.** A new level starts every minute, with a quick flash of light. The
  most birds on the farm at once grows faster than the levels: 5, 7, 9, 12, 16, 23, 31, then 32.
- **Dust, dusk and night.** From level 3 a dust storm rolls through for part of each level and
  hides everything beyond a few dozen metres, thicker each time. The day goes round every seven
  levels: twilight sets in at level 3, dusk at 4, a moonlit night at 5, the dark before dawn at 6,
  dawn at 7 and day again at 8. After dark the farmer carries a torch in the
  left hand, a narrow strong beam that points where you look, with the torch itself pointing the
  same way.
- **One kick ends the run.** A bird about to kick crouches, lifts a leg and hisses. Step aside,
  back off or hit it first. A ball to the head stuns longer. The bar over a bird's head shows
  how worked up it is. After a kick you can retry the level you lost (with the score and house
  spares you had when it began) or start over. If a retry gets you kicked again, you can also go
  back one level to warm up.

Cassowaries are endangered. In this game they only get a fright, never hurt.

### Controls

| Keyboard and mouse | |
|---|---|
| Mouse | look around (click the game first to capture the mouse) |
| Left click | throw; hold for a harder, longer throw. With the staff: strike, click again for the next move |
| W A S D | move; hold Shift to run |
| Space | jump |
| F | whistle for Blue |
| Q, 1, 2, 3 or mouse wheel | switch between tennis balls, boomerangs and (from level 5) the staff |
| V | switch between the over-the-shoulder view and first person |
| Esc or P | pause |
| Arrow keys | turn, if your browser won't capture the mouse |

On a touchscreen, drag on the left half to walk (push far to run), drag on the right half to look,
and use the Throw, Whistle, Switch and Jump buttons.

## Run it locally

The game is plain HTML and JavaScript. To build the single page and serve it:

    ./build.sh                                        # writes dist/index.html
    python3 -m http.server 8000 --directory dist      # then open http://localhost:8000

or `npm run serve`, which does both. You can also open `dist/index.html` straight from disk.
three.js r128 and two Google Fonts load from public CDNs, so you need to be online.

## How it's built

`build.sh` joins these files, in order, into `dist/index.html`:

| File | What's in it |
|---|---|
| `src/page.html` | Page, menus, HUD and their styles |
| `vendor/GLTFLoader.js` | three.js r128's glTF loader (MIT) |
| `assets/farmer.glb`, `assets/dog.glb` | The two rigged, animated character models, embedded as base64 |
| `src/00-assets.js` | Decodes the models, then starts the game |
| `src/01-world.js` | Renderer, cel shading, sky, light, terrain, collision helpers |
| `src/02-farm.js` | Homestead, shed, tank, windmill, clothesline, paddock fence, gum trees, bush, grass |
| `src/03-creatures.js` | Tennis balls, sheep, cassowary and Blue models, boomerangs, first-person arm |
| `src/04-farmer.js` | The farmer: model, clothes, hat, clip blending, throws and the night torch |
| `src/05-gameplay.js` | Sound, rules, cassowary behaviour, ball and boomerang physics, Blue, levels, HUD |
| `src/05b-wildlife.js` | Emus, wallabies, wombats, pigs and the bush plane with its engine sound |
| `assets/sounds/` | The recorded animal takes (name_N.mp3), embedded into the page by `build.sh` |
| `src/06-main.js` | Input, player movement, cameras, menus and the main loop |

Everything else is made in code: the farm, the cassowaries, sheep, emus, wallabies, wombats,
pigs and the plane from simple shapes,
and textures painted on canvases. There are no image files. The animals you hear (Blue's barks
and growls, the pigs, the sheep, the magpies, the flying foxes and a cassowary's charge
grunt) are real field recordings, a
few seconds each, listed under Credits. Every one comes in several takes; the game never plays the
same take twice in a row and nudges each one's pitch and loudness a little, so Blue never barks
the same way twice running. A bird starting its charge grunts with a real cassowary's voice,
over a deep synthesised sub-boom (real cassowaries boom lower than the recording's microphone
could catch). Their squawks when hit, their frightened cries and hisses, the throws, hits and the
plane are still synthesised with the Web Audio API: the only other cassowary recordings found
are non-commercial or paid.

Some of the techniques:

- **Cel shading with colour, not just light.** Every lit surface uses one shared toon material.
  The amount of sun a surface gets picks its colour: shade turns cool and lilac, sunlit sides turn
  warm, and far things fade into a muted golden haze.
- **Grass that moves.** Tens of thousands of grass tufts are drawn as instances. A vertex shader sways
  them in rolling gusts that you can see crossing the paddocks, and pushes them aside around the
  farmer, Blue and the nearest cassowaries. The gum trees lean in the same gusts,
  bending more the higher up they are, and their leaves flutter.
- **Camera blinds.** Anything right in front of the camera fades out in thin horizontal lines, so
  a tree trunk never blocks your view of the farmer.
- **Throws that land on the crosshair.** The game finds where the crosshair meets the ground (or
  a cassowary) and solves a simple ballistic arc from the farmer's hand to that point.
- **Rigged characters.** The farmer and Blue are rigged, animated models (see Credits). The
  farmer's idle, walk, run and death clips are blended by speed and kept in step; the overhand
  and side-arm throws are layered on top by turning the arm bones. Blue blends idle, sniffing,
  walk and gallop clips, and lies down flat on her side to sleep. Their clothes and coat are
  painted by the toon shader from each model's own rest-pose coordinates: a checked work shirt,
  and a blue merle Aussie coat with copper cheeks and legs, a white blaze, muzzle, bib and feet, a
  fluffy ruff and britches that ride on the bones, folded-over ears and a bobbed tail. The farmer wears an Akubra-style hat
  built in code.
- **A Queenslander homestead.** The farmhouse stands on stumps behind a battened skirt, with
  weatherboard walls made of real overlapping boards, a steep corrugated-iron gable roof and a
  curved (bullnose) verandah roof in red and cream stripes. You can climb the front stairs and
  walk the verandah. Its many small parts are merged into a few meshes when the page loads.
- **A camera that never sees through walls.** The over-the-shoulder camera casts a ray back from
  the farmer and stops short of any wall or roof in the way.
- **Solid bodies.** You bump into Blue, the sheep, the cassowaries, rocks and fallen logs instead
  of walking through them.
- **Land that rolls.** Near the homestead the ground is almost flat. Past the sheep paddock it
  rises into ridges, dips into gullies and gets lumpier the further you go, with boulders, fallen
  logs, termite mounds and rock outcrops.
  Every outcrop, boulder and log out there keeps a gap of at least two metres from its neighbours, so
  there is always a way through.
- **Graphics settings.** The start screen has a Graphics button: Auto, High, Medium or Low. Auto
  guesses from the graphics chip and drops a level if frames stay slow. Low draws at about 60%
  resolution (scaled up), with no shadows and fewer grass tufts, for older laptops. Trees are
  drawn in patches so the ones out of view are skipped, and far trees use lighter leaves.
- **Even spacing.** Each cassowary is pushed away from the others and gently pulled into the
  farm. With few birds they stay far apart near the edge; as more arrive they are squeezed
  closer to you, and closeness is what makes them angry.

## Tests

    npm ci
    npx playwright install chromium
    npm test

`tests/smoke.mjs` builds the page, opens it in headless Chromium and plays through the rules by
stepping the game loop: throwing and picking up a ball, the house store, hitting a cassowary,
whistling for Blue, climbing onto the verandah, the growing flock, getting and throwing a
boomerang, the staff and its two-hit rule, Blue stepping in by herself at level 5, the torch
barrel lining up with its beam, Blue's quicker recovery at level 5, and being kicked (the
farmer has to end up lying on the ground), and the retry, back-one-level and start-over choices
after a kick. It fails on any broken
rule or page error and saves screenshots to `smoke-shots/`. GitHub Actions runs it on every push.

## Hosting on GitHub Pages

`.github/workflows/pages.yml` runs `build.sh` and deploys `dist/` to GitHub Pages on every push
to `main`. The page has no server code, so `dist/index.html` works on any static host.

## Credits

Made by Andrei Kuznetsov, with code written with Claude (Anthropic).

The look and feel (soft cel shading, swaying grass, cream paper-card menus) was inspired by
[Summer Afternoon](https://summer-afternoon.vlucendo.com/) by Vicente Lucendo. No code, shaders,
models, textures or sounds were copied from it; everything here was written from scratch.

- [three.js](https://threejs.org/) r128 (MIT licence), loaded from cdnjs; its glTF loader is
  included in `vendor/`.
- The farmer and Blue are models by [Quaternius](https://quaternius.com/), released under
  [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain): the
  "Adventurer" character and the "Husky" from the animated animal pack, taken from the CC0
  copies in the [@netforge/asset-library-files](https://www.npmjs.com/package/@netforge/asset-library-files)
  npm package, then trimmed (no backpack, fewer clips), resampled and quantized with
  [glTF-Transform](https://gltf-transform.dev/). CC0 asks for no credit; we give it anyway.
  See `assets/README.md`.
- Animal sounds, trimmed, cleaned up, level-matched and converted to small mono MP3s in
  `assets/sounds/`:
  - Blue's barks and the sheep: [BigSoundBank](https://bigsoundbank.com/) by Joseph Sardin,
    released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): "Barking dog #1"
    and "#2", "Old dog barking #1" and "#2", and "Sheep #1" to "#9".
  - Pigs: Felix Blume (felix.blume on [Freesound](https://freesound.org/)), CC0: "A pig grunting,
    grumbling and falling asleep" (158746) and "Four pigs screaming together" (434384).
  - Blue's growls, from Freesound, all CC0: "Low dog growl" by randbsoundbites (829986), "Dog
    Growling" by DaniloSFX (672736), "dog_growling_mono_4824.wav" by Mystikuum (401820) and
    "dog_growling 1.wav" by 15GPanskaBokstefflova_Nicola (461519).
  - Cassowary charge grunts: "Ratites - Cassowary; Grunts" by TheKingOfGeeks360 on Freesound
    (867853), CC0.
  - Australian magpie and flying foxes: digifishmusic on Freesound, licensed under
    [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): "Australian Magpie - Gymnorhina
    Tibicen - Carroling" (42189), "Flying Fox 1" (57555) and "Flying Fox 2" (57582). The clips
    used here are short excerpts, filtered and level-matched.
- Fonts: [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) and
  [Barlow](https://fonts.google.com/specimen/Barlow) (SIL Open Font Licence), from Google Fonts.

## Licence

MIT. See [LICENSE](LICENSE).
