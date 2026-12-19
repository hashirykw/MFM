# MFM reviews · typed out from WhatsApp / Instagram messages students and parents sent Sir Fazil.
# Spelling lightly tidied only. Names as first name + last initial. Never phone numbers, result slips or screenshots.
# Fields: id, name, meta, grade ("A*" / "A" / "B" / ""), year (2025/2026/2024), tags, head (headline, their words), text, feat (featured wheel), short (goes in the results-day roll)
# tags: crash (workshop / crash course / guess paper), notes, online, parent, change (a real jump)
R = []
def add(id, name, meta, grade, year, tags, text, head="", feat=False, short=False):
    R.append(dict(id=id, name=name, meta=meta, grade=grade, year=year, tags=tags, head=head, text=text, feat=feat, short=short))

# ---------------- featured: reviews that show the change ----------------
add("saud", "Saud", "Maniya's · June 2026", "A", 2026, ["change"],
    "I scored a C or D in Islamiyat last year, but after studying with you the progress was clear and visible. Just because of Allah's help and your hard work, my result changed from C/D to A. Thank you, Sir.",
    head="My result changed from a C or D to an A.", feat=True)
add("komal", "Komal", "SWK Johar · June 2025", "A", 2025, ["change"],
    "You're the only teacher who was able to get Islamiyat through my head. Today was very surprising for me: I went from a C in my mocks to, Alhamdulillah, an A in CIE. I'm really grateful, and I wanted to say thank you for all your hard work.",
    head="I went from a C in my mocks to an A in CIE.", feat=True)
add("ali-i", "Ali I.", "Karachi Public School · live online classes · June 2026", "B", 2026, ["change", "online"],
    "I got a B in Islamiyat because of you. I studied from your last 4–5 online streams. Before that my preparation was only 30%, but because of you I got a good grade. Thank you so much.",
    head="Before your streams, my preparation was only 30%.", feat=True)
add("nashra", "Nashra O.", "SWK Johar · crash course · June 2025", "A", 2025, ["change", "crash"],
    "I joined your crash course, and at that time I thought I wouldn't be able to score a good grade. But today I got an A in Islamiyat and I am so happy. This was all because of you. Thank you, Sir.",
    head="I thought I wouldn't be able to score a good grade.", feat=True)
add("notes-only", "", "Studied from the notes only · June 2026", "A", 2026, ["change", "notes"],
    "I just wanted to thank you because I studied entirely from your notes and ended up scoring an A in Islamiyat! I didn't even take any of your classes, but your notes helped me so much and made my preparation a lot easier. I'm genuinely really grateful. Thank you so much, Sir!",
    head="I didn't take any of your classes. Your notes got me an A.", feat=True)
add("laiba", "Laiba K.", "SWK North · June 2025", "A*", 2025, ["change"],
    "Sir, I got an A* in Islamiyat! It is all thanks to you. You made me fall in love with the subject. I did not only learn Islamiyat from you, I practised it.",
    head="I did not only learn Islamiyat from you, I practised it.", feat=True)
add("aamna", "Aamna D.", "SWK North · June 2026", "A*", 2026, ["change"],
    "A* aaya hai! Thank you so much for the amazing lessons, I am very grateful. You were an amazing teacher who helped me through every step and guided me when I got low marks. Thank you so much, Sir Fazil. It was an amazing experience studying from you.",
    head="You guided me when I got low marks.", feat=True)
add("areeba", "Areeba S.", "Burraq · June 2026", "A*", 2026, ["change"],
    "I am the only girl in my class who got an A*. Nobody else got an A*, only me. Thank you, Sir, it's all because of you.",
    head="I'm the only girl in my class who got an A*.", feat=True)
add("javeria", "Javeria F.", "Askari Bahadurabad · June 2025", "A", 2025, [],
    "I would like to sincerely thank you for your guidance and support in Islamiyat. Your way of teaching, your patience, and the knowledge you shared with us made a huge difference in my learning. By the grace of Allah and your efforts, I was able to achieve an A in my CAIE exam. This achievement would not have been possible without your continuous encouragement and hard work. I am truly grateful for everything you have taught me, not just for the exam, but also for life. JazakAllahu Khair.",
    head="Not just for the exam, but also for life.", feat=True)
