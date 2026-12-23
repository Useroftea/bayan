# Bayan

بيان. Learn Arabic through the Qur'an, hadith and everyday words. Made by Nouswake.

**Open it:** https://useroftea.github.io/bayan/ (by invitation for now). The full guide is in the app and in [guide.pdf](guide.pdf).

- **Today**: a plan made from a short survey and a level check
- **Words**: 19 everyday topics, the words of the Qur'an, the terms of the scholars, and four games
- **Qur'an**: all 6,236 ayahs with a meaning under every word, grammar, two translations and two short tafsirs
- **Hadith**: 3,582 with explanations, the Forty of al-Nawawī and ʿUmdat al-Aḥkām
- **Learn**: 48 lessons, drills made from real ayahs, and a mistake book
- **Speak** and **Library**: sentences to say, stories of the Qur'an, the imams, your own books

Texts and licences are listed in [SOURCES.md](SOURCES.md).

## Change it

```
npm ci
npm run check && npm test && npm run build
```

`src` holds the app, `content` the word meanings, topics and stories. After changing `content`, run `npm run data` (needs `tools/fetch_sources.sh` first) or, for topics only, `python3 tools/build_words.py`. Every push to `main` is checked, built and published by `.github/workflows/release.yml`.

The guide text is in `src/guide-text.ts`. For the PDF, serve the folder on port 8099, then run `tools/shots.py`, `tools/guide_pdf.mjs` and `tools/print_guide.py`.

## The Android app

`android` holds a small app that opens the website full screen in Chrome, so it updates with the site. `.github/workflows/android.yml` builds it without a signature. The owner signs it with a private key that is not in this repository and saves it as `bayan.apk`. For a new version, raise `versionCode` in `android/app/build.gradle`.

## The database

Accounts and progress are in Supabase. `supabase/bayan_core.sql` makes every table and rule, and `supabase/functions/join` creates accounts for people with an invitation code. The address and the public key are in `src/cloud.ts`. The public key is meant to be public: the rules in the database decide who sees what.
