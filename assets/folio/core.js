/* =========================================================================
   Mohammad Fazil Maniya · Islamiyat · study data
   Cambridge O Level Islamiyat 2058 and IGCSE Islamiyat 0493 (same two papers,
   same content). Short study summaries in our own words, not Cambridge wording
   and not a translation of the Qur'an or Hadith.
   ========================================================================= */
(function () {
'use strict';
const RA = window.RA = window.RA || {};
/* ======================= DATA ======================= */

/* Paper 1 · Question 1: the fifteen set Qur'anic passages (Appendix 1 of the syllabus) */
const PASSAGES = [
 {n:1, ref:"2.255", ar:"البقرة", sura:"al-Baqara (Ayat al-Kursi)", g:"God in Himself",
  t:"Allah the Ever-Living, the Self-Subsisting",
  th:["Tawhid: there is no god but Allah, the Ever-Living (al-Hayy), the Self-Subsisting (al-Qayyum)","He never tires, slumbers or sleeps, and everything in the heavens and earth is His","No one intercedes with Him except by His permission; He knows what is before and behind every creature","His Throne extends over the heavens and the earth, and guarding them does not weary Him"],
  imp:"Muslims recite it after prayers, before sleeping and for protection. It reminds a believer that Allah is always watching and always in control, so they rely on Him and fear disobeying Him."},
 {n:2, ref:"6.101–103", ar:"الأنعام", sura:"al-An'am", g:"God in Himself",
  t:"The Originator who has no partner or son",
  th:["Allah is the Originator of the heavens and the earth","He has no consort, so He cannot have a son: this rejects shirk and the idea of a son of God","He created everything, knows everything and is the guardian of all affairs, so only He is worshipped","No vision can grasp Him, yet He grasps all vision: He is beyond understanding and aware of all things"],
  imp:"It keeps worship pure of shirk. Because no eye can see Him but He sees everything, a Muslim behaves well in private as well as in public."},
 {n:3, ref:"41.37", ar:"فصلت", sura:"Fussilat", g:"God in Himself",
  t:"Worship the Creator, not the creation",
  th:["Night and day, the sun and the moon are among His signs","Do not prostrate to the sun or the moon but to Allah, who created them","Nature points to its Creator; it is never itself to be worshipped"],
  imp:"Muslims reflect on nature as a sign of Allah and give sajda only to Him. It rejects sun and moon worship and every form of shirk."},
 {n:4, ref:"42.4–5", ar:"الشورى", sura:"al-Shura", g:"God in Himself",
  t:"The Most High, the Oft-Forgiving",
  th:["Everything in the heavens and earth belongs to Allah, the Most High, the Most Great","The heavens almost burst apart in awe of Him","The angels glorify their Lord and ask forgiveness for those on earth","Allah is Oft-Forgiving, Most Merciful"],
  imp:"It teaches humility before His greatness and hope in His mercy, so Muslims keep repenting and asking forgiveness rather than despairing."},
 {n:5, ref:"112", ar:"الإخلاص", sura:"al-Ikhlas", g:"God in Himself",
  t:"Allah is One",
  th:["Allah is One (Ahad)","He is the Eternal, Absolute (al-Samad), on whom all depend","He neither begets nor was begotten","There is nothing comparable to Him"],
  imp:"The clearest statement of Tawhid, recited often in salat. The Prophet said it equals a third of the Qur'an. It rules out every idea of partners or children for Allah."},
 {n:6, ref:"1", ar:"الفاتحة", sura:"al-Fatiha", g:"God's relationship with the created world",
  t:"Lord of the worlds, Master of the Day of Judgement",
  th:["All praise belongs to Allah, Lord and Sustainer of all the worlds","He is the Most Gracious, the Most Merciful, and Master of the Day of Judgement","Him alone we worship and from Him alone we ask help","A prayer for guidance to the straight path, not the path of those who earned anger or went astray"],
  imp:"Recited in every rak'a of every prayer, so it is the Muslim's constant prayer for guidance. It is called Umm al-Kitab, the mother of the Book."},
 {n:7, ref:"2.21–22", ar:"البقرة", sura:"al-Baqara", g:"God's relationship with the created world",
  t:"The Creator who provides",
  th:["All people are called to worship their Lord, who created them and those before them","He made the earth a resting place and the sky a canopy","He sends rain and brings out fruits as provision","So do not set up rivals to Allah when you know better"],
  imp:"It calls for gratitude and worship in return for provision, warns against shirk, and asks Muslims to look after the earth they were given."},
 {n:8, ref:"96.1–5", ar:"العلق", sura:"al-'Alaq", g:"God's relationship with the created world",
  t:"Read in the name of your Lord",
  th:["The first revelation, in the cave of Hira in 610","Read in the name of your Lord who created, who created man from a clot","Allah is Most Generous and taught by the pen","He taught man what he did not know"],
  imp:"It makes seeking knowledge an act of worship and teaches Muslims to begin every task in the name of Allah. It also reminds people of their humble origin."},
 {n:9, ref:"99", ar:"الزلزلة", sura:"al-Zalzala", g:"God's relationship with the created world",
  t:"The earthquake of the Last Day",
  th:["On the Last Day the earth will shake and throw out its burdens","The earth will report what happened on it, because Allah commands it","People will come forward in groups to be shown their deeds","Whoever does an atom's weight of good will see it, and an atom's weight of evil will see it"],
  imp:"No deed is too small to count, so Muslims do every small good and avoid every small sin, knowing they are accountable."},
 {n:10, ref:"114", ar:"الناس", sura:"al-Nas", g:"God's relationship with the created world",
  t:"Refuge with the Lord of mankind",
  th:["Seek refuge with the Lord, King and God of mankind","Protection from the evil of the whisperer who withdraws","The whisperer works on people's hearts, from among jinn and men"],
  imp:"Muslims recite it with Sura 113 for protection, before sleeping and when ill, as the Prophet did. It teaches that Allah alone protects from Shaytan's whispering."},
 {n:11, ref:"2.30–37", ar:"البقرة", sura:"al-Baqara", g:"God's Messengers",
  t:"Adam, the first khalifa",
  th:["Allah tells the angels He will place a khalifa (vicegerent) on earth","He teaches Adam the names of all things, which the angels cannot tell","All the angels bow to Adam except Iblis, who refuses out of pride","Adam and his wife slip because of Satan, are sent to earth, and Allah accepts Adam's repentance"],
  imp:"Humans are stewards of the earth and are honoured by knowledge. Pride ruined Iblis, while repentance saved Adam, so Muslims turn back to Allah after every sin."},
 {n:12, ref:"6.75–79", ar:"الأنعام", sura:"al-An'am", g:"God's Messengers",
  t:"Ibrahim reasons his way to Tawhid",
  th:["Ibrahim is shown the kingdom of the heavens and the earth","A star, the moon and the sun each set, so none of them can be his Lord","He declares himself free of his people's shirk","He turns his face to the Creator of the heavens and the earth, as a true monotheist"],
  imp:"Faith can be reached through reflection and reason. Ibrahim stood alone against his people, so Muslims stand firm on Tawhid even when it is unpopular."},
 {n:13, ref:"5.110", ar:"المائدة", sura:"al-Ma'ida", g:"God's Messengers",
  t:"The miracles of 'Isa, by Allah's permission",
  th:["Allah's favours to 'Isa and his mother Maryam, and his strengthening with the Holy Spirit (Jibril)","He spoke in the cradle and as a grown man, and was taught the Book, wisdom, the Tawrat and the Injil","By Allah's permission he made a bird of clay, healed the blind and lepers, and raised the dead","Allah protected him from the Children of Israel, who called his signs magic"],
  imp:"Muslims believe in all prophets, including 'Isa, as human messengers. Every miracle comes by Allah's permission, which rejects the belief that 'Isa was divine."},
 {n:14, ref:"93", ar:"الضحى", sura:"al-Duha", g:"God's Messengers",
  t:"Your Lord has not forsaken you",
  th:["Revealed to comfort the Prophet after a pause in revelation","Allah has not forsaken him, and the hereafter is better than this life","He found him an orphan and sheltered him, wandering and guided him, in need and enriched him","So do not oppress the orphan or turn away the one who asks, and speak of your Lord's blessings"],
  imp:"It gives hope in hard times and sets duties: kindness to orphans and the poor, and gratitude for Allah's blessings."},
 {n:15, ref:"108", ar:"الكوثر", sura:"al-Kawthar", g:"God's Messengers",
  t:"Al-Kawthar: abundance",
  th:["Allah has given the Prophet al-Kawthar, abundant good","So pray to your Lord and sacrifice","His enemy, who mocked him after his sons died, is the one cut off"],
  imp:"It comforted the Prophet in grief. Muslims answer Allah's gifts with prayer and sacrifice, as at Eid al-Adha, and trust His promise."}
];

/* Paper 2 · Question 1: the twenty set Hadiths (Appendix 2), summarised in our own words */
const HADITHS = [
 {n:1, g:"Individual conduct", t:"Religion is sincerity", s:"Religion is sincerity: to Allah, to His Book, to His Messenger, to Muslim leaders and to ordinary Muslims.", les:"Be sincere in worship and honest with everyone: follow the Qur'an faithfully, advise leaders truthfully and wish others well."},
 {n:2, g:"Life in the community", t:"Want for your brother what you want for yourself", s:"None of you truly believes until he wants for his brother what he wants for himself.", les:"Faith shows in unselfishness: share, help, and never envy others the good you want for yourself."},
 {n:3, g:"Individual conduct", t:"Speak good or keep silent", s:"Whoever believes in Allah and the Last Day should speak good or stay silent, be generous to his neighbour and honour his guest.", les:"Control the tongue: no backbiting or lies. Treat neighbours and guests well as part of faith."},
 {n:4, g:"Individual conduct", t:"Are the obligations enough for Paradise?", s:"A man asks whether praying the obligatory prayers, fasting Ramadan and treating the lawful as lawful and the forbidden as forbidden will bring him to Paradise, and the Prophet says yes.", les:"Islam is practical: sincerely keeping the obligations and avoiding the forbidden is the path to Paradise."},
 {n:5, g:"Life in the community", t:"Charity from every joint", s:"Every joint of a person owes charity every day: judging justly between two people, helping someone onto their mount, a good word, every step to prayer and removing harm from the road.", les:"Charity is not only money. Small acts of help and kindness every day count as sadaqa."},
 {n:6, g:"Life in the community", t:"Change evil with your hand, tongue or heart", s:"Whoever sees an evil should change it with his hand; if he cannot, with his tongue; and if he cannot, with his heart, which is the weakest faith.", les:"Muslims have a duty to stop wrong in the community, by action, by speaking out, or at least by hating it inwardly."},
 {n:7, g:"Individual conduct", t:"The best person strives with himself and his wealth", s:"Asked who is the most excellent person, the Prophet said a believer who strives in Allah's way with his person and his property.", les:"Excellence means sacrifice: using your time, effort and money for Allah's cause and others' good."},
 {n:8, g:"Individual conduct", t:"Who is a martyr?", s:"Martyrs include whoever is killed in Allah's way, whoever dies in Allah's way, and whoever dies of plague or of a stomach disease.", les:"Allah's reward is broad: a believer who dies while striving or suffering patiently is honoured, not only on the battlefield."},
 {n:9, g:"Individual conduct", t:"The best food is what you earn yourself", s:"No one eats better food than what he earns with his own hands; the prophet Dawud ate from the work of his hands.", les:"Honest work is honourable. Muslims should earn a lawful living rather than depend on others."},
 {n:10, g:"Life in the community", t:"Caring for widows and the poor", s:"The one who looks after a widow or a poor person is like one who strives in Allah's way, or who prays all night and fasts all day.", les:"Social welfare is worship. Supporting the vulnerable earns a reward as great as constant prayer and fasting."},
 {n:11, g:"Life in the community", t:"The guardian of an orphan", s:"The Prophet said he and the one who looks after an orphan will be close together in Paradise, like two fingers held side by side.", les:"Caring for orphans brings a Muslim close to the Prophet. Society must protect the orphaned."},
 {n:12, g:"Life in the community", t:"Make things easy, not hard", s:"Sending Abu Musa and Mu'adh ibn Jabal to Yemen, the Prophet told them to make things easy, not difficult, to give good news and not drive people away, and to cooperate.", les:"Leaders, teachers and parents should be gentle and encouraging, never harsh."},
 {n:13, g:"Individual conduct", t:"The one who learns the Qur'an", s:"The one who learns the Qur'an is like the owner of tethered camels: if he keeps watch over them he keeps them, and if he lets them loose they wander off.", les:"The Qur'an must be revised regularly or it is forgotten. Daily recitation keeps it in the heart."},
 {n:14, g:"Life in the community", t:"Mercy in buying, selling and debts", s:"Allah shows mercy to a person who is kind when he sells, when he buys and when he asks for repayment.", les:"Islamic business is honest and generous: fair prices, no cheating, and patience with debtors."},
 {n:15, g:"Life in the community", t:"No mercy for the merciless", s:"Allah will not show mercy to the one who does not show mercy to people.", les:"Kindness to others, including the weak and animals, is the way to earn Allah's mercy."},
 {n:16, g:"Life in the community", t:"Believers are one body", s:"Believers in their love and mercy for each other are like one body: when one part aches, the whole body feels the fever and sleeplessness.", les:"The Ummah is one: Muslims feel each other's suffering and come to help, whether nearby or far away."},
 {n:17, g:"Individual conduct", t:"Modesty brings only good", s:"Modesty (haya') produces nothing but good.", les:"Modesty in speech, dress and behaviour protects a Muslim from sin and earns respect."},
 {n:18, g:"Individual conduct", t:"A mustard seed of faith, a mustard seed of pride", s:"Whoever has faith the weight of a mustard seed in his heart will not enter Hell, and whoever has pride the weight of a mustard seed will not enter Paradise.", les:"Even a little faith is precious, and even a little arrogance is dangerous. Muslims stay humble."},
 {n:19, g:"Individual conduct", t:"The world is the believer's prison", s:"This world is a prison for the believer and a paradise for the unbeliever.", les:"A believer restrains desires and lives by Allah's limits, looking to the reward of the hereafter."},
 {n:20, g:"Individual conduct", t:"Allah looks at hearts and deeds", s:"Allah does not look at your bodies or your wealth, but He looks at your hearts and your deeds.", les:"Intention and action matter, not looks or riches. Muslims judge no one by appearance or wealth."}
];

const UNITS_OL = {1:"15 Passages of the Holy Qur’an", 2:"History & Importance of the Qur’an", 3:"The Life of the Holy Prophet ﷺ", 4:"The First Islamic Community", 5:"20 Hadiths of the Holy Prophet ﷺ", 6:"History & Importance of Hadith", 7:"The 4 Rightly Guided Caliphs", 8:"Articles of Faith, Jihad & Pillars of Islam"};
const PAPER_OF = u => u <= 4 ? 1 : 2;

/* Dec 2026: every topic is named and counted exactly as in Sir Fazil's four notes booklets (their contents pages):
   [section, unit, [[topic name, key points (the notes' own paragraph headings, past paper question and codes), group?]]].
   Generated from the notes PDFs; do not edit by hand, regenerate instead. The same list is in /assets/folio/notes-topics.js. */
const NOTES = [["1.1",1,[["Passage # 1: Surah Baqarah (2:255) – Ayat Al-Kursi",["Sir Fazil’s notes 1.1, page 8"],"Allah in Himself"],["Passage # 2: Surah Anam (6:101-103)",["Sir Fazil’s notes 1.1, page 9"],"Allah in Himself"],["Passage # 3: Surah Fussilat (41:37)",["Sir Fazil’s notes 1.1, page 11"],"Allah in Himself"],["Passage # 4: Surah Shura (42:4-5)",["Sir Fazil’s notes 1.1, page 12"],"Allah in Himself"],["Passage # 5: Surah Ikhlas (112:1-4)",["Sir Fazil’s notes 1.1, page 13"],"Allah in Himself"],["Passage # 6: Surah Fatiha (1:1-7)",["Sir Fazil’s notes 1.1, page 14"],"Allah’s relationship with the created world"],["Passage # 7: Surah Baqarah (2:21-22)",["Sir Fazil’s notes 1.1, page 15"],"Allah’s relationship with the created world"],["Passage # 8: Surah Alaq (96:1-5)",["Sir Fazil’s notes 1.1, page 16"],"Allah’s relationship with the created world"],["Passage # 9: Passage Zalzalah (99:1-8)",["Sir Fazil’s notes 1.1, page 17"],"Allah’s relationship with the created world"],["Passage # 10: Surah Nas (114: 1-6)",["Sir Fazil’s notes 1.1, page 18"],"Allah’s relationship with the created world"],["Passage # 11: Al-Baqarah (2:30–37)",["Sir Fazil’s notes 1.1, page 19"],"Allah’s Messengers"],["Passage # 12: Surah Anaam (6:75-79)",["Sir Fazil’s notes 1.1, page 21"],"Allah’s Messengers"],["Passage # 13: Surah Maidah (5:110)",["Sir Fazil’s notes 1.1, page 22"],"Allah’s Messengers"],["Passage # 14: Surah Duha (93:1-11)",["Sir Fazil’s notes 1.1, page 23"],"Allah’s Messengers"],["Passage # 15: Surah Kawthar (108)",["Sir Fazil’s notes 1.1, page 25"],"Allah’s Messengers"]]],["1.2",2,[["Q1 · Stage 1 and 2 compilation",["Past paper question: Write about the preservation of the Qur’an in the form of the mushaf held by Hafsa.","Came in 1 past paper: N2015/P12/Q2","Sir Fazil’s notes 1.2, page 34"]],["Q2 · Stage 2 and 3 compilation",["Past paper question: Describe the way the Qur’an was compiled and standardised into one book.","Came in 6 past papers: J2024/P12/Q2, N2022/P12/Q2, N2017/P12/Q2, N2014/P12/Q2, J2010/P12/Q2, J2019/P11/Q2","Sir Fazil’s notes 1.2, page 37"]],["Q3 · Stage 1, 2 and 3 compilation",["Past paper question: Describe the way the Qur’an was compiled and standardized into one book.","Came in 5 past papers: J2024/P12/Q2, J2021/P12/Q2, N2011/P12/Q2, J2016/P11/Q2, N2011/P11/Q2","Sir Fazil’s notes 1.2, page 42"]],["Q4 · 23 years of Revelation (ways, nature, circumstances, Makkan and Madinan)",["Nature of Surahs — Makki and Madni","Physical Experience of Revelation","Ways of Revelation","Last Revelation","Past paper question: Give an account of the different ways that revelation came to the Prophet (pbuh).","Came in 8 past papers: N2024/P11/Q2, J2023/P12/Q2, N2020/P12/Q2, N2009/P12/Q2, J2021/P11/Q2, N2018/P11/Q2 and more","Sir Fazil’s notes 1.2, page 46"]],["Q5 · Experience of the First Revelation",["Experience of Receiving the First Revelation","Comfort by Hazrat Khadija (R) & Explanation by Waraqa","Came in 8 past papers: W2025/P11/Q2, J2022/P12/Q2, N2019/P12/Q2, J2018/P12/Q2, N2016/P12/Q2, J2023/P11/Q2 and more","Sir Fazil’s notes 1.2, page 52"]],["Q6 · Circumstances of Revelation (Ikhlas & Kawthar)",["Surah 112 (Al-Ikhlas)","Surah 108 (Al-Kawthar)","Sir Fazil’s notes 1.2, page 56"]],["Q7 · Circumstances of Revelation (Duha & Nas)",["Surah Duha (93)","Surah Nas (114)","Sir Fazil’s notes 1.2, page 58"]],["Q8 · Allah in Himself (all passages)",["Allah's Oneness (Tawhid)","Allah as Creator and His Signs","Allah's Knowledge and Sight","Allah's Freedom from Human Attributes and Weakness","Allah's Mercy and Forgiveness","Past paper question: Write about how Allah describes Himself. Refer to at least three of the following set passages: Suras 2.255, 6.101–103, 41.37, 42.4–5 and 112.","Came in 3 past papers: W2025/P12/Q2, N2013/P12/Q2, J2017/P11/Q2","Sir Fazil’s notes 1.2, page 60"]],["Q9 · Ayat al-Kursi and Surah Ikhlas only",["Allah's Oneness (Tawhid)","Allah's Eternal Nature and Self-Sufficiency","Allah is Free from Human Limitations","Allah's Authority, Ownership, and All-Encompassing Knowledge","Allah is Beyond All Comparison","Came in 1 past paper: N2022/P11/Q2","Sir Fazil’s notes 1.2, page 63"]],["Q10 · Sura 6:101–103, Sura 41:37 and Sura 42:4–5 only",["Allah's Oneness (Tawhid)","Allah as the Creator and Originator of All Things","Allah Sees and Knows Everything","Allah's Supreme Authority, Greatness and Control","Allah's Mercy and Forgiveness","Past paper question: Write about how Allah describes Himself using: (i) Sura 6.101–103 (Al- An’am) (ii) Sura 41.37 (Fussilat) (iii) Sura 42.4–5 (Shura)","Sir Fazil’s notes 1.2, page 66"]],["Q11 · Allah’s relationship with the created world",["Allah as Lord of All Creation and Judge — Surah Al-Fatiha (1)","The Human Response — Worship, Obedience, and Seeking Guidance","Allah as Provider of Sustenance and Human Stewardship — Surah Al-","Allah as Creator of Humans — Surah Al-Alaq (96:1–5)","Allah as Giver of Knowledge and Human Responsibility to Seek and","Past paper question: Using three passages you have studied from the syllabus, write about Allah’s relationship with His created world.","Came in 5 past papers: J2020/P12/Q2, J2015/P12/Q2, J2012/P12/Q2, N2023/P11/Q2, J2018/P11/Q2","Sir Fazil’s notes 1.2, page 70"]],["Q12 · Mankind’s duties towards Allah",["The Duty of Worship and Obedience — Surah Al-Fatiha (1)","The Duty of Seeking Guidance and Accountability — Surah Al-Fatiha (1)","The Duty of Environmental Stewardship and Gratitude — Surah Al-","The Duty of Humility and the Pursuit of Knowledge — Surah Al-Alaq (96:1–5)","The Duty of Exclusive Reliance on Allah — Surah An-Nas (114)","Came in 1 past paper: N2021/P11/Q2","Sir Fazil’s notes 1.2, page 74"]],["Q13 · God’s blessings and control of the created world (except Surah Fatiha)",["The Earth as a Blessing — Surah Al-Baqarah (2:21–22)","The Sky, Rain, and Fruits — Surah Al-Baqarah (2:22)","Life, Knowledge, and the Pen — Surah Al-Alaq (96:1–5)","Justice as a Blessing — Surah Az-Zilzal (99:1–8)","Protection as a Blessing — Surah An-Nas (114:1–6)","Sir Fazil’s notes 1.2, page 78"]],["Q14 · Allah’s Messengers (all four)",["Allah as Creator and Bestower of Special Status","Allah as Teacher","Allah as Tester","Allah as Forgiver","Allah as Guide Through Creation","Allah as Firm Foundation and Protector","Allah as the Miraculous Creator and Protector","Allah as Comforter, Provider, and Protector","Past paper question: Using the Qur’an passages set for special study in the syllabus, outline the relationship between Allah and two of His Messengers: • Adam, • Abraham, • Jesus.","Came in 8 past papers: J2019/P12/Q2, J2017/P12/Q2, J2011/P12/Q2, N2020/P11/Q2, N2016/P11/Q2, N2015/P11/Q2 and more","Sir Fazil’s notes 1.2, page 82"]],["Q15 · Hazrat Adam (AS) and Hazrat Ibrahim (AS)",["Allah as Creator and Bestower of Special Status","Allah as Teacher","Allah as Tester","Allah as Forgiver","Allah as Guide Through Creation — Prophet Ibrahim (AS) — Surah Al-","Firm Monotheism and Divine Protection","Sir Fazil’s notes 1.2, page 88"]],["Q16 · Hazrat Isa (AS) and the Holy Prophet ﷺ",["Allah as the Miraculous Creator — Hazrat Isa (AS)","Allah as the Source of Miraculous Power","Allah as Teacher and Protector","Allah as the Provider of Comfort and Reassurance — Prophet","Allah as the Bestower of Abundance","Allah as the Ultimate Protector and Guide","Past paper question: Using passages you have studied, describe Allah’s relationship with His Messengers Jesus (‘Isa) and Muhammad (pbuh).","Sir Fazil’s notes 1.2, page 91"]],["Q17 · Qur’an and Sunnah relationship",["The Sunnah — The Second Source","Type 1 — Sunnah Explains What the Qur'an Mentions Briefly","Type 2 — Sunnah Specifies a General Ruling and Adds New Rules","Type 3 — Sunnah Places Restrictions on an Absolute Qur'anic Ruling","Type 4 — Qur'an is Silent; Sunnah Establishes the Law Independently","Past paper question: Write about the way in which the Qur’an and Sunnah are used in Islamic Law.","Came in 5 past papers: N2021/P12/Q2, J2014/P12/Q2, N2012/P12/Q2, N2017/P11/Q2, N2010/P12/Q2","Sir Fazil’s notes 1.2, page 94"]],["Q18 · Ijma",["The Two Kinds of Ijma'","Who Is Qualified to Practise Ijma'?","Ijma' Practised During the Prophet's ﷺLifetime","Examples from the Rightly Guided Caliphate","Ijma' Extending Qur'anic Rulings","Ijma' Clarifying Hadith Rulings","Ijma' in the Modern Era","Past paper question: ‘My community will never agree upon an error’. The Holy Prophet(')ﷺs Hadith encourages the use of consensus of opinion (ijma‘). Outline: • what consensus of opinion (ijma‘) is, and how many kinds of ijma‘ there are; • who is qualified to practice it; • give examples of it’.","Came in 1 past paper: J2017/P22/Q2","Sir Fazil’s notes 1.2, page 97"]],["Q19 · Qiyas",["Qiyas — The Fourth Source of Islamic Law","Meaning, Definition, and Authority","The Four Fundamentals of Qiyas","Example 1 — Prohibition of All Transactions at Friday Prayer (Qur'an)","Example 2 — Prohibition of All Intoxicants (Qur'an)","Example 3 — The Punishment for Drinking (80 Lashes) (Hadith)","Example 4 — Nail Polish and Wudu (Contemporary)","Example 5 — Smoking in the Mosque (Contemporary)","Past paper question: Describe the method used to make a judgement by analogy (qiyas) using the Qur’an and Hadith. Give examples to support your answer.","Came in 1 past paper: N2020/P21/Q2","Sir Fazil’s notes 1.2, page 100"]],["Q20 · Four sources together",["The Qur'an — The Supreme and Unchangeable Authority","The Qur'an Used with the Sunnah","The Qur'an Used with Ijma'","The Qur'an Used with Qiyas","Came in 5 past papers: W2024/P12/Q2, N2018/P12/Q2, J2016/P12/Q2, N2019/P11/Q2, N2017/P11/Q2","Sir Fazil’s notes 1.2, page 104"]],["Q21 · Qur’an and Sunnah with Ijma",["The Qur'an — The Supreme and Unchangeable Foundation","The Sunnah — The Second Primary Source","Role 1 — Expanding Qur'anic Commands","Role 2 — Filling Gaps Where the Qur'an is Silent","Ijma' — The Third Source, Grounded in the Qur'an and Sunnah","The Two Kinds of Ijma':","The Critical Governing Principle","Historical Examples: Compilation of the Qur'an — During Hazrat Abu","Modern Ijma' — Still Grounded in the Qur'an and Sunnah","Past paper question: Write about the Qur’an and Sunnah and how they are used with ijma‘ in Islamic Law.","Came in 1 past paper: J2022/P11/Q2","Sir Fazil’s notes 1.2, page 109"]]]],["1.3",3,[["Q1 · Life before revelation",["Birth and Family Background","Upbringing with Hazrat Halima Sa'adia (R)","Death of Hazrat Aminah (R) and Guardianship","First Journey to Syria and Bahira the Monk","Harb-ul-Fijar and Hilf-ul-Fudul","Titles, Trade and Marriage to Hazrat Khadijah (R)","Black Stone Dispute and Cave of Hira","Past paper question: Describe the main events in the Holy Prophet(’)ﷺs life before he was granted prophethood.","Came in 5 past papers: J2016/P12/Q3, J2010/P12/Q3, J2022/P11/Q3, J2019/P11/Q4, N2014/P11/Q4","Sir Fazil’s notes 1.3, page 2"]],["Q2 · Stages of preaching",["First Revelation and Initial Confirmations","Secret Preaching — First Three Years","Call to Relatives — Banu Hashim","Open Preaching at Mount Safa","Dar al-Arqam and Continued Growth","Past paper question: Give an account of the main events of the Holy Prophet(’)ﷺs preaching up until the public declaration on Mount Safa. Give an account of the way in which the Holy Prophet( )ﷺstarted to preach Islam in the first few years after he began to receive the revelation.","Came in 3 past papers: J2020/P12/Q3, J2015/P12/Q3, J2018/P11/Q3","Sir Fazil’s notes 1.3, page 6"]],["Q3 · Opposition and persecution of the Holy Prophet ﷺ",["Verbal and Emotional Abuse","Physical Attacks","Pressure, Bribery and Approach to Abu Talib","Past paper question: The Holy Prophet( )ﷺwas mistreated by the Makkans after Preaching the message of Islam. Write an account of the difficulties he faced. Outline the difficulties the Holy Prophet( )ﷺfaced between receiving his first revelation and the boycott of Banu Hashim.","Came in 5 past papers: N2020/P12/Q3, N2015/P12/Q4, N2010/P12/Q3, N2022/P11/Q3, N2018/P11/Q4","Sir Fazil’s notes 1.3, page 9"]],["Q4 · Opposition and persecution of the followers",["Background","Hazrat Bilal (R)","Hazrat Ammar (R) and His Parents","Hazrat Uthman (R)","Hazrat Khabbab ibn al-Arat (R)","Hazrat Abu Bakr (R)","Other Companions","Migration to Abyssinia and Boycott","Past paper question: Give an account of the persecution faced by the early followers of Islam.","Came in 7 past papers: N2025/P11/Q3, N2023/P12/Q4, J2017/P12/Q4, N2012/P12/Q5, J2011/P12/Q5, N2020/P11/Q5 and more","Sir Fazil’s notes 1.3, page 14"]],["Q5 · Open preaching and the Makkans’ reaction",["From Secret to Open Preaching","Invitation to Banu Hashim","Public Preaching at Mount Safa","Verbal Mockery and Emotional Abuse","Physical Persecution","Pressure on Abu Talib, Bribery and Compromise","Boycott and Shi'b Abi Talib","Came in 1 past paper: N2025/P12/Q3","Sir Fazil’s notes 1.3, page 18"]],["Q6 · Migration to Abyssinia",["Why Did Muslims Migrate?","First Group of Migrants","Second and Larger Group","Hazrat Ja'far's (R) Speech to Negus","The Question About Isa (AS) and Surah Maryam","Negus Protects the Muslims","Came in 7 past papers: N2021/P12/Q4, J2012/P12/Q4, J2009/P12/Q4, N2023/P11/Q4, N2019/P11/Q5, J2016/P11/Q5 and more","Sir Fazil’s notes 1.3, page 21"]],["Q7 · Boycott of Banu Hashim",["Terms of the Boycott","Life in Shi'b Abi Talib","End of the Boycott","Aftermath — The Year of Grief (Aam ul-Huzn)","Past paper question: Describe the boycott of Muslims to Shi’b Abi Talib.","Came in 1 past paper: J2025/P11/Q3","Sir Fazil’s notes 1.3, page 25"]],["Q8 · Visit to Taif",["Background — Why Did He Go to Taif?","The Journey and Meeting the Chiefs","Persecution and Escape","Rest in the Orchard and Addas","Angel Jibril (AS) and the Angel of Mountains","Conversion of the Jinns","Return to Makkah — Al-Mutim ibn Adi","Past paper question: Describe the events relating to the Holy Prophet(’)ﷺs efforts to spread Islam in Taif. The Holy Prophet( )ﷺwent to Taif to teach the people there about Allah. Write about the experience of this event.","Came in 4 past papers: N2023/P12/Q3, N2017/P12/Q3, J2020/P11/Q3, N2014/P11/Q3","Sir Fazil’s notes 1.3, page 28"]],["Q9 · Isra wa Miraj",["Al-Isra — The Night Journey to Jerusalem","Al-Mi'raj — The Ascension Through the Heavens","Reaction of the Quraysh and Abu Bakr (R)","Past paper question: Outline the main events from the Holy Prophet(’)ﷺs night Journey and ascension.","Came in 6 past papers: J2024/P11/Q4, N2021/P12/Q3, N2016/P12/Q3, J2011/P12/Q3, J2019/P11/Q3, N2013/P11/Q3","Sir Fazil’s notes 1.3, page 32"]],["Q10 · Pledges of Aqaba",["Background — Why Were These Pledges Needed?","First Contact — 620 AD (11th Year of Prophethood)","The First Pledge of Aqaba — 621 AD","The Second Pledge of Aqaba — 622 AD (13th Year of Prophethood)","Aftermath and Significance","Came in 4 past papers: J2024/P12/Q3, J2017/P12/Q3, N2012/P12/Q3, N2021/P11/Q3","Sir Fazil’s notes 1.3, page 35"]],["Q11 · Events outside Makkah before migration (Taif and Aqaba)",["Visit to Taif","First Contact with People of Yathrib — 620 AD","The First Pledge of Aqaba — 621 AD","The Second Pledge of Aqaba — 622 AD","Permission to Migrate","Past paper question: Write about the Holy Prophet(')ﷺs activities in spreading Islam outside Makkah, before the migration to Madinah.","Came in 1 past paper: N2014/P12/Q3","Sir Fazil’s notes 1.3, page 38"]],["Q12 · Relationship with the Quraish before and after revelation",["Before Revelation — A Respected and Trusted Man","After Revelation — Rejection Begins","Mockery and Verbal Abuse","Physical Persecution","Pressure Through Abu Talib and Temptation","The Boycott","Came in 5 past papers: N2022/P12/Q3, J2018/P12/Q4, N2011/P12/Q3, J2015/P11/Q3, N2011/P11/Q3","Sir Fazil’s notes 1.3, page 41"]],["Q13 · Family support and opposition in Makkah",["Family Members Who Supported Him","Family Members Who Opposed Him","Came in 1 past paper: N2024/P11/Q3","Sir Fazil’s notes 1.3, page 44"]],["Q14 · Growth of Islam from revelation until migration",["The First Revelation and Earliest Believers","Secret Preaching — First Three Years","Open Preaching Begins — Third Year","Migration to Abyssinia","Prominent Conversions — Hamza and Umar (R)","Slowdown and Looking Outside Makkah","Came in 1 past paper: J2024/P11/Q3","Sir Fazil’s notes 1.3, page 46"]],["Q15 · Events that led to the migration",["Persecution in Makkah and Migration to Abyssinia","The Boycott and Year of Sorrow","Rejection at Taif","First Contact with People of Yathrib — 620 CE","First Pledge of Aqaba — 621 CE","Second Pledge of Aqaba — 622 CE","The Assassination Plot and Divine Permission","Came in 1 past paper: N2009/P12/Q5","Sir Fazil’s notes 1.3, page 48"]],["Q16 · Migration to Madinah",["The Assassination Plot","Leaving the House","Cave of Thawr — Three Days in Hiding","Leaving the Cave — Suraqa's Pursuit","Arrival at Quba","Entering Madinah","Past paper question: Describe the Events of the migration from Makkah to Madinah.","Came in 5 past papers: N2024/P12/Q3, N2020/P12/Q4, J2014/P12/Q3, N2010/P12/Q5, N2017/P11/Q4","Sir Fazil’s notes 1.3, page 51"]],["Q17 · Experiences in the caves",["Cave of Hira — The First Revelation","Cave of Thawr — Hiding During the Hijra","Came in 3 past papers: N2014/P12/Q4, J2010/P12/Q4, N2018/P11/Q3","Sir Fazil’s notes 1.3, page 56"]],["Q18 · 1 AH: Masjid, Azan, Brotherhood and Treaty",["Arrival and Welcome","Building of Masjid-e-Nabawi","Introduction of the Adhan","Brotherhood Between Muhajirun and Ansar","Charter of Madinah","Past paper question: Outline the tasks the Prophet ( )ﷺundertook to overcome divisions and create unity in the first year in Madina.","Came in 2 past papers: J2025/P11/Q4, J2013/P12/Q3","Sir Fazil’s notes 1.3, page 59"]],["Q19 · Constitution of Madinah",["The People of Madinah","The Need for a Treaty","Key Terms of the Treaty","Relations Between the Groups After the Treaty","Importance of the Treaty","Came in 1 past paper: J2022/P12/Q3","Sir Fazil’s notes 1.3, page 62"]],["Q20 · 2 AH Battle of Badr",["Background and Causes","The March Toward Badr","Preparation at the Wells of Badr","The Battle Begins","Outcome of the Battle","Past paper question: Write an account of the battle of Badr.","Came in 5 past papers: J2025/P12/Q3, N2019/P12/Q4, N2013/P12/Q3, N2021/P11/Q4, N2016/P11/Q4","Sir Fazil’s notes 1.3, page 64"]],["Q21 · 3 AH Battle of Uhud",["Background and Causes","Preparation and the Desertion of the Hypocrites","Positioning at Uhud","Events of the Battle","Martyrdom of Hazrat Hamza (R) and the Holy Prophet's ﷺInjury","Aftermath and Results","Past paper question: Write about the events of the Battle of Uhud fought in 625.","Came in 4 past papers: J2023/P11/Q4, J2021/P12/Q3, J2017/P11/Q3, N2015/P11/Q3","Sir Fazil’s notes 1.3, page 68"]],["Q22 · 5 AH Battle of the Trench and Banu Quraiza",["Background and Causes","Muslim Preparations and the Trench","The Siege Begins","Banu Quraiza's Betrayal","Single Combat and the Strategy of Nuaym","The Storm and Retreat","Punishment of Banu Quraiza","Past paper question: Write about the battle of the Trench (Khandaq) fought in 627.","Came in 3 past papers: J2024/P12/Q4, N2017/P12/Q4, J2020/P11/Q4","Sir Fazil’s notes 1.3, page 72"]],["Q23 · 6 AH Treaty of Hudaibiya",["The Dream and Preparations","The Journey and Arrival at Hudaybiyya","Negotiations and the Pledge of the Tree","Terms of the Treaty","Abu Jandal and the Rituals","The Revelation of Victory","Came in 3 past papers: N2023/P11/Q3, N2019/P12/Q3, J2016/P12/Q4","Sir Fazil’s notes 1.3, page 76"]],["Q24 · 7 AH Letters to Kings",["Letter to Chosroes, Emperor of Persia","Letter to Heraclius, Emperor of the Byzantine Empire","Letter to Muqawqas, Vicegerent of Egypt","Letter to Najashi, King of Abyssinia","Letter to Munzir ibn Sawi, Governor of Bahrain","Letter to Jayfar and Abd, Rulers of Oman","Letter to Haris ibn Abi Shamir, King of Damascus/Syria","Past paper question: Give an account of the letters sent by the Prophet ( )ﷺto spread Islam outside Madina.","Came in 1 past paper: J2025/P12/Q4","Sir Fazil’s notes 1.3, page 79"]],["Q25 · 7 AH Khyber and 8 AH Battle of Muta",["Past paper question: Write about the main events of two of the following battles: Khaybar, Mu’ta,","Sir Fazil’s notes 1.3, page 81"]],["Q26 · 8 AH Conquest of Makkah",["Background and Cause","Abu Sufyan's Failed Attempt","The March and Camp at Marr az-Zahran","Entry into Makkah","Cleansing the Ka'bah","The General Pardon","Came in 3 past papers: J2023/P12/Q4, J2013/P12/Q4, N2020/P11/Q3","Sir Fazil’s notes 1.3, page 84"]],["Q27 · 8 AH Hunain, Siege of Taif and 9 AH Tabuk",["The Battle","Siege of Ta'if and Outcomes","Background and Causes","Preparations and Donations","The March and Events at Tabuk","Past paper question: Write about the main events of two of the Battles; Hunain, Tabuk.","Came in 6 past papers: W2025/P11/Q4, J2022/P12/Q4, J2020/P12/Q4, J2018/P12/Q3, J2015/P12/Q4, J2021/P11/Q4","Sir Fazil’s notes 1.3, page 87"]],["Q28 · 10–11 AH Deputations, Farewell Hajj and Sermon, last sickness and demise",["The Farewell Pilgrimage (10 AH / 631 CE)","The Farewell Sermon","Completing the Hajj","Illness of the Holy Prophet ﷺ","Final Days and Demise","Reaction and Burial","Came in 4 past papers: W2024/P12/Q4, J2019/P12/Q4, N2013/P12/Q4, J2016/P11/Q4","Sir Fazil’s notes 1.3, page 91"]],["Q29 · Farewell Hajj and Sermon only",["Announcement and Departure (10 AH / 631 CE)","Journey to Mina and Arafat","The Farewell Sermon","Completing the Hajj","Came in 1 past paper: S2022/P11/Q4","Sir Fazil’s notes 1.3, page 93"]],["Q30 · Conduct as a leader in battle",["The Battle of","The Battle of Uhud (3 AH / 625 CE)","Came in 1 past paper: N2011/P11/Q4","Sir Fazil’s notes 1.3, page 96"]],["Q31 · Relations with the Hypocrites",["Who Were the Hypocrites?","Role of Hypocrites in Key Events","The Holy Prophet's ﷺApproach Toward Them","Sir Fazil’s notes 1.3, page 97"]],["Q32 · Relations with the Jews",["The Treaty of Madinah (622 CE / 1 AH)","Betrayal and Expulsion of Banu Qaynuqa (2 AH / 624 CE)","Betrayal and Expulsion of Banu Nadir (3 AH / 625 CE)","Treachery of Banu Qurayzah During the Battle of the Trench (5 AH / 627 CE)","The Battle of Khyber (7 AH / 628 CE)","Sir Fazil’s notes 1.3, page 99"]],["Q33 · Patience and forgiveness",["Opening","Patience","Persecution in Makkah","Boycott, Migration, and Ta'if","Forgiveness","Forgiveness at Badr and Hunain","Conquest of Makkah","Forgiveness Toward the Hypocrites","Sir Fazil’s notes 1.3, page 101"]],["Q34 · Generosity, honesty and simplicity",["Generosity","Honesty","Simplicity","Sir Fazil’s notes 1.3, page 103"]],["Q35 · Humility, justice and trustworthiness",["Trustworthiness","Justice","Humility","Sir Fazil’s notes 1.3, page 105"]],["Q36 · Rights of women as wives, mothers and daughters",["As Wives","As Mothers","As Daughters","Sir Fazil’s notes 1.3, page 107"]]]],["1.4",4,[["Q1 · Hazrat Abu Bakr (R)",["Early Life, Character, and Acceptance of Islam","Spreading Islam and Freeing Slaves","Isra wal Mi'raj — Earning the Title \"As-Siddiq\"","The Hijrah — Migration to Madinah","Services in Madinah — Community, Family, and Battles","Treaty of Hudaibiya, Tabuk, and First Amir-e-Hajj","Final Days of the Holy Prophet ( )ﷺand His Death","Past paper question: Write an account of the life of the Holy Prophet(')ﷺs companion Hazrat Abu Bakr (R), during the Holy Prophet(')ﷺs lifetime.","Came in 3 past papers: S2020/P11/Q5, S2018/P11/Q4, W2014/P11/Q5","Sir Fazil’s notes 1.4, page 130"]],["Q2 · Hazrat Umar (R)",["Early Life, Character, and Acceptance of Islam","Impact of Conversion and Services in Makkah","Role in Madinan Life — Personal and Community Contributions","Participation in Battles and Expeditions","Treaty of Hudaibiya","Reaction to the Holy Prophet's ( )ﷺDeath and His Titles","Came in 1 past paper: S2015/P11/Q5","Sir Fazil’s notes 1.4, page 133"]],["Q3 · Hazrat Uthman (R)",["Early Life, Character, and Acceptance of Islam","Persecution and Steadfastness in Makkah","Generosity and Contributions in Madinah","Role in Battles and Expeditions","Marriage to Hazrat Umm Kulthum (R) — Title: Dhul-Nurayn","The Treaty of Hudaibiya and Bait-e-Rizwan","Role as Scribe, Farewell Pilgrimage, and Advisory Council","Came in 1 past paper: W2021/P12/Q5","Sir Fazil’s notes 1.4, page 135"]],["Q5 · Conversion to Islam of the above four",["Sir Fazil’s notes 1.4, page 138"]],["Q4 · Hazrat Ali (R)",["Early Life, Upbringing, and Acceptance of Islam","Services and Sacrifices in Makkah","Life in Madinah — Brotherhood and Marriage","Role in Battles and Military Contributions","Tabuk, Scribal Role, and Treaty of Hudaibiya","Farewell Pilgrimage and the Death of the Holy Prophet ()ﷺ","Hazrat Abu Bakr (R) — Acceptance of Islam","Hazrat Umar ibn al-Khattab (R) — Acceptance of Islam","Hazrat Uthman bin Affan (R) — Acceptance of Islam","Past paper question: Give an account of the life of Hazrat Ali ibn Abi Talib (R) during the life of The Holy Prophet()ﷺ.","Came in 1 past paper: W2023/P12/Q5","Sir Fazil’s notes 1.4, page 138"]],["Q6 · Hazrat Talha, Zubair, Saad, Abdur Rahman bin Auf, Abu Ubaidah and Saeed bin Zaid (R)",["Early Life, Acceptance of Islam, and Services in Makkah","Services in Madinah, Battles, Generosity, and Legacy","Services in Madinah, Battles, and Legacy","Services in Madinah, Generosity, and Legacy","Past paper question: Give an account of the lives of three of the following Blessed Companions during the lifetime of The Holy Prophet()ﷺ:•Hazrat Umar Ibn Khattab (R) • Hazrat Talhah ibn ʿUbaydullah (R) • Hazrat Zubayr ibn al-ʿAwwam (R) • Hazrat Abd al-Rahman ibn Awf (R) • Hazrat Saʿd ibn Abi Waqqas (R) • {Hazrat Saeed Bin Zaid (R)} • {Hazrat Abu Ubaidah Bin Jarrah (R).","Came in 1 past paper: S2024/P12/Q5","Sir Fazil’s notes 1.4, page 143"]],["Q7 · Hazrat Hamza (R) and Hazrat Khalid (R)",["Early Life, Character, and Acceptance of Islam","Military Role and the Battle of Badr","The Battle of Uhud and Martyrdom","Early Life and Opposition to Islam","Acceptance of Islam and Military Service","Past paper question: Write a detailed account of the lives of Hazrat Hamza ibn Abd al-Muttalib (R) and Hazrat Khalid ibn Walid (R) during the lifetime of The Holy Prophet()ﷺ.","Sir Fazil’s notes 1.4, page 146"]],["Q8 · Hazrat Bilal bin Rabah (R) and Hazrat Abu Sufyan ibn Harb (R)",["Early Life, Acceptance of Islam, and Persecution in Makkah","Migration to Madinah and Role as First Muazzin","Role in Battles and Key Events","After the Holy Prophet's ( )ﷺDeath and Final Years","Background and Opposition to Islam","Role in the Battles Against Muslims","Treaty of Hudaibiya and Acceptance of Islam","Service to Islam After Conversion and Legacy","Past paper question: Write about the lives of the Companions Hazrat Bilal bin Rabah (R) and Hazrat Abu Sufyan ibn Harb (R).","Sir Fazil’s notes 1.4, page 149"]],["Q9 · Abu Talib and Hazrat Zaid bin Harith (R)",["Early Life and Coming to the Holy Prophet ()ﷺ","Acceptance of Islam and Services in Makkah","Migration and Family Mission","Marriage and Qur'anic Reform","Military Role and Martyrdom","Guardianship and Early Care","Protection During the Mission","The Boycott, Final Days, and Death","Sir Fazil’s notes 1.4, page 152"]],["Q10 · Hazrat Halima Sadia (R) and Hazrat Aminah (R)",["Background, Marriage, and the Birth of the Holy Prophet ()ﷺ","Sending the Holy Prophet ( )ﷺto the Desert and His Return","The Journey to Yathrib and Death of Hazrat Amina ®","The Holy Prophet's ( )ﷺVisit to Her Grave","Background and Taking the Holy Prophet ( )ﷺas a Foster Child","Raising the Holy Prophet ( )ﷺand the Blessings of His Presence","The Opening of the Chest and Return to Hazrat Amina ®","Later Encounters and Acceptance of Islam","Came in 1 past paper: S2023/P12/Q5","Sir Fazil’s notes 1.4, page 155"]],["Q11 · Hazrat Salman al-Farsi (R) and Hazrat Ja’far ibn Abi Talib (R)",["Early Life and Departure from Persia","Enslavement and Arrival in Madinah","Contributions to Islam","Background, Early Life, and Migration to Abyssinia","The Speech Before the Negus","Return and Reunion with the Holy Prophet ()ﷺ","Generosity, Title, and Martyrdom at Mu'tah","Came in 4 past papers: W2012/P11/Q4, S2025/P12/Q5, W2017/P11/Q5, W2021/P11/Q5","Sir Fazil’s notes 1.4, page 158"]],["Q12 · Hazrat Khadija (R)",["Early Life, Character, and Background","Meeting the Holy Prophet ( )ﷺand the Marriage Proposal","Support After the First Revelation","Financial Support, Children, and the Boycott","Death and Lasting Legacy","Past paper question: Give an account of the life of Khadija bint Khuwaylid.","Came in 4 past papers: W2024/P12/Q5, S2021/P11/Q5, W2017/P12/Q5, S2014/P12/Q5","Sir Fazil’s notes 1.4, page 162"]],["Q13 · Hazrat Aisha (R)",["Birth, Background, and Early Life","Marriage to the Holy Prophet ()ﷺ","Unique Spiritual Distinction","Participation in Battles and the Incident of the Necklace","Revelation of Tayammum and the Farewell Pilgrimage","The Final Days of the Holy Prophet ()ﷺ","Came in 3 past papers: S2020/P12/Q5, S2015/P1/Q5, W2011/P1/Q5","Sir Fazil’s notes 1.4, page 166"]],["Q14 · Hazrat Sawda (R) and Hazrat Hafsa (R)",["Background, Early Life, and First Marriage","Marriage to the Holy Prophet ()ﷺ","Life with the Holy Prophet ( — )ﷺMakkah and Madinah","Selflessness and Close Bond with Hazrat Aisha (R)","After the Holy Prophet's ( )ﷺPassing and Death","Life with the Holy Prophet ( — )ﷺCharacter and Household","Knowledge, Scholarship, and the Mushaf","Death and Legacy","Came in 2 past papers: W2022/P12/Q5, W2012/P1/Q4","Sir Fazil’s notes 1.4, page 169"]],["Q15 · Any two wives after Hazrat Khadija (R)",["Background and Marriage","Character and Death","Background, Migration, and Marriage","Wisdom, Knowledge, and Death","Blessing for Her Tribe and Death","Courage, Knowledge, and Death","Character, Challenges, and Death","Motherhood, Character, and Death","Past paper question: Write about the lives of two of the Holy Prophet (')ﷺs wives whom he married after the death of Khadija.","Came in 1 past paper: W2015/P12/Q5","Sir Fazil’s notes 1.4, page 173"]],["Q16 · The four daughters of the Holy Prophet ﷺ",["Hazrat Zainab (R) — Eldest Daughter","Hazrat Ruqayyah (R) — Second Daughter","Hazrat Umm Kulthum (R) — Third Daughter","Hazrat Fatimah (R) — Youngest Daughter","Past paper question: Give an account of the lives of the Holy Prophet(')ﷺs four daughters.","Came in 1 past paper: W2013/P12/Q5","Sir Fazil’s notes 1.4, page 178"]],["Q17 · Hazrat Zainab (R) and Hazrat Fatima (R)",["Birth, Early Life, and Courage","The Boycott and Migration","Marriage and Family","Service and the Tasbih of Fatimah","The Holy Prophet's ( )ﷺLove and Her Character","Death and Legacy","Past paper question: Write an account of the life of Hazrat Fatima (R) and the life of any one other of the Holy Prophet(')ﷺs daughters.","Came in 2 past papers: S2023/P11/Q5, S2021/P12/Q5","Sir Fazil’s notes 1.4, page 180"]],["Q18 · Hazrat Fatimah (R)",["Came in 1 past paper: S2021/P12/Q5","Sir Fazil’s notes 1.4, page 183"]],["Q19 · Hazrat Hassan (R) and Hazrat Hussain (R)",["Birth and Early Life","The Holy Prophet's ( )ﷺLove","Service and the Caliphate","Martyrdom and Legacy","Birth, Early Life, and Love of the Holy Prophet ()ﷺ","Service and Rejection of Yazid","The Tragedy of Karbala","Legacy","Came in 2 past papers: W2022/P12/Q4, S2012/P12/Q5","Sir Fazil’s notes 1.4, page 183"]],["Q20 · Emigrants and Helpers (Muhajirin and Ansar)",["The Muhajirun — Who They Were","The Ansar — Who They Were","The Establishment of Brotherhood — Muwakhat","Material Brotherhood — Generosity of the Ansar","Economic Cooperation and Spiritual Dimension","Legacy","Past paper question: Describe the way the relationship between the Emigrants (Muhajirun) and Helpers (Ansar) developed in Madina.","Came in 4 past papers: W2025/P12/Q4, W2020/P12/Q5, W2018/P12/Q4, W2013/P11/Q5","Sir Fazil’s notes 1.4, page 189"]],["Q21 · Scribes of Divine Revelation (tasks)",["Who Were the Scribes and What Materials Did They Use","Writing and Verifying the Revelation","Arranging the Sequence of the Qur'an","Writing Letters, Treaties, and Personal Copies","Recording Hadith and Prominent Scribes","The Huffaz — Memorisers as Verifiers","Past paper question: Write about the main roles played by the Scribes of the Prophet ()ﷺ","Came in 4 past papers: W2025/P12/Q5, S2022/P11/Q5, S2017/P12/Q5, S2014/P11/Q5","Sir Fazil’s notes 1.4, page 193"]],["Q22 · Hazrat Zayd ibn Thabit, Hazrat Abdullah bin Masud and Hazrat Ubay bin Kab (R)",["Early Life and Service to the Prophet ()ﷺ","Chief Scribe and Compiler of the Qur'an","Scholar, Judge, and Legacy","Early Life, Character, and Acceptance of Islam","Bravery, Qur'anic Knowledge, and Migration","Scholarship, Service, and Death","Early Life and Role as Scribe","Highest Honour from the Prophet ()ﷺ","Services After the Prophet ( )ﷺand Legacy","Past paper question: Write about the lives of the following Companions during the lifetime of the Prophet: • Hazrat Zayd ibn Thabit (R) • Hazrat Abdullah bin Masud (R) and Hazrat Ubay bin Kab (R).","Sir Fazil’s notes 1.4, page 196"]]]],["2.1",5,[["Hadith No. 1 (Sincerity)",["Sir Fazil’s notes 2.1, page 6"]],["Hadith No 2 (Importance of Love care)",["Sir Fazil’s notes 2.1, page 7"]],["Hadith No 3 (Usage of Tongue, Neighbor and Guests)",["Sir Fazil’s notes 2.1, page 8"]],["Hadith No 4 (Pillars of Islam and differentiating lawful and unlawful)",["Sir Fazil’s notes 2.1, page 9"]],["Hadith No 5 (Non-financial forms of Charity)",["Sir Fazil’s notes 2.1, page 10"]],["Hadith No 6 (Stopping evil as per ability and authority)",["Sir Fazil’s notes 2.1, page 11"]],["Hadith No.7 (Importance of Jihad)",["Sir Fazil’s notes 2.1, page 12"]],["Hadith No 8 (Non war martyrs)",["Sir Fazil’s notes 2.1, page 13"]],["Hadith No 9 (respect of hard work and lawful earning)",["Sir Fazil’s notes 2.1, page 14"]],["Hadith No 10 (taking care of widows and poor)",["Sir Fazil’s notes 2.1, page 15"]],["Hadith No 11 (Taking care of the orphan)",["Sir Fazil’s notes 2.1, page 15"]],["Hadith No 12 (Reponsiblities of a Muslim Ruler)",["Sir Fazil’s notes 2.1, page 16"]],["Hadith No 13 (Attachment with Quran)",["Sir Fazil’s notes 2.1, page 17"]],["Hadith No 14 (Merciful Business Transactions)",["Sir Fazil’s notes 2.1, page 18"]],["Hadith No 15 (Mercy)",["Sir Fazil’s notes 2.1, page 19"]],["Hadith No 16 (Unity and one ummah)",["Sir Fazil’s notes 2.1, page 20"]],["Hadith No 17 (Modesty, Decency)",["Sir Fazil’s notes 2.1, page 21"]],["Hadith No 18 (Importance of Faith and rejection of pride)",["Sir Fazil’s notes 2.1, page 22"]],["Hadith No 19 (This life is a test)",["Sir Fazil’s notes 2.1, page 23"]],["Hadith No 20 (Sincerity)",["Sir Fazil’s notes 2.1, page 24"]]]],["2.2",6,[["Q1 · Stages of compilation (Holy Prophet, Companions and Tabain)",["During the Time of the Companions (11 A.H-100 A.H)","During the Time of the Tabiun (101 A.H-200 A.H)","Past paper question: Write an account of the collection of Hadiths during: The Prophet’s lifetime, his companions The time of the Tabiun.","Came in 1 past paper: J2020/P21/Q2","Sir Fazil’s notes 2.2, page 33"]],["Q2 · Compilation in Taba Tabain and features of books",["The Sunan and Jami Format","Bukhari and Muslim — The Two Sahihs","The Remaining Four of the Sihah Sitta","The Four Major Shia Collections","Past paper question: Give an account of the compilation of Hadiths during the period of the Successors of the Successors, referred to as the golden age of Hadith Compilation.","Came in 2 past papers: W2023/P22/Q2, J2019/P2/Q2","Sir Fazil’s notes 2.2, page 35"]],["Q3 · Types of Hadith and criteria for authenticity",["Types of Hadiths & Their Classification","Types of Hadiths based on number of narrators (Mutawatir, Ahad)","Categories of Hadith based on reliability (Sahih, Hasan, Daef and Mawdu)","Types of Hadiths based on spoken by who? Allah or the Holy Prophet (( )ﷺQudsim,","Checks for Sanad","Checks for Matn","Came in 1 past paper: N2012/P2/Q2","Sir Fazil’s notes 2.2, page 38"]],["Q4 · Parts of Hadith, checks and categories",["Parts of a Hadith","Checks for Sanad","Checks for Matn","Classification of Hadith based on these checks","Came in 5 past papers: S2024/P21/Q2, J2021/P21/Q2, J2017/P21/Q2, J2016/P2/Q2, J2015/P21/Q2","Sir Fazil’s notes 2.2, page 40"]],["Q5 · Categories of Ahadith (Sahih, Hasan and Daef)",["Definition of Hadith and its parts.","(Sahih Hadith and its checks for Sanad)","(Sahih Hadith and its checks for Matn)","(Hasan and Daef Hadith)","Past paper question: Write an account of the following three categories of Hadiths: Sound Hadith (Sahih), Good , Hadith (Hasan), Weak Hadith (Da’if).","Came in 2 past papers: S2022/P21/Q2, N2018/P2/Q2","Sir Fazil’s notes 2.2, page 43"]],["Q6 · Rules for authenticity (Sanad and Matn checks)",["Scholars efforts to ensure accuracy Imam Bukhari Example.","Past paper question: Write about the checks made on the transmitters of Hadiths and on the text of Hadiths to ensure their authenticity. What rules did the writers of the six authentic books (Sihah Sitta) apply to ensure the authenticity of Hadiths?","Came in 6 past papers: N2021/P2/Q2, J2014/P2/Q2, J2010/P2/Q2, J2019/P21/Q2, N2018/P21/Q2, J2014/P21/Q2","Sir Fazil’s notes 2.2, page 45"]],["Q7 · Need for compilation of Hadith",["Expansion of the Ummah","Fabrication and Corruption of Hadiths","The Holy Prophet ( )ﷺas the Seal of Prophets","Hadith as a Basis for Islamic Law","Eliminating Errors from Verbal Narrations","Past paper question: Why did it become important to compile the prophetic Hadiths after the time of the Rightly Guided Caliphs?","Came in 1 past paper: J2018/P2/Q2","Sir Fazil’s notes 2.2, page 46"]],["Q8 · Isnad, Matn, checks and their importance",["Checks for Sanad","Checks for Matn","Classification of Hadith (Sahih, Hasan, Daef, Maudu)","Importance of Isnad and Matn in Hadith Collections","Past paper question: Write about the isnad and matn of Hadiths and their importance in Hadith collection.","Came in 1 past paper: S2025/P22/Q2","Sir Fazil’s notes 2.2, page 48"]],["Q9 · Musnad and Musannaf collections",["Musnad Collections","Uses and Shortcomings of Musnad Collections","Musannaf Collections","Uses of Musannaf Collections","Past paper question: Write a detailed account of the musannaf and musnad collections of Hadith.","Came in 1 past paper: N2019/P2/Q2","Sir Fazil’s notes 2.2, page 49"]],["Q10 · Relationship between Isnad, Matn, Musnad and Musannaf",["Define Sanad & Matn with an example","Checks for Sanad","Checks for Matn","Musnad Collections","Musannaf Collections","Relationship Between them","Past paper question: Write about the following terms and the relationship between them: isnad matn musnad musannaf.","Came in 1 past paper: S2023/P2/Q2","Sir Fazil’s notes 2.2, page 51"]],["Q11 · Major themes of Hadith (communal)",["Hadith 16 — The Muslim Community as One Body","Hadith 5 — Every Act of Kindness is a Charity","Hadith 11 — Caring for Orphans","Hadith 6 — Stopping Evil in Society","Hadith 12 — Gentle Leadership and Fair Treatment","Past paper question: Using four of the set Hadiths, write about the different ways their teachings guide Muslims in their communal life.","Came in 5 past papers: W2024/P22/Q2, N2016/P2/Q2, N2014/P2/Q2, J2013/P2/Q2, J2012/P2/Q2","Sir Fazil’s notes 2.2, page 58"]],["Q12 · Major themes (communal – brotherhood)",["Hadith 16 — One Body, One Brotherhood","Hadith 6 — Removing Evil Strengthens the Community","Hadith 10 — Rights of People Are as Important as Rights of God","Hadith 5 — Acts of Kindness Build Brotherhood","Hadith 15 — Mercy and Forgiveness Create Brotherhood","Came in 1 past paper: S2023/P21/Q2","Sir Fazil’s notes 2.2, page 62"]],["Q13 · Major themes (communal – benefits)",["Hadith 5 — Kindness Strengthens the Community","Hadith 6 — A Safer and More Just Community","Hadith 9 — An Honest and Productive Community","Hadith 10 — Caring for the Vulnerable","Hadith 11 — Supporting Orphans","Hadith 14 — Honest Trade Benefits the Economy","Came in 1 past paper: N2021/P21/Q2","Sir Fazil’s notes 2.2, page 64"]],["Q14 · Major themes of Hadith (individual)",["Hadith 1 — Sincerity as the Foundation","Hadith 7 — Striving in the Way of Allah","Hadith 9 — Honest and Lawful Earning","Hadith 13 — Maintaining a Strong Relationship with the Quran","Hadith 17 — Modesty as an Individual Duty","Hadith 18 — Avoiding Pride","Came in 4 past papers: W2023/P21/Q2, W2022/P22/Q2, N2019/P21/Q2, N2011/P2/Q2","Sir Fazil’s notes 2.2, page 67"]],["Q15 · Hadith as a source of guidance",["Hadith as a Source of Sharia Law and Islamic Practice","Hadith as Guidance for Individual Life","Hadith as Guidance for Community Life","Benefits of Following the Sunnah","Past paper question: Write about the importance of knowing the Hadiths of the Holy Prophet ( )ﷺand of following his sunna for Muslims.","Came in 7 past papers: W2025/P21/Q2, W2024/P21/Q2, J2021/P2/Q2, J2016/P21/Q2, J2015/P2/Q2, J2013/P2/Q2 and more","Sir Fazil’s notes 2.2, page 71"]],["Q16–Q23 · Sources of Islamic Law",["Hadith Qudsi and Hadith Nabawi: the difference","How the Qur’an and Hadith are used together in law-making","Ijma and Qiyas, and how they are used","How the four sources of Islamic law are used together in law-making","Came in 18 past papers: N2017/P2/Q2, S2022/P22/Q2, J2017/P2/Q2, S2025/P21/Q2, S2024/P22/Q2, N2020/P21/Q2 and more","Sir Fazil’s notes 2.2, pages 75 to 80"]]]],["2.3",7,[["Q1 · Election and the expedition to Syria",["Election of Hazrat Abu Bakr (R) as Caliph","The Meeting at Saqifa","The Debate and Resolution","Nomination and Pledge of Allegiance","Expedition to Syria — Background","Opposition to the Expedition","Abu Bakr's (R) Firm Decision","Departure of the Army","Victory and Its Impact","Past paper question: Give an account of the election of Hazrat Abu Bakr (R) and the expedition he sent to Syria soon after becoming Caliph.","Sir Fazil’s notes 2.3, page 2"],"Hazrat Abu Bakr (R)"],["Q2 · Refusal to pay Zakat and the apostasy movement",["Background of the Tribes","Tribes Refuse to Pay Zakat","Hazrat Abu Bakr's (R) Firm Reply","Tribes Decide to Attack Madina","Battle at Zul Hissa","Battle at Zul Qissa and Retreat to Abraq","Final Victory at Abraq","The Apostasy Movement — Ridda Wars","Came in 1 past paper: N2018/P22/Q4","Sir Fazil’s notes 2.3, page 5"],"Hazrat Abu Bakr (R)"],["Q3 · Four false prophets",["Aswad al-Ansi — The False Prophet of Yemen","Tulayha ibn Khuwaylid — False Prophet of Banu Asad","Sajah bint al-Harith — The False Prophetess","Musailimah al-Kadhdhab — The Most Dangerous False Prophet","Past paper question: Give an account of the four false prophets in Arabia and their defeat by Abu Bakr.","Came in 2 past papers: J2024/P22/Q3, J2023/P21/Q3","Sir Fazil’s notes 2.3, page 8"],"Hazrat Abu Bakr (R)"],["Q4 · Battle of Yamama and compilation of the Qur’an",["BACKGROUND: Musailimah the Liar","Musailimah Gains Strength","First Campaigns — Ikrimah and Shurahbil Defeated","Khalid ibn al-Walid (R) Takes Command","The Battle of the Garden of Death","Huffaz Martyred — The Urgent Need","Hazrat Umar's (R) Suggestion","of Hazrat Zaid ibn Thabit (R)","The Strict Criteria for Compilation","Past paper question: Write a detailed account of the battle of Yamama, and of the compilation of the Qur’an during the caliphate of Abu Bakr.","Came in 1 past paper: J2016/P22/Q3","Sir Fazil’s notes 2.3, page 11"],"Hazrat Abu Bakr (R)"],["Q5 · Compilation of the Qur’an (see Section 1.2)",["Came in 2 past papers: N2025/P21/Q4, N2017/P21/Q3","Sir Fazil’s notes 2.3, page 14"],"Hazrat Abu Bakr (R)"],["Q6 · Expansion: campaigns in Iraq (Persians)",["Why Did Muslims Fight the Persians?","Sir Fazil’s notes 2.3, page 15"],"Hazrat Abu Bakr (R)"],["Q7 · Expansion: campaigns in Syria (Byzantines)",["Preparation for the Syrian Campaign","Battle of Busra (Basra)","Battle of Ajnadayn","Siege of Damascus","Sir Fazil’s notes 2.3, page 19"],"Hazrat Abu Bakr (R)"],["Q8 · His leadership",["His First Speech — Piety and Morality","Following the Sunnah of the Prophet ﷺ","Maintaining Unity of the Ummah","Administrative Skills — A Democratic State","Financial Integrity and Humility","Compassion and Availability to the People","Expansion of Islam","Compilation of the Quran — Protecting Islam's Foundation","Came in 1 past paper: J2025/P21/Q3","Sir Fazil’s notes 2.3, page 20"],"Hazrat Abu Bakr (R)"],["Q9 · Accomplishments as caliph",["Past paper question: Write an account of Abu Bakr’s accomplishments as caliph","Came in 1 past paper: N2024/P22/Q3","Sir Fazil’s notes 2.3, page 23"],"Hazrat Abu Bakr (R)"],["Q10 · Administration",["Came in 1 past paper: N2020/P22/Q3","Sir Fazil’s notes 2.3, page 25"],"Hazrat Abu Bakr (R)"],["Q11 · Battles of Namaraq, the Bridge and Buwaib",["Sir Fazil’s notes 2.3, page 27"],"Hazrat Umar (R)"],["Q12 · Battle of Qadisiyah and conquest of Madain",["Past paper question: Describe the events Battle of Qadisiyya and Conquest of Madain.","Came in 1 past paper: N2023/P21/Q4","Sir Fazil’s notes 2.3, page 29"],"Hazrat Umar (R)"],["Q13 · Battles of Jalula and Nahavand",["Past paper question: Give an account of the Battle of Jalula (637 CE) and Nihawand (642 CE)","Came in 1 past paper: J2023/P22/Q3","Sir Fazil’s notes 2.3, page 32"],"Hazrat Umar (R)"],["Q14 · Damascus, Fihl and Emessa",["Background — Why the Muslims Fought the Byzantines","Conquest of Damascus — The Siege","Conquest of Damascus — The Entry and Surrender","Change of Command After Damascus","Battle of Fihl — Background and the Mud","Battle of Emessa — Retreat and Counterattack","Past paper question: Write an Account on the Conquest of Damascus, Battle of Fihl/Pella and Battle of Emessa.","Sir Fazil’s notes 2.3, page 35"],"Hazrat Umar (R)"],["Q15 · Yarmouk, Jerusalem and Northern Syria",["Background and Causes","Negotiations and Three Options","The Battle — Six Days","Results and Significance","The Siege and Condition for Surrender","Hazrat Umar's (R) Journey and Arrival","Northern Syria","Past paper question: Write a detailed account about the battle of Yarmouk, Conquest of Jerusalem and Conquest of Northern Syria. [10] (underlined has not been tested yet)","Came in 1 past paper: J2020/P22/Q3","Sir Fazil’s notes 2.3, page 37"],"Hazrat Umar (R)"],["Q16 · Conquest of Egypt",["Why Egypt Was Targeted","The March into Egypt","The Battle","Reinforcements Arrive","Fall of the Fortress","Alexandria — The Final Stronghold","The Siege and Surrender","After the Conquest","Past paper question: Write a detailed account on the Conquest of Egypt, Battle of Heliopolis, Siege of Babylon Fortress and Conquest of Alexandria.","Sir Fazil’s notes 2.3, page 40"],"Hazrat Umar (R)"],["Q17 · Administrative reforms",["Division of the State and Governors","Judiciary","Bait ul Maal — Finance and Revenue","Majlis-e-Shura and Consultation","Infrastructure, Military, and Cantonments","Education, Calendar, and Non-Muslims","Came in 1 past paper: J2015/P22/Q3","Sir Fazil’s notes 2.3, page 42"],"Hazrat Umar (R)"],["Q18 · Administrative reforms and their benefits",["Division of the State — Safe and Prosperous Lives","Anti-Corruption Measures — Trust in Government","Judiciary — Justice for Every Citizen","Bait ul Maal — Financial Security for the Poor","Infrastructure and Town Planning — Better Daily Life","Education, Military, Consultation, and Non-Muslims","Past paper question: Write about the way in which the lives of ordinary people improved during ͑Umar’s caliphate. Refer to his administrative policies.","Came in 3 past papers: N2025/P22/Q3, N2022/P22/Q3, J2017/P22/Q3","Sir Fazil’s notes 2.3, page 45"],"Hazrat Umar (R)"],["Q19 · Compilation of the Qur’an (see Section 1.2)",["Past paper question: Write about the compilation of the Qur’an, first under Abu Bakr and then under ‘Uthman.","Came in 1 past paper: N2025/P21/Q4","Sir Fazil’s notes 2.3, page 48"],"Hazrat Uthman (R)"],["Q20 · Election and administration",["The Committee of Six","The Selection Process","Provincial Administration Consultation and new posts,","Religious and Financial Reforms","Public Works and Infrastructure","Military and Naval Reforms","Came in 1 past paper: N2021/P21/Q3","Sir Fazil’s notes 2.3, page 49"],"Hazrat Uthman (R)"],["Q21 · Expansion and naval combats",["Reconquest of Alexandria","North Africa — Conquest of Tripoli and Subetula","Syria and Armenia","Azerbaijan and Persian Regions — Khurasan","Conquest of Cyprus and Rhodes","The Battle of the Masts","Sir Fazil’s notes 2.3, page 52"],"Hazrat Uthman (R)"],["Q22 · Expansion and administration",["Beginning of the Caliphate — Mercy and Generosity","Provincial Administration and New Posts","Public Works and Social Reforms","Suppressing Revolts — Persia, Armenia, and Azerbaijan","Egypt and North Africa","Naval Victories — Cyprus, Rhodes, and the Battle of Masts","Came in 2 past papers: N2023/P21/Q3, N2016/P22/Q3","Sir Fazil’s notes 2.3, page 54"],"Hazrat Uthman (R)"],["Q23 · Difficulties, charges and martyrdom",["Root Causes of Unrest","Appointment of Relatives","Other Charges and Uthman's Replies","The March to Madinah","The Intercepted Letter","The Siege and Martyrdom","Came in 3 past papers: J2022/P21/Q4, J2019/P21/Q3, N2015/P22/Q4","Sir Fazil’s notes 2.3, page 57"],"Hazrat Uthman (R)"],["Q24 · Martyrdom of Hazrat Usman (R) and election of Hazrat Ali (R)",["The Intensifying Siege","The Attack on the House","The Martyrdom","The Deadlock After Martyrdom","The Ultimatum and Ali's Acceptance","The Public Pledge and New Caliphate","Came in 1 past paper: J2022/P22/Q4","Sir Fazil’s notes 2.3, page 61"],"Hazrat Ali (R)"],["Q25 · Battle of the Camel",["Demand for Justice and Ali's Position","Formation of the Opposing Army","Ali's March and Reinforcements","Negotiations and the Night Attack","The Battle and the Camel","Aftermath and Significance","Past paper question: Write a detailed account of the Battle of the Camel.","Came in 2 past papers: J2024/P21/Q4, N2021/P22/Q3","Sir Fazil’s notes 2.3, page 64"],"Hazrat Ali (R)"],["Q26 · Battle of Siffin",["Muawiya's Refusal and the Road to War","Failed Negotiations","The Two Armies at Siffin","Three Days of Combat","The Qur'an on the Lances","Past paper question: Write in detail about the Battle of Siffin and the events that led up to it.","Came in 3 past papers: J2025/P22/Q3, N2024/P21/Q3, J2021/P22/Q4","Sir Fazil’s notes 2.3, page 66"],"Hazrat Ali (R)"],["Q27 · Emergence of the Kharijites and arbitration",["Who Were They?","Why They Left Hazrat Ali (R)","What They Believed","Choosing the Two Arbitrators","What They Agreed in Private","The Public Announcement and Failure","Past paper question: Write about the following events that took place during the caliphate of ‘Ali: the emergence of Kharijites; and the arbitration after Siffin.","Came in 1 past paper: J2017/P21/Q4","Sir Fazil’s notes 2.3, page 69"],"Hazrat Ali (R)"],["Q28 · Battle of Nahrawan and fall of Egypt",["Introduction and Causes","Attempts at Peace","The Battle","Consequences of the Battle","Muawiya's Attack on Egypt","Egypt Falls","Came in 1 past paper: N2023/P22/Q3","Sir Fazil’s notes 2.3, page 71"],"Hazrat Ali (R)"],["Q29 · Martyrdom of Hazrat Usman (R) and Hazrat Ali (R)",["Why He Was Martyred","The Siege","The Assassination","The Attack","His Death and Legacy","Came in 1 past paper: N2018/P22/Q3","Sir Fazil’s notes 2.3, page 73"],"Hazrat Ali (R)"],["Q30 · Leadership qualities of Hazrat Ali (R)",["Overview","Bravery","Justice","Simplicity","Love of Peace and Willingness to Compromise","Belief in Equal Opportunity and Merit","Humility","Knowledge of the Qur'an and Sharia","Past paper question: Write about the leadership qualities of the fourth caliph ‘Ali.","Came in 1 past paper: N2025/P22/Q4","Sir Fazil’s notes 2.3, page 76"],"Hazrat Ali (R)"],["Q31 · Caliphs as role models",["Overview","Good Governance and Consultation","Justice and Accountability","Humility and Simple Living","Service to the People","Strictness Against Wrong and Protection of Rights","Religious and Civilisational Services","Came in 2 past papers: J2022/P22/Q3, N2012/P2/Q3","Sir Fazil’s notes 2.3, page 79"],"All four Caliphs"],["Q32 · The Rightly Guided Caliphs",["Overview","How the Caliphs Were Chosen","The Majlis e Shura — Collective Decision Making","Equal Justice for All","The Bait ul Maal — Money Belongs to the People","Always Available to the People","The Lesson for Muslim Rulers Today","Past paper question: Outline the characteristics of the caliphates of all four Rightly Guided Caliphs which make them an example of leadership for Muslim rulers.","Came in 1 past paper: N2017/P22/Q4","Sir Fazil’s notes 2.3, page 81"],"All four Caliphs"]]],["2.4",8,[["Q1 · Tawhid (Oneness of Allah)",["Tawhid ar-Ruboobiyyah — Oneness of Lordship","Tawhid al-Uloohiyyah — Oneness of Worship","Tawhid al-Asmaa wa Sifaat — Oneness of Names and Attributes","Importance of Tawhid","Past paper question: Write an account of Muslim belief in the Oneness of God.","Came in 3 past papers: N2022/P21/Q5, J2016/P21/Q5, J2013/P22/Q4","Sir Fazil’s notes 2.4, page 84"]],["Q2 · Shirk and its categories",["Shirk in Allah's Existence and Lordship","Shirk in Worship","Shirk in Allah's Names and Attributes","Past paper question: Associating partners (shirk) is opposed to believing in the oneness of God (tawhid) and can be divided into three main categories. Write about each category.","Came in 3 past papers: J2013/P22/Q4, J2016/P21/Q5, J2017/P22/Q4","Sir Fazil’s notes 2.4, page 86"]],["Q3 · Benefits of Tawhid in everyday life",["Obedience and Righteousness","Confidence and Self-Respect","Humility and Gratitude","Unity and Brotherhood","Courage and Bravery","Peace and Contentment","Came in 1 past paper: J2017/P21/Q3","Sir Fazil’s notes 2.4, page 88"]],["Q4 · Angels",["Jibreel — The Highest Ranking Angel","Other Major Angels and Their Duties","Kiraman Katibeen — The Recording Angels","Angels of the Grave and the Afterlife","Angels in the Lives of Prophets and Believers","Past paper question: What are Muslim beliefs about angels?","Came in 3 past papers: N2023/P22/Q5, J2019/P22/Q4, J2010/P22/Q4","Sir Fazil’s notes 2.4, page 90"]],["Q5 · Angels and their encounters with Hazrat Ibrahim (AS) and the Holy Prophet ﷺ",["Jibreel — The Highest Ranking Angel","Other Major Angels and Their Duties","Angels of the Grave and the Afterlife","Angels in the Lives of Prophets and Believers","Angels and Hazrat Ibrahim (AS) (A.S)","Angels and Prophet Muhammad ﷺ","Came in 1 past paper: N2023/P22/Q5","Sir Fazil’s notes 2.4, page 93"]],["Q6 · Roles of angels in everyday lives",["Role of Angels Before and At Birth","Guardian Angels and Recording Angels","Angels in Acts of Worship","Mikaeel — Sustenance for All Living Beings","Angels at the Time of Death","Angels at the Battle of Badr","Came in 1 past paper: N2018/P21/Q4","Sir Fazil’s notes 2.4, page 94"]],["Q7 · Revealed Books",["The Core Message of All Revealed Books","The Qur'an — The Final and Complete Revelation","Past paper question: Give a descriptive account of the Muslim belief in revealed books.","Came in 3 past papers: N2010/P22/Q4, N2011/P21/Q5, N2014/P22/Q5","Sir Fazil’s notes 2.4, page 97"]],["Q8 · Revealed Books and Prophets",["Belief in Revealed Books","Belief in Prophets","Respect for All Prophets and the Seal of Prophethood","Past paper question: Write about Muslim belief in divine books and prophets.","Came in 4 past papers: N2013/P22/Q4, N2015/P21/Q5, N2016/P22/Q4, J2020/P22/Q4","Sir Fazil’s notes 2.4, page 99"]],["Q9 · Prophets",["Number of Prophets and Belief in All of Them","Common Features of All Prophets","Purpose and Role of Prophets","Prophets Faced Hardship but Remained Steadfast","Difference Between Nabi and Rasul","The Seal of the Prophets","Came in 5 past papers: J2011/P22/Q5, N2016/P22/Q4, J2019/P22/Q5, J2020/P22/Q4, N2022/P21/Q4","Sir Fazil’s notes 2.4, page 102"]],["Q10 · Life after Death and the Day of Judgement",["Barzakh — The Intermediate Phase","The End of the World","The Gathering and Judgement","The Siraat — Bridge Over Hell","Paradise and Hell","Came in 4 past papers: J2010/P22/Q4, J2015/P22/Q4, J2018/P2/Q4, N2022/P22/Q5","Sir Fazil’s notes 2.4, page 106"]],["Q11 · Allah’s predestination and decree",["The Four Pillars of Divine Decree","Allah's Foreknowledge and Human Freedom","Human Responsibility and Accountability","Two Types of Predestination","Came in 3 past papers: J2011/P22/Q4, N2017/P21/Q5, J2023/P22/Q5","Sir Fazil’s notes 2.4, page 109"]],["Q12 · Jihad in everyday lives",["Jihad of the Self — Jihad bin Nafs","Jihad Against Shaytaan","Jihad by Hand — Jihad bil Yad","Jihad of the Tongue and Pen","Jihad of the Heart","Jihad of Wealth — Jihad bil Mal","Came in 3 past papers: N2022/P22/Q4, N2018/P21/Q5, N2015/P22/Q5","Sir Fazil’s notes 2.4, page 111"]],["Q13 · Military Jihad",["Circumstances That Permit Armed Jihad","Rules and Limitations of Armed Jihad","The Priority of Peace","Past paper question: In what circumstances are Muslims obliged to engage in armed fighting (jihad bis-saif) and; What rules and limitations apply to this jihad?","Came in 3 past papers: N2018/P21/Q5, N2013/P21/Q5, J2014/P22/Q5","Sir Fazil’s notes 2.4, page 114"]],["Q14 · Shahadah (Declaration of Faith)",["The First Part — Tawhid: The Oneness of Allah","The Second Part — Risala: The Prophethood of Muhammad ﷺ","The Role of the Shahada in a Muslim's Life","Past paper question: ‘There is no god but Allah, and Muhammad is the Messenger of Allah.’ Describe the Muslim beliefs summarized by the declaration of faith (shahada).","Came in 1 past paper: N2012/P22/Q4","Sir Fazil’s notes 2.4, page 117"]],["Q15 · Significance of Shahadah",["A Constant Reminder of Allah's Oneness","Entering and Belonging to the Ummah","Confidence and Freedom from Fear","The Shahada Expressed Through the Five Pillars","Acknowledging and Following the Prophet ﷺ","Came in 3 past papers: J2018/P22/Q5, N2020/P22/Q4, J2023/P21/Q4","Sir Fazil’s notes 2.4, page 119"]],["Q16 · Purification of the body (Wudu, Ghusl and Tayammum)",["Wudu — Minor Purification","Tayammum — Dry Purification","Ghusl — Full Body Purification","The Significance of Purification","Past paper question: Write about the different types of purification before the performance of salat","Came in 1 past paper: J2021/P22/Q5","Sir Fazil’s notes 2.4, page 121"]],["Q17 · Wudu",["Conditions Required for Wudu","Method of Performing Wudu","What Invalidates Wudu","Came in 1 past paper: J2015/P21/Q3","Sir Fazil’s notes 2.4, page 124"]],["Q18 · Preparation for Prayer",["Purification of the Body","Cleanliness of Clothes and Place","Observing Satar — Modesty in Dress","Observing the Prescribed Prayer Times","Facing the Qibla","Making the Intention — Niyyah","Came in 1 past paper: N2017/P22/Q5","Sir Fazil’s notes 2.4, page 125"]],["Q19 · Call to prayer (Azan) and steps of prayer",["The Adhan — Call to Prayer","Steps of the Five Daily Prayers — Salat","Came in 1 past paper: N2023/P22/Q4","Sir Fazil’s notes 2.4, page 128"]],["Q20 · Qaza prayers and importance of prayer",["How Qada Prayers Are Offered","Qada Prayers Missed During Travel","The Importance of Prayer for Muslims","Prayer Keeps Life in Perspective","Past paper question: Give an account of missed (qada) prayers and the importance of prayers for Muslims.","Came in 1 past paper: J2024/P22/Q5","Sir Fazil’s notes 2.4, page 130"]],["Q21 · Friday prayers",["Preparation for Jum'a Prayer","The Two Adhans of Jum'a","Main Features of Jum'a Prayer","The Khutbah — Friday Sermon","The Jum'a Prayer — Fard Rakats","Came in 3 past papers: J2022/P21/Q5, J2020/P22/Q5, N2016/P22/Q5","Sir Fazil’s notes 2.4, page 132"]],["Q22 · Eid prayers and festivals",["Preparations for Eid","Where and When Eid Prayer Is Offered","How the Eid Prayer Is Performed","The Eid Khutbah","Eid ul-Adha — The Sacrifice","Eid Festivities","Came in 2 past papers: N2021/P21/Q5, J2017/P22/Q5","Sir Fazil’s notes 2.4, page 135"]],["Q23 · Importance and benefits of prayer",["Benefits to the Individual 1) Connection with Allah","Benefits to the Community 1) Greater Reward and a Stronger Ummah","Past paper question: What are the benefits of prayer (salat) to an individual and to the community?","Came in 2 past papers: J2021/P2/Q5, J2023/P22/Q4","Sir Fazil’s notes 2.4, page 138"]],["Q24 · Dua and its importance",["Benefits of Du'a to a Muslim 1) Direct Connection with Allah","Times When Du'a Is Most Likely to Be Accepted","Past paper question: Write about the following","Came in 3 past papers: J2019/P21/Q4, N2019/P22/Q4, N2017/P22/Q5","Sir Fazil’s notes 2.4, page 140"]],["Q25 · The Masjid and its importance",["Role of the Masjid in the Time of the Prophet ﷺand Rightly Guided","Role of the Masjid in Society Today","Manners and Etiquette in the Masjid","Sir Fazil’s notes 2.4, page 144"]],["Q26 · Qasr prayers and Salat ul Janazah",["Qasr — Shortened Prayers During Travel","Salat ul Janazah — The Funeral Prayer","Method of Salat ul Janazah — Hanafi Jurisprudence","Importance and Reward of Salat ul Janazah","Past paper question: — Give an account of the following (i) Qasr Prayers and (ii) Salat ul Janazah","Sir Fazil’s notes 2.4, page 147"]],["Q27 · Fasting",["Beginning the Fast — Niyyah and Suhur","What a Muslim Must Observe During the Fast","Positive Acts of Worship During Ramadan 1) Recitation of the Qur'an","Exemptions and Compensation","Came in 3 past papers: N2010/P22/Q3, J2019/P21/Q5, N2020/P22/Q5","Sir Fazil’s notes 2.4, page 150"]],["Q28 · Benefits of fasting",["Moral Benefits — Building Character and Self-Control","Spiritual Benefits — Drawing Closer to Allah","Social Benefits — Unity Brotherhood and Generosity","Physical Benefits — Rest and Cleansing","Past paper question: What are the moral, spiritual and other benefits of fasting in Ramadan?","Came in 2 past papers: N2014/P21/Q5, N2020/P22/Q5","Sir Fazil’s notes 2.4, page 153"]],["Q29 · Sadqa-tul-Fitr and Taraweeh prayer",["Sadaqat ul Fitr 1) What It Is and Who Must Pay","Tarawih Prayers 1) What They Are","Spiritual Benefits","Social Benefits","Past paper question: Give an account of the following: Sadaqat ul Fitr and • Taraweeh Prayers","Sir Fazil’s notes 2.4, page 156"]],["Q30 · Itikaf and Layla tul Qadr",["Itikaf: seclusion in the Masjid","Laylat ul Qadr: the Night of Power","Sir Fazil’s notes 2.4, page 158"]],["Q31 · Zakat",["Introduction — What Zakat Is","Who Is Liable to Pay Zakat","What Zakat Is Due On","Who Can Receive Zakat","Who Cannot Receive Zakat","Benefits, Wisdom of Zakat and Conclusion","Came in 3 past papers: N2013/P21/Q4, J2017/P21/Q5, N2019/P22/Q5","Sir Fazil’s notes 2.4, page 162"]],["Q32 · Benefits of Zakat",["Benefits to the Giver","Benefits to the Receiver","Benefits to Society as a Whole","Past paper question: Alms-giving (zakat) is an act of worship which benefits the community of Muslims. Write in detail about its benefits to the giver, the receiver and to society as a whole.","Came in 3 past papers: N2013/P21/Q4, J2015/P22/Q5, J2021/P22/Q5","Sir Fazil’s notes 2.4, page 164"]],["Q33 · Procedure of Hajj and Talbiyah",["Introduction and Observances of Hajj","Ihram — Entering the Sacred State","Tawaf al-Qudum and Sa'yi — Arrival in Makkah","8th Dhu al-Hijjah — The Day of Mina","9th Dhu al-Hijjah — Wuquf at Arafat","10th Dhu al-Hijjah — Eid ul Adha and the Rituals of Mina","11th 12th and 13th Dhu al-Hijjah — The Days of Tashriq","Tawaf al-Wada — The Farewell Tawaf","Past paper question: Outline the main observances of the annual pilgrimage (Hajj).","Came in 2 past papers: J2013/P22/Q3, J2014/P22/Q4","Sir Fazil’s notes 2.4, page 167"]],["Q34 · Differences between Hajj and Umrah",["Observances of Umrah 1) Ihram — Entering the Sacred State","How Umrah Differs from Hajj","Came in 2 past papers: J2011/P22/Q5, J2016/P22/Q4","Sir Fazil’s notes 2.4, page 170"]],["Q35 · Benefits of Hajj and equality",["Individual Benefits of Hajj 1) Obedience Confirmation of Faith and Spiritual Reward","Communal Benefits of Hajj 1) Unity Brotherhood and Equality","Came in 2 past papers: J2013/P22/Q3, J2014/P22/Q4","Sir Fazil’s notes 2.4, page 172"]],["Q36 · Beliefs and practices of the rituals, importance of the Black Stone",["Stoning the Jamarat 1) Beliefs","Performing Sa'yi 1) Beliefs","Assembling at Arafat 1) Beliefs","Past paper question: What beliefs and practices are involved in: (i) stoning the Jamarat, (ii) performing Sayi, (iii) assembling at Arafat","Came in 1 past paper: J2011/P22/Q5","Sir Fazil’s notes 2.4, page 174"]],["Q37 · Details of rituals, importance of Hazrat Ibrahim (AS)",["Ihram — The Sacred State of Purity 1) What It Is","Sa'yi — Running Between Safa and Marwah 1) What It Commemorates","Rami — Stoning the Jamarat 1) What It Commemorates","Qurbani — The Sacrifice 1) What It Commemorates","Past paper question: Describe any three of the following elements of pilgrimage (hajj)","Came in 1 past paper: N2019/P21/Q4","Sir Fazil’s notes 2.4, page 177"]],["Q38 · Kinds of Tawaf and importance of Umrah",["Tawaf al-Qudum — The Tawaf of Arrival","Tawaf al-Ziyarah — The Obligatory Tawaf of Hajj","Tawaf al-Wada — The Farewell Tawaf","Tawaf al-Nafl — The Voluntary Tawaf","Conditions and Method of Performing Tawaf 1) Intention and Purity","Came in 1 past paper: N2017/P21/Q4","Sir Fazil’s notes 2.4, page 180"]],["Q39 · Conditions of Hajj and restrictions of Ihram",["For Whom Is Hajj Compulsory","Who Is Exempt from Hajj","Things Forbidden in the State of Ihram 1) Introduction","Past paper question: ‘Pilgrimage to the House is a duty people owe to Allah, those who can afford the Journey.’ (Al ‘Imran 3:97) (i) For who is the annual pilgrimage (hajj ) compulsory, and which Muslims are exempt from it? @islamiyatwithmfm @mohammadfazilmaniya 0333 2488819 mohammadfazilmaniya.com PAG E","Came in 1 past paper: N2014/P22/Q4","Sir Fazil’s notes 2.4, page 182"]],["Q40 · 10th Zilhaj, Eid ul Azha and importance of Madinah",["What Pilgrims Do on the 10th of Dhu al-Hijjah 1) Arrival at Mina After Muzdalifah","How the Rest of the Muslim Ummah Celebrates This Day 1) Eid al-Adha — The Festival of","Came in 1 past paper: J2015/P21/Q4","Sir Fazil’s notes 2.4, page 185"]],["Q41 · Importance of the day of Arafat, Eid ul Azha",["Significance of the Day of Arafah 1) The Climax of Hajj","Significance of Eid ul Adha 1) Marking the Completion of Hajj","Past paper question: Give an account of the significance of the following","Came in 1 past paper: J2022/P22/Q5","Sir Fazil’s notes 2.4, page 188"]]]]];
const PGROUP = ["Allah in Himself", "Allah’s relationship with the created world", "Allah’s Messengers"];
const OL_TOPICS = [].concat(...NOTES.map(([sec, u, list]) => { let g = "";
  return list.map(([t, k, grp], i) => { const o = {n: u + "." + (i + 1), u, t, k, sec, grp: grp || ""};
    if (u === 1) {   /* the 15 passages; grp is the theme heading they sit under in the notes */
      const m = t.match(/^Passage # (\d+)/), p = m && PASSAGES.find(x => x.n === +m[1]);
      if (p) { o.k = [p.t].concat(p.th, ["Importance today: " + p.imp], k); o.ref = p.ref; o.ar = p.ar; o.pn = p.n; } }
    if (u === 5) { const m = t.match(/^Hadith No\.?\s*(\d+)/), h = m && HADITHS.find(x => x.n === +m[1]);
      if (h) { o.k = [h.t + ": " + h.s, "Lesson: " + h.les].concat(k); o.grp = h.g; o.hn = h.n; } }
    return o; }); }));
/* passage / Hadith number -> its topic number in the tracker */
const PTOPIC = n => (OL_TOPICS.find(t => t.pn === n) || {}).n || "1.1";
const HTOPIC = n => (OL_TOPICS.find(t => t.hn === n) || {}).n || "5.1";

const SYL = {
 ol:{label:"O Level Islamiyat 2058", short:"2058", word:"Topic", units:UNITS_OL, note:"O Level 2058 · Paper 1 (1 hr 30 min, 50 marks): units 1–4, the Qur’an, the Prophet ﷺ and the first community. Paper 2 (1 hr 30 min, 50 marks): units 5–8, the Hadiths, the Caliphs, faith and pillars. Graded A* to E.", topics:OL_TOPICS},
 ig:{label:"IGCSE Islamiyat 0493", short:"0493", word:"Topic", units:UNITS_OL, note:"IGCSE 0493 · Paper 1 (1 hr 30 min, 50 marks): units 1–4, the Qur’an, the Prophet ﷺ and the first community. Paper 2 (1 hr 30 min, 50 marks): units 5–8, the Hadiths, the Caliphs, faith and pillars. Graded A* to G.", topics:OL_TOPICS}
};
/* each unit's colour group. The keys are the theme's colour classes, renamed for Islamiyat in DNAME */
const DEPT = {1:"hq", 2:"hq", 3:"people", 4:"mkt", 5:"ops", 6:"ops", 7:"fin", 8:"ext"};
const DNAME = {hq:"The Holy Qur’an", people:"Life of the Prophet ﷺ", mkt:"The First Islamic Community", ops:"Hadith", fin:"Caliphate", ext:"Faith & Pillars"};  /* the notes booklets' own names */
const DPAPER = {hq:1, people:1, mkt:1, ops:2, fin:2, ext:2};
const deptOf = (key, t) => DEPT[t.u];

/* Paper facts used by the past-papers page, the timer and the bot (from the 2026–2028 syllabuses) */
const PMETA = {
 "2058":{name:"O Level Islamiyat", grades:"A*–E", papers:{1:{n:"Qur'an, the Prophet and the first community", min:90, m:50, w:"50%"}, 2:{n:"Hadiths, the Caliphs, faith and pillars", min:90, m:50, w:"50%"}}},
 "0493":{name:"IGCSE Islamiyat", grades:"A*–G", papers:{1:{n:"Qur'an, the Prophet and the first community", min:90, m:50, w:"50%"}, 2:{n:"Hadiths, the Caliphs, faith and pillars", min:90, m:50, w:"50%"}}}
};
/* Assessment objectives (whole qualification) */
const AO = [["AO1","Knowledge",68],["AO2","Understanding",32]];

/* Notes catalogue. Prices are never shown on the site: his team quotes them on WhatsApp. */
const PRODUCTS = [
 {id:"lec-1-1", code:"Paper 1 · Section 1", lvl:"Recorded lectures · until June 2027", t:"15 Passages of the Holy Qur’an", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-1-front.webp"},
 {id:"lec-1-2", code:"Paper 1 · Section 2", lvl:"Recorded lectures · until June 2027", t:"History & Importance of the Qur’an", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-2-front.webp"},
 {id:"lec-1-3", code:"Paper 1 · Section 3", lvl:"Recorded lectures · until June 2027", t:"The Life of the Holy Prophet ﷺ", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-3-front.webp"},
 {id:"lec-1-4", code:"Paper 1 · Section 4", lvl:"Recorded lectures · until June 2027", t:"The First Islamic Community", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-4-front.webp"},
 {id:"lec-2-1", code:"Paper 2 · Section 1", lvl:"Recorded lectures · until June 2027", t:"20 Hadiths of the Holy Prophet ﷺ", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-1-front.webp"},
 {id:"lec-2-2", code:"Paper 2 · Section 2", lvl:"Recorded lectures · until June 2027", t:"History & Importance of Hadith", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-2-front.webp"},
 {id:"lec-2-3", code:"Paper 2 · Section 3", lvl:"Recorded lectures · until June 2027", t:"The 4 Rightly Guided Caliphs", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-3-front.webp"},
 {id:"lec-2-4", code:"Paper 2 · Section 4", lvl:"Recorded lectures · until June 2027", t:"Articles of Faith, Jihad & Pillars of Islam", d:"Recorded lectures for this section, until the June 2027 exams, on two devices.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-4-front.webp"},
 {id:"pack-all", price:8000, code:"Notes + workbooks · Papers 1 & 2", lvl:"Full Study Pack · Papers 1 & 2", t:"The full MFM Study Pack", d:"Workbooks and notes included: Paper 1 and Paper 2 notes, and Paper 1 and Paper 2 workbooks with marking schemes. All 12 books.", cc:"var(--c-eco)", img:"/photos/study-pack.webp?v=5"},
 {id:"p1-nt", price:2000, code:"Paper 1 · 2 notes booklets", lvl:"Notes · Paper 1", t:"Paper 1 Notes", d:"The Holy Qur'an (sections 1.1 & 1.2) and the Life of the Prophet ﷺ & the First Islamic Community (sections 1.3 & 1.4).", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-1-12-front.webp"},
 {id:"p2-nt", price:2000, code:"Paper 2 · 2 notes booklets", lvl:"Notes · Paper 2", t:"Paper 2 Notes", d:"Hadith (sections 2.1 & 2.2) and Caliphate, Faith & Pillars (sections 2.3 & 2.4).", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-2-12-front.webp"},
 {id:"p1-wb", price:2000, code:"Paper 1 · 4 workbooks", lvl:"Workbooks · Paper 1", t:"Paper 1 Workbooks", d:"Workbooks 1.1 to 1.4, one for every Paper 1 section, each with its marking scheme.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-1-front.webp"},
 {id:"p2-wb", price:2000, code:"Paper 2 · 4 workbooks", lvl:"Workbooks · Paper 2", t:"Paper 2 Workbooks", d:"Workbooks 2.1 to 2.4, one for every Paper 2 section, each with its marking scheme.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-1-front.webp"},
 {id:"pack-nt", price:4000, old:1, code:"4 notes booklets · Papers 1 & 2", lvl:"Notes pack · Papers 1 & 2", t:"The MFM Notes Pack", d:"All four notes booklets: The Holy Qur'an, Life of the Prophet ﷺ & the First Community, Hadith, and Caliphate, Faith & Pillars.", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-1-12-front.webp"},
 {id:"pack-wb", price:4000, old:1, code:"8 workbooks · marking schemes", lvl:"Workbook pack · Papers 1 & 2", t:"The MFM Workbook Pack", d:"All eight section workbooks for Paper 1 and Paper 2, each with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-1-front.webp"},
 {id:"nt-1-12", code:"Sections 1.1 & 1.2", lvl:"Notes booklet · Paper 1", t:"The Holy Qur'an", d:"Allah in Himself, the created world, Allah's Messengers, revelation, compilation, major themes and sources of Islamic law.", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-1-12-front.webp"},
 {id:"nt-1-34", code:"Sections 1.3 & 1.4", lvl:"Notes booklet · Paper 1", t:"Life of the Prophet ﷺ & the First Islamic Community", d:"The life of the Holy Prophet and the first Islamic community, written for the exam.", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-1-34-front.webp"},
 {id:"nt-2-12", code:"Sections 2.1 & 2.2", lvl:"Notes booklet · Paper 2", t:"Hadith", d:"The 20 Hadiths, compilation, types, authenticity, Hadith books, themes, and Hadith as a source of guidance and law.", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-2-12-front.webp"},
 {id:"nt-2-34", code:"Sections 2.3 & 2.4", lvl:"Notes booklet · Paper 2", t:"Caliphate, Faith & Pillars", d:"The Rightly Guided Caliphs, the Articles of Faith, Jihad and the Pillars of Islam.", cc:"var(--c-accent)", img:"/assets/img/books/covers/nt-2-34-front.webp"},
 {id:"wb-1-1", code:"Paper 1 · Section 1", lvl:"Workbook · marking scheme", t:"15 Passages of the Holy Qur'an", d:"Allah in Himself, the created world and Allah's Messengers, with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-1-front.webp"},
 {id:"wb-1-2", code:"Paper 1 · Section 2", lvl:"Workbook · marking scheme", t:"History & Importance of the Qur'an", d:"Revelation, compilation, major themes and sources of Islamic law, with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-2-front.webp"},
 {id:"wb-1-3", code:"Paper 1 · Section 3", lvl:"Workbook · marking scheme", t:"The Life of the Holy Prophet ﷺ", d:"Makkah, Madinah, his qualities, relations and the position of women, with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-3-front.webp"},
 {id:"wb-1-4", code:"Paper 1 · Section 4", lvl:"Workbook · marking scheme", t:"The First Islamic Community", d:"The Ten Blessed, the Mothers of the Believers, his descendants, the Muhajirun and Ansar, and the scribes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-1-4-front.webp"},
 {id:"wb-2-1", code:"Paper 2 · Section 1", lvl:"Workbook · marking scheme", t:"20 Hadiths of the Holy Prophet ﷺ", d:"Every set Hadith with its teaching and how Muslims act on it, with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-1-front.webp"},
 {id:"wb-2-2", code:"Paper 2 · Section 2", lvl:"Workbook · marking scheme", t:"History & Importance of Hadith", d:"Compilation, types, authenticity, the Hadith books, themes, and Hadith as a source of guidance and law.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-2-front.webp"},
 {id:"wb-2-3", code:"Paper 2 · Section 3", lvl:"Workbook · marking scheme", t:"The 4 Rightly Guided Caliphs", d:"Hazrat Abu Bakr, Hazrat Umar, Hazrat Usman and Hazrat Ali (R), with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-3-front.webp"},
 {id:"wb-2-4", code:"Paper 2 · Section 4", lvl:"Workbook · marking scheme", t:"Articles of Faith & Pillars of Islam", d:"The Articles of Faith, Jihad and the Pillars of Islam, with marking schemes.", cc:"var(--c-accent)", img:"/assets/img/books/covers/wb-2-4-front.webp"},
 {id:"mfm-book", code:"2058 · 0493", lvl:"New edition 2026–27", t:"O Level & IGCSE Islamiyat — the MFM book", d:"Mohammad Fazil Maniya's own Islamiyat book, new edition for the 2026 and 2027 exams.", cc:"var(--c-eco)", img:"/mfm-book.webp?v=3"}
];

/* Key terms. [term, meaning, topic] */
const DEFS = [
 ["Tawhid","the oneness of Allah: He is One in His being, His attributes and His right to be worshipped","8.1"],
 ["Shirk","associating partners with Allah in worship or in His attributes; the one sin Allah does not forgive if a person dies upon it","8.2"],
 ["Risala","prophethood: Allah's message sent through His messengers","8.9"],
 ["Akhira","the life after death and the Day of Judgement","8.10"],
 ["Barzakh","the stage between death and resurrection, the life of the grave","8.10"],
 ["Qadr","Allah's knowledge and decree of everything that happens","8.11"],
 ["Tawakkul","putting complete trust in Allah after doing one's own best","8.11"],
 ["Wahy","revelation: Allah's message sent to a prophet","2.4"],
 ["Sura","a chapter of the Qur'an; there are 114","2.4"],
 ["Ayat","a verse of the Qur'an; also means a sign","2.9"],
 ["Makki sura","a sura revealed in Makka, mostly on belief, Tawhid and the hereafter","2.4"],
 ["Madani sura","a sura revealed in Madina, often on law and life in the community","2.4"],
 ["Hafiz","a person who has memorised the whole Qur'an","2.1"],
 ["Mushaf","the Qur'an written down as a book","2.1"],
 ["Khalifa","a successor or vicegerent; humans as Allah's stewards on earth, and the title of the leaders after the Prophet","1.11"],
 ["Sunna","the Prophet's words, actions and silent approvals, the model for Muslims","6.15"],
 ["Hadith","a report of what the Prophet said, did or approved","6.1"],
 ["Hadith Qudsi","a Hadith in which the Prophet reports Allah's words in his own phrasing","6.16"],
 ["Isnad","the chain of narrators through whom a Hadith was passed on","6.4"],
 ["Matn","the actual text of a Hadith","6.4"],
 ["Sahih","a sound Hadith with a complete, reliable chain and an acceptable text","6.5"],
 ["Hasan","a good Hadith, slightly below sahih in the strength of its narrators","6.5"],
 ["Da'if","a weak Hadith with a broken chain or a doubtful narrator","6.5"],
 ["Musnad","a Hadith collection arranged by the Companion who narrated each Hadith","6.9"],
 ["Musannaf","a Hadith collection arranged by subject","6.9"],
 ["Shari'a","Islamic law, drawn from the Qur'an and the Sunna","2.17"],
 ["Ijma'","the consensus of Muslim scholars on a legal question","2.18"],
 ["Qiyas","analogy: applying the ruling of an earlier case to a new case with the same cause","2.19"],
 ["Ijtihad","the effort of a qualified scholar to reach a ruling by independent reasoning","2.17"],
 ["Hijra","the Prophet's migration from Makka to Madina in 622, the start of the Islamic calendar","3.16"],
 ["Muhajirun","the Emigrants who left Makka for Madina for the sake of Islam","4.20"],
 ["Ansar","the Helpers: the Muslims of Madina who sheltered the Emigrants","4.20"],
 ["Mu'akhat","the brotherhood the Prophet set up between the Muhajirun and the Ansar","3.18"],
 ["Ummah","the worldwide community of Muslims","3.18"],
 ["Khatam al-Nabiyyin","the Seal of the Prophets: Muhammad, the last prophet","3.28"],
 ["Shura","consultation in decision-making","7.32"],
 ["Ridda","apostasy; the Ridda wars were fought under Abu Bakr","7.2"],
 ["Bayt al-Mal","the public treasury, organised under Umar","7.17"],
 ["Diwan","the register of soldiers and stipends introduced by Umar","7.17"],
 ["Shahada","the declaration of faith: there is no god but Allah, and Muhammad is His Messenger","8.14"],
 ["Wudu","the ritual washing before salat","8.16"],
 ["Qibla","the direction of the Ka'ba in Makka, faced in prayer","8.18"],
 ["Rak'a","one complete unit of prayer, from standing to prostration","8.19"],
 ["Khutba","the sermon given before the Friday prayer and after the Eid prayers","8.21"],
 ["Qasr","shortening the four-rak'a prayers to two while travelling","8.26"],
 ["Nisab","the minimum amount of wealth on which zakat becomes due","8.31"],
 ["Sadaqa","voluntary charity, given at any time","8.31"],
 ["Suhur","the meal before dawn during a fast","8.27"],
 ["Iftar","the meal that breaks the fast at sunset","8.27"],
 ["Fidya","compensation, usually feeding the poor, for fasts a person cannot make up","8.27"],
 ["Ihram","the sacred state, and the simple white clothing, of a pilgrim","8.33"],
 ["Tawaf","walking seven times around the Ka'ba","8.38"],
 ["Sa'y","walking seven times between Safa and Marwa","8.37"],
 ["Wuquf","the standing at Arafat on 9 Dhul Hijja, the heart of Hajj","8.33"],
 ["Jihad","striving in the way of Allah: against one's own self, with the tongue and pen, and in defence","8.12"],
 ["Taqwa","awareness and fear of Allah that keeps a person from sin","8.15"]
];

/* Key dates. [CE, AH, event, topic] */
const DATES = [
 ["570","53 BH","Birth of the Prophet in Makka, the Year of the Elephant","3.1"],
 ["576","","Death of his mother Amina at Abwa","3.1"],
 ["595","","Marriage to Khadija","3.1"],
 ["605","","Rebuilding of the Ka'ba; he places the Black Stone","3.1"],
 ["610","","Experience of the First Revelation, in the cave of Hira","2.5"],
 ["613","","Stages of preaching: public preaching begins","3.5"],
 ["615","","Migration to Abyssinia","3.6"],
 ["616","","Boycott of Banu Hashim","3.7"],
 ["619","","Year of Sorrow: deaths of Hazrat Khadija (R) and Abu Talib; Visit to Taif","3.8"],
 ["620","","Isra wa Miraj; five daily prayers","3.9"],
 ["621","","Pledges of Aqaba","3.10"],
 ["622","1 AH","Migration to Madinah; the second Pledge of Aqaba earlier that year","3.16"],
 ["624","2 AH","2 AH Battle of Badr; change of qibla","3.20"],
 ["625","3 AH","3 AH Battle of Uhud","3.21"],
 ["627","5 AH","5 AH Battle of the Trench and Banu Quraiza","3.22"],
 ["628","6 AH","6 AH Treaty of Hudaibiya","3.23"],
 ["630","8 AH","8 AH Conquest of Makkah; Hunain and the Siege of Taif","3.26"],
 ["632","10–11 AH","Farewell Hajj and Sermon; demise of the Holy Prophet ﷺ","3.28"],
 ["633","12 AH","Battle of Yamama and compilation of the Qur’an under Hazrat Abu Bakr (R)","7.4"],
 ["634","13 AH","Death of Hazrat Abu Bakr (R); Hazrat Umar (R) becomes caliph","7.11"],
 ["636","15 AH","Yarmouk; Battle of Qadisiyah","7.12"],
 ["638","17 AH","Administrative reforms: Hazrat Umar (R) introduces the Hijri calendar","7.17"],
 ["644","23 AH","Martyrdom of Hazrat Umar (R); election of Hazrat Uthman (R)","7.20"],
 ["c. 650","c. 30 AH","Compilation of the Qur’an: Hazrat Uthman’s (R) standard copies","7.19"],
 ["656","35 AH","Martyrdom of Hazrat Usman (R) and election of Hazrat Ali (R)","7.24"],
 ["656","36 AH","Battle of the Camel","7.25"],
 ["657","37 AH","Battle of Siffin","7.26"],
 ["661","40 AH","Martyrdom of Hazrat Ali (R)","7.29"]
];

const INDEX = [];
SYL.ol.topics.forEach(t => INDEX.push({ k:'ol', code:SYL.ol.short, n:t.n, t:t.t, u:t.u, unit:SYL.ol.units[t.u], dept:deptOf('ol', t), pts:t.k }));
/* FORMULAS is kept as an empty list so older engine code that reads it keeps working */
const FORMULAS = [];
RA.DATA = { OL_TOPICS, UNITS_OL, SYL, DEPT, DNAME, DPAPER, PAPER_OF, deptOf, PMETA, AO, PRODUCTS, DEFS, DATES, PASSAGES, HADITHS, FORMULAS, INDEX };
})();

/* =========================================================================
   RA core — utilities, sound, theme, smooth scroll, nav, reveals, tilt,
   cursor, toast, modal, command palette, Sir Fazil’s Assistant.
   ========================================================================= */
(function () {
'use strict';
const RA = window.RA = window.RA || {};
const C = RA.C = window.RA_CONFIG || {};
if (!C.waUrl) C.waUrl = t => C.whatsapp ? 'https://wa.me/' + C.whatsapp + (t ? '?text=' + encodeURIComponent(t) : '') : (C.instagram || 'contact.html');
const D = RA.DATA;
const $ = RA.$ = (s, r) => (r || document).querySelector(s);
const $$ = RA.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const root = document.documentElement;
root.classList.add('js');
RA.RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
RA.FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
RA.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
RA.store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};
RA.fmt = (n, dp) => {
  if (n == null || !isFinite(n)) return '—';
  dp = dp == null ? 0 : dp;
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  return n < 0 && Math.abs(n) >= Math.pow(10, -dp) / 2 ? '(' + s + ')' : s;
};
RA.num = v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
RA.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const Q = RA._q = RA._q || [];
RA.page = fn => Q.push(fn);

/* ---------------------------------------------------------------- sound */
/* Nov 2026: every sound comes from the site-wide classical engine in luxe.js (window.MFMSound),
   so the inner pages and the home page sound the same and share one on/off switch. */
RA.Snd = (function () {
  const M = () => window.MFMSound;
  const call = n => (...a) => { const m = M(); if (m && m[n]) m[n](...a); };
  return {
    get on() { const m = M(); return m ? m.on : false; },
    set(v) { const m = M(); if (m) m.set(v); },
    unlock: call('unlock'), tick: call('tick'), click: call('click'), soft: call('soft'), open: call('open'), close: call('close'),
    chime: call('chime'), coin: call('coin'), stamp: call('stamp'), err: call('err'), whoosh: call('whoosh'), alarm: call('alarm')
  };
})();
const Snd = RA.Snd;

/* ---------------------------------------------------------------- theme */
RA.theme = function (t) {
  root.dataset.theme = t; RA.store.set('ra-theme', t);
  $$('meta[name="theme-color"]').forEach(m => m.content = t === 'light' ? '#fafaf8' : '#163d2a');
  $$('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', String(t === 'light')));
  if (RA.BG) RA.BG.theme(t);
  document.dispatchEvent(new CustomEvent('ra:theme', { detail: t }));
};

/* ---------------------------------------------------------------- smooth scroll */
function smooth() {
  const ST = window.ScrollTrigger;
  if (window.gsap && ST) gsap.registerPlugin(ST);
  if (!RA.RM && window.Lenis) {
    const lenis = RA.lenis = new Lenis({ lerp: 0.11, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.2 }); /* v5: quick and smooth, no long glide */
    if (window.gsap && ST) { lenis.on('scroll', ST.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(400, 33); }
    else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const el = document.getElementById(decodeURIComponent(h.slice(1))); if (!el) return;
    e.preventDefault(); RA.go(el); history.replaceState(history.state, '', h);
  });
}
RA.go = function (target, offset) {
  if (typeof target === 'string') target = $(target);
  if (target == null) return;
  offset = offset == null ? -96 : offset;
  if (RA.lenis) RA.lenis.scrollTo(target, { offset, duration: 1.3 });
  else if (typeof target === 'number') scrollTo({ top: target, behavior: RA.RM ? 'auto' : 'smooth' });
  else scrollTo({ top: target.getBoundingClientRect().top + scrollY + offset, behavior: RA.RM ? 'auto' : 'smooth' });
};
RA.lock = function (on) {
  if (RA.lenis) on ? RA.lenis.stop() : RA.lenis.start();
  document.body.style.overflow = on ? 'hidden' : '';
};

/* ---------------------------------------------------------------- nav + menu */
function nav() {
  const n = $('.nav'); if (!n) return;
  let lastY = scrollY;
  const upd = () => {
    const y = scrollY;
    n.classList.toggle('solid', y > 30);
    const mb = $('.mbar'); if (mb) { const end = y + innerHeight > document.documentElement.scrollHeight - 160; mb.classList.toggle('mb-hide', y > 240 && y > lastY + 2 && !end); if (y < lastY - 2 || end) mb.classList.remove('mb-hide'); }
    if (!root.classList.contains('menu-open')) n.classList.toggle('hide', y > 260 && y > lastY + 2);
    if (y < lastY - 2) n.classList.remove('hide');
    lastY = y;
  };
  addEventListener('scroll', upd, { passive: true }); upd();
  const burger = $('.burger'), menu = $('.menu');
  if (!burger || !menu) return;
  $$('nav a', menu).forEach((a, i) => a.style.transitionDelay = (0.12 + i * 0.045) + 's');
  const set = open => {
    root.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open)); RA.lock(open); open ? Snd.open() : Snd.close();
    if (open) n.classList.remove('hide');
  };
  burger.addEventListener('click', () => set(!root.classList.contains('menu-open')));
  document.addEventListener('pointerdown', e => { if (root.classList.contains('menu-open') && !e.target.closest('.menu,.burger')) set(false); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) set(false); });
}

/* ---------------------------------------------------------------- reveals */
function splitWords(el) {
  /* v2: headings stay whole text, set once, never re-built letter by letter */
  return;
  if (el.dataset.splitDone) return; el.dataset.splitDone = '1';
  let i = 0;
  const walk = node => {
    Array.from(node.childNodes).forEach(ch => {
      if (ch.nodeType === 3) {
        if (!ch.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const o = document.createElement('span'); o.className = 'slw';
          const w = document.createElement('span'); w.className = 'sw';
          Array.from(p).forEach(c => { const s = document.createElement('span'); s.className = 'sc'; s.style.setProperty('--i', i++); s.textContent = c; w.appendChild(s); });
          o.appendChild(w); frag.appendChild(o);
        });
        ch.replaceWith(frag);
      } else if (ch.nodeType === 1 && ch.tagName !== 'BR' && !ch.hasAttribute('data-nosplit')) walk(ch);
    });
  };
  if (!el.hasAttribute('aria-label') && /^H[1-6]$/.test(el.tagName)) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
}
RA.split = splitWords;
RA.reveal = function (scope) {
  $$('.ph', scope).forEach(p => { if (!p.closest('.ldx,.pt') && !p.classList.contains('wp')) p.classList.add('wp'); });
  $$('.hero-fig .portrait', scope).forEach(p => p.classList.add('wp'));
  const all = $$('[data-rv],[data-split],.wp,.hair', scope).filter(e => !e.classList.contains('in'));
  /* v2: on screen now = shown now (no fade-in, no blink). Below the fold = a short rise when reached. */
  const fold = innerHeight * 0.92;
  const els = all.filter(e => { const r = (e.classList.contains('wp') && e.parentElement ? e.parentElement : e).getBoundingClientRect(); if (r.top < fold || e.closest('.hero,.nav,.menu,.modal')) { e.classList.add('in', 'rv-now'); return false; } e.classList.add('rv-wait'); return true; });
  if (RA.RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = RA._io || (RA._io = new IntersectionObserver(es => {
    const hit = es.filter(en => en.isIntersecting).map(en => en.target);
    hit.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (ra.top - rb.top) || (ra.left - rb.left); });
    let k = 0;
    hit.forEach(t => {
      if (t.matches('.card[data-rv],.proc-s,[data-rv="scale"]') && !t.style.getPropertyValue('--d')) t.style.setProperty('--d', (Math.min(k++, 4) * 0.05).toFixed(2) + 's');
      t.classList.add('in'); RA._io.unobserve(t);
      if (t.matches('.folio,.eyebrow')) decode(t); else $$('.folio,.eyebrow', t).forEach(decode);
    });
  }, { rootMargin: '0px 0px 12% 0px', threshold: 0 }));
  /* a clip-path:inset(100%) photo has zero visible area and Chrome's observer counts that, so watch its parent instead */
  const iow = RA._iow || (RA._iow = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; (en.target._wp || []).forEach(w => w.classList.add('in')); en.target._wp = null; RA._iow.unobserve(en.target);
  }), { rootMargin: '0px 0px -7% 0px', threshold: 0 }));
  els.forEach(e => {
    if (e.classList.contains('wp') && e.parentElement) { const h = e.parentElement; (h._wp || (h._wp = [])).push(e); iow.observe(h); }
    else io.observe(e);
  });
  $$('.folio,.eyebrow', scope).forEach(f => { if (!f._dec && !f.closest('[data-rv],.sec-head .meta')) decodeOnView(f); });
  $$('.sec-head .meta', scope).forEach(m => { const f = $('.folio', m); if (f && !f._dec) decodeOnView(f); });
};
/* labels decode like a ledger being posted */
const GLYPH = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#/+=';
function decode(el) {
  return; /* v2: labels show as written, no scramble */
  if (!el || el._dec || RA.RM) return; el._dec = 1;
  const nodes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.textContent.trim()) nodes.push([n, n.textContent]);
  const total = nodes.reduce((a, x) => a + x[1].length, 0); if (!total) return;
  const t0 = performance.now(), dur = Math.min(1100, 380 + total * 22);
  const step = now => {
    const p = Math.min(1, (now - t0) / dur); let off = 0;
    nodes.forEach(([node, txt]) => {
      let out = '';
      for (let i = 0; i < txt.length; i++) { const c = txt[i], q = (off + i) / total; out += (p >= 1 || q < p * 1.15 - 0.15 || /[\s·—–&.,:;()'’]/.test(c)) ? c : GLYPH[(Math.random() * GLYPH.length) | 0]; }
      node.textContent = out; off += txt.length;
    });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function decodeOnView(el) {
  return;
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { decode(en.target); io.disconnect(); } }), { threshold: 0.6 });
  io.observe(el);
}
function counters() {
  return; /* v2: figures are printed in the page; no count-up from zero */
  const els = $$('[data-count]'); if (!els.length) return;
  const run = el => {
    const end = parseFloat(el.dataset.count), dp = (el.dataset.count.split('.')[1] || '').length, dur = 1600, t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = (end * e).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }); if (p < 1) requestAnimationFrame(step); };
    if (RA.RM) el.textContent = end.toLocaleString('en-US'); else requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } }), { threshold: 0.4 });
  els.forEach(e => io.observe(e));
}

/* ---------------------------------------------------------------- tilt, magnetic, cursor */
RA.tilt = function (scope) {
  $$('[data-tilt]', scope).forEach(el => {
    if (el._tilt) return; el._tilt = 1;
    if (!$('.sheen', el) && el.classList.contains('card')) { const s = document.createElement('i'); s.className = 'sheen'; el.prepend(s); }
    if (!RA.FINE || RA.RM) return;
    const max = parseFloat(el.dataset.tilt) || 5;
    let raf = 0;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.transform = 'perspective(1100px) rotateX(' + ((0.5 - y) * max).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * max).toFixed(2) + 'deg) translateZ(0)'; });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.transform = ''; });
  });
};
function autoTilt() {
  $$('.card').forEach(c => { if (c.hasAttribute('data-tilt') || c.closest('.vpanel,form,[data-rail],[data-stack]') || $('input,select,textarea,table,canvas', c)) return; c.setAttribute('data-tilt', '3.5'); });
}
function magnetic() {
  if (!RA.FINE || RA.RM) return;
  $$('[data-mag]').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)'; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}