add("abeera", "Abeera K.", "Credo · workshops · June 2026", "A*", 2026, ["crash"],
    "This is Abeera Khan. I was your student at Credo, you taught me Islamiyat P1, and I also took your workshops. It is by your efforts that I received an A* in my Islamiyat paper, MashaAllah. Thank you so much for everything, whether that means the fun lectures or the valuable life advice you gave. Thank you for everything.",
    head="The fun lectures, and the valuable life advice.", feat=True)

# ---------------- full reviews ----------------
add("rumaisa-s", "Rumaisa S.", "Online · June 2026", "A*", 2026, ["online"],
    "I truly aced my Islamiyat papers. … You are one of the most respected teachers of my life.",
    head="One of the most respected teachers of my life.")
add("yaman", "Yaman A.", "Maniya's evening batch · June 2026", "A", 2026, ["crash", "notes"],
    "Alhamdulillah, I got an A in Islamiyat. Just because of you and your hard work, your way of teaching, your notes. Your grand workshop was really helpful and worth it.",
    head="Your grand workshop was really helpful and worth it.")
add("nameen", "Nameen", "Maniya's · June 2026", "A*", 2026, [],
    "I'm so glad that I got the chance of being taught by you, and I am satisfied with my result. Alhamdulillah, I got an A* in Islamiyat and really wanted to thank you. You are an amazing, outstanding teacher.",
    head="You are an amazing, outstanding teacher.")
add("mishaal", "Mishaal S.", "SWK Gulshan · June 2026", "A*", 2026, [],
    "Sir, you are the main reason for my A* in Islamiyat. I can't explain in words how much I look up to you as an exceptional teacher and guide. Allah kare aap ke aane wale har batch ke students ka acha result aaye, as you deserve it.",
    head="You are the main reason for my A*.")
add("maryam-k", "Maryam K.", "SWK North · June 2026", "A", 2026, ["notes", "crash"],
    "Thank you so much for your exceptional efforts throughout the session. Your hard work, whether in the form of notes, lectures or workshops, truly paid off: I secured an A grade in Islamiyat, Alhamdulillah. You are truly the best mentor I have ever come across, and I always wanted to study Islamiyat from you. JazakAllah.",
    head="The best mentor I have ever come across.")
add("manahil-z", "Manahil Z.", "Online · June 2026", "A", 2026, ["online"],
    "I got an A in Islamiyat and I'm really thankful to you, because I wouldn't have been here without your help and your wonderful teaching skills. Thank you so much for your support. Even though it was online, you played a big role in such great grades in my Islamiyat CAIE.",
    head="Even though it was online, you played a big role.")
add("ahzam", "Muhammad Ahzam K.", "SWK Johar · June 2026", "A", 2026, [],
    "Got an A in Islamiyat, Alhamdulillah. I was expecting an A* though, but A it is. Sir, that's only because of you. One of the best teachers I have learnt from. I recommend you on all social media platforms, so that everyone can get good grades in Islamiyat. JazakAllah, Sir.",
    head="One of the best teachers I have learnt from.")
add("fauzan-p", "Parent of Muhammad F.", "Askari Bahadurabad · June 2026", "A", 2026, ["parent"],
    "Tawhid ki headings ne aur aap ke answer pattern ne really help kiya. Warna 9th mein samajh nahi aa raha tha ke kaise karein ge. … Alhamdulillah, Sir, my son Muhammad got an A in Islamiyat. He was at Askari Bahadurabad.",
    head="Your headings and answer pattern really helped.")
add("injeela", "Injeela K.", "Credo · June 2026", "A", 2026, ["notes"],
    "All thanks to you and to your notes. They helped me a lot. I just studied Islamiyat from them, even P2. All thanks to you.",
    head="I studied Islamiyat only from your notes, even P2.")
