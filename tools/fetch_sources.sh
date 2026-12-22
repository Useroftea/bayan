#!/usr/bin/env bash
# Downloads the raw texts used by build_data.py into ./sources.
# Two sets are downloaded by hand from their publishers, as JSON packages with their version number:
#   sources/qe  QuranEnc.com: saheeh, rwwad, moyassar, mokhtasar
#   sources/he  HadeethEnc.com: ar, en
set -e; mkdir -p sources/taf; cd sources
R=https://raw.githubusercontent.com
curl -fsSo morphology.txt $R/mustafa0x/quran-morphology/master/quran-morphology.txt
curl -fsSo nawawi.json $R/AhmedBaset/hadith-json/v1.2.0/db/by_book/forties/nawawi40.json
curl -fsSo umdah.json $R/okabe-r/Umdat-al-Ahkam/HEAD/hadith.json
curl -fsSo umdah2.json $R/df7ht59mty-web/-/HEAD/hadiths.json
curl -fsSo umdah-print.txt "$R/OpenITI/0600AH/master/data/0600CabdGhaniMaqdisi/0600CabdGhaniMaqdisi.CumdatAhkam/0600CabdGhaniMaqdisi.CumdatAhkam.Shamela0006075-ara1"
curl -fsSo siyar.txt "$R/OpenITI/0750AH/master/data/0748Dhahabi/0748Dhahabi.SiyarAclamNubala/0748Dhahabi.SiyarAclamNubala.Sham30K0010906-ara1"
npm pack --silent @kmaslesa/word-by-word-quran quran-json >/dev/null
tar xzf kmaslesa-*.tgz package/data.json -O > words.json
tar xzf quran-json-*.tgz package/dist/quran.json -O > quran.json
pip download --no-deps --no-binary :all: -q pyaramorph && tar xzf pyaramorph-*.tar.gz && mv pyaramorph-*/pyaramorph aramorph
curl -fsSo raghib.txt "$R/OpenITI/0525AH/master/data/0502RaghibIsbahani/0502RaghibIsbahani.Mufradat/0502RaghibIsbahani.Mufradat.Shamela0023636-ara1"
