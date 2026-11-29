# Spain Decides — The World in One Day, Sunday 29 November 2026

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/yusfiyan/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/yusfiyan/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/competitions/news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/yusfiyan/news-image-20261129/rank.svg)](https://make.fun/competitions/news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/yusfiyan/news-image-20261129/reward.svg)](https://make.fun/competitions/news-image-20261129)

A one-page newspaper drawn entirely from code — no image files, no
downloads, no network. `main.ts` (Node 22, standard library only) paints
a 1024×1024 RGBA buffer with a tiny 5×7 pixel alphabet and assembles the
PNG by hand with `node:zlib`. Run it twice and the two files are byte
for byte the same.

Entry for the [news-image-20261129](https://make.fun/?ref=yusfiyan&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129) competition on make.fun.

## The six stories

1. **Spain decides (lead)** — Election day in Spain: 38.7 million voters,
   polls 09:00–20:00 CET, 350 seats, 176 for a majority. The
   conservative People's Party leads PM Pedro Sanchez.
2. **Macy's 100th parade** — New York hosts the 100th Macy's
   Thanksgiving Day Parade after a storm delay.
3. **Blast near school, Kunar** — A blast near a school in Kunar,
   Afghanistan, kills at least 10 and wounds 110, mostly children.
4. **Drone war grows** — Ukraine sends 460+ drones at the Moscow region;
   Russia says it downed 1,246 Ukrainian drones; 10 civilians killed.
5. **2 MSF staff killed, Gaza** — An Israeli strike kills 2 MSF staff
   outside a Gaza City clinic; 17 MSF staff have now been killed in Gaza.
6. **Hormuz tankers hit** — Iran downs an enemy drone; two tankers hit
   mines near Khasab; an Iranian commander calls the strait "still shut".

Also today: Alcaraz leads Spain into the Davis Cup final; a magnitude 5.0
quake off Los Angeles, no major damage reported.

All six stories were checked against live reporting on 29 November 2026.
(The Taiwan local elections were held on 28 November, so they are not
one of the day's stories.)

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Writes `out/entry.png` (1024×1024, under 1 MiB, deterministic).

## License

MIT — see [LICENSE](LICENSE).