add("alqama", "Alqama S.", "Credo · June 2026", "A*", 2026, ["notes"],
    "Alhamdulillah, got an A* in Islamiyat. Thank you for your cooperation and support throughout the session, especially those magic notes. Thank you so much!",
    head="Especially those magic notes.")
add("eman-k", "Eman K.", "Credo · June 2026", "A", 2026, ["crash"],
    "Sir, thank you, because of you I got an A. Your last-minute workshop saved the exams, and your guess papers too.",
    head="Your last-minute workshop saved the exams.")
add("sehel", "Muhammad Sehel K.", "Online · June 2026", "A", 2026, ["online", "notes"],
    "I wanted to thank you a lot for all the efforts you made for us. I wouldn't have easily gotten an A without your help, although I expected an A star. Thanks to you and your notes.",
    head="I wouldn't have easily gotten an A without your help.")
add("umamah", "Umamah A.", "Online · June 2026", "A*", 2026, ["online"],
    "Sir, I got an A* in Islamiyat. Thank you for your time, guidance and the effort you put into teaching us.")
add("muhammad-u", "Muhammad U.", "Credo · June 2026", "A", 2026, [],
    "Alhamdulillah, I got an A, and thank you for making every little concept clear and supporting me.",
    head="You made every little concept clear.")
add("hassan-m", "Hassan M.", "Burraq · June 2026", "A", 2026, [],
    "Alhamdulillah, Sir, I got an A in Islamiyat. Thank you, Sir, for believing in us and working so hard on us.",
    head="Thank you for believing in us.")
add("huzaifa-m", "M. Huzaifa", "SWK North · June 2026", "A*", 2026, [],
    "Sir, Alhamdulillah I got an A* in Islamiyat. It wouldn't have been possible without your guidance and support. Thank you so much, Sir.")
add("mahad", "Mahad K.", "Maniya's · June 2026", "A", 2026, [],
    "Alhamdulillah, the result is according to my expectations. Thank you for guiding me throughout the session. And you will, InshaAllah, always be in my prayers.")
add("khushbakht", "Khushbakht E.", "Maniya's morning batch · June 2026", "A*", 2026, [],
    "Alhamdulillah, Sir, got an A* in your subject. Really lucky to be your student.",
    head="Really lucky to be your student.")
add("ahmed-k", "Ahmed K.", "June 2026", "A*", 2026, ["notes"],
    "Thanks for your support and duas. May Allah give you much more. Because of your notes and teaching, I got an A* in Islamiyat. Thank you so much, Sir Fazil. Thank you for being my teacher and guide.")
add("amna-t", "Amna T.", "June 2026", "A", 2026, [],
    "I got an A in Islamiyat, all thanks to you. Thank you so much for your guidance and fabulous teaching.")
add("zaryab", "Zaryab H.", "Workshop · June 2026", "A*", 2026, ["crash"],
    "Mustard (A*) ho gaya! Thank you! Your workshop was really helpful.")
add("muhammad-fec-p", "Parent of Muhammad", "FEC · June 2026", "A*", 2026, ["parent"],
    "Muhammad got an A* in Islamiyat. JazakAllah for teaching him.")
add("danika", "Danika F.", "SWK Gulshan · June 2026", "A*", 2026, [],
    "Sir, Islamiyat mein A* aaya hai. Thank you so much for your efforts.")

add("yasa", "Yasa K.", "SWK Gulshan · June 2025", "A*", 2025, [],
    "Alhamdulillah, I got an A* due to your efforts on us. We are very proud to have a teacher like you. In my life I'll always recommend students to study from Sir Fazil. Once again, Sir, thanks a lot.",
    head="We are very proud to have a teacher like you.")
add("zainab-s", "Zainab S.", "June 2025", "A*", 2025, [],
    "Alhamdulillah, I got an A* in Islamiyat. Thank you so much for your help and guidance. I will always miss your energetic classes.",
    head="I will always miss your energetic classes.")
add("zara-h", "Zara H.", "SWK Gulshan · June 2025", "A*", 2025, ["notes"],
    "Main ne aap se Islamiyat parhi thi, and Alhamdulillah, Sir, mera A* aaya hai. From your lectures to your notes, everything had a huge role in my A*. Thank you for everything. Always grateful!")
