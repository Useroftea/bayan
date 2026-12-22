// The Arabic alphabet: letter, name, sound for an English speaker, where it is made, an example word. Written for this app.
export type Letter=[string,string,string,string,string,string,string]; // letter, name (en), name (ar), roman, sound, example, meaning
export const LETTERS:Letter[]=[
['ا','alif','أَلِف','ā','Carries a vowel, or makes a long “a” as in “father”.','أَسَد','lion'],
['ب','bāʾ','بَاء','b','Like “b” in “book”.','بَيْت','house'],
['ت','tāʾ','تَاء','t','Like “t”, with the tongue touching the back of the teeth.','تَمْر','dates'],
['ث','thāʾ','ثَاء','th','Like “th” in “think”. The tip of the tongue shows between the teeth.','ثَوْب','garment'],
['ج','jīm','جِيم','j','Like “j” in “jam”.','جَمَل','camel'],
['ح','ḥāʾ','حَاء','ḥ','A strong, clear breath from the middle of the throat, as if you breathe on glass.','حَجَر','stone'],
['خ','khāʾ','خَاء','kh','A light scrape at the top of the throat, like “ch” in Scottish “loch”.','خُبْز','bread'],
['د','dāl','دَال','d','Like “d”, with the tongue on the back of the teeth.','دَار','home'],
['ذ','dhāl','ذَال','dh','Like “th” in “this”.','ذَهَب','gold'],
['ر','rāʾ','رَاء','r','A quick tap of the tongue, lighter than the English “r”.','رَأْس','head'],
['ز','zāy','زَاي','z','Like “z” in “zoo”.','زَيْت','oil'],
['س','sīn','سِين','s','Like “s” in “sun”.','سَمَاء','sky'],
['ش','shīn','شِين','sh','Like “sh” in “ship”.','شَمْس','sun'],
['ص','ṣād','صَاد','ṣ','A heavy “s”. Raise the back of the tongue so the sound fills the mouth.','صَبْر','patience'],
['ض','ḍād','ضَاد','ḍ','A heavy “d” pressed from the side of the tongue against the upper teeth.','ضَيْف','guest'],
['ط','ṭāʾ','طَاء','ṭ','A heavy “t” with no breath after it.','طَرِيق','road'],
['ظ','ẓāʾ','ظَاء','ẓ','A heavy “th” as in “this”, with the back of the tongue raised.','ظِلّ','shade'],
['ع','ʿayn','عَيْن','ʿ','A squeeze in the middle of the throat with your voice on. It has no English match, so copy a reciter.','عَيْن','eye'],
['غ','ghayn','غَيْن','gh','Like gargling gently, or a French “r”.','غُرْفَة','room'],
['ف','fāʾ','فَاء','f','Like “f” in “fish”.','فَم','mouth'],
['ق','qāf','قَاف','q','A “k” made far back, where the tongue meets the soft palate.','قَلْب','heart'],
['ك','kāf','كَاف','k','Like “k” in “king”.','كِتَاب','book'],
['ل','lām','لَام','l','A light “l” as in “leaf”.','لَيْل','night'],
['م','mīm','مِيم','m','Like “m” in “moon”.','مَاء','water'],
['ن','nūn','نُون','n','Like “n” in “noon”.','نَهْر','river'],
['ه','hāʾ','هَاء','h','Like “h” in “hat”, from the deepest part of the throat.','هِلَال','crescent'],
['و','wāw','وَاو','w / ū','Like “w” in “way”, or a long “oo”.','وَجْه','face'],
['ي','yāʾ','يَاء','y / ī','Like “y” in “yes”, or a long “ee”.','يَد','hand']];
export const NOJOIN='اأإآدذرزوةىء';
/** The four shapes of a letter, using the joining mark. */
export const shapes=(l:string)=>NOJOIN.includes(l)?[l,l,'ـ'+l,'ـ'+l]:[l,l+'ـ','ـ'+l+'ـ','ـ'+l];
export interface Unit{id:number;title:string;letters?:number[];kind?:'harakat'|'long'|'signs'|'join'}
export const UNITS:Unit[]=[{id:0,title:'ا ب ت ث',letters:[0,1,2,3]},{id:1,title:'ج ح خ د',letters:[4,5,6,7]},{id:2,title:'Short vowels',kind:'harakat'},{id:3,title:'ذ ر ز س',letters:[8,9,10,11]},{id:4,title:'ش ص ض ط',letters:[12,13,14,15]},{id:5,title:'Long vowels',kind:'long'},{id:6,title:'ظ ع غ ف',letters:[16,17,18,19]},{id:7,title:'ق ك ل م',letters:[20,21,22,23]},{id:8,title:'Sukūn, shaddah and tanwīn',kind:'signs'},{id:9,title:'ن ه و ي',letters:[24,25,26,27]},{id:10,title:'Reading whole words',kind:'join'}];
export const SIGNS:Record<string,{lead:string;rows:[string,string,string][]}>={
harakat:{lead:'Arabic letters are consonants. Small marks above or below them add the short vowels.',rows:[['بَ','ba','Fatḥah, a small line above, adds a short “a”.'],['بِ','bi','Kasrah, a small line below, adds a short “i”.'],['بُ','bu','Ḍammah, a small wāw above, adds a short “u”.']]},
long:{lead:'Three letters stretch a vowel to two beats.',rows:[['بَا','bā','Alif stretches the “a”.'],['بِي','bī','Yāʾ stretches the “i”.'],['بُو','bū','Wāw stretches the “u”.']]},
signs:{lead:'Four more marks and you can read any vowelled text.',rows:[['بْ','b','Sukūn, a small circle, means no vowel.'],['بَّ','bba','Shaddah doubles the letter.'],['بٌ','bun','Two marks at the end of a noun add an “n” sound. This is tanwīn.'],['ةٌ','tun','Tāʾ marbūṭah ends many feminine words. When you stop on it, say “h”.']]},
join:{lead:'Letters join from right to left. Six letters, ا د ذ ر ز و, never join to the letter after them.',rows:[['بَيْت','bayt','ب + ي + ت'],['دَرْس','dars','د does not join to ر'],['مُسْلِم','muslim','م + س + ل + م'],['قُرْآن','qurʾān','ر does not join to آ']]}};
