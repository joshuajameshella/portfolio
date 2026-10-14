# Homepage paintings

The paintings the homepage is drawn from (`src/components/PaintingField.astro`). Which are shown, and in what order, is set in `src/data/paintings.ts`.

Every painting here is in the public domain. Each file is the reproduction linked below at 1,920 pixels wide, with the frame, paper margin or bare canvas trimmed off its edges.

| File | Painting | Artist | Date | Collection | Reproduction |
| --- | --- | --- | --- | --- | --- |
| `starry-night.jpg` | [The Starry Night](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg) | Vincent van Gogh | 1889 | The Museum of Modern Art, New York | Wikimedia Commons, Public domain |
| `great-wave.jpg` | [Under the Wave off Kanagawa](https://www.metmuseum.org/art/collection/search/45434) | Katsushika Hokusai | about 1831 | The Metropolitan Museum of Art, New York | The Met Open Access, CC0 |
| `fighting-forms.jpg` | [Fighting Forms](https://commons.wikimedia.org/wiki/File:Franz_Marc_-_K%C3%A4mpfende_Formen_1914.jpg) | Franz Marc | 1914 | Pinakothek der Moderne, Munich | Wikimedia Commons, Public domain |
| `wheatfield-with-crows.jpg` | [Wheatfield with Crows](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Wheatfield_with_crows_-_Google_Art_Project.jpg) | Vincent van Gogh | 1890 | Van Gogh Museum, Amsterdam | Wikimedia Commons, Public domain |
| `composition-7.jpg` | [Composition VII](https://commons.wikimedia.org/wiki/File:Composition_VII_-_Wassily_Kandinsky,_GAC.jpg) | Wassily Kandinsky | 1913 | State Tretyakov Gallery, Moscow | Wikimedia Commons, Public domain |
| `olive-trees.jpg` | [Olive Trees with Yellow Sky and Sun](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Olive_Trees_-_Google_Art_Project_(Minneapolis_Institute_of_Arts).jpg) | Vincent van Gogh | 1889 | Minneapolis Institute of Art | Wikimedia Commons, Public domain |
| `composition-8.jpg` | [Composition 8](https://commons.wikimedia.org/wiki/File:Kandinsky_-_Composition_8,_July_1923.jpg) | Wassily Kandinsky | 1923 | Solomon R. Guggenheim Museum, New York | Wikimedia Commons, CC0 |
| `wheat-field-with-cypresses.jpg` | [Wheat Field with Cypresses](https://commons.wikimedia.org/wiki/File:Wheat-Field-with-Cypresses-(1889)-Vincent-van-Gogh-Met.jpg) | Vincent van Gogh | 1889 | The Metropolitan Museum of Art, New York | Wikimedia Commons, Public domain |

## Upright paintings

In `tall/`. A phone held upright would show only a strip of the paintings above, so it is shown these instead (`PAINTINGS_TALL` in `src/data/paintings.ts`). All are in the public domain, at 1,920 pixels wide. Each has a `focus` in the data, the point kept in the middle of the screen.

| File | Painting | Artist | Date | Collection | Reproduction |
| --- | --- | --- | --- | --- | --- |
| `cafe-terrace-at-night.jpg` | [Café Terrace at Night](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Terrasse_des_Caf%C3%A9s_an_der_Place_du_Forum_in_Arles_am_Abend1.jpeg) | Vincent van Gogh | 1888 | Kröller-Müller Museum, Otterlo | Wikimedia Commons, Public domain |
| `girl-with-a-pearl-earring.jpg` | [Girl with a Pearl Earring](https://commons.wikimedia.org/wiki/File:1665_Girl_with_a_Pearl_Earring.jpg) | Johannes Vermeer | about 1665 | Mauritshuis, The Hague | Wikimedia Commons, Public domain |
| `the-scream.jpg` | [The Scream](https://commons.wikimedia.org/wiki/File:Edvard_Munch,_1893,_The_Scream,_oil,_tempera_and_pastel_on_cardboard,_91_x_73_cm,_National_Gallery_of_Norway.jpg) | Edvard Munch | 1893 | National Museum, Oslo | Wikimedia Commons, Public domain (the bare cardboard at the right edge trimmed) |
| `wanderer-above-the-sea-of-fog.jpg` | [Wanderer above the Sea of Fog](https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg) | Caspar David Friedrich | about 1818 | Hamburger Kunsthalle | Wikimedia Commons, Public domain |
| `mona-lisa.jpg` | [Mona Lisa](https://commons.wikimedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg) | Leonardo da Vinci | about 1503 to 1519 | Musée du Louvre, Paris | Wikimedia Commons, Public domain |
| `van-gogh-self-portrait.jpg` | [Self-Portrait](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project.jpg) | Vincent van Gogh | 1889 | Musée d'Orsay, Paris | Wikimedia Commons, Public domain |

To change either set, add or remove a file here and its entry in `src/data/paintings.ts`. Pictures with strong shapes and visible movement work best; pale or finely detailed ones turn to mush as dots.
