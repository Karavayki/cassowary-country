# Cassowary Country

Defend a little sheep farm in the Australian bush from cassowaries, armed with twenty tennis
balls, a few boomerangs and Blue, your Australian Shepherd. One kick and it's over.

**Play it at https://karavayki.github.io/cassowary-country/** (desktop with mouse and keyboard
is best; phones and tablets get on-screen controls).

![The farmer walking through long dry grass toward the homestead, Blue beside him and two cassowaries ahead, golden-hour light](docs/screenshot.png)

A soft, cel-shaded 3D game written with [three.js](https://threejs.org/). The whole game is one
static HTML page with no build tools, servers or downloads beyond three.js itself.

## How to play

Cassowaries keep wandering out of the gum trees onto your sheep run, a few more every minute.
They spread themselves evenly over the farm, so as their numbers grow they have to come closer
to you. The ones nearest to you get more and more worked up until one charges. Bounce tennis
balls and boomerangs off them to shoo them back into the scrub.

- **Twenty balls in hand.** You can carry at most 20 tennis balls. Every throw stays where it
  lands, so you have to walk over the balls to pick them up again. Loose balls glow faintly in
  the grass, and an arrow near the crosshair points to the nearest one when you run low.
- **The house store.** A basket on the homestead verandah holds 300 spare balls for the whole
  game. Walk up to it to top up to 20. Once they're gone they're gone: a new level does not
  refill it.
- **Boomerangs from level 2.** Each new level gives you a fresh set of boomerangs. Every level's
  boomerangs fly farther and hit harder than the last, but you get fewer of them (five at
  level 2, then four, three and so on, down to one). A boomerang curves out and back to you.
  If it hits a bird or a tree it drops, and you have to go and fetch it.
- **Blue the sheepdog.** The birds are afraid of Blue and never kick her. Whistle and she comes
  running, then chases the nearest cassowary off the farm. She has a short attention span and
  wanders off afterwards. Every call tires her a bit more, so she runs slower. When she's tired
  she finds a shady bush or tree for a nap, and she only gets her speed back if you leave her
  undisturbed for a while.
- **The sheep and the dog are safe.** Cassowaries never harm them. You are another matter.
- **One kick ends the run.** A bird about to kick crouches, lifts a leg and hisses. Step aside,
  back off or hit it first. A ball to the head stuns longer. The bar over a bird's head shows
  how worked up it is.

Cassowaries are endangered. In this game they only get a fright, never hurt.

### Controls

| Keyboard and mouse | |
|---|---|
| Mouse | look around (click the game first to capture the mouse) |
| Left click | throw; hold for a harder, longer throw |
| W A S D | move; hold Shift to run |
| Space | jump |
| F | whistle for Blue |
| Q, 1, 2 or mouse wheel | switch between tennis balls and boomerangs |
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
| `src/01-world.js` | Renderer, cel shading, sky, light, terrain, collision helpers |
| `src/02-farm.js` | Homestead, shed, tank, windmill, clothesline, paddock fence, gum trees, bush, grass |
| `src/03-creatures.js` | Tennis balls, sheep, cassowary and Blue models, boomerangs, first-person arm |
| `src/04-farmer.js` | The farmer model and its walk, jump and throw animations |
| `src/05-gameplay.js` | Sound, rules, cassowary behaviour, ball and boomerang physics, Blue, levels, HUD |
| `src/06-main.js` | Input, player movement, cameras, menus and the main loop |

Everything is made in code: models from simple shapes, textures painted on canvases, and all
sounds synthesised with the Web Audio API. There are no image, model or audio files.

Some of the techniques:

- **Cel shading with colour, not just light.** Every lit surface uses one shared toon material.
  The amount of sun a surface gets picks its colour: shade turns cool and lilac, sunlit sides turn
  warm, and far things fade into a muted golden haze.
- **Grass that moves.** Tens of thousands of grass tufts are drawn as instances. A vertex shader sways
  them in rolling gusts that you can see crossing the paddocks, and pushes them aside around the
  farmer, Blue and the nearest cassowaries.
- **Camera blinds.** Anything right in front of the camera fades out in thin horizontal lines, so
  a tree trunk never blocks your view of the farmer.
- **Throws that land on the crosshair.** The game finds where the crosshair meets the ground (or
  a cassowary) and solves a simple ballistic arc from the farmer's hand to that point.
- **A farmer with real joints.** The farmer is one skinned mesh on a small skeleton (hips, spine,
  chest, neck, head, and thigh, shin, foot, upper arm, forearm and hand on each side), built from
  lathed and tubed shapes in code. The walk cycle bends the knee through each swing, lands heel
  first and rolls onto the toe, with hip sway, a counter-twist in the shoulders and swinging arms.
  It blends into a run, an air pose, a landing dip and an idle breathing pose.
- **Blue trots.** Her legs have two joints and round white paws, and she moves her legs in
  diagonal pairs like a real trotting dog.
- **Solid bodies.** You bump into Blue, the sheep, the cassowaries, rocks and fallen logs instead
  of walking through them.
- **Land that rolls.** Near the homestead the ground is almost flat. Further out it rises into
  ridges, dips into gullies and gets lumpier, so the far paddocks feel like open bush.
- **Even spacing.** Each cassowary is pushed away from the others and gently pulled into the
  farm. With few birds they stay far apart near the edge; as more arrive they are squeezed
  closer to you, and closeness is what makes them angry.

## Tests

    npm ci
    npx playwright install chromium
    npm test

`tests/smoke.mjs` builds the page, opens it in headless Chromium and plays through the rules by
stepping the game loop: throwing and picking up a ball, the house store, hitting a cassowary,
whistling for Blue, getting and throwing a boomerang, and being kicked. It fails on any broken
rule or page error and saves screenshots to `smoke-shots/`. GitHub Actions runs it on every push.

## Hosting on GitHub Pages

`.github/workflows/pages.yml` runs `build.sh` and deploys `dist/` to GitHub Pages on every push
to `main`. The page has no server code, so `dist/index.html` works on any static host.

## Credits

Made by Andrei Kuznetsov, with code written with Claude (Anthropic).

The look and feel (soft cel shading, swaying grass, cream paper-card menus) was inspired by
[Summer Afternoon](https://summer-afternoon.vlucendo.com/) by Vicente Lucendo. No code, shaders,
models, textures or sounds were copied from it; everything here was written from scratch.

- [three.js](https://threejs.org/) r128 (MIT licence), loaded from cdnjs.
- Fonts: [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) and
  [Barlow](https://fonts.google.com/specimen/Barlow) (SIL Open Font Licence), from Google Fonts.

## Licence

MIT. See [LICENSE](LICENSE).