add("sunain", "Sunain", "FEC · June 2025", "A*", 2025, ["notes"],
    "Sir, I got an A*, Alhamdulillah. Studied from your notes, no tuitions. Thank you, Sir. It wouldn't have been possible without your guidance.",
    head="Studied from your notes. No tuitions.")
add("workshop-25", "", "Workshop · June 2025", "A", 2025, ["crash"],
    "Sir, I got an A in Islamiyat just because of you. I was so unsure, but your workshop and your help… bohat shukriya.")
add("tehreem", "Tehreem K.", "SWK Gulshan · June 2025", "A*", 2025, ["crash"],
    "The paper was so easy I had a hard time deciding which question to do. And the last-minute topics were extremely accurate. … Sir, I got an A* in Islamiyat.",
    head="The last-minute topics were extremely accurate.")
add("syed-h", "Syed H.", "June 2025", "A*", 2025, ["crash"],
    "Aap ka guess paper lag gaya, Sir, thank you so much. … Alhamdulillah, secured an A* in Islamiyat. Thanks to you, Sir. Due to your hard work and your prayers I secured an A*. Thank you so much, Sir.")
add("aymen", "Aymen", "FEC · June 2025", "A", 2025, ["crash"],
    "Sir, the paper was amazing and very easy. It was mostly the expected topics from your paper. … Thank you so much for teaching us. You're an amazing teacher. Alhamdulillah, scored an A in Islamiyat.")
add("zohaib", "Zohaib", "SWK Johar · June 2025", "A*", 2025, [],
    "I studied with you at SWK Johar. I got an A* in Islamiyat due to your efforts. Thank you for teaching so well.")
add("abdullah-z", "Abdullah Z.", "Askari Bahadurabad · June 2025", "", 2025, [],
    "Alhamdulillah. Sir, it would not have been possible without your efforts. JazakAllah. It was a pleasure studying with you.")
add("sudais", "M. Sudais J.", "Maniya's · June 2025", "", 2025, [],
    "JazakAllah khair. Ye sab Allah ka fazl hai aur aap ki mehnat ka nateeja. Saari credit aap ko jaata hai, Allah aap ko is ka ajar de.")
add("aira", "Aira K.", "Askari Bahadurabad · June 2025", "A*", 2025, [],
    "Alhamdulillah, all thanks to your hard work and dedication, got an A* in Islamiyat. Couldn't have asked for a better teacher.",
    head="Couldn't have asked for a better teacher.")
add("ayaan-r", "Ayaan R.", "SWK Johar · June 2025", "A", 2025, [],
    "I took your classes at the SWK Johar branch, and I'm happy to say that I've secured an A grade with your help. I couldn't be more grateful, Sir. Thank you so much for teaching me and helping me when I needed it.")
add("raiq", "Raiq R.", "WSS · June 2025", "", 2025, [],
    "Alhamdulillah, I got an amazing result thanks to your efforts and teaching skills. You have been the best mentor throughout the session. May Allah bless you in this world and the hereafter!",
    head="The best mentor throughout the session.")
add("usman-h", "Usman H.", "Credo · June 2025", "A*", 2025, ["crash"],
    "Sir, Alhamdulillah, the paper was very easy and 90 percent of your guess paper worked. … I got an A* in Islamiyat!",
    head="90 percent of your guess paper worked.")
add("hamza-n", "Hamza N.", "Credo · June 2025", "A*", 2025, ["crash"],
    "JazakAllah for your advice and your practice papers. They helped a lot, and we could solve the paper more easily. … JazakAllah, Sir, for your help and support, which helped me, Alhamdulillah, get an A*.")
add("shahzaib", "Shahzaib", "June 2025", "A", 2025, [],
    "Your energy is just beyond my imagination. Thank you for guiding me throughout the year. It was an amazing experience with you, better than how my cousins had described it. … I have received an A in my Islamiyat paper, all because of your efforts. Thank you so much for your endless efforts for us.",
    head="Your energy is just beyond my imagination.")
