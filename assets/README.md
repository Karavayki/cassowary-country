# Models

| File | Source | Licence | Changes |
|---|---|---|---|
| `farmer.glb` | "Adventurer" by [Quaternius](https://quaternius.com/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Backpack removed; kept the Idle, Idle_Neutral, Walk, Run, Death, Sword_Slash, Punch_Right, Interact and Wave clips; resampled and quantized with glTF-Transform. The game repaints its colours. |
| `dog.glb` | "Husky" from Quaternius's animated animal pack | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Kept the Idle, Idle_2, Idle_2_HeadLow, Walk, Gallop, Gallop_Jump, Jump_ToIdle, Eating and Death clips; resampled and quantized. The game paints it as a blue merle Australian Shepherd and bobs the tail. |

## Props

`props/rock_large.glb`, `rock_tall.glb`, `stump.glb` and `log.glb`
are low-poly nature models from the `library/lowpoly` folder of the same package, whose NOTICE
lists that folder's models as Quaternius and Kenney (Nature Kit) art under
[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They were decoded from meshopt with
glTF-Transform; the game recolours them, sizes them and scatters them through the far bush. (The pack's low-poly bush models were tried and taken out again.)

The Quaternius farm animal, Stylized Nature MegaKit and 150-nature-models packs were not used:
their download sites could not be reached from the build machine. The emus, wallabies, wombats
and pigs are built in code instead.

## Where they came from

The farmer and dog came from the CC0 copies in the
[@netforge/asset-library-files](https://www.npmjs.com/package/@netforge/asset-library-files)
npm package (version 0.2.0), whose NOTICE lists them as Quaternius models under CC0 1.0.

`build.sh` embeds all these files in `dist/index.html` as base64, so the page needs no extra requests.