function cursor() {
  return; /* v2: the normal cursor; no follower ring */
  if (!RA.FINE || RA.RM) return;
  const c = $('.cursor'); if (!c) return;
  const dot = $('.c-dot', c), ring = $('.c-ring', c);
  let x = -100, y = -100, rx = -100, ry = -100, shown = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; rx = x; ry = y; root.classList.add('has-cursor'); }
    c.classList.toggle('hover', !!e.target.closest('a,button,[role=button],input,select,textarea,label,[data-tilt]'));
  }, { passive: true });
  addEventListener('pointerdown', () => c.classList.add('down')); addEventListener('pointerup', () => c.classList.remove('down'));
  document.addEventListener('mouseleave', () => c.classList.add('gone')); document.addEventListener('mouseenter', () => c.classList.remove('gone'));
  (function f() { rx += (x - rx) * 0.2; ry += (y - ry) * 0.2; dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)'; requestAnimationFrame(f); })();
}
function uiSounds() { /* taps and clicks are voiced by luxe.js for every page */ }

/* ---------------------------------------------------------------- toast + modal */
RA.toast = function (msg, ms) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 420); }, ms || 2600);
};
RA.modal = function (html) {
  const m = $('#modal'); if (!m) return;
  $('#modalBody').innerHTML = html; m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); RA.lock(true); Snd.open();
  const f = $('input,select,textarea', $('#modalBody')) || $('.xbtn', m), bx = $('.modal-box', m); if (bx) bx.scrollTop = 0; setTimeout(() => { f && f.focus({ preventScroll: true }); if (bx) bx.scrollTop = 0; }, 60);
};
RA.closeModal = function () {
  const m = $('#modal'); if (!m || !m.classList.contains('open')) return;
  m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); RA.lock(false); Snd.close();
  setTimeout(() => { if (!m.classList.contains('open')) { $('#modalBody').innerHTML = ''; const b = $('.modal-box', m); if (b) b.classList.remove('wide'); } }, 420);
};
function modalWire() {
  const m = $('#modal'); if (!m) return;
  m.addEventListener('click', e => { if (e.target.closest('[data-close]')) RA.closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') RA.closeModal(); });
}

/* ---------------------------------------------------------------- config binding */
function bindConfig() {
  $$('[data-wa]').forEach(a => { a.href = C.waUrl(a.dataset.wa || ''); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-cfg]').forEach(el => { const v = C[el.dataset.cfg]; if (v) el.textContent = v; });
  $$('[data-href]').forEach(a => { const v = C[a.dataset.href]; if (v) { a.href = v; a.target = '_blank'; a.rel = 'noopener'; } else a.hidden = true; });
  $$('[data-need]').forEach(el => { if (!C[el.dataset.need]) el.hidden = true; });
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}

/* ---------------------------------------------------------------- dock */
function dock() {
  const d = $('.dock'); if (!d) return;
  $$('[data-theme-btn]').forEach(b => { b.setAttribute('aria-pressed', String(root.dataset.theme === 'light')); b.addEventListener('click', () => RA.theme(root.dataset.theme === 'light' ? 'dark' : 'light')); });
  const sb = $('[data-sound-btn]');
  if (sb) {
    const paint = () => { sb.setAttribute('aria-pressed', String(Snd.on)); sb.innerHTML = Snd.on ? ICON.sound : ICON.mute; sb.setAttribute('aria-label', Snd.on ? 'Turn sound off' : 'Turn sound on'); };
    paint(); sb.addEventListener('click', () => { Snd.set(!Snd.on); paint(); RA.toast(Snd.on ? 'Sound on' : 'Sound off', 1400); });
  }
  $$('[data-sound-toggle]').forEach(t => { const p = () => { t.textContent = Snd.on ? 'Sound: on' : 'Sound: off'; t.setAttribute('aria-pressed', String(Snd.on)); }; p(); t.addEventListener('click', () => { Snd.set(!Snd.on); p(); const sb = $('[data-sound-btn]'); if (sb) sb.innerHTML = Snd.on ? ICON.sound : ICON.mute; }); });
  const top = $('[data-top-btn]'), ring = top && $('circle', top);
  if (top) {
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? scrollY / h : 0; if (ring) ring.style.setProperty('--off', (100.5 * (1 - p)).toFixed(1)); };
    addEventListener('scroll', upd, { passive: true }); upd();
    top.addEventListener('click', () => RA.go(0, 0));
  }
}
const ICON = RA.ICON = {
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>',
  arrow: '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};

/* ---------------------------------------------------------------- command palette */
function cmdk() {
  const box = $('#cmdk'); if (!box) return;
  const inp = $('#cmdkIn'), list = $('#cmdkList');
  const U = f => f === 'index' ? '/' : '/' + f;
  const PIC = { index: 'i-home', courses: 'i-book', syllabus: 'i-paper', 'past-papers': 'i-paper', lab: 'i-lab', notes: 'i-book', about: 'i-star', contact: 'i-phone', 'paper-checker': 'i-ai', portal: 'i-portal', parent: 'i-users', 'crash-course': 'i-cal', reviews: 'i-quote' };
  const PNAME = { index: 'Home', courses: 'Courses', syllabus: 'Syllabus tracker', 'past-papers': 'Past papers', notes: 'Notes & books', about: 'About Sir Fazil', contact: 'Enrol & contact', 'paper-checker': 'Paper checking', portal: 'Student portal', parent: 'Parents', 'crash-course': 'Crash courses & workshops', reviews: 'Reviews' };
  const PAGES = [['index', 'The front page'], ['courses', 'O Level 2058 · IGCSE 0493'], ['syllabus', 'Every topic, ticked as you learn'], ['past-papers', 'Question papers, mark schemes, timer'], ['notes', 'His book, workbooks and booklets'], ['about', '15+ years, IBA gold medalist'], ['contact', 'WhatsApp, centres, batches'],
    ['paper-checker', 'Get an answer marked'], ['portal', 'Notes, lectures, results, fees'], ['parent', 'Your child’s marks and attendance'], ['crash-course', 'The weeks before the exam'], ['reviews', 'In his students’ own words']];
  const SECTIONS = [["index", "home", "Islamiyat, taught the way it is marked."], ["index", "about", "Fifteen years of turning the syllabus into answers."], ["index", "salah", "Five times a day, on time."], ["index", "folio", "From the Cave of Hira to the Farewell Sermon."], ["index", "courses", "Two papers. Equal weight. Every passage."], ["index", "pack", "The MFM study pack. Written for the mark scheme."], ["index", "lab", "Revise like a game. Answer like an examiner."], ["index", "checker", "Your answer, marked the way the examiner marks it."], ["index", "portal", "One login. The whole term on a page."], ["index", "where", "Mornings in schools. Evenings across Karachi."], ["index", "notes", "Past papers, notes and the syllabus, in one place."], ["index", "life", "Full halls, every session."], ["index", "faq", "Before you message."], ["index", "register", "Join the class."], ["courses", "ol", "O Level Islamiyat"], ["courses", "ig", "IGCSE Islamiyat"], ["courses", "rec", "The whole syllabus, recorded topic by topic."], ["courses", "how", "Six habits, every week."], ["past-papers", "timer", "Set your own exam timer."], ["past-papers", "setup", "Sit it timed"], ["lab", "pane-zakat", "Work out zakat, then change one thing."], ["lab", "pane-timeline", "Put the Seerah and the Caliphate in order."], ["lab", "pane-passages", "The 15 passages, by theme."], ["lab", "pane-hadith", "Learn each Hadith and its lesson."], ["lab", "pane-terms", "Learn the key terms until they come out right."], ["notes", "shop", "Three steps, one message."], ["about", "profile", "The teacher’s file."], ["about", "moments", "A full hall, every seat taking notes."], ["about", "journey", "From one school in Gizri to seven thousand students."], ["about", "schools", "Mornings at schools, evenings across Karachi."], ["about", "approach", "What students get."], ["about", "where", "Where you’ll find Sir Fazil."], ["contact", "faq", "Before you message."], ["paper-checker", "how", "From your page to Sir Fazil’s red pen."], ["paper-checker", "sample", "A marked answer, start to finish."], ["paper-checker", "modes", "Practice or test, you always know which."], ["paper-checker", "reviews", "What students say about feedback."], ["paper-checker", "workspace", "The checker."], ["paper-checker", "mine", "Your recent checks."], ["crash-course", "next", "Next crash course."], ["crash-course", "covers", "What a crash course focuses on."], ["crash-course", "reviews", "What crash course students say."], ["crash-course", "where", "In Karachi and online."], ["crash-course", "faq", "Crash course questions."], ["crash-course", "save", "Save your seat in the crash course."], ["reviews", "write", "Studied with Sir Fazil? Write yours."]];
  const PORTAL = [['home', 'Home', 'Your week at a glance', 'i-home'], ['checker', 'Paper checking', 'Send an answer to Sir Fazil\'s team', 'i-ai'], ['notes', 'Notes', 'Every topic, protected', 'i-book'], ['lectures', 'Lectures', 'Rate how well you understood', 'i-cal'], ['papers', 'Past papers', 'Recent sessions with mark schemes', 'i-paper'], ['results', 'Results', 'Marks chart and every test', 'i-star'], ['rank', 'Rank', 'Position, stage, leaderboard', 'i-star'], ['fees', 'Fees', 'Status, slip upload, receipts', 'i-paper'], ['profile', 'Profile', 'Details and parent code', 'i-users']];
  const PARENT = [['home', 'Overview', 'This week at a glance'], ['results', 'Results', 'Marks, test by test'], ['attendance', 'Classes', 'Attendance record'], ['fees', 'Fees', 'This month’s status'], ['contact', 'Contact', 'WhatsApp Sir Fazil’s team']];
  const TOOLS = [['zakat', 'Zakat calculator', 'Work out zakat, then change one thing'], ['timeline', 'Seerah and Caliphate timeline', 'Put events in order'], ['passages', 'The 15 Qur’anic passages', 'By theme'], ['hadith', 'The 20 Hadiths', 'Flashcards and lessons'], ['terms', 'Key terms', 'Flashcards and quiz']];
  const items = [];
  PAGES.forEach(p => items.push({ g: 'Pages', ic: PIC[p[0]], t: PNAME[p[0]], s: p[1], go: U(p[0]) }));
  PORTAL.forEach(p => items.push({ g: 'Student portal', ic: p[3], t: p[1], s: p[2], go: '/portal#' + p[0], k: 'portal student' }));
  PARENT.forEach(p => items.push({ g: 'Parents', ic: 'i-users', t: p[1], s: p[2], go: '/parent#' + p[0], k: 'parent child' }));
  SECTIONS.forEach(x => items.push({ g: 'On the site', ic: PIC[x[0]], t: x[2].replace(/\.$/, ''), s: PNAME[x[0]], go: U(x[0]) + '#' + x[1] }));
  if (D) {
    D.INDEX.forEach(t => items.push({ g: 'Syllabus topics', code: t.code, t: t.n + '  ' + t.t, s: t.unit, go: '/syllabus#' + t.k + '-' + t.n, k: t.pts.join(' ') }));
    D.DEFS.forEach(d => items.push({ g: 'Key terms', code: 'DEF', t: d[0], s: 'Topic ' + d[2], k: d[1], fn: () => { if (RA.bot) RA.bot.ask('define ' + d[0]); } }));
    (D.DATES || []).forEach(d => items.push({ g: 'Key dates', code: d[0].replace('c. ', ''), t: d[2], s: d[0] + (d[1] ? ' CE · ' + d[1] : ''), go: '/syllabus#ol-' + d[3] }));
  }
  items.push({ g: 'Actions', ic: 'i-star', t: 'Switch paper / ink theme', s: 'Light or dark', k: 'theme dark light mode', fn: () => { const b = $('#themeBtn'); if (b) b.click(); } });
  items.push({ g: 'Actions', ic: 'i-star', t: 'Sound on / off', s: 'Click sounds', k: 'sound mute', fn: () => { const b = $('.snd-btn') || $('[data-sound-btn]'); b ? b.click() : Snd.set(!Snd.on); } });
  items.push({ g: 'Actions', ic: 'i-cal', t: 'Time a 2058 Paper 1', s: '1 hour 30 minutes', go: '/past-papers#t-2058-1' });
  items.push({ g: 'Actions', ic: 'i-cal', t: 'Time a 2058 Paper 2', s: '1 hour 30 minutes', go: '/past-papers#t-2058-2' });
  items.push({ g: 'Actions', ic: 'i-phone', t: 'Message Sir Fazil on WhatsApp', s: 'Book a seat', go: C.waUrl('Assalam o Alaikum Sir, I found your website and would like to book a seat.'), ext: 1 });
  const ico = it => it.ic ? '<svg aria-hidden="true"><use href="#' + it.ic + '"/></svg>' : '<b>' + RA.esc(String(it.code || '').slice(0, 5)) + '</b>';
  let shown = [], sel = 0;
  const cin = $('.cmdk-in', box); let cnt = $('.ck-cnt', box);
  if (cin && !$('.cmdk-x', cin)) { const x = document.createElement('button'); x.type = 'button'; x.className = 'cmdk-x'; x.setAttribute('aria-label', 'Close search'); x.innerHTML = '<svg aria-hidden="true"><use href="#i-x"/></svg>'; cin.appendChild(x); x.addEventListener('click', () => close()); }
  const foot = $('.cmdk-foot', box); if (foot && !cnt) { cnt = document.createElement('span'); cnt.className = 'ck-cnt'; foot.prepend(cnt); }
  function render() {
    const q = inp.value.trim().toLowerCase(), toks = q.split(/\s+/).filter(Boolean);
    shown = items.filter(it => { const h = (it.t + ' ' + it.s + ' ' + (it.k || '') + ' ' + it.g).toLowerCase(); return toks.every(t => h.includes(t)); });
    if (!q) shown = items.filter(it => /^(Pages|Student portal|Parents|Lab tools|Actions)$/.test(it.g));
    else {
      const sc = it => { const t = it.t.toLowerCase(); return t === q ? 0 : t.startsWith(q) ? 1 : toks.every(k => t.includes(k)) ? 2 : 3; };
      const best = {}; shown.forEach(it => { const v = sc(it); it._s = v; best[it.g] = Math.min(best[it.g] ?? 9, v); });
      const order = [...new Set(shown.map(it => it.g))].sort((a, b) => best[a] - best[b]);
      shown = order.flatMap(g => shown.filter(it => it.g === g).sort((a, b) => a._s - b._s));
    }
    shown = shown.slice(0, q ? 60 : 80); sel = 0;
    let g = '', html = '';
    shown.forEach((it, i) => { if (it.g !== g) { g = it.g; html += '<div class="cmdk-grp">' + RA.esc(g) + '</div>'; } html += '<button type="button" class="cmdk-item" role="option" data-i="' + i + '" aria-selected="' + (i === 0) + '"><span class="ck-ic' + (it.ic ? '' : ' ck-code') + '">' + ico(it) + '</span><span class="ck-tx"><b>' + RA.esc(it.t) + '</b><small>' + RA.esc(it.s) + '</small></span><svg class="ck-go" aria-hidden="true"><use href="#i-arr"/></svg></button>'; });
    list.innerHTML = html || '<div class="ck-empty"><b>Nothing matches “' + RA.esc(q) + '”</b><span>Try a topic like “Badr”, “zakat”, “passage 5” or a page like “fees”.</span></div>';
    if (cnt) cnt.textContent = q ? shown.length + (shown.length === 60 ? '+' : '') + ' result' + (shown.length === 1 ? '' : 's') : items.length + ' things on the site';
  }
  function pick(i) { const it = shown[i]; if (!it) return; close(); if (it.fn) return it.fn(); if (it.ext) return window.open(it.go, '_blank', 'noopener'); const u = new URL(it.go, location.href), here = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/'; if (u.pathname === here && u.hash) { if (location.hash === u.hash) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = u.hash; const t = u.hash.length > 1 && document.getElementById(u.hash.slice(1)); if (t && !t.closest('#dash')) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; } location.href = it.go; }
  function move(d) { const b = $$('.cmdk-item', list); if (!b.length) return; sel = (sel + d + b.length) % b.length; b.forEach((x, i) => x.setAttribute('aria-selected', String(i === sel))); b[sel].scrollIntoView({ block: 'nearest' }); }
  function open() { box.classList.add('open'); box.setAttribute('aria-hidden', 'false'); inp.value = ''; render(); setTimeout(() => inp.focus(), 30); RA.lock(true); Snd.open(); }
  function close() { if (!box.classList.contains('open')) return; box.classList.remove('open'); box.setAttribute('aria-hidden', 'true'); RA.lock(false); }
  RA.cmdk = open;
  inp.addEventListener('input', render);
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); } else if (e.key === 'Enter') { e.preventDefault(); pick(sel); } });
  list.addEventListener('click', e => { const b = e.target.closest('.cmdk-item'); if (b) pick(+b.dataset.i); });
  box.addEventListener('click', e => { if (e.target.classList.contains('scrim')) close(); });
  addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); box.classList.contains('open') ? close() : open(); }
    else if (e.key === 'Escape') close();
  });
  $$('[data-cmdk]').forEach(b => b.addEventListener('click', open));
}

