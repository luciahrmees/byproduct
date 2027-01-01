# Research workspace

Each folder can contain an independent investigation. Only the Vite output in `dist/` is served. Keep raw research separate from public website assets.

| Topic | What to reproduce |
| --- | --- |
| [Materials](materials/) | National statistics, losses and the cost of making a usable output |
| [PET](pet/) | How much clean plastic recyclers make from US bottles and European packaging |
| [Cartons](cartons/) | What comes back from 100 g of milk carton in nine countries, layer by layer |
| [Vision](vision/) | The product vocabulary and the CLIP prompt embeddings |
| [Waste](waste/) | Global generation, national estimates and the 3D globe |
| [Landfills](landfills/) | Scene pairs, exposed ground, agreement between sensors and controls |
| [Collection](collection/) | Instructions for selected places, kept separate from national outcomes |
| [Export ban](export-ban/) | EU plastic waste exports by month, four earlier restrictions and a frozen 2027 forecast |
| [Design](design/) | The illustrated, curved packaging mockup |

## Start a topic

Make `research/<short-name>/README.md`. State the question, why it matters, the test that could disprove it and the smallest useful result. Include the original source URLs and locators, periods and units, license conditions, input versions and the commands to reproduce the result. List failures and unanswered questions. Mark unfinished measurements `TODO_VERIFY`.

Keep source downloads, caches and restricted material out of Git. Do not retain consumer photos. Use small public fixtures you may redistribute. A topic can stand alone indefinitely. When a result is ready for readers, publish a small reviewed extract in `public/data/`, cite it and add a regression test. Add deliberate, licensed static assets under `public/static/`.
