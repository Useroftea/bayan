# Sources

Every religious text in Bayan comes from a named source. No Qur'an, tafsir or hadith text was written by hand or generated.

| Content | Source | Version |
| --- | --- | --- |
| Qur'an text | King Fahd Complex text (Ḥafṣ), Quran.com word data | `@kmaslesa/word-by-word-quran` 1.0.3 on npm |
| Root, lemma, form, case, mood | Quranic Arabic Corpus, revised | `mustafa0x/quran-morphology` (GPL) |
| English of the Qur'an, Saheeh International | [QuranEnc.com](https://quranenc.com) | 1.1.2 |
| English of the Qur'an, Rowwad Translation Center | [QuranEnc.com](https://quranenc.com) | 1.0.21 |
| al-Tafsīr al-Muyassar, Arabic | [QuranEnc.com](https://quranenc.com) | 1.0.1 |
| al-Mukhtaṣar fī al-Tafsīr, Arabic | [QuranEnc.com](https://quranenc.com) | 1.0.0 |
| 3,582 hadith with explanation, benefits, hard words and grade | [HadeethEnc.com](https://hadeethenc.com), Arabic | 1.8.0 |
| English of 2,328 of them | [HadeethEnc.com](https://hadeethenc.com), English | 1.25.0 |
| ʿUmdat al-Aḥkām | ʿAbd al-Ghanī al-Maqdisī (d. 600 AH) | `okabe-r/Umdat-al-Ahkam`, compared with OpenITI `0600AH` |
| The Forty of al-Nawawī | al-Nawawī (d. 676 AH) | `AhmedBaset/hadith-json` |
| Root meanings | al-Rāghib al-Iṣfahānī (d. 502 AH), al-Mufradāt | OpenITI `0525AH` |
| Biographies and the sayings on the first page | al-Dhahabī (d. 748 AH), Siyar Aʿlām al-Nubalāʾ, al-Risālah edition | OpenITI `0750AH` |
| Dictionary for other Arabic texts | Buckwalter Arabic Morphological Analyzer 1.0 | `pyaramorph` 0.2 (GPL-2.0) |
| Recitation, streamed and not stored | everyayah.com, Quran.com word audio | |
| Voice for everyday words | Computer voice, Supertonic 3 (MIT) | See below |

The translations, tafsirs and hadith from QuranEnc.com and HadeethEnc.com are shown unchanged. Their publishers ask that the text is not altered, that they are credited, that the version is named and that it is kept up to date. Check both sites for new versions before each release.

## Written for this app

The 48 lessons, the speaking sentences, the everyday topics and their sentences, the majlis questions, the notes on the imams, the English of the al-Dhahabī passages, the glossary of scholarly terms, and the meaning under each word of the Qur'an. **They have not yet been checked by a teacher.** Please report mistakes from the app.

The meaning under a word is put together from the meaning of the dictionary word (`content/glosses.tsv`) and the grammar of the form. It gives the sense of the word alone. For the meaning of the ayah, read the translation.

## How texts are joined

- **Hadith under an ayah.** A hadith is listed when its Arabic quotes several words of the ayah in order, or all of a very short one. It can miss hadith that explain an ayah without quoting it.
- **Explanations for ʿUmdat al-Aḥkām.** The matching hadith is found by comparing the Arabic. 364 of 414 have one. The wording can differ, and the app says so.
- **Printed edition check.** Hadith 12, 36, 146, 268, 314 and 349 of the ʿUmdah did not match the digitised print closely enough and carry a note.
- **Tajwīd colours** are worked out from the spelling of the muṣḥaf.
- **Dictionary matches** in hadith and in your own books are automatic. They can pick the wrong sense.
- **Voice.** A computer voice reads everyday words. A recording is kept only if a speech recogniser hears exactly the same word in it. Other words use the Arabic voice of the device. The Qur'an is always recited by a person.

## Licence

The program is GPL-2.0, because it includes GPL dictionary and grammar data. The translations, tafsirs and hadith explanations belong to their publishers.