/* ---------------------------------------------------------------- Sir Fazil’s Assistant (answers below) */
function bot() {
  const fab = $('.fab'), box = $('#bot'); if (!fab || !box) return;
  const log = $('.bot-log', box), form = $('.bot-f', box), inp = $('input', form), chipsEl = $('.bot-chips', box);
  let hist = []; try { hist = JSON.parse(sessionStorage.getItem('ilm-bot-log') || '[]'); } catch (e) { }
  /* the frosted panel: a dark header with a live seal, a welcome with topic tiles, a WhatsApp line */
  const CF = window.RA_CONFIG || {}, IC = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
  $('.bot-h', box).innerHTML = '<span class="bot-av"><span class="seal" aria-hidden="true"><b>MFM</b></span><i class="live" aria-hidden="true"></i></span><div class="bot-id"><b>Sir Fazil’s Assistant</b><small>Replies instantly · Islamiyat 2058 &amp; 0493</small></div><button class="xbtn" type="button" aria-label="Close">' + IC('<path d="M6 6l12 12M18 6 6 18"/>') + '</button>';
  if (!$('.bot-foot', box)) form.insertAdjacentHTML('afterend', '<a class="bot-foot" target="_blank" rel="noopener" href="' + (CF.waUrl ? CF.waUrl('Assalam o Alaikum Sir, I have a question about Islamiyat') : 'contact.html') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#25D366"/><g transform="translate(4.2 4.2) scale(.65)"><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></g></svg>Prefer a person? <b>WhatsApp Sir Fazil’s team</b></a>');
  inp.placeholder = 'Ask a term, a passage, a Hadith or a date…';
  const TILES = [
    ['<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 'Class timings', 'timings'],
    ['<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 'Where does Sir teach?', 'where does Sir Fazil teach?'],
    ['<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>', 'The 15 passages', 'passages'],
    ['<path d="M7 4h10v16l-5-3.5L7 20z"/>', 'The 20 Hadiths', 'hadiths'],
    ['<path d="M8 3h8l4 4v14H4V3z"/><path d="M8 12h8M8 16h5"/>', 'Past papers', 'past papers'],
    ['<path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/>', 'Define a key term', 'Define tawhid'],
    ['<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h7"/>', 'Work out zakat', 'zakat'],
    ['<path d="M20 12.5 12.5 20 4 11.5V4h7.5z"/><circle cx="8" cy="8" r="1.3"/>', 'Fees', 'fees']
  ];
  function welcome() {
    const w = document.createElement('div'); w.className = 'bot-hi';
    w.innerHTML = '<h4>Assalam o Alaikum!</h4><p>I’m Sir Fazil’s Assistant, Sir Fazil’s study assistant. Pick a topic or type your question. For anything I can’t answer, Sir’s team is one tap away on WhatsApp.</p><div class="bot-lv"><button type="button" data-say="I’m in O Level">O Level 2058</button><button type="button" data-say="I’m doing IGCSE">IGCSE 0493</button></div><div class="bot-tiles">' + TILES.map(([ic, t, q]) => '<button type="button" class="bot-tile" data-say="' + RA.esc(q) + '"><span class="ic">' + IC(ic) + '</span><span>' + t + '</span></button>').join('') + '</div>';
    log.appendChild(w);
  }
  function say(html, who, keep) {
    const m = document.createElement('div'); m.className = 'msg ' + (who || 'b'); m.innerHTML = html; log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    if (keep !== false && !/typing/.test(who || '')) { hist.push([who || 'b', html]); hist = hist.slice(-30); try { sessionStorage.setItem('ilm-bot-log', JSON.stringify(hist)); } catch (e) { } }
    return m;
  }
  function reply(ans) {
    const t = say('<i></i><i></i><i></i>', 'b typing', false);
    const slow = setTimeout(() => { if (t.isConnected) { t.classList.add('long'); t.insertAdjacentHTML('beforeend', '<span>Checking Sir’s notes…</span>'); log.scrollTop = log.scrollHeight; } }, 1600);
    const min = new Promise(r => setTimeout(r, RA.RM ? 50 : 220));
    const done = html => { clearTimeout(slow); t.remove(); say(html); Snd.soft(); chips(); };
    Promise.all([Promise.resolve(ans), min]).then(([h]) => done(h || 'Ask Sir Fazil on WhatsApp.')).catch(() => done('Something went wrong there. Try again, or ask Sir Fazil on WhatsApp.'));
  }
  function ask(q) { q = String(q || '').trim(); if (!q) return; box.classList.add('talked'); say(RA.esc(q), 'u'); let a; try { a = RA.botAnswer ? RA.botAnswer(q) : 'Ask on WhatsApp.'; } catch (e) { a = 'Ask Sir Fazil on WhatsApp.'; } reply(a); }
  function chips() { const c = RA.botChips ? RA.botChips() : []; chipsEl.innerHTML = c.map(t => '<button class="chip" type="button">' + RA.esc(t) + '</button>').join(''); }
  let greeted = false;
  function open() {
    box.classList.add('open'); box.setAttribute('aria-hidden', 'false'); fab.setAttribute('aria-expanded', 'true'); Snd.open();
    if (!greeted) { greeted = true; welcome(); if (hist.length) { box.classList.add('talked'); hist.forEach(([w, h]) => say(h, w, false)); } }
    chips(); setTimeout(() => { if (RA.FINE) inp.focus({ preventScroll: true }); }, 120);
  }
  function close() { box.classList.remove('open'); box.setAttribute('aria-hidden', 'true'); fab.setAttribute('aria-expanded', 'false'); Snd.close(); }
  RA.bot = { open, close, ask: q => { if (!box.classList.contains('open')) open(); setTimeout(() => ask(q), 220); } };
  fab.addEventListener('click', () => box.classList.contains('open') ? close() : open());
  $$('[data-ask],[data-open-bot]').forEach(b => b.addEventListener('click', () => { if (!box.classList.contains('open')) open(); }));
  $('.xbtn', box).addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  form.addEventListener('submit', e => { e.preventDefault(); const v = inp.value; inp.value = ''; ask(v); });
  box.addEventListener('click', e => {
    const s = e.target.closest('[data-say]'); if (s) { ask(s.dataset.say); return; }
    if (e.target.closest('[data-open-cart]')) { if (RA.cart) RA.cart.open(); return; }
    const c = e.target.closest('.bot-chips .chip'); if (c) ask(c.textContent);
  });
  chips();
}

/* ---------------------------------------------------------------- rails: horizontal galleries */
const CHEV = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
function setVW() { root.style.setProperty('--vw', root.clientWidth + 'px'); }
setVW(); addEventListener('resize', setVW);
RA.rails = function (scope) {
  $$('[data-rail]', scope).forEach(track => {
    if (track._rail) { track._rail(); return; }
    const mode = track.dataset.rail;
    track.classList.add('rail');
    const ctl = document.createElement('div');
    ctl.className = 'rail-ctl' + (/^[mtc]$/.test(mode) ? ' rail-ctl-' + mode : '');
    ctl.innerHTML = '<span class="rail-n"><b>01</b> / <i>01</i></span><span class="rail-bar" aria-hidden="true"><i></i></span><span class="rail-btns">' +
      '<button type="button" class="rail-b" data-d="-1" aria-label="Previous">' + CHEV(-1) + '</button><button type="button" class="rail-b" data-d="1" aria-label="Next">' + CHEV(1) + '</button></span>';
    (track.dataset.railAfter ? $(track.dataset.railAfter) || track : track).after(ctl);
    const n = $('.rail-n b', ctl), tot = $('.rail-n i', ctl), bar = $('.rail-bar i', ctl), prev = $('[data-d="-1"]', ctl), next = $('[data-d="1"]', ctl);
    const items = () => Array.from(track.children).filter(c => c.offsetParent !== null || c.getClientRects().length);
    let raf = 0;
    const upd = () => {
      raf = 0;
      const pl = getComputedStyle(track).paddingLeft; if (track.style.scrollPaddingInline !== pl) track.style.scrollPaddingInline = pl;
      const sw = track.scrollWidth, cw = track.clientWidth, max = sw - cw, x = track.scrollLeft;
      const scrolls = getComputedStyle(track).overflowX !== 'visible' && max > 4;
      ctl.style.display = scrolls ? '' : 'none';
      if (!scrolls) return;
      const its = items(); const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      let idx = 0; its.forEach((it, i) => { if (it.offsetLeft - pad <= x + 8) idx = i; });
      if (x >= max - 4) idx = its.length - 1;
      n.textContent = String(idx + 1).padStart(2, '0'); tot.textContent = String(its.length).padStart(2, '0');
      const tw = Math.max(.08, cw / sw); bar.style.setProperty('--tw', tw.toFixed(3)); bar.style.setProperty('--tx', ((x / max) * (1 / tw - 1)).toFixed(3));
      prev.disabled = x <= 4; next.disabled = x >= max - 4;
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
    track._rail = q;
    track.addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    if ('MutationObserver' in window) new MutationObserver(q).observe(track, { childList: true });
    ctl.addEventListener('click', e => {
      const b = e.target.closest('.rail-b'); if (!b) return;
      const its = items(), first = its[0], second = its[1];
      const step = first ? (second ? second.offsetLeft - first.offsetLeft : first.offsetWidth) : track.clientWidth * .8;
      const per = Math.max(1, Math.floor((track.clientWidth - 20) / step));
      track.scrollBy({ left: +b.dataset.d * step * per, behavior: RA.RM ? 'auto' : 'smooth' }); Snd.soft();
    });
    /* drag with a mouse */
    let down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('input,select,textarea,button,summary')) return;
      down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft;
    });
    addEventListener('pointermove', e => {
      if (!down) return; const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = 1; track.classList.add('dragging'); }
      if (moved) { track.scrollLeft = sl - dx; e.preventDefault(); }
    });
    addEventListener('pointerup', () => {
      if (!down) return; down = false;
      if (moved) {
        const its = items(), x = track.scrollLeft, pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        let best = 0, bd = 1e9; its.forEach(it => { const d = Math.abs(it.offsetLeft - pad - x); if (d < bd) { bd = d; best = it.offsetLeft - pad; } });
        track.classList.remove('dragging'); track.scrollTo({ left: best, behavior: 'smooth' });
        const stop = ev => { ev.preventDefault(); ev.stopPropagation(); };
        track.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => track.removeEventListener('click', stop, true), 50);
      }
    });
    upd(); setTimeout(upd, 400);
  });
};

