# Credits and licences

Everything here is free to use. The README links back to this file.

## Fonts

All fonts are self-hosted. The case study's are Latin WOFF2 files copied from the official
[Fontsource](https://fontsource.org) npm packages by `scripts/copy-fonts.mjs`. The slow store ships
complete TTF files from the official [google/fonts](https://github.com/google/fonts) repository on
purpose. The licence text sits next to the files.

| Font                                                                                                                                                                                                   | Used in                                 | Licence                   | Source package                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ------------------------- | ----------------------------------------- |
| Zilla Slab, all ten styles, unmodified (© The Mozilla Foundation)                                                                                                                                      | Store                                   | SIL Open Font License 1.1 | `google/fonts`, `ofl/zillaslab`           |
| Albert Sans 400, 500, 600, cut from the official variable font with fontTools (© The Albert Sans Project Authors)                                                                                      | Store                                   | SIL Open Font License 1.1 | `google/fonts`, `ofl/albertsans`          |
| Fira Sans 400, 400 italic (© The Mozilla Foundation and Telefonica S.A.)                                                                                                                               | Case study                              | SIL Open Font License 1.1 | `@fontsource/fira-sans`                   |
| Label Sans RL 500: Fira Sans Medium 4.106 from the official [mozilla/Fira](https://github.com/mozilla/Fira) 4.202 release, subset to Latin and renamed as the OFL requires (Reserved Font Name “Fira”) | Case study, labels with true small caps | SIL Open Font License 1.1 | `case-study/scripts/subset-label-font.py` |
| Fira Sans Extra Condensed 300, 500                                                                                                                                                                     | Case study                              | SIL Open Font License 1.1 | `@fontsource/fira-sans-extra-condensed`   |
| Fira Mono 400                                                                                                                                                                                          | Case study                              | SIL Open Font License 1.1 | `@fontsource/fira-mono`                   |

Licence files: `store/public/fonts/licences/`, `case-study/app/fonts/licences/`.

## Icons

[Lucide](https://lucide.dev), ISC licence. The SVG paths are generated from the official
`lucide-static` package by each app's `scripts/gen-icons.mjs`: 12 icons in the store, 8 in
the case study. The slow store shows them with the package's own icon font, unmodified, in
`store/public/vendor/lucide/` with its licence.

## Libraries in the slow store

Loaded on purpose, see `store/SLOW_PATTERNS.md`. Unmodified, pinned, each with its licence file.

| Library                           | Version | Licence | Known security advisories (OSV database, 24 Dec 2026)    |
| --------------------------------- | ------- | ------- | -------------------------------------------------------- |
| jQuery                            | 3.7.1   | MIT     | None for this version; the last ones were fixed in 3.5.0 |
| Slick carousel (`slick-carousel`) | 1.8.1   | MIT     | None listed. The project has had no release since 2017   |
| animate.css                       | 4.1.1   | MIT     | None listed                                              |

## Photos

29 photos from [Unsplash](https://unsplash.com), Unsplash License. Photographer, page link and
real file size for each: `store/content/photo-credits.json`. The case-study page names them too.
Each was made smaller by the same rule: 2400 px on the long side, JPEG quality 88. Seven are cropped,
four of them to remove a brand name. None is enlarged.
