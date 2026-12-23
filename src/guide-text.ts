// One text for two places: the guide inside the app and the printed PDF. Each entry: what it is, what happens, and tips.
export interface G{id:string;ar:string;title:string;go:string;lead:string;items:[string,string][];tips:string[]}
export const START:[string,string][]=[
['Create your account','Open the link, choose Create an account, and enter your name, email, a password and the invitation code. If the Google button is there, you can use it instead and enter the code once.'],
['Answer the survey','Five short questions and a quick check of your Arabic. Say “I do not know” when you do not. The result sets your level.'],
['Read your plan','You see your level, your minutes, your new words each day and the month you should finish.'],
['Do day one','Press the big button on Today. It always opens the next thing you should do.'],
['Put it on your phone','On Android, open the link in Chrome, press Get the Android app, open the downloaded file and allow the installation once. On iPhone, open the link in Safari and choose Share, Add to Home Screen. Sign in, and everything is there.']];
export const GUIDE:G[]=[
{id:'today',ar:'اليَوْم',title:'Today',go:'today',lead:'Your home page. It tells you exactly what to do and in which order.',items:[
['The big button','Opens your next task. After each task you come back here and it moves on.'],
['The list','Review, new words, then today’s lessons, ayahs and hadith. Tasks tick themselves when you finish them. You can also tick a diamond yourself.'],
['Fix mistakes','Appears only when old mistakes are due again.'],
['Give me more','When the day is finished, this brings the next steps early.'],
['The star','Your whole road: 84 units in twelve parts. Lit tiles are finished, the gold one is where you are. Tap it to see the full road.'],
['The seven small stars','The last seven days. A star lights up on each day you study.']],
tips:['Do the review first. It protects everything you learned before.','If the day is too long, lower your minutes in Me. A small plan you keep beats a big one you drop.','Missing a day never breaks the plan. The same tasks wait for you.']},
{id:'words',ar:'الكَلِمَات',title:'Words',go:'words',lead:'Everyday Arabic, every word of the Qur’an, and the terms of the scholars, all with sound.',items:[
['Review','Shows words just before you would forget them. New words are multiple choice. Older ones you say aloud and grade yourself.'],
['Learn new words','Five words at a time. You hear each one, see its meaning and an ayah, then answer a short test.'],
['Mark words I know','Shows 24 words of the Qur’an at a time. Tap the ones you do not know. The rest are skipped, so you start at your real level.'],
['Listen','You hear a word and choose the meaning.'],['Match','Pair five Arabic words with five meanings.'],['Build','Put the letters in order to write the word.'],['Sprint','Sixty seconds of right or wrong. Your best score is kept.'],
['Topics','Nineteen topics such as family, food, the masjid and verbs. Each has its words, plurals, three useful sentences and its own games.'],
['The letters','For beginners. 28 letters with their shapes, names and sounds, in eleven short steps.'],
['Search','Type English, Arabic or the letters of a root.'],
['Colours in a list','Gold means you are learning the word. Turquoise means you know it.']],
tips:['Say every word aloud before you look at the meaning.','Learn verbs as a pair: he wrote, he writes.','Play Listen on the same day you learn a topic. Your ear learns faster than your eye.','Never choose “I know it already” to finish faster. The word will not come back for weeks.']},
{id:'quran',ar:'القُرْآن',title:'The Qur’an',go:'quran/1',lead:'All 114 surahs, with a meaning under every word.',items:[
['Tap a word','Opens its parts, root, form, how often it occurs, what al-Rāghib says about the root, its word family and other ayahs with the same word.'],
['Add to my cards','Inside the word panel. The word joins your reviews.'],
['Play','Plays the surah ayah by ayah. The triangle beside an ayah plays only that one.'],
['Explain','Opens the notes of the translators, two short tafsirs in Arabic, hadith that quote the ayah, and the story it belongs to.'],
['I understand this','Marks an ayah you can follow without the English.'],
['Display','Colours for grammar or tajwīd, meanings and transliteration on or off, two translations, five reciters and the size of the text.']],
tips:['Cover the English, guess the ayah from the words, then check.','When most words are known, switch the meanings off in Display.','Choose al-Ḥuṣarī, teaching, and repeat after him.']},
{id:'hadith',ar:'الحَدِيث',title:'Hadith',go:'hadith',lead:'3,582 hadith with explanations, plus two books to read from start to finish.',items:[
['Hadith of the day','A new one each day, agreed upon by al-Bukhārī and Muslim.'],
['The Forty of al-Nawawī','The 42 hadith that students begin with.'],
['ʿUmdat al-Aḥkām','414 hadith of rulings. 364 of them open an explanation.'],
['By topic','Creed, fiqh, manners, sīrah and more, each with smaller topics inside.'],
['Tap a word','Gives its meaning from the dictionary. The match is automatic, so check it against the sentence.'],
['Hide the vowels','Shows the text the way scholars’ books print it.'],
['Explanation, hard words, what we learn','The commentary of HadeethEnc, in English and Arabic.'],
['The grade','Under each hadith you see how it was graded and who recorded it.'],
['Your notes','Saved to your account.']],
tips:['Read the Arabic twice before you open the English.','Copy one short hadith by hand each week.','Hide the vowels on a hadith you already know, and read it aloud.']},
{id:'learn',ar:'التَّعَلُّم',title:'Learn',go:'learn/lessons',lead:'The rules: how words work, how they are built, how they are recited and how hadith are transmitted.',items:[
['Lessons','48 lessons in five tracks: naḥw, ṣarf, tajwīd, isnād and reading. Each has examples from the Qur’an and a test.'],
['Drill','Twelve new questions made from real ayahs. Choose the topics, or leave them empty and Bayan picks your weakest four.'],
['Mistakes','Every wrong answer, with the reason. It leaves the book when you get it right on two different days.'],
['Tests','One for each part of the road. The pass mark is 80%.']],
tips:['Read the reason under a wrong answer before you press Next. That is where you learn.','Do a drill when you are too tired for a lesson.','Follow the order of the plan. Each lesson uses the one before it.']},
{id:'speak',ar:'التَّحَدُّث',title:'Speak',go:'speak/0',lead:'Useful sentences to hear, say and check.',items:[
['Listen and Slowly','Plays the sentence, then more slowly.'],
['Check me','Listens to you and marks the words it did not understand. It needs the internet, a microphone, and Chrome or Edge.'],
['Record','Records you so you can compare yourself. The recording is not saved or sent.'],
['Greetings and the masjid','A short set for daily use, at the bottom of the list of sets.']],
tips:['Say each sentence three times before you check.','Use one sentence from the set in a real conversation the same day.']},
{id:'library',ar:'المَكْتَبَة',title:'Library',go:'library/stories',lead:'Longer reading for when you have time.',items:[
['Stories','39 stories told by the Qur’an, with every passage and the hadith about them.'],
['Imams','Fifteen scholars on one line of time, with al-Dhahabī’s own words about them.'],
['My books','Paste a page of any Arabic text. Every word becomes tappable. Books stay on this device.'],
['Majlis','Twelve sittings to read aloud with a teacher, a parent or a friend, with questions to ask in Arabic.']],
tips:['Read a story in the Qur’an first, then retell it in five Arabic sentences in the notes.']},
{id:'me',ar:'أَنَا',title:'Me',go:'me',lead:'Your progress, your plan and your settings.',items:[
['Progress','Words, lessons, ayahs and hadith, with your activity for the last twelve weeks and your accuracy in each skill.'],
['The road','Every part of the plan, what you can do after it, and your test results.'],
['My plan','Change your minutes, goal or level. Your words and results stay.'],
['Settings','Night or day, movement on or off, sound by itself on or off, and the number of new words.'],
['Account','See when you last saved, sign out, or delete your account and everything in it.'],
['Backup','Save a copy of your progress as a file, or load one.'],
['This app','Install it, download everything for offline use, and see the version.']],
tips:['Before a journey, press Download everything. Bayan then works without internet, apart from recitation.']},
{id:'feedback',ar:'رَأْيُك',title:'Tell us',go:'feedback',lead:'Report a problem or suggest an idea. It goes straight to the people who build Bayan.',items:[
['Something is broken','Say what you did, what you expected and what happened. The page and your device are added for you.'],
['An idea','What would help you learn better?'],
['A mistake in a text','A wrong meaning, vowel or reference. Name the word or the ayah.'],
['Your messages','You see the state of each message and our answer.']],
tips:['One problem in each message is easiest to fix.']}];
export const FAST:string[]=['Study at the same time every day. After Fajr is best, because nothing has tired you yet.','Always review before you learn something new.','Speak aloud. Reading in silence hides your mistakes.','Learn small words first: in, from, who, this. They are in every sentence.','Learn roots. From ك ت ب you get book, writer, office and library.','Understand one ayah that you recite in prayer each week. You will then review it every day.','When you make a mistake, read the reason. Do not hurry past it.','Teach one word a day to someone at home.'];
export const HELP:[string,string][]=[['Android warns about the file','Android warns about every app that does not come from the Play Store. Only install Bayan from the link of the person who invited you. When it asks, allow your browser to install apps, then open the file again.'],['There is no sound for some words','Those words use the Arabic voice of your device. On Android: Settings, search for “Text-to-speech”, choose Google, and install Arabic voice data. On Windows: Settings, Time & language, Speech, Add voices, Arabic. Then restart the browser.'],['Recitation does not play','Recitation comes from the internet. Check your connection.'],['I forgot my password','Use Tell us from another account, or ask the person who invited you. With Google sign-in there is no password to forget.'],['My progress looks old on another device','Open Bayan on the first device while it is online, wait a few seconds, then open the second one.'],['The plan is too easy or too hard','Me, My plan. Change the level or take the check again.']];