/* ---------------------------------------------------------------- button light + photo parallax */
function finish() {
  /* button finish: inner sheen layer and click ripple */
  const dress = b => { if (b.firstElementChild && b.firstElementChild.classList.contains('btn-sheen')) return; const s = document.createElement('span'); s.className = 'btn-sheen'; s.setAttribute('aria-hidden', 'true'); b.prepend(s); };
  $$('.btn').forEach(dress);
  if ('MutationObserver' in window) new MutationObserver(ms => ms.forEach(m => {
    const t = m.target; if (t.nodeType === 1 && t.classList.contains('btn')) dress(t);
    m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.classList.contains('btn')) dress(n); if (n.firstElementChild) $$('.btn', n).forEach(dress); });
  })).observe(document.body, { childList: true, subtree: true });
  if (!RA.RM) document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.btn'); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'rip'; s.style.setProperty('--rx', (e.clientX - r.left) + 'px'); s.style.setProperty('--ry', (e.clientY - r.top) + 'px');
    b.appendChild(s); setTimeout(() => s.remove(), 950);
  });
  /* cards: the lit edge follows the cursor */
  if (RA.FINE && !RA.RM) document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.card'); if (!c || c._tilt) return;
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });
  $$('a.btn:not(.btn-ghost):not(.btn-sm):not(.btn-xs):not(.btn-block)').forEach(a => {
    if ($('svg', a) || !a.textContent.trim()) return;
    a.insertAdjacentHTML('beforeend', a.hasAttribute('data-wa') ? ICON.wa.replace('<svg ', '<svg class="ic" ') : ICON.arrow);
  });
  if (RA.FINE && !RA.RM) document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.btn,.rail-b'); if (!b) return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--bx', (e.clientX - r.left).toFixed(0) + 'px'); b.style.setProperty('--by', (e.clientY - r.top).toFixed(0) + 'px');
  }, { passive: true });
  if (window.gsap && window.ScrollTrigger && !RA.RM) {
    $$('.ph[data-par] > img').forEach(img => {
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
  $$('.ph > img').forEach(img => { if (img.complete && !img.naturalWidth && img.getAttribute('src')) img.closest('.ph').classList.add('ph-x'); });
  $$('.credo-plate img').forEach(img => { if (img.complete && !img.naturalWidth) img.parentNode.classList.add('nologo'); });
}

/* ---------------------------------------------------------------- preloader: FAZIL rises, fills with gold from below, then the camera dives through the I */
function loader() {
  const on = root.classList.contains('ld-on');
  const parts = $$('.ldx-fill,.ldx-ink,.ldx-m');
  const kill = () => { parts.forEach(p => p.remove()); root.classList.remove('ld-on'); };
  try { sessionStorage.setItem('ra-seen', '1'); } catch (e) { }
  if (!on || RA.RM || !window.gsap) { kill(); return Promise.resolve(); }
  RA.lock(true); scrollTo(0, 0);
  const fill = $('.ldx-fill'), ink = $('.ldx-ink'), gold = $('.ldx-gold'), N = $('#ldN');
  const L = $$('.ldx-ink .ldx-w i'), sub = $('.ldx-ink .ldx-s span'), metas = $$('.ldx-m');
  gsap.set(L, { yPercent: 118 }); gsap.set(sub, { yPercent: 120 }); gsap.set(metas, { autoAlpha: 0, y: 10 });
  gsap.set(['.nav', '.fab', '.dock', '.mbar'], { autoAlpha: 0 });
  const st = { lv: 0, ps: 1.32 };
  const paint = () => { gold.style.setProperty('--lv', st.lv.toFixed(2)); fill.style.setProperty('--lv', st.lv.toFixed(2)); gold.style.setProperty('--ps', st.ps.toFixed(3)); N.textContent = String(Math.round(st.lv)).padStart(3, '0'); };
  const fonts = Promise.race([document.fonts && document.fonts.load ? document.fonts.load('900 100px "Big Shoulders Display"') : Promise.resolve(), new Promise(r => setTimeout(r, 900))]);
  const frames = new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (window.gsap) gsap.ticker.lagSmoothing(400, 33);
  return Promise.all([fonts, frames]).then(() => new Promise(res => {
    const E = 'expo.out';
    gsap.timeline({ onComplete: kill })
      .to(metas, { autoAlpha: 1, y: 0, duration: .8, ease: E, stagger: .06 }, 0)
      .to(L, { yPercent: 0, duration: 1.2, ease: E, stagger: .075 }, .12)
      .to(sub, { yPercent: 0, duration: 1, ease: E }, .75)
      .to(st, { lv: 100, duration: 2.5, ease: 'power2.inOut', onUpdate: paint }, .35)
      .to(st, { ps: 1.06, duration: 3.4, ease: 'power1.inOut', onUpdate: paint }, 0)
      .add(() => {
        const I = $('.ldx-ink .ldx-i').getBoundingClientRect();
        const o = (I.left + I.width / 2) + 'px ' + (I.top + I.height * .5) + 'px';
        gsap.set([ink, fill], { transformOrigin: o });
      }, 3.0)
      .to(metas, { autoAlpha: 0, y: -8, duration: .35, ease: 'power2.in' }, 3.0)
      .to([ink, fill], { scale: 70, duration: 1.4, ease: 'expo.in' }, 3.05)
      .to(fill, { opacity: 0, duration: .5, ease: 'power2.in' }, 3.4)
      .add(() => { RA.lock(false); res(); }, 3.45)
      .to(['.nav', '.fab', '.dock', '.mbar'], { autoAlpha: 1, duration: .9, ease: 'power2.out', clearProps: 'opacity,visibility' }, 3.7)
      .set(ink, { autoAlpha: 0 }, 4.45);
  }));
}

/* ---------------------------------------------------------------- page curtain: the next page's name rises and fills, then lifts */
const PAGES = { 'index.html': ['Home', 'f.01'], '': ['Home', 'f.01'], 'paper-checker.html': ['Paper Checking', 'f.02'], 'portal.html': ['Portal', 'f.03'], 'parent.html': ['Parents', 'f.04'], 'past-papers.html': ['Past papers', 'f.05'], 'notes.html': ['Notes', 'f.06'], 'crash-course.html': ['Crash & workshops', 'f.07'], 'courses.html': ['Courses', 'f.08'], 'syllabus.html': ['Syllabus', 'f.09'], 'reviews.html': ['Reviews', 'f.11'], 'about.html': ['About', 'f.12'], 'contact.html': ['Contact', 'f.13'], '404.html': ['Not found', 'f.00'] };
function ptWord(label, folio) {
  const pt = $('.pt'); if (!pt) return;
  $('.pt-f', pt).textContent = (folio || '') + ' — Mohammad Fazil Maniya';
  const w = $('.pt-w', pt); w.textContent = label; delete w.dataset.splitDone; splitWords(w);
}
function curtain() {
  const pt = $('.pt'); if (!pt) return Promise.resolve();
  let arriving = null; try { arriving = sessionStorage.getItem('ra-pt'); sessionStorage.removeItem('ra-pt'); } catch (e) { }
  let p = Promise.resolve();
  if (root.classList.contains('pt-on')) {
    const d = (arriving || '').split('|'); ptWord(d[0] || 'Fazil Maniya', d[1]);
    p = new Promise(res => {
      const go = () => { pt.classList.add('lift'); setTimeout(res, 380); setTimeout(() => { root.classList.remove('pt-on'); pt.classList.remove('lift'); }, 1150); };
      const f = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 500))]) : Promise.resolve();
      f.then(() => setTimeout(go, 260));
    });
  }
  if (RA.RM) return p;
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-wa')) return;
    let u; try { u = new URL(a.href, location.href); } catch (er) { return; }
    if (u.origin !== location.origin) return;
    const nm = x => (x.split('/').pop() || 'index.html').replace(/\.html$/, '') + '.html';
    const file = nm(u.pathname);
    if (!(file in PAGES)) return;
    if (file === nm(location.pathname)) return;
    e.preventDefault();
    const [label, folio] = PAGES[file];
    try { sessionStorage.setItem('ra-pt', label + '|' + folio); } catch (er) { }
    ptWord(label, folio); pt.classList.add('go'); void pt.offsetWidth; pt.classList.add('cover');
    if (RA.lenis) RA.lenis.stop();
    setTimeout(() => { location.href = u.href; }, 720);
  });
  addEventListener('pageshow', e => { if (e.persisted) { pt.classList.remove('go', 'cover', 'lift'); root.classList.remove('pt-on'); if (RA.lenis) RA.lenis.start(); } });
  return p;
}

