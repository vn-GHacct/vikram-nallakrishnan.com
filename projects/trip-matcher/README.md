# Trip matcher

A static page. No server, no build step, no API key, no cookies. Saved places are kept in the visitor's own browser.

## Put it on your site

1. Upload this folder, for example to `/trip-matcher/`.
2. Link to `/trip-matcher/`, or embed it in another page:

```html
<iframe src="/trip-matcher/" title="Trip matcher" style="width:100%;height:800px;border:0" allow="clipboard-write"></iframe>
```

To try it on your computer, open `index.html` in a browser.

## Files

- `index.html`: the page, its styles and the source credits. Keep the credits: the data and photo licenses ask for them.
- `app.js`: search, filters, cards, saved places, comparison, map and the AI prompt. The budget currencies are in `MONEY`. The example searches are in `EXAMPLES` and the assistant links in `APPS`, both at the top.
- `matcher.js`: the words it understands (`WISHES`, `WEATHER`) and the scoring. `PASS` sets how well a place must do to count as a fit.
- `cities.js`: about 860 departure cities, for flight times.
- `places.js`: the data, one place per line.
- `about.js`: the description, photo caption and photo credit for each place, in the same order as `places.js`. Edit the descriptions here.
- `map.js`: the world outline.
- `photos/`: one photo per place. Only the photos on screen are loaded.

To swap a photo, replace the file in `photos/` and update its caption and credit in `about.js`.

## The data

| What | Source | Date |
|---|---|---|
| Restaurants, bars, museums, parks, stations, beaches, peaks, ski runs | Overture Maps Foundation, partly © OpenStreetMap contributors | 2026-12-16 release |
| Climate | waarishetwarm.be Climate Travel Dataset (Open-Meteo, ERA5), and WorldWeatherWeb (NASA POWER, Meteostat), CC BY 4.0 | 1991 to 2020 averages for the first |
| Correction to daytime highs and rainy days | NOAA GHCN-Daily station records, public domain. 237 places use stations within 50 km. The rest are shifted by what their nearest corrected places needed. | 1995 to 2024 |
| City size | Natural Earth, public domain | |
| Price levels | World Bank, WDI table 4.16 | 2024 |
| World Heritage sites | UNESCO list, via a public copy | 2019 |
| Photos | Wikimedia Commons, through the Google Landmarks v2 dataset. Each has its own open license, listed in `about.js`. Karpathos uses an ESA WorldCover satellite image. | |
| Map outline and departure cities | Natural Earth, public domain | |
| Travel advice | US State Department | 2026-12-28 |

Choices worth knowing:

- The place descriptions were written by an AI from general knowledge, not from the data. They stick to well-known facts, but were not each checked against a source.
- Some photos show a well-known spot near a place instead of the place itself. The caption says so.
- The places are every location in the two climate datasets, minus countries at "do not travel", and minus Cali, Medellín and one Tenerife point, whose climate or position was clearly wrong.
- A place counts as a fit only if it does well on everything asked. If fewer than three fit, the closest others are shown with what they miss.
- Flight times are estimates from straight-line distance (800 km an hour plus about half an hour). They assume a direct flight, which may not exist.
- Islands, safari bases and deserts are short lists written by hand in `matcher.js`. So are `KNOWN` and `NOT_KNOWN`, which correct places the map counts get clearly wrong. They come from general knowledge, not from a dataset.
- There are no live fares, hotel prices or availability. Those need a paid service.
- Bulgaria's price level is adjusted, because the published figure mixes lev and euro.
- Open-Meteo's free data is for non-commercial use. If the site starts making money, replace the climate data or get a license.
- Travel advice is a snapshot. It is in `places.js` as `adv`, and its date appears in `app.js` and `index.html`.
