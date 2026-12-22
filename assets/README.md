# Models

| File | Source | Licence | Changes |
|---|---|---|---|
| `farmer.glb` | "Adventurer" by [Quaternius](https://quaternius.com/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Backpack removed; kept the Idle, Idle_Neutral, Walk, Run, Death, Sword_Slash, Punch_Right, Interact and Wave clips; resampled and quantized with glTF-Transform. The game repaints its colours. |
| `dog.glb` | "Husky" from Quaternius's animated animal pack | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Kept the Idle, Idle_2, Idle_2_HeadLow, Walk, Gallop, Gallop_Jump, Jump_ToIdle, Eating and Death clips; resampled and quantized. The game paints it as a blue merle Australian Shepherd and bobs the tail. |

The emus, wallabies, wombats and pigs are built in code. The Quaternius farm animal and nature
packs could not be downloaded from the build machine, and a set of low-poly CC0 bush, rock, stump
and log models was tried and taken out again.

## Where they came from

The farmer and dog came from the CC0 copies in the
[@netforge/asset-library-files](https://www.npmjs.com/package/@netforge/asset-library-files)
npm package (version 0.2.0), whose NOTICE lists them as Quaternius models under CC0 1.0.

`build.sh` embeds both files in `dist/index.html` as base64, so the page needs no extra requests.