/* ---------------------------------------------------------------- motion details */
function motion() {
  const G = window.gsap, ST = window.ScrollTrigger;
  /* scroll progress line */
  const sp = $('.sprog');
  if (sp) { let q = 0; const u = () => { q = 0; const h = document.documentElement.scrollHeight - innerHeight; sp.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); }; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(u); }, { passive: true }); u(); }
  /* footer wordmark: fit to width, fill from the bottom as the page ends */
  const fm = $('.foot-mark');
  if (fm) {
    const o = $('.fm-o', fm);
    const fit = () => { fm.style.setProperty('--fms', '100px'); const w = o.scrollWidth, cs = getComputedStyle(fm.parentNode), W = fm.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (w && W) fm.style.setProperty('--fms', Math.min(260, 100 * W / w * 0.99).toFixed(1) + 'px'); };
    fit(); addEventListener('resize', fit); if (document.fonts) { document.fonts.ready.then(fit); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fit); } setTimeout(fit, 1500); if ('ResizeObserver' in window) new ResizeObserver(fit).observe(fm.parentNode);
    if (!RA.RM) {
      let q = 0; const u = () => { q = 0; const r = fm.getBoundingClientRect(), h = innerHeight, max = document.documentElement.scrollHeight - h, start = Math.min(r.top + scrollY - h, max - 1); const p = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, max - start))); fm.style.setProperty('--fl', (p * p * (3 - 2 * p)).toFixed(3)); };
      addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(u); }, { passive: true }); u();
    } else fm.style.setProperty('--fl', 1);
  }
  /* touch screens: photos switch to colour as they cross the middle of the screen (VERZISH) */
  if (!RA.FINE && 'IntersectionObserver' in window) {
    const lv = new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle('is-live', en.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
    $$('.ph').forEach(p => lv.observe(p));
  }
  if (RA.RM || !G || !ST) return;
  /* v2: section intros and the hero copy stay fully readable while you scroll (no word-by-word fill, no fade-out) */
  $$('.phero').forEach(ph => {
    const g = $('.phero-g', ph) || $('.wrap', ph); if (!g) return;
    const kids = Array.from(g.children);
    G.timeline({ scrollTrigger: { trigger: ph, start: 'top top', end: 'bottom top', scrub: true } })
      .to(kids[0], { yPercent: -6, ease: 'none' }, 0)
      .to(kids.slice(1), { yPercent: 9, ease: 'none' }, 0);
  });
  /* the ledger tape speeds up with the scroll */
  const tapes = $$('.tape-in').map(t => t.getAnimations ? t.getAnimations()[0] : null).filter(Boolean);
  if (0 && tapes.length) { /* v2: the ribbons glide at one steady speed (no speed-ups on scroll) */
    let v = 1, last = scrollY, lt = performance.now();
    addEventListener('scroll', () => { const now = performance.now(), dv = Math.abs(scrollY - last) / Math.max(16, now - lt) * 16; last = scrollY; lt = now; v = Math.max(v, 1 + Math.min(dv / 6, 7)); }, { passive: true });
    G.ticker.add(() => { v += (1 - v) * 0.05; tapes.forEach(a => a.playbackRate = v); });
  }
  /* VERZISH sticky stack: each card pins under the nav; the ones beneath shrink back and dim as the next arrives */
  /* v2: the method cards now sit one below the other; no pinned stack */
  if (0) $$('[data-stack]').forEach(st => {
    const kids = Array.from(st.children);
    kids.forEach((k, i) => k.style.setProperty('--si', i));
    kids.forEach((k, i) => {
      if (i === kids.length - 1) return;
      const nxt = kids[i + 1];
      G.fromTo(k, { scale: 1, filter: 'brightness(1)' }, { scale: 0.9 + Math.min(i, 5) * 0.008, filter: 'brightness(.42)', ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: nxt, start: 'top bottom', end: () => 'top ' + (parseFloat(getComputedStyle(nxt).top) || 100) + 'px', scrub: true, invalidateOnRefresh: true } });
    });
  });
  /* rails glide in from the right */
  $$('[data-rail]').forEach(r => G.from(r, { x: 32, opacity: 0, duration: .55, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 96%', once: true } }));
  /* big section numbers drift */
  /* v2: section titles sit still (no scroll drift) */
}

/* ---------------------------------------------------------------- boot */
RA.boot = function () {
  bindConfig(); smooth(); nav(); modalWire(); dock(); cmdk(); bot(); cursor(); uiSounds(); counters();
  if (/[?&]search=1\b/.test(location.search) && RA.cmdk) setTimeout(RA.cmdk, 350);
  /* v2: no intro screen and no page curtain: the page is the first thing you see */
  $$('.ldx,.pt').forEach(n => n.remove()); root.classList.remove('ld-on', 'pt-on');
  const L = Promise.resolve();
  
  Q.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  RA.reveal(); autoTilt(); RA.tilt(); RA.rails(); finish(); motion();
  if (window.ScrollTrigger) {
    const r = () => ScrollTrigger.refresh();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(r);
    addEventListener('load', r, { once: true });
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', RA.boot); else RA.boot();
})();

/* =========================================================================
   Study engine — what every page shares on top of RA core:
   the notes cart, the send helper, Sir Fazil’s Assistant's answers,
   copy buttons. Data lives in data.js (RA.DATA).
   ========================================================================= */
(function () {
'use strict';
const RA = window.RA, D = RA.DATA, C = RA.C, $ = RA.$, $$ = RA.$$, esc = RA.esc, Snd = RA.Snd;
const BIZ = RA.BIZ = {};
const wa = t => C.waUrl(t);
/* send a ready-written message: WhatsApp when a number is set, otherwise copy it and open Instagram */
RA.send = function (msg, what) {
  if (C.whatsapp) { window.open(wa(msg), '_blank', 'noopener'); RA.toast('WhatsApp is opening with your ' + (what || 'message')); return; }
  const go = () => { if (C.instagram) window.open(C.instagram, '_blank', 'noopener'); };
  const ok = () => { RA.toast('Your ' + (what || 'message') + ' is copied. Paste it in the DM', 4200); go(); };
  if (navigator.clipboard) navigator.clipboard.writeText(msg).then(ok).catch(() => { go(); RA.toast('Copy your message from the preview, then send it'); }); else { go(); }
};
const WA_ICO = '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>';
BIZ.fmt = n => Math.abs(n) >= 1000 ? Math.round(n).toLocaleString('en-PK') : (Math.round(n * 100) / 100).toString();

/* ---------------------------------------------------------------- notes cart (prices are quoted on WhatsApp) */
(function () {
  const el = $('#cart'); if (!el) return;
  let items = RA.store.get('ilm-cart', []);
  const byId = id => D.PRODUCTS.find(p => p.id === id);
  items = items.filter(i => byId(i.id));
  const save = () => { RA.store.set('ilm-cart', items); badge(); };
  function badge() { const n = items.reduce((a, b) => a + b.q, 0); $$('[data-cart-n]').forEach(b => { b.textContent = n || ''; b.dataset.n = n; }); $$('.nav-cart').forEach(b => b.classList.toggle('has', n > 0)); }
  function render() {
    const b = $('#cartBody'), f = $('#cartFoot');
    if (!items.length) { b.innerHTML = '<div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn-sm" href="notes.html">Browse notes</a></div>'; f.hidden = true; return; }
    f.hidden = false;
    const n = items.reduce((a, x) => a + x.q, 0), cnt = $('#cartCount');
    if (cnt) cnt.textContent = items.length + (items.length === 1 ? ' item' : ' items') + (n > items.length ? ' · ' + n + ' copies' : '');
    b.innerHTML = items.map((i, k) => { const p = byId(i.id), kind = p.id === 'mfm-book' ? 'MFM book' : p.lvl.split(' · ')[0], sec = /^Paper|^Sections/.test(p.code) ? p.code.replace(/^Sections /, 'Sections ') : ''; return '<div class="ci"><span class="ci-img">' + (p.img ? '<img src="' + p.img + '" alt="" width="60" height="85" loading="lazy" decoding="async">' : '') + '</span><div class="ci-t"><b>' + esc(p.t) + '</b><small>' + esc(kind) + (sec ? ' · ' + esc(sec) : '') + '</small><span class="ci-f">' + (i.f === 'print' ? 'Printed' : 'PDF') + (p.price ? ' · <b>Rs ' + (p.price * i.q).toLocaleString('en-PK') + '</b>' : '') + '</span></div><div class="qty" role="group" aria-label="Copies"><button type="button" data-q="-1" data-k="' + k + '" aria-label="' + (i.q === 1 ? 'Remove' : 'One less') + '">' + (i.q === 1 ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' : '−') + '</button><span>' + i.q + '</span><button type="button" data-q="1" data-k="' + k + '" aria-label="One more">+</button></div></div>'; }).join('');
    const tot = items.reduce((a, x) => a + (byId(x.id).price || 0) * x.q, 0); if (tot) b.insertAdjacentHTML('beforeend', '<div class="ci-tot"><span>Total</span><b>Rs ' + tot.toLocaleString('en-PK') + '</b></div>');
  }
  function add(id, f) { f = f || 'print'; const ex = items.find(i => i.id === id && i.f === f); ex ? ex.q++ : items.push({ id, f, q: 1 }); save(); render(); Snd.coin(); const p = byId(id); RA.toast((p ? p.t : 'Notes') + ' added to your cart'); $$('[data-cart-open]').forEach(b => b.animate && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' })); }
  function open() { render(); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); Snd.open(); }
  function close() { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); Snd.close(); }
  RA.cart = { add, open, close, items: () => items };
  $('#cartBody').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const k = +b.dataset.k; items[k].q += +b.dataset.q; if (items[k].q <= 0) items.splice(k, 1); save(); render(); Snd.soft(); });
  $$('[data-cart-open]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); el.classList.contains('open') ? close() : open(); }));
  $('#cartX').addEventListener('click', close);
  document.addEventListener('click', e => { if (el.classList.contains('open') && !e.target.closest('#cart,[data-cart-open],[data-add]')) close(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; add(b.dataset.add, b.dataset.f); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('open')) close(); });
  $('#cartFoot').addEventListener('submit', e => {
    e.preventDefault(); const nm = $('#coName'), ph = $('#coPhone'), city = $('#coCity'); let bad = false;
    [[nm, v => v.trim().length > 1], [ph, v => v.replace(/\D/g, '').length >= 10], [city, v => v.trim().length > 1]].forEach(([i, ok]) => { const f = !ok(i.value); i.setAttribute('aria-invalid', String(f)); if (f) bad = true; });
    if (bad) { Snd.err(); $('#coErr').textContent = 'Add your name, a WhatsApp number (10+ digits) and your city.'; return; }
    $('#coErr').textContent = '';
    const lines = items.map(i => { const p = byId(i.id); return '• ' + p.t + ' (' + p.code + ') — ' + (i.f === 'print' ? 'Printed' : 'PDF') + ' × ' + i.q + (p.price ? ' — Rs ' + (p.price * i.q).toLocaleString('en-PK') : ''); }); const tot = items.reduce((a, i) => a + (byId(i.id).price || 0) * i.q, 0); if (tot) lines.push('', 'Total: Rs ' + tot.toLocaleString('en-PK'));
    const msg = "Assalam o Alaikum Sir, I'd like to order these Islamiyat notes:\n\n" + lines.join('\n') + '\n\nName: ' + nm.value.trim() + '\nWhatsApp: ' + ph.value.trim() + '\nCity: ' + city.value.trim() + ($('#coAddr').value.trim() ? '\nAddress: ' + $('#coAddr').value.trim() : '') + '\n\nPlease confirm availability and delivery.';
    Snd.chime(); RA.send(msg, 'order');
  });
  badge();
  /* the home page's bag links here with #cart: open the cart straight away */
  if (location.hash === '#cart') { setTimeout(open, 350); try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { } }
})();

/* ---------------------------------------------------------------- copy buttons */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if (!b) return; const v = b.dataset.copy;
  const ok = () => { const o = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = o, 1400); RA.toast(v + ' copied'); };
  if (navigator.clipboard) navigator.clipboard.writeText(v).then(ok).catch(() => RA.toast(v)); else RA.toast(v);
});

/* ---------------------------------------------------------------- Sir Fazil’s Assistant answers */
(function () {
  const { SYL, PMETA, PRODUCTS, DEFS, DATES, PASSAGES, HADITHS } = D;
  const OL_TOPICS = D.OL_TOPICS || [], PTOPIC = n => (OL_TOPICS.find(t => t.pn === n) || {}).n || '1.1', HTOPIC = n => (OL_TOPICS.find(t => t.hn === n) || {}).n || '5.1';
  let ctx = { lvl: null }; try { ctx = JSON.parse(sessionStorage.getItem('ilm-bot-ctx') || '{"lvl":null}'); } catch (e) { }
  const save = () => { try { sessionStorage.setItem('ilm-bot-ctx', JSON.stringify(ctx)); } catch (e) { } };
  const PCODE = { ol: '2058', ig: '0493' }, LNAME = { ol: 'O Level Islamiyat 2058', ig: 'IGCSE Islamiyat 0493' };
  const IG = C.instagram, YT = C.youtube;
  const norm = s => (' ' + s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z0-9*\s'.×+%-]/g, ' ').replace(/\s+/g, ' ') + ' ');
  function lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; const m = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }
  function has(q, words) { const tok = q.trim().split(' '); let s = 0; for (const w of words) { if (w.includes(' ')) { if (q.includes(' ' + w + ' ') || q.includes(w)) s += w.length + 3; } else if (q.includes(' ' + w + ' ')) s += w.length + 2; else if (w.length >= 5 && tok.some(t => t.length >= 4 && lev(t, w) <= 1)) s += w.length; } return s; }
  const lvlFrom = q => { const ig = /0493|igcse/.test(q), ol = /2058|o ?level|o-level|\bol\b/.test(q); return ig && ol ? null : ig ? 'ig' : ol ? 'ol' : null; };
  const acts = arr => !arr.length ? '' : '<div class="mrow">' + arr.map(([t, h, x]) => x === 'btn' ? '<button class="chip" type="button" ' + h + '>' + esc(t) + '</button>' : '<a class="btn btn-xs' + (x === 1 && /wa\.me/.test(h) ? ' btn-pri' : '') + '" href="' + esc(h) + '"' + (x ? ' target="_blank" rel="noopener"' : '') + '>' + (x === 1 && /wa\.me/.test(h) ? WA_ICO + ' ' : '') + esc(t) + '</a>').join('') + '</div>';
  const L = () => ctx.lvl;
  const fmt = BIZ.fmt;
  const dur = m => Math.floor(m / 60) ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm';
  const places = (C.campuses || []).map(c => '<b>' + esc(c.name) + '</b>').join(', ');
  const contactBtn = (t, msg) => C.whatsapp ? [t, wa(msg), 1] : (IG ? ['DM on Instagram', IG, 1] : ['Contact page', 'contact.html']);
  const passageCard = p => '<b>Passage ' + p.n + ' · Sura ' + p.ref + '</b> <span class="muted">' + esc(p.sura) + ' · ' + esc(p.g) + '</span><br><b>' + esc(p.t) + '</b><ul>' + p.th.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><span class="muted">Importance today:</span> ' + esc(p.imp) + acts([['Open in syllabus', 'syllabus.html#ol-' + PTOPIC(p.n)]]);
  const hadithCard = h => '<b>Hadith ' + h.n + ': ' + esc(h.t) + '</b> <span class="muted">· ' + esc(h.g) + '</span><br>' + esc(h.s) + '<br><span class="muted">Lesson:</span> ' + esc(h.les) + acts([['Open in syllabus', 'syllabus.html#ol-' + HTOPIC(h.n)]]);
  const INT = [
    { k: ['hi', 'hello', 'salam', 'assalam', 'aoa', 'hey', 'salaam'], a: () => 'Wa alaikum assalam! Ask me a key term (“define tawhid”), a passage (“passage 12” or “sura 93”), a Hadith (“hadith 5”), a date (“when was Badr”), your zakat (“zakat 500000 nisab 150000”), paper timings, or how to order notes. Which course are you on?' + acts([['O Level 2058', 'data-say="I\'m in O Level"', 'btn'], ['IGCSE 0493', 'data-say="I\'m doing IGCSE"', 'btn']]) },
    { k: ["i'm in", 'im in', 'doing', 'studying', 'i am in', 'my level', 'i study'], a: q => { const l = lvlFrom(q); if (!l) return 'Which one: O Level 2058 or IGCSE 0493? The content is the same; only the grading differs.'; ctx.lvl = l; save(); return 'Got it, <b>' + LNAME[l] + '</b>. Try “what\'s in paper 2”, “passage 5”, “define ijma” or “notes”.' + acts([['Syllabus', 'syllabus.html#' + l], ['Past papers', 'past-papers.html'], ['Notes', 'notes.html']]); } },
    { k: ['fees', 'fee', 'price of class', 'cost of class', 'charges', 'kitni', 'paisay', 'price', 'prices'], a: () => 'Fees and notes prices depend on the batch, the centre and the format, so Sir Fazil’s team quotes them directly. Send your course and exam session.' + acts([contactBtn('Ask about fees', 'Assalam o Alaikum Sir, what are the fees for your ' + (L() ? LNAME[L()] : 'Islamiyat') + ' classes?'), ['Enrol form', 'contact.html#enrol']]) },
    { k: ['timings', 'timing', 'batch', 'schedule', 'days', 'class time', 'waqt', 'kab'], a: () => 'Batch timings change every session and differ by centre. Send your course and area for this session’s schedule.' + acts([contactBtn('Ask timings', 'Assalam o Alaikum Sir, what are the current batch timings' + (L() ? ' for ' + LNAME[L()] : '') + '?')]) },
    { k: ['where', 'location', 'address', 'campus', 'centre', 'center', 'academy', 'school', 'institute', 'where does', 'where do', 'where is', 'kahan', 'kaha', 'which areas', 'near me'], a: () => 'Evenings: <b>TP Core</b> in Jauhar and Gulshan, <b>TP Core / TCR</b> in North Nazimabad, <b>TP Core / Burraq</b> in Defence and <b>Maniya’s</b> in Bahadurabad. Online: TP Core Online, Forte, Gives and Max Academy. Mornings he teaches at Head Start, Froebel’s, Credo School and The Academy.' + acts([['Where he teaches', 'about.html#schools']]) },
    { k: ['online', 'zoom', 'abroad', 'remote', 'outside karachi', 'recorded', 'recording', 'missed', 'noon', 'learnedguys', 'course online'], a: () => 'Yes. There are live online batches through TP Core Online, Forte, Gives and Max Academy for students across Pakistan and abroad, and a full <b>topical recorded course</b> for 2058 and 0493 (about 180 hours, taught in Urdu) that you can watch at your own pace. His YouTube channel has free lessons too.' + acts([['Recorded course', C.recordedCourse || 'courses.html#rec', 1], ['YouTube', YT || 'about.html', YT ? 1 : 0]]) },
    { k: ['crash', 'revision', 'workshop', 'seminar', 'last minute'], a: () => 'Ask about this session’s revision and crash classes. New batches are announced on his Instagram first.' + acts([IG ? ['Instagram', IG, 1] : ['Contact', 'contact.html'], contactBtn('Ask about revision', 'Assalam o Alaikum Sir, are there revision or crash classes this session?')]) },
    { k: ['instagram', 'insta', 'youtube', 'social', 'videos', 'reel', 'lectures', 'channel'], a: () => 'Follow Sir Fazil on Instagram for batch updates, on YouTube for free Islamiyat lessons, and join his WhatsApp channel for tips and resources.' + acts([IG ? ['Instagram', IG, 1] : null, YT ? ['YouTube', YT, 1] : null, C.whatsappChannel ? ['WhatsApp channel', C.whatsappChannel, 1] : null].filter(Boolean)) },
    { k: ['notes', 'buy', 'book', 'books', 'material', 'store', 'shop', 'order', 'which notes'], a: () => { const ps = PRODUCTS.filter(p => /^p[12]-/.test(p.id)); return 'From the notes store:<ul>' + ps.map(p => '<li>' + esc(p.t) + ' · Rs ' + p.price.toLocaleString('en-PK') + '</li>').join('') + '<li>The full Study Pack, everything · Rs 8,000</li>' + '</ul>Start with the notes and workbooks for the paper you find harder. If you want everything, the full Study Pack has both papers, notes and workbooks. Delivery is confirmed on WhatsApp before you pay.' + acts([['Add the full Study Pack', 'data-add="pack-all" data-f="print"', 'btn'], ['Open store', 'notes.html']]); } },
    { k: ['cart', 'checkout', 'my order'], a: () => 'Your cart has ' + (RA.cart ? RA.cart.items().reduce((a, b) => a + b.q, 0) : 0) + ' item(s).' + acts([['Open cart', 'data-open-cart', 'btn']]) },
    { k: ['past paper', 'past papers', 'pastpapers', 'papers', 'question paper', 'specimen'], a: q => { const l = lvlFrom(q) || L() || 'ol'; const c = PCODE[l]; const y = (q.match(/20(1\d|2\d)/) || [])[0]; return 'Past papers for <b>' + c + '</b>' + (y ? ' ' + y : '') + ' open beside their mark schemes, examiner reports and grade thresholds, and the tracker logs every score.' + acts([['Open ' + c + (y ? ' ' + y : ''), 'past-papers.html#p-' + c + (y ? '-' + y : '')]]); } },
    { k: ['mark scheme', 'marking scheme', 'ms', 'answers', 'examiner report', 'er', 'levels'], a: () => 'Every question paper sits beside its mark scheme (MS). Islamiyat is marked in <b>levels</b>: part (a) rewards accurate, detailed, well-ordered knowledge; part (b) rewards a clear explanation of significance. The examiner report (ER) says exactly where marks were lost.' + acts([['Past papers', 'past-papers.html']]) },
    { k: ['timer', 'time myself', 'timed', 'stopwatch', 'countdown'], a: q => { const l = lvlFrom(q) || L() || 'ol'; const c = PCODE[l]; const p = (q.match(/paper\s*([12])|\bp([12])\b/) || []).slice(1).find(Boolean) || '1'; const pm = PMETA[c].papers[p]; return 'A timed ' + c + ' Paper ' + p + ' runs <b>' + dur(pm.min) + '</b>: about 15 minutes for Question 1 and 25 for each 14-mark question.' + acts([['Start ' + c + ' P' + p + ' timer', 'past-papers.html#t-' + c + '-' + p]]); } },
    { k: ['duration', 'how long', 'marks', 'weight', 'weighting', 'paper 1', 'paper 2', 'p1', 'p2', 'how many questions', 'structure', 'pattern'], a: q => { const l = lvlFrom(q) || L() || 'ol'; const c = PCODE[l]; const pn = (q.match(/paper\s*([12])|\bp([12])\b/) || []).slice(1).find(Boolean); const M = PMETA[c];
      const body = { 1: 'Question 1: two of three Qur\'anic passages (8 marks). Question 2: history and importance of the Qur\'an (14). Then two of Questions 3–5 on the life of the Prophet and the first Islamic community (14 each).', 2: 'Question 1: two of four Hadiths (8 marks). Question 2: history and importance of the Hadiths (14). Then two of Questions 3–5 on the Rightly Guided Caliphs and the Articles of Faith and Pillars of Islam (14 each).' };
      if (pn) { const p = M.papers[pn]; return '<b>' + c + ' Paper ' + pn + ' · ' + esc(p.n) + '</b><br>' + dur(p.min) + ' · ' + p.m + ' marks · ' + p.w + '<br>' + body[pn] + acts([['Timed attempt', 'past-papers.html#t-' + c + '-' + pn]]); }
      return '<b>' + M.name + ' (' + c + ')</b><ul>' + Object.entries(M.papers).map(([n, p]) => '<li>Paper ' + n + ': ' + esc(p.n) + ' · ' + dur(p.min) + ' · ' + p.m + ' marks · ' + p.w + '</li>').join('') + '</ul>Both papers are compulsory. In each, you answer Questions 1 and 2 and two others.'; } },
    { k: ['difference', 'o level or igcse', 'igcse or o level', '2058 vs 0493', '0493 vs 2058', 'same syllabus'], a: () => 'O Level <b>2058</b> and IGCSE <b>0493</b> have the same two papers and the same content. O Level is graded A*–E and IGCSE A*–G, and you cannot sit both in the same series. Your school or exam centre decides which one you enter.' + acts([['Compare them', 'courses.html#ig']]) },
    { k: ['topic', 'chapter', 'unit', 'syllabus', 'topics', 'content'], a: q => { const l = lvlFrom(q) || L() || 'ol'; const d = SYL[l]; const n = (q.match(/(?:topic|unit|chapter)\s*(\d{1,2}(?:\.\d{1,2})?)/) || [])[1];
      if (n) { const t = d.topics.find(x => x.n === n); if (t) return '<b>' + d.short + ' · ' + t.n + ' ' + esc(t.t) + '</b><ul>' + t.k.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + acts([['Open in syllabus', 'syllabus.html#' + l + '-' + t.n]]);
        const u = +n; if (d.units[u]) return '<b>' + d.short + ' · Unit ' + u + ': ' + esc(d.units[u]) + '</b> (Paper ' + D.PAPER_OF(u) + ')<ul>' + d.topics.filter(x => x.u === u).slice(0, 12).map(x => '<li>' + x.n + ' ' + esc(x.t) + '</li>').join('') + '</ul>' + acts([['Open syllabus', 'syllabus.html#' + l]]); }
      return '<b>' + d.label + '</b> has ' + Object.keys(d.units).length + ' units and ' + d.topics.length + ' topics, including all 15 passages and 20 Hadiths. Ask “what\'s in unit 7” or open the tracker.' + acts([['Open syllabus', 'syllabus.html#' + l]]); } },
    { k: ['command word', 'command words', 'describe', 'outline', 'write an account', 'give an account', 'narrate', 'explain', 'discuss'], a: () => '<b>Read the command word first.</b><ul><li><b>Outline / Describe / Write an account</b> (part a): the events or teachings in order, with names, dates and numbers.</li><li><b>Explain the importance / significance</b> (part b): why it matters to Muslims, with a reason.</li><li><b>What lessons can Muslims learn</b> (part b): a lesson for today, with an example from life now.</li><li><b>Discuss</b>: more than one point of view or more than one reason, developed.</li></ul>' + acts([['See the mark ladder', 'index.html#ladder']]) },
    { k: ['part b', 'b part', '4 mark', 'four mark', 'significance', 'lessons', 'evaluation', 'a*', 'a star', 'high marks', 'technique', 'tips'], a: () => 'Part (a) is 10 marks for <b>knowledge</b>: a full, accurate, ordered account with names, dates and Qur\'an or Hadith references. Part (b) is 4 marks for <b>understanding</b>: don\'t repeat history, explain what it means for a Muslim today and give a real example from life now.' + acts([['See it step by step', 'index.html#ladder']]) },
    { k: ['zakat', 'nisab', 'zakaat'], a: () => '<b>Zakat</b> is 2.5% of savings at or above the <b>nisab</b> (the value of 87.48 g of gold or 612.36 g of silver) once they have been held for a lunar year. Give me numbers: <code>zakat 500000 nisab 150000</code>, or try the Zakat studio.' + acts([]) },
    { k: ['sir fazil', 'fazil maniya', 'maniya', 'mfm', 'who is', 'about', 'teacher', 'experience', 'years'], a: () => 'Mohammad Fazil Maniya is a Cambridge-certified O Level Islamiyat teacher with ' + esc(String(C.yearsTeaching || 15)) + '+ years of teaching and 7,000+ students mentored. He started with Teach For Pakistan at a government school in Gizri, is a gold medalist in BSCS from IBA Karachi with Master’s degrees in Computer Science and Islamic Studies, and became National Tenpin Bowling Champion of Pakistan in 2023.' + acts([['About Sir Fazil', 'about.html']]) },
    { k: ['contact', 'number', 'phone', 'call', 'whatsapp', 'dm'], a: () => (C.whatsapp ? 'WhatsApp <b>' + esc(C.phoneDisplay) + '</b>' + (IG ? ', or DM him on Instagram.' : '.') : 'DM Sir Fazil on Instagram or use the enrolment form.') + acts([C.whatsapp ? ['WhatsApp', wa("Assalam o Alaikum Sir, I'd like to ask about your Islamiyat classes."), 1] : null, IG ? ['Instagram', IG, 1] : null, ['Enrol form', 'contact.html#enrol']].filter(Boolean)) },
    { k: ['enrol', 'enroll', 'admission', 'join', 'register', 'seat', 'admit'], a: () => 'New student? The enrolment form is <b>4 short steps</b> (class, student, parent, campus) and Sir Fazil&rsquo;s team replies on WhatsApp. Already his student? Tap <b>Register</b> and choose &ldquo;I&rsquo;m already a student&rdquo;: <b>5 short steps</b> with this month&rsquo;s fee slip and an optional selfie, and your login arrives by email.' + acts([['Enrol now', 'contact.html#enrol'], ['Get my portal login', 'portal.html#verify']]) },
    { k: ['grade', 'grades', 'result', 'threshold'], a: q => { const l = lvlFrom(q) || L(); return l ? PMETA[PCODE[l]].name + ' is graded <b>' + PMETA[PCODE[l]].grades + '</b>. Grade thresholds for each session sit next to its papers.' : 'O Level Islamiyat 2058 is graded A*–E. IGCSE Islamiyat 0493 is graded A*–G.'; } },
    { k: ['passage', 'passages', 'quranic passage', 'ayat', 'surah', 'sura', 'theme', 'themes'], a: () => '<b>Paper 1 Question 1</b> sets three of these 15 passages and you answer two: the themes (4 marks) and their importance (4 marks). Ask “passage 1” to “passage 15”, or “sura 93”.<ul>' + ['God in Himself', 'God\'s relationship with the created world', 'God\'s Messengers'].map((g, i) => '<li><b>' + g + '</b>: ' + PASSAGES.filter(p => p.g === g).map(p => p.ref).join(', ') + '</li>').join('') + '</ul>' + acts([]) },
    { k: ['hadith', 'hadiths', 'ahadith'], a: () => '<b>Paper 2 Question 1</b> sets four of these 20 Hadiths and you answer two: the teaching (4 marks) and how Muslims act on it (4 marks). Ask “hadith 1” to “hadith 20”.' + acts([['See all 20', 'syllabus.html#ol-5.1']]) },
    { k: ['thanks', 'thank you', 'shukriya', 'jazakallah', 'jazak'], a: () => 'Wa iyyakum. May Allah make your exam easy!' }
  ];
  /* Sura and passage lookups */
  function passage(q) {
    let m = q.match(/passage\s*(\d{1,2})\b/); if (m) { const p = PASSAGES.find(x => x.n === +m[1]); if (p) return passageCard(p); }
    m = q.match(/sura?h?\s*(\d{1,3})(?:[.: ](\d{1,3}))?/); if (m) { const s = m[1], v = m[2]; const p = PASSAGES.find(x => x.ref.split('.')[0] === s && (!v || x.ref.includes('.' + v) || x.ref.split('.')[1] && +v >= +x.ref.split('.')[1].split('–')[0] && +v <= +(x.ref.split('–')[1] || x.ref.split('.')[1]))); if (p) return passageCard(p); }
    if (/kursi|kursee/.test(q)) return passageCard(PASSAGES[0]);
    const nm = PASSAGES.find(p => { const k = p.sura.toLowerCase().replace(/^al-|\s*\(.*\)/g, '').replace(/[^a-z]/g, ''); return k.length > 3 && q.replace(/[^a-z]/g, '').includes(k); });
    if (nm && /sura|surah|passage|ikhlas|fatiha|duha|kawthar|zalzala|alaq|nas\b/.test(q)) return passageCard(nm);
    return null;
  }
  function hadith(q) { const m = q.match(/hadith\s*(?:no\.?|number)?\s*(\d{1,2})\b/); if (!m) return null; const h = HADITHS.find(x => x.n === +m[1]); return h ? hadithCard(h) : null; }
  /* "when was Badr", "hijra date" */
  const DATE_KEYS = [['badr', 'Badr'], ['uhud', 'Uhud'], ['trench', 'Trench'], ['khandaq', 'Trench'], ['hijra', 'Migration to Madinah'], ['hijrah', 'Migration to Madinah'], ['madinah', 'Migration to Madinah'], ['hudaybiyya', 'Hudaibiya'], ['hudaibiya', 'Hudaibiya'], ['conquest', 'Conquest'], ['makka', 'Conquest'], ['farewell', 'Farewell'], ['yamama', 'Yamama'], ['yarmuk', 'Yarmouk'], ['yarmouk', 'Yarmouk'], ['qadisiyya', 'Qadisiyah'], ['qadisiyah', 'Qadisiyah'], ['siffin', 'Siffin'], ['camel', 'Camel'], ['sorrow', 'Sorrow'], ['abyssinia', 'Abyssinia'], ['boycott', 'Boycott'], ['miraj', 'Miraj'], ['isra', 'Isra'], ['aqaba', 'Aqaba'], ['first revelation', 'First Revelation'], ['birth', 'Birth'], ['born', 'Birth'], ['hijri calendar', 'Hijri calendar'], ['khadija', 'Khadija'], ['death of the prophet', 'demise of the Holy Prophet']];
  function when(q) { if (!/when|date|year|kab/.test(q) && !DATE_KEYS.some(([k]) => q.includes(' ' + k + ' '))) return null; const hit = DATE_KEYS.find(([k]) => q.includes(k)); if (!hit) return null; const rows = DATES.filter(d => d[2].toLowerCase().includes(hit[1].toLowerCase())); if (!rows.length) return null;
    return rows.map(d => '<b>' + d[0] + (d[1] ? ' CE · ' + d[1] : '') + '</b>: ' + esc(d[2])).join('<br>') + '<br><span class="muted">' + esc((OL_TOPICS.find(t => t.n === rows[0][3]) || {}).t || '') + '</span>' + acts([['Open the topic', 'syllabus.html#ol-' + rows[0][3]]]); }
  function define(q) { const m = q.match(/(?:define|definition of|what is an?|what is|what are|meaning of|whats|who are the)\s+([a-z\s'-]{3,40})/); const term = (m ? m[1] : q).trim().replace(/\?$/, '').replace(/\s+/g, ' ').replace(/'/g, '');
    let best = null, bs = 0; for (const d of DEFS) { const k = d[0].toLowerCase().replace(/'/g, ''); let s = 0; if (term === k) s = 100; else if (term.includes(k)) s = k.length + 10; else if (k.includes(term) && term.length > 4) s = term.length; else if (lev(term, k) <= 2 && k.length > 5) s = 6; if (s > bs) { bs = s; best = d; } }
    if (best && bs >= 6 && (m || bs >= 50)) return '<b>' + best[0] + '</b>: ' + best[1] + '.<br><span class="muted">Syllabus topic ' + best[2] + ' · now use it in an answer with an example</span>' + acts([]); return null; }
  const num = (q, re) => { const m = q.match(re); return m ? parseFloat(m[1].replace(/,/g, '')) : null; };
  function calc(raw) { const q = ' ' + raw.toLowerCase().replace(/rs\.?|pkr|\$/g, '') + ' ';
    if (/zaka/.test(q)) { const n = num(q, /nisab\s*[:=]?\s*([\d,.]+)/); const w = num(q, /(?:zakat|zakaat|wealth|savings|have)\s*(?:on|of|for)?\s*[:=]?\s*([\d,.]+)/);
      if (w != null) { if (n != null && w < n) return 'Your wealth of <b>Rs ' + fmt(w) + '</b> is below the nisab of Rs ' + fmt(n) + ', so <b>no zakat is due</b> on it this year.' + acts([]);
        return '<b>Zakat</b> = ' + fmt(w) + ' × 2.5% = <b>Rs ' + fmt(Math.round(w * 0.025)) + '</b>' + (n == null ? '<br><span class="muted">Due only if this is at or above the nisab and has been held for a lunar year. Add “nisab 150000” to check.</span>' : '') + acts([]); } }
    return null; }
  /* ---- answers from Sir's notes (ask-mfm): a bank of thousands of questions written from his four notes
     booklets, matched with spelling correction, and anything new answered from the notes themselves ---- */
  const ASK_URL = 'https://xgrqzlfmnkdosbaahkvn.supabase.co/functions/v1/ask-mfm';
  /* the words of the syllabus: a question that uses one is about Islamiyat, not about classes or fees */
  const STOP = new Set('what when where which while with from that this they them their there have been were about would could should because after before during into your yours does done said says also only just more most many much some such than then very will shall tell explain describe write give define meaning name list main points short long notes question answer paper part marks exam level class classes fees'.split(' '));
  let VOCAB_ = null; const vocab = () => VOCAB_ || (VOCAB_ = (() => { const v = new Set(); const add = t => String(t || '').toLowerCase().replace(/[’']/g, '').split(/[^a-z]+/).forEach(w => { if (w.length >= 3 && !STOP.has(w)) v.add(w); });
    (DEFS || []).forEach(d => add(d[0])); (PASSAGES || []).forEach(p => add(p.sura)); DATE_KEYS.forEach(d => add(d[0]));
    'islam islamic islamiyat allah muslim muslims quranic holy pillar pillars faith belief beliefs worship mercy charity sadaqah ramadan eid hereafter akhirah paradise hell qadr predestination wahy jibril gabriel adam ibrahim abraham musa moses isa jesus nuh noah yusuf sulaiman dawud ismail hajar mary maryam ummah khutbah sermon farewell boycott hamza hudaybiyah banu hashim abu talib zaid ali hasan khalid ubaidah talha zubair saad abdur rahman zayd thabit ubay masud scribes wives mothers daughters zainab ruqayya kulthum hafsa sawda halima aminah abdul muttalib ruler rulers kingdom pledge pledges conquest expedition apostasy false prophets compiled compile standardised mushaf quran hadith hadiths sunnah prophet companion companions caliph caliphs caliphate battle treaty migration hijrah prayer salat namaz fasting roza zakat hajj umrah tawhid shirk angels prophets judgement jihad shahadah wudu ghusl tayammum azan friday masjid janazah ijma qiyas surah sura passage passages ayat revelation compilation makkah madinah badr uhud trench khandaq hudaibiya khyber tabuk hunain taif abyssinia aqaba miraj isra abubakr umar uthman usman khadija aisha fatima hamza khalid bilal hassan hussain ansar muhajirin quraish quraysh yamama qadisiyah yarmouk siffin camel kharijites'.split(' ').forEach(w => v.add(w));
    return v; })());
  const topical = q => { const V = vocab(); return q.trim().split(' ').some(w => w.length >= 3 && (V.has(w) || (w.length >= 5 && [...V].some(k => Math.abs(k.length - w.length) <= 1 && k[0] === w[0] && lev(k, w) <= 1)))); };
  const md = s => { const lines = esc(String(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n+/); let html = '', ul = false;
    lines.forEach(l => { const li = l.match(/^\s*[-•]\s+(.*)/); if (li) { if (!ul) { html += '<ul>'; ul = true; } html += '<li>' + li[1] + '</li>'; } else { if (ul) { html += '</ul>'; ul = false; } if (l.trim()) html += '<p>' + l + '</p>'; } });
    return html + (ul ? '</ul>' : ''); };
  const srcLine = t => t ? '<span class="bot-src"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/></svg>From Sir’s notes · ' + esc(String(t).replace(/^Section\s*/, '').replace(/\s*·\s*(Write|Give|Describe|Explain|Outline|Narrate)\b.*$/, '')) + '</span>' : '';
  const notFound = raw => 'That one isn’t in Sir’s notes yet. Ask Sir Fazil directly; your question is already filled in.' + acts([contactBtn('Ask Sir Fazil', 'Assalam o Alaikum Sir, I have an Islamiyat question: ' + raw)]);
  function fromNotes(raw, q, best) {
    const local = () => { try { return when(q) || define(q) || (best ? best.a(q) : null); } catch (e) { return null; } };
    const ctl = window.AbortController ? new AbortController() : null; const to = setTimeout(() => ctl && ctl.abort(), 25000);
    return fetch(ASK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: String(raw).slice(0, 700) }), signal: ctl ? ctl.signal : undefined })
      .then(r => r.json()).then(j => {
        clearTimeout(to);
        if (j && j.answer) return md(j.answer) + srcLine(j.topic);
        const l = local(); if (l) return l;
        if (j && j.busy) return 'Lots of students are asking right now. Try again in a little while, or ask Sir Fazil directly.' + acts([contactBtn('Ask Sir Fazil', 'Assalam o Alaikum Sir, I have an Islamiyat question: ' + raw)]);
        return notFound(raw);
      }).catch(() => { clearTimeout(to); return local() || notFound(raw); });
  }
  RA.botAnswer = function (raw) {
    try {
      const q = norm(raw); const l = lvlFrom(q); if (l && l !== ctx.lvl && !/i'?m in|doing|studying/.test(q)) { ctx.lvl = l; save(); }
      const c = calc(raw); if (c) return c;
      const p = passage(q); if (p) return p;
      const h = hadith(q); if (h) return h;
      let best = null, bs = 0; for (const it of INT) { const s = has(q, it.k); if (s > bs) { bs = s; best = it; } }
      /* fees, timings, campuses, enrolment, past papers and the like are answered here straight away */
      if (best && !topical(q)) return best.a(q);
      if (q.trim().split(' ').length <= 1 && best) return best.a(q);
      /* "define ijma", "when was Badr": the site already knows these, so they answer at once */
      if (/^\s*(define|definition of|meaning of)\b/.test(q)) { const d = define(q); if (d) return d; }
      if (/^\s*(when (was|is|did)|date of)\b/.test(q) && q.trim().split(' ').length <= 6) { const w = when(q); if (w) return w; }
      return fromNotes(raw, q, best);
    } catch (e) { return notFound(raw); }
  };
  RA.botChips = function () { const c = ctx.lvl ? PCODE[ctx.lvl] : null; return c ? ['Define ijma', 'Passage 14', 'Hadith 16', c + ' past papers', 'How do I answer part (b)?'] : ['Define tawhid', 'When was Badr?', 'Sura 112', 'Command words', '2058 vs 0493', 'Fees', 'Notes']; };
})();
})();

/* ---------------------------------------------------------------- BIZ facade
   The page tools were written against a BIZ object; this maps it onto RA so they run unchanged. */
(function () {
  const RA = window.RA, D = RA.DATA, C = RA.C, S = RA.Snd;
  ['step', 'swap', 'plop'].forEach(k => { if (!S[k]) S[k] = () => S.soft(); });
  if (!S.type) S.type = () => S.tick();
  const B = window.BIZ = Object.assign({}, D, {
    $: RA.$, $$: RA.$$, store: RA.store, esc: RA.esc, RM: RA.RM, FINE: RA.FINE,
    wa: t => C.waUrl(t), WA_DISPLAY: C.phoneDisplay, IG: C.instagram,
    Snd: S, toast: (m, ms) => RA.toast(m, ms), modal: h => RA.modal(h), closeModal: () => RA.closeModal(),
    fmt: RA.BIZ.fmt,
    money: n => 'Rs ' + Number(n).toLocaleString('en-PK'),
    pulse: () => { try { RA.BG && RA.BG.pulse && RA.BG.pulse(); } catch (e) { } },
    ready: fn => RA.page(fn), lock: v => RA.lock(v), go: t => RA.go(t)
  });
  Object.defineProperty(B, 'bot', { get: () => RA.bot });
  Object.defineProperty(B, 'cart', { get: () => RA.cart });
  Object.defineProperty(B, 'lenis', { get: () => RA.lenis });
})();

/* =========================================================================
   MFM upgrades on top of the engine: motion buttons, the "More" menu,
   the installable app, reviews from config. Runs after RA.boot.
   ========================================================================= */
(function () {
'use strict';
const RA = window.RA, C = RA.C || {}, $ = RA.$, $$ = RA.$$, esc = RA.esc;

/* ---------- motion buttons: rolling label, arrow that slides through, colour flood ---------- */
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const SKIP = '.btn-xs,[data-plain],.chip,.mrow .btn,.nxb .btn,.wi-btns .btn';
function enhanceBtn(b) {
  if (!b || !b.matches || !b.matches('.btn') || b.matches(SKIP)) return;
  if (b.classList.contains('btn-x') && b.querySelector(':scope > .btn-l')) return;
  [...b.querySelectorAll(':scope > .btn-sheen, :scope > .rip')].forEach(x => x.remove());
  if (b.querySelector(':scope > :not(svg)') && !b.classList.contains('btn-x')) return; /* buttons that hold a badge or other markup stay as they are */
  const svg = b.querySelector(':scope > svg.ic') || b.querySelector(':scope > svg'), label = b.textContent.trim().replace(/\s+/g, ' ');
  if (!label) return;
  const icon = svg ? svg.outerHTML.replace(/class="[^"]*"/, '') : ARROW, e = esc(label);
  b.innerHTML = '<span class="btn-l"><span>' + e + '</span><span aria-hidden="true">' + e + '</span></span><span class="btn-fill" aria-hidden="true"></span><span class="btn-i" aria-hidden="true">' + icon + icon + '</span>';
  b.classList.add('btn-x');
}
RA.enhanceBtns = scope => $$('.btn', scope || document).forEach(enhanceBtn);
function start() {
  RA.enhanceBtns();
  /* new buttons (lists, modals, the bot) and buttons whose text a script just changed */
  new MutationObserver(ms => ms.forEach(m => {
    if (m.target.nodeType === 1 && m.target.classList && m.target.classList.contains('btn-x') && !m.target.querySelector(':scope > .btn-l')) enhanceBtn(m.target);
    m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches('.btn')) enhanceBtn(n); if (n.querySelectorAll) n.querySelectorAll('.btn').forEach(enhanceBtn); });
  })).observe(document.body, { childList: true, subtree: true });
}

/* ---------- "More" in the nav ---------- */
function more() {
  const w = $('.nav-more'); if (!w) return;
  const b = $('button', w), p = $('.nav-drop', w);
  const set = v => { w.classList.toggle('open', v); b.setAttribute('aria-expanded', String(v)); };
  b.addEventListener('click', e => { e.stopPropagation(); set(!w.classList.contains('open')); });
  document.addEventListener('click', e => { if (!w.contains(e.target)) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  p.addEventListener('focusout', e => { if (!w.contains(e.relatedTarget)) set(false); });
}

/* ---------- installable app: Android / desktop prompt, iPhone instructions ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
RA.installApp = function () {
  if (standalone()) { RA.toast('The app is already installed on this device'); return; }
  if (deferred) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; hideCard(); }); return; }
  RA.modal('<span class="lbl">Get the app</span><h2 id="mTitle" style="font-size:clamp(26px,3.2vw,34px);margin:8px 48px 12px 0">Sir Fazil’s Islamiyat app</h2>'
    + (ios() ? '<ol class="sub-list"><li><span>1</span>Open this site in Safari.</li><li><span>2</span>Tap the Share button at the bottom of the screen.</li><li><span>3</span>Choose “Add to Home Screen”, then “Add”.</li></ol>'
      : '<ol class="sub-list"><li><span>1</span>Open this site in Chrome or Edge, on your phone or laptop.</li><li><span>2</span>Open the browser menu (⋮).</li><li><span>3</span>Choose “Install app” or “Add to Home screen”.</li></ol>')
    + '<p class="small muted" style="margin-top:14px">The app opens full screen, works on Android, iPhone and desktop, and keeps the pages you have opened for when the internet drops.</p>');
};
function hideCard() { const c = $('#appCard'); if (c) c.classList.remove('show'); }
function appCard() {
  $$('[data-install]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); RA.installApp(); }));
  if (standalone()) return;
  let until = 0; try { until = +localStorage.getItem('mfm-app-later') || 0; } catch (e) { }
  if (Date.now() < until) return;
  const card = document.createElement('div'); card.className = 'app-card'; card.id = 'appCard'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Get the app');
  card.innerHTML = '<span class="seal" aria-hidden="true"><b>MFM</b></span><div><b>Get the app</b><small>On your home screen</small></div><button class="btn btn-sm btn-pri" type="button" id="appYes">Install</button><button class="xbtn" type="button" id="appNo" aria-label="Not now">×</button>';
  document.body.appendChild(card);
  $('#appYes').addEventListener('click', () => RA.installApp());
  $('#appNo').addEventListener('click', () => { hideCard(); try { localStorage.setItem('mfm-app-later', String(Date.now() + 7 * 864e5)); } catch (e) { } });
  /* only after the visitor has looked around */
  let shown = false; const go = () => { if (shown) return; shown = true; card.classList.add('show'); };
  setTimeout(() => { if (scrollY > innerHeight * 1.2) go(); else addEventListener('scroll', function f() { if (scrollY > innerHeight * 1.2) { go(); removeEventListener('scroll', f); } }, { passive: true }); }, 20000);
}
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));

/* ---------- reviews from config (nothing invented: an empty list hides the section) ---------- */
RA.reviewCard = r => '<figure class="rv-card card"><blockquote>“' + esc(r.text) + '”</blockquote><figcaption><b>' + esc(r.name) + '</b>' + (r.meta ? '<small>' + esc(r.meta) + '</small>' : '') + '</figcaption></figure>';
function reviews() {
  const R = (C.REVIEWS || []).filter(r => r && r.text);
  $$('[data-reviews]').forEach(sec => {
    const host = $('[data-reviews-list]', sec), n = +sec.dataset.reviews || 5;
    if (!R.length) { if (sec.dataset.empty !== 'keep') sec.hidden = true; return; }
    if (host) host.innerHTML = R.slice(0, n).map(RA.reviewCard).join('');
  });
}

/* ---------- sign-in (front end only until the backend is connected) ----------
   Any ID in the right shape opens a preview session on this device. The backend
   will replace check() with a real call; nothing else needs to change. */
const KEY = 'mfm-session';
RA.auth = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
  set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) { } },
  out() { RA.auth.set(null); },
  check(id, pw) { id = String(id || '').trim().toUpperCase(); if (!/^MFM-?\d{3,6}$/.test(id)) return 'Enter your student ID, like MFM-1024.'; if (String(pw || '').length < 4) return 'Enter your password.'; return null; }
};
RA.signIn = function (done) {
  RA.modal('<span class="lbl">Student portal</span><h2 id="mTitle" style="font-size:clamp(26px,3.2vw,34px);margin:8px 48px 14px 0">Student sign in</h2>'
    + '<form class="stack si-form" id="siForm" novalidate><div class="field"><label for="siId">Student ID</label><input id="siId" placeholder="MFM-1024" autocomplete="username" autocapitalize="characters" spellcheck="false"></div>'
    + '<div class="field"><label for="siPw">Password</label><input id="siPw" type="password" autocomplete="current-password"></div><p class="ferr" id="siErr" role="alert"></p>'
    + '<button class="btn btn-pri btn-block" type="submit">Sign in</button><p class="small muted">Your ID and password come from Sir Fazil’s team when you register. <a href="index.html#register">Get a login</a></p></form>');
  setTimeout(() => { const i = $('#siId'); if (i) i.focus(); }, 80);
  $('#siForm').addEventListener('submit', e => { e.preventDefault(); const id = $('#siId').value, bad = RA.auth.check(id, $('#siPw').value);
    if (bad) { $('#siErr').textContent = bad; RA.Snd && RA.Snd.err(); return; }
    const v = { id: id.trim().toUpperCase().replace(/^MFM-?/, 'MFM-'), name: 'Student', since: Date.now() }; RA.auth.set(v); RA.closeModal(); RA.Snd && RA.Snd.chime(); RA.toast('Signed in as ' + v.id); if (done) done(v); });
};


/* ---------- theme + sound dock, bottom-left (the same switch as the Xahid campus) ----------
   White is the default. The new theme opens as a circle from the switch where the browser can do it. */
function tdock() {
  const root = document.documentElement, Snd = RA.Snd;
  const d = document.createElement('div');
  d.className = 'tdock'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Theme and sound');
  d.innerHTML = '<button type="button" class="tpill" role="switch" aria-checked="false" aria-label="Green theme"><span class="tpill-lab tpill-l">White<br>theme</span><span class="tpill-lab tpill-d">Green<br>theme</span><span class="tpill-k" aria-hidden="true"><i></i></span></button>'
    + '<button type="button" class="tsnd" aria-pressed="false" aria-label="Sound"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z" fill="currentColor" fill-opacity=".18"/><path class="wv" d="M15.4 9.6a3.4 3.4 0 0 1 0 4.8"/><path class="wv" d="M17.9 7.1a6.9 6.9 0 0 1 0 9.8"/><path class="slash" d="M4 20 20 4"/></svg></button>';
  document.body.appendChild(d);
  /* phones: the same switch, small, inside the bottom quick bar */
  const mb = $('.mbar');
  if (mb) { const m = document.createElement('button'); m.type = 'button'; m.className = 'tpill tmini'; m.setAttribute('role', 'switch'); m.innerHTML = '<span class="tpill-k" aria-hidden="true"><i></i></span>'; const sr = $('[data-cmdk]', mb); mb.insertBefore(m, sr || null); }
  const pills = $$('.tpill'), pill = $('.tpill', d), snd = $('.tsnd', d);
  const sync = () => {
    const g = root.dataset.theme === 'dark';
    pills.forEach(p => { p.setAttribute('aria-checked', String(g)); p.setAttribute('aria-label', g ? 'Switch to the White theme' : 'Switch to the Green theme'); });
    if (Snd) { snd.setAttribute('aria-pressed', String(!!Snd.on)); snd.setAttribute('aria-label', Snd.on ? 'Sound on' : 'Sound off'); }
  };
  pills.forEach(pill => pill.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { RA.theme(t); sync(); };
    if (!document.startViewTransition || RA.RM) return apply();
    const r = $('.tpill-k', pill).getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }));
  snd.addEventListener('click', () => { if (!Snd) return; Snd.set(!Snd.on); sync(); if (Snd.on && Snd.tick) Snd.tick(); });
  /* the navbar's theme button runs the same switch, with the reveal starting from the button itself */
  $$('.nav-theme').forEach(b => b.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; const apply = () => { RA.theme(t); sync(); }; if (!document.startViewTransition || RA.RM) return apply(); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)); const vt = document.startViewTransition(apply); vt.ready.then(() => root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); }));
  sync();
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('in')));
  /* phones: steps aside while you scroll down, back on the way up; drops to the bottom when the quick bar hides */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, dy = y - lastY; if (Math.abs(dy) < 6) return;
    if (innerWidth <= 760) d.classList.toggle('away', dy > 0 && y > 220);
    lastY = y;
  }, { passive: true });
  document.addEventListener('focusin', e => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) d.classList.add('away'); });
}

/* ---------- logo: set C.logo in config.js and it replaces the MF monogram everywhere ---------- */
function logo() {
  const C = window.RA_CONFIG || {};
  if (!C.logo) return;
  $$('.seal').forEach(s => { s.classList.add('has-logo'); s.innerHTML = '<img src="' + C.logo + '" alt="" decoding="async">'; });
}

function boot() { start(); more(); $$('[data-install]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); RA.installApp(); })); reviews(); logo(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
