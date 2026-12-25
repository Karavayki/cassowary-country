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


# Sounds

`assets/sounds/` holds short takes of real animal recordings, several per sound, named
`NAME_N.mp3`. `build.sh` embeds them in the page. Each take was cut from the source below, given
short fades, filtered where noted (high-pass on the magpie, flying foxes, pigs, growls and cassowary),
level-matched, and saved as mono 22.05 kHz MP3 at 40 kbps. The game picks a different take each
time and varies its pitch and loudness a little.

CC0 sounds ask for no credit; we give it anyway. The CC BY 4.0 sounds (magpie and flying foxes)
are credited here and in the main README, as their licence requires
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

| File | Source | Licence | Part used |
|---|---|---|---|
| `bark_1.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 3.85 to 4.65 s |
| `bark_2.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 15.72 to 16.54 s |
| `bark_3.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 19.88 to 20.64 s |
| `bark_4.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 30.23 to 31.17 s |
| `bark_5.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 67.62 to 68.33 s |
| `bark_6.mp3` | ["Barking dog #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-s0916.html) | CC0 1.0 | 73.38 to 74.11 s |
| `bark_7.mp3` | ["Barking Dog #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-2-s2954.html) | CC0 1.0 | 0.05 to 1.01 s |
| `bark_8.mp3` | ["Barking Dog #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/barking-dog-2-s2954.html) | CC0 1.0 | 8.04 to 9.01 s |
| `happy_1.mp3` | ["Old dog barking #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/old-dog-barking-2-s2353.html) | CC0 1.0 | 1.60 to 2.32 s |
| `happy_2.mp3` | ["Old dog barking #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/old-dog-barking-2-s2353.html) | CC0 1.0 | 4.30 to 5.02 s |
| `happy_3.mp3` | ["Old dog barking #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/old-dog-barking-2-s2353.html) | CC0 1.0 | 2.57 to 3.35 s |
| `happy_4.mp3` | ["Old dog barking #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/old-dog-barking-1-s2352.html) | CC0 1.0 | 2.66 to 3.01 s |
| `happy_5.mp3` | ["Old dog barking #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/old-dog-barking-1-s2352.html) | CC0 1.0 | 0.26 to 0.64 s |
| `growl_1.mp3` | ["Low dog growl" by randbsoundbites, Freesound](https://freesound.org/s/829986/) | CC0 1.0 | 0.00 to 0.95 s |
| `growl_2.mp3` | ["Dog Growling" by DaniloSFX, Freesound](https://freesound.org/s/672736/) | CC0 1.0 | 0.43 to 1.80 s |
| `growl_3.mp3` | ["Dog Growling" by DaniloSFX, Freesound](https://freesound.org/s/672736/) | CC0 1.0 | 8.42 to 9.14 s |
| `growl_4.mp3` | ["Dog Growling" by DaniloSFX, Freesound](https://freesound.org/s/672736/) | CC0 1.0 | 13.29 to 14.45 s |
| `growl_5.mp3` | ["Dog Growling" by DaniloSFX, Freesound](https://freesound.org/s/672736/) | CC0 1.0 | 15.46 to 16.83 s |
| `growl_6.mp3` | ["dog_growling_mono_4824.wav" by Mystikuum, Freesound](https://freesound.org/s/401820/) | CC0 1.0 | 8.82 to 10.58 s |
| `growl_7.mp3` | ["dog_growling 1.wav" by 15GPanskaBokstefflova_Nicola, Freesound](https://freesound.org/s/461519/) | CC0 1.0 | 14.68 to 16.44 s |
| `pig_1.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 2.99 to 4.18 s |
| `pig_2.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 4.47 to 5.28 s |
| `pig_3.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 8.18 to 8.91 s |
| `pig_4.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 10.26 to 11.74 s |
| `pig_5.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 25.30 to 26.41 s |
| `pig_6.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 34.35 to 35.11 s |
| `pig_7.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 39.80 to 40.50 s |
| `pig_8.mp3` | ["A pig grunting, grumbling and falling asleep" by felix.blume, Freesound](https://freesound.org/s/158746/) | CC0 1.0 | 41.07 to 41.65 s |
| `pigwake_1.mp3` | ["Four pigs screaming together" by felix.blume, Freesound](https://freesound.org/s/434384/) | CC0 1.0 | 7.03 to 7.63 s |
| `pigwake_2.mp3` | ["Four pigs screaming together" by felix.blume, Freesound](https://freesound.org/s/434384/) | CC0 1.0 | 7.89 to 8.57 s |
| `pigwake_3.mp3` | ["Four pigs screaming together" by felix.blume, Freesound](https://freesound.org/s/434384/) | CC0 1.0 | 15.54 to 15.93 s |
| `pigwake_4.mp3` | ["Four pigs screaming together" by felix.blume, Freesound](https://freesound.org/s/434384/) | CC0 1.0 | 18.29 to 19.16 s |
| `pigwake_5.mp3` | ["Four pigs screaming together" by felix.blume, Freesound](https://freesound.org/s/434384/) | CC0 1.0 | 20.89 to 21.81 s |
| `sheep_1.mp3` | ["Sheep #1", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-1-s2343.html) | CC0 1.0 | whole clip |
| `sheep_2.mp3` | ["Sheep #2", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-2-s2344.html) | CC0 1.0 | whole clip |
| `sheep_3.mp3` | ["Sheep #3", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-3-s2345.html) | CC0 1.0 | whole clip |
| `sheep_4.mp3` | ["Sheep #4", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-4-s2346.html) | CC0 1.0 | whole clip |
| `sheep_5.mp3` | ["Sheep #5", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-5-s2347.html) | CC0 1.0 | whole clip |
| `sheep_6.mp3` | ["Sheep #6", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-6-s2348.html) | CC0 1.0 | whole clip |
| `sheep_7.mp3` | ["Sheep #7", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-7-s2349.html) | CC0 1.0 | whole clip |
| `sheep_8.mp3` | ["Sheep #9", BigSoundBank (Joseph Sardin)](https://bigsoundbank.com/sheep-9-s2351.html) | CC0 1.0 | whole clip |
| `magpie_1.mp3` | ["Australian Magpie - Gymnorhina Tibicen - Carroling" by digifishmusic, Freesound](https://freesound.org/s/42189/) | CC BY 4.0 | 1.30 to 2.60 s |
| `magpie_2.mp3` | ["Australian Magpie - Gymnorhina Tibicen - Carroling" by digifishmusic, Freesound](https://freesound.org/s/42189/) | CC BY 4.0 | 6.10 to 7.40 s |
| `magpie_3.mp3` | ["Australian Magpie - Gymnorhina Tibicen - Carroling" by digifishmusic, Freesound](https://freesound.org/s/42189/) | CC BY 4.0 | 8.10 to 9.10 s |
| `magpie_4.mp3` | ["Australian Magpie - Gymnorhina Tibicen - Carroling" by digifishmusic, Freesound](https://freesound.org/s/42189/) | CC BY 4.0 | 11.50 to 12.80 s |
| `magpie_5.mp3` | ["Australian Magpie - Gymnorhina Tibicen - Carroling" by digifishmusic, Freesound](https://freesound.org/s/42189/) | CC BY 4.0 | 14.00 to 15.40 s |
| `bats_1.mp3` | ["Flying Fox 2" by digifishmusic, Freesound](https://freesound.org/s/57582/) | CC BY 4.0 | 3.10 to 4.50 s |
| `bats_2.mp3` | ["Flying Fox 2" by digifishmusic, Freesound](https://freesound.org/s/57582/) | CC BY 4.0 | 12.80 to 14.10 s |
| `bats_3.mp3` | ["Flying Fox 1" by digifishmusic, Freesound](https://freesound.org/s/57555/) | CC BY 4.0 | 1.00 to 2.70 s |
| `bats_4.mp3` | ["Flying Fox 1" by digifishmusic, Freesound](https://freesound.org/s/57555/) | CC BY 4.0 | 16.80 to 17.80 s |
| `bats_5.mp3` | ["Flying Fox 1" by digifishmusic, Freesound](https://freesound.org/s/57555/) | CC BY 4.0 | 21.00 to 22.40 s |
| `cass_1.mp3` | ["Ratites - Cassowary; Grunts" by TheKingOfGeeks360, Freesound](https://freesound.org/s/867853/) | CC0 1.0 | 0.08 to 0.77 s |
| `cass_2.mp3` | ["Ratites - Cassowary; Grunts" by TheKingOfGeeks360, Freesound](https://freesound.org/s/867853/) | CC0 1.0 | 1.38 to 1.92 s |
| `cass_3.mp3` | ["Ratites - Cassowary; Grunts" by TheKingOfGeeks360, Freesound](https://freesound.org/s/867853/) | CC0 1.0 | 2.65 to 3.12 s |
| `cass_4.mp3` | ["Ratites - Cassowary; Grunts" by TheKingOfGeeks360, Freesound](https://freesound.org/s/867853/) | CC0 1.0 | 3.98 to 4.48 s |