add("ayyan-k", "Ayyan K.", "June 2025", "A", 2025, ["crash"],
    "I give all the credit to you and the hard work you put in. You are one of my favourite teachers, and the one who helped me the most. Your workshops, teaching style and lectures were the most helpful.")
add("nabi", "Nabi", "SWK Johar · June 2025", "A*", 2025, ["notes"],
    "I studied the whole year with you, and I used only your provided materials. The result is here. With your magical notes anyone can ace this subject. The notes were so organised that I felt good while preparing.",
    head="With your magical notes, anyone can ace this subject.")
add("muhammad-w", "Muhammad W.", "June 2025", "A*", 2025, [],
    "I am truly grateful for your guidance, support and efforts throughout. Your teaching made a big difference. JazakAllahu Khair.")
add("mahrukh", "Mahrukh B.", "The Academy · June 2025", "A*", 2025, [],
    "I got an A* in Islamiyat, and that only happened because of your guidance, dedication and support. I'm truly thankful for the time and effort you put into every lesson.")
add("nemat", "Nemat N.", "June 2025", "A", 2025, ["notes"],
    "I owe a significant part of this success to your efforts and exceptional notes. Your teaching has made a remarkable difference, and for the first time, I feel truly proud to have been your student.",
    head="For the first time, I feel truly proud.")
add("rijja", "Rijja K.", "SWK Gulshan · June 2025", "A*", 2025, [],
    "Thank you, Sir, for all your guidance and teaching throughout. I got an A* in Islamiyat and Urdu, and an A in Pakistan Studies.")
add("askari-25", "Muhammad", "Askari Bahadurabad · June 2025", "A*", 2025, ["crash"],
    "Today's paper was 80% according to your guess paper. It was very easy and I knew all the questions. … By the grace of Allah and your hard work, I got an A* in Islamiyat.")
add("hyder", "Hyder Ali N.", "June 2025", "A*", 2025, ["crash"],
    "Aap ke guess paper ne bohat madad ki. … A* aa gaya aap ki wajah se, bohat shukriya.")
add("eshal", "Eshal Z.", "The Academy · June 2025", "", 2025, [],
    "I'm so thankful for your mentorship, Sir. These results wouldn't have been possible without you.")
add("ali-j", "Ali J.", "The Academy · June 2025", "A", 2025, [],
    "Shukriya, Sir, aap ne itni mehnat ki hum par. Allah aap ko aur kamyab kare.")
add("umer-m", "Umer M.", "SWK Gulshan · June 2025", "A*", 2025, [],
    "Sir, thank you very much. Aap ne bohat acha parhaya.")
add("m-ayaan", "M. Ayaan", "June 2025", "A*", 2025, [],
    "Alhamdulillah, got an A* in Islamiyat. Thank you, Sir! Appreciate your efforts.")
add("dawud-p", "Parent of Dawud M.", "SWK Gulshan · June 2025", "A*", 2025, ["parent"],
    "Dawud got an A*, Alhamdulillah. Thanks, Sir.")
add("fazil-p", "Parent of Fazil", "Crash course · June 2025", "A*", 2025, ["parent", "crash"],
    "Fazil took your Islamiyat crash course this January, and Alhamdulillah he got an A* in Islamiyat.")
add("workshop-a", "", "Workshop · June 2025", "A*", 2025, ["crash"],
    "I attended your workshop and scored an A* in Islamiyat, Alhamdulillah.")
add("sakina", "Sakina R.", "SWK Gulshan · 2024", "", 2024, [],
    "A phenomenal teacher, mentor and a father figure to me. You've left a lasting impact on me, and definitely on others.",
    head="A mentor and a father figure to me.")

# ---------------- results day roll (short messages) ----------------
S = lambda id, name, meta, grade, year, text, tags=[]: add(id, name, meta, grade, year, tags, text, short=True)
# 2026
S("wania", "Syeda Wania R.", "SWK North", "A*", 2026, "Secured an A* in Islamiyat.")
S("saalim", "Muhammad S.", "", "A*", 2026, "I got an A* in Islamiyat.")
S("rabia", "Rabia A.", "", "A", 2026, "JazakAllah, you taught great.")
S("kinza", "Kinza R.", "Credo", "A", 2026, "Thanks to you, Sir.")
S("amna-a", "Syeda Amna A.", "", "A", 2026, "All possible due to your teaching.")
S("huzaifa-a", "Huzaifa A.", "Credo", "A*", 2026, "Secured an A* in Islamiyat.")
S("manahil-s", "Manahil S.", "SWK Johar", "A*", 2026, "I got an A* in Islamiyat.")
S("arshmah", "Arshmah A.", "FEC", "A", 2026, "Alhamdulillah, I got an A in Islamiyat.")
S("zaid", "Zaid A.", "Askari Bahadurabad", "A", 2026, "Got an A in Islamiyat.")
S("wajahat", "Wajahat A.", "The Academy", "A*", 2026, "I have gotten an A*.")
S("azhaan", "Azhaan", "The Academy", "A*", 2026, "All because of you.")
S("eruj", "Eruj S.", "Credo", "A*", 2026, "Got straight A*s, Alhamdulillah.")
S("mohsin", "Mohsin", "SWK North", "A*", 2026, "A* in Islamiyat.")
S("daniyal", "Daniyal T.", "Credo", "A*", 2026, "Got an A* in Islamiyat.")
S("haider", "Haider S.", "Askari Bahadurabad", "A", 2026, "Got an A, Alhamdulillah. All thanks to you.")
S("ammar-y", "Ammar Y.", "", "A", 2026, "Thanks, Sir, for your dedication.")
S("nashit", "Nashit", "Credo", "A*", 2026, "Got an A* in Islamiyat. Thank you, Sir.")
S("hamza-k", "Syed Hamza K.", "SWK North", "A", 2026, "All credit goes to you, Sir.")
S("maria", "Maria M.", "Credo", "A", 2026, "I got an A in my O Level result.")
S("ammar-s", "Ammar S.", "", "A", 2026, "Alhamdulillah, an A in Islamiyat.")
S("nuwair", "Nuwair U.", "The Academy", "A*", 2026, "Thank you, Sir, for your efforts.")
S("suleman", "Suleman", "SWK North", "A*", 2026, "I scored an A* in Islamiyat.")
S("shaheer", "Shaheer", "", "A*", 2026, "Sir, A* aa gaya.")
S("hania", "Hania S.", "", "A*", 2026, "I got an A*, all thanks to you.")
S("faiq", "M. Faiq", "SWK Gulshan", "", 2026, "Sir, by your efforts it was possible.")
S("ghazia", "Ghazia B.", "", "A", 2026, "The paper went really well, all thanks to you.")
S("aatika", "Aatika", "", "A", 2026, "I got an A in Islamiyat.")
# 2025
S("syed-man", "Syed", "Maniya's", "A*", 2025, "Alhamdulillah, Sir, got an A* in Islamiyat.")
S("rumaisa-ak", "Rumaisa A. K.", "SWK Gulshan", "A", 2025, "I got an A grade in Islamiyat.")
S("huriya", "Huriya", "SWK Johar", "A*", 2025, "Got an A* in Islamiyat, Alhamdulillah.")
S("m-ha", "M. H.", "SWK Gulshan", "A", 2025, "Thank you so much for your teaching.")
S("ema", "Ema", "SWK Gulshan", "A*", 2025, "My paper went so well, all because of you.")
S("ahmed-s", "Ahmed S.", "The Academy", "A*", 2025, "I got an A* in Islamiyat.")
S("ravaha", "Ravaha A.", "", "A", 2025, "I got an A in Islamiyat.")
S("academy-25", "", "The Academy", "A", 2025, "Allah ka shukar hai, I am very happy.")
S("johar-25", "", "SWK Johar", "A", 2025, "I got an A in Islamiyat. Thanks to you.")
S("affan", "M. Affan", "", "A*", 2025, "Sir, A*!")
