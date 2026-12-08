// İngilizce Pratik — okuma metinleri, pratik diyaloglar ve gerçek dinleme kaynakları
// Okuma metinleri
window.READINGS = [
 {id:"r1", level:"A2", title:"A Weekend Morning",
  text:`Every Saturday, Mark wakes up early. He puts on his running shoes and drives to a big forest near the city. The air is fresh and the trees are tall. He usually runs for about forty minutes. After running, he feels tired but happy.

Then he goes home and has breakfast with his wife. They eat eggs, cheese, olives and fresh bread. They talk about their week and make plans for the afternoon.

In the afternoon, they often go to a popular street by the sea. There are many cafés and shops there. They walk, drink coffee and watch people. Mark says, "This is the best part of my week."`,
  glossary:[["fresh","taze"],["tall","uzun (boylu)"],["tired","yorgun"],["popular","popüler, sevilen"],["by the sea","deniz kenarında"]],
  questions:[
   ["Where does Mark run?",["In a park","In a forest","At the gym"],1],
   ["How long does he usually run?",["About 40 minutes","About 2 hours","About 10 minutes"],0],
   ["What do they do in the afternoon?",["They go shopping for clothes","They walk and drink coffee by the sea","They stay at home"],1]]},
 {id:"r2", level:"A2", title:"Learning a New Language",
  text:`Sara is 35 years old. Last year, she decided to learn Spanish. At first, it was very difficult. She didn't understand people when they spoke fast, and she was afraid of making mistakes.

Then she changed her method. She started listening to Spanish podcasts in her car every day. She also learned ten new words every evening with a flashcard app. On weekends, she talked with a Spanish friend online.

After six months, she noticed a big difference. She could understand more, and she felt more confident. "The secret is to practice a little every day," she says. "And don't be afraid of mistakes. Everybody makes them."`,
  glossary:[["at first","ilk başta"],["afraid of","-den korkmak"],["method","yöntem"],["noticed","fark etti"],["confident","kendinden emin"],["secret","sır"]],
  questions:[
   ["What was difficult for Sara at first?",["Reading books","Understanding fast speech","Writing emails"],1],
   ["Where did she listen to podcasts?",["In her car","At the gym","In bed"],0],
   ["What is her secret?",["Studying 5 hours on weekends","Practicing a little every day","Watching movies"],1]]},
 {id:"r3", level:"B1", title:"A Network Problem",
  text:`On Monday morning, the IT team received many calls from stores. The cash registers were working very slowly, and some stores couldn't connect to the main system at all.

Ali, the network manager, quickly organized a meeting with his team. First, they checked the servers, but everything looked normal. Then one of the engineers noticed that a router in the data center was using 100% of its CPU. A software update had been installed during the night, and it was causing the problem.

The team rolled back the update, and within fifteen minutes the stores were working normally again. After that, Ali decided to create a new rule: every update must be tested on a small group of stores before it goes to all of them.`,
  glossary:[["cash register","yazar kasa"],["at all","hiç, hiçbir şekilde"],["data center","veri merkezi"],["had been installed","yüklenmişti"],["rolled back","geri aldı"],["within","içinde (süre)"]],
  questions:[
   ["What was the problem in the stores?",["The lights were off","The cash registers were slow","The doors didn't open"],1],
   ["What caused the problem?",["A broken cable","A software update on a router","A power cut"],1],
   ["What is Ali's new rule?",["No more updates","Test updates on a few stores first","Update only on weekends"],1]]},
 {id:"r4", level:"B1", title:"Istanbul Traffic",
  text:`Istanbul is one of the largest cities in the world, and its traffic is famous — not in a good way. Many people spend two or even three hours in their cars every day. On rainy days, a 30-minute trip can easily take an hour and a half.

Some people try to avoid the traffic by leaving home very early. Others use public transport, such as the metro or ferries. The ferries are slow, but many people love them because they can drink tea and look at the sea.

Drivers who can't avoid traffic are finding new ways to use their time. Some listen to audiobooks, some call their families, and others learn a new language with podcasts. As one driver says, "I can't change the traffic, but I can change how I use it."`,
  glossary:[["famous","ünlü"],["not in a good way","iyi anlamda değil"],["public transport","toplu taşıma"],["such as","gibi"],["ferry","vapur"],["audiobook","sesli kitap"]],
  questions:[
   ["What happens on rainy days?",["Traffic gets better","Trips take much longer","Ferries stop"],1],
   ["Why do people love ferries?",["They are fast","They are free","They can drink tea and look at the sea"],2],
   ["What does the driver mean?",["He wants to move to another city","He uses his time in traffic in a useful way","He hates podcasts"],1]]},
 {id:"r5", level:"B1", title:"Why Is Listening So Hard?",
  text:`Many English learners say, "I can read English, but I can't understand people when they speak." This is very common, and there are clear reasons for it.

First, native speakers don't say words one by one. They connect them. "Do you want to" often sounds like "d'ya wanna". Second, small words like "to", "for" and "and" are very short and weak in speech, so learners often don't hear them. Third, there are many accents. British, American, Australian and Indian speakers all sound different.

The good news is that your ears can learn. Experts suggest listening to the same short recording several times, then reading the transcript, and finally listening again. With regular practice, the sounds that seemed impossible at first become familiar.`,
  glossary:[["native speaker","anadili İngilizce olan kişi"],["connect","bağlamak"],["weak","zayıf"],["accent","aksan"],["transcript","yazılı metin, döküm"],["familiar","tanıdık"]],
  questions:[
   ["Why do learners miss small words?",["They are short and weak in speech","They are not important","Native speakers never use them"],0],
   ["What do experts suggest?",["Only watch movies","Listen, read the transcript, listen again","Learn grammar first"],1],
   ["According to the text, can listening improve?",["No, it's impossible","Yes, with regular practice","Only for young people"],1]]},
 {id:"r6", level:"A2", title:"An Email to a Colleague",
  text:`Hi Emma,

I hope you're well. I'm writing about our meeting next week. Unfortunately, I can't attend on Tuesday because I have a training course all day. Would Wednesday or Thursday be convenient for you?

Also, could you send me the latest version of the project plan before the meeting? I'd like to read it and prepare some questions.

Thanks a lot, and let me know which day works for you.

Best regards,
Oliver`,
  glossary:[["attend","katılmak"],["training course","eğitim kursu"],["convenient","uygun"],["latest version","en son sürüm"],["works for you","sana uyar"]],
  questions:[
   ["Why can't Oliver come on Tuesday?",["He is sick","He has a training course","He is on holiday"],1],
   ["What does Oliver want before the meeting?",["The project plan","A new laptop","A phone call"],0],
   ["Which days does he suggest?",["Monday or Tuesday","Wednesday or Thursday","Friday"],1]]},
];

// Dinleme diyalogları: lines = [konuşmacı(0/1), cümle]
window.LISTENINGS = [
 {id:"l1", level:"A2", title:"At the Coffee Shop",
  lines:[[0,"Hi, what can I get for you?"],[1,"Hi. Can I have a large latte, please?"],[0,"Sure. Would you like anything to eat?"],[1,"Yes, a chocolate muffin, please."],[0,"Is that for here or to go?"],[1,"To go, please. I'm in a bit of a hurry."],[0,"No problem. That's seven fifty."],[1,"Here you are. Can I pay by card?"],[0,"Of course. Your coffee will be ready in two minutes."]],
  questions:[["What does the customer order to drink?",["A small tea","A large latte","An orange juice"],1],["Is the order for here or to go?",["For here","To go","He doesn't say"],1],["How much does it cost?",["Seven fifty","Five seventy","Seventeen"],0]]},
 {id:"l2", level:"A2", title:"Weekend Plans",
  lines:[[0,"So, what are you doing this weekend?"],[1,"I'm gonna go running in the forest on Saturday morning."],[0,"Nice! How far do you usually run?"],[1,"About eight kilometers. Then I have breakfast with my wife."],[0,"Sounds lovely. And on Sunday?"],[1,"We'll probably go to the seaside and have a coffee. What about you?"],[0,"I've gotta visit my parents. They live about two hours away."],[1,"Oh, that's a long drive. Have a good time!"]],
  questions:[["Where is he going to run?",["In the forest","On the beach","At the gym"],0],["How far does he usually run?",["Two kilometers","Eight kilometers","Eighteen kilometers"],1],["What will the other person do?",["Go running","Visit her parents","Stay at home"],1]]},
 {id:"l3", level:"A2", title:"Asking for Directions",
  lines:[[0,"Excuse me, could you help me? I'm looking for the train station."],[1,"Sure. Go straight down this street for about five minutes."],[0,"Okay, straight on."],[1,"Then turn left at the traffic lights. You'll see a big supermarket."],[0,"Turn left at the lights, then the supermarket."],[1,"That's right. The station is just opposite the supermarket."],[0,"Is it far to walk?"],[1,"No, it's about ten minutes in total."],[0,"Great, thank you so much!"]],
  questions:[["What is the person looking for?",["A supermarket","The train station","A bank"],1],["Where should he turn left?",["At the traffic lights","At the bank","At the bridge"],0],["How long is the walk in total?",["Five minutes","Ten minutes","Thirty minutes"],1]]},
 {id:"l4", level:"B1", title:"A Call to IT Support",
  lines:[[0,"IT support, this is David. How can I help?"],[1,"Hi David. The internet in our store has been down since this morning."],[0,"I see. Which store are you calling from?"],[1,"The one in the city center, store number two-fourteen."],[0,"Okay, let me check. Can you see any lights on the router?"],[1,"There's a red light flashing, and the others are off."],[0,"Right. Could you turn it off, wait thirty seconds and turn it on again?"],[1,"Okay, I'm doing it now… The lights are green now."],[0,"Perfect. Can you try to open a website?"],[1,"Yes, it's working! Thanks a lot."],[0,"You're welcome. If it happens again, just give us a call."]],
  questions:[["What is the problem?",["The printer is broken","The internet is down","The phone doesn't work"],1],["What color was the flashing light?",["Green","Red","Blue"],1],["What solved the problem?",["Restarting the router","Changing the cable","Calling the manager"],0]]},
 {id:"l5", level:"B1", title:"Meeting a New Colleague",
  lines:[[0,"Hi, you must be the new engineer. I'm Lisa, I work in the security team."],[1,"Nice to meet you, Lisa. I'm Can. I just started on Monday."],[0,"Welcome! How's your first week going?"],[1,"It's been great, but kind of busy. There's a lot to learn."],[0,"I know what you mean. Who's your manager?"],[1,"Oğuzhan, the network and infrastructure manager."],[0,"Oh, he's really nice. By the way, we usually have lunch together on Fridays. Wanna join us?"],[1,"I'd love to. Thanks for asking!"],[0,"Great. We meet at the entrance at twelve thirty."]],
  questions:[["Which team does Lisa work in?",["Network","Security","Sales"],1],["When did Can start?",["On Monday","Last month","Yesterday"],0],["What time do they meet for lunch?",["12:00","12:30","1:30"],1]]},
 {id:"l6", level:"B1", title:"Booking a Table",
  lines:[[0,"Good evening, Blue Fish Restaurant. How can I help you?"],[1,"Hi, I'd like to book a table for Saturday night, please."],[0,"Certainly. For how many people?"],[1,"For four people, at around eight o'clock."],[0,"Let me check… I'm sorry, we're fully booked at eight. Would eight thirty be okay?"],[1,"Yes, that's fine. Could we have a table by the window?"],[0,"I'll do my best. Can I have your name, please?"],[1,"It's Yilmaz. Y-I-L-M-A-Z."],[0,"Thank you, Mr Yilmaz. A table for four at eight thirty on Saturday. See you then!"]],
  questions:[["How many people is the booking for?",["Two","Four","Eight"],1],["Why can't they come at eight?",["The restaurant is closed","It's fully booked","The chef is sick"],1],["What special request does he make?",["A table by the window","A birthday cake","A quiet room"],0]]},
 {id:"l7", level:"B1", title:"Stuck in Traffic",
  lines:[[0,"Hey, where are you? The meeting starts in ten minutes."],[1,"Sorry, I'm running late. The traffic on the bridge is terrible."],[0,"Oh no. How long do you think you'll be?"],[1,"Probably another twenty minutes. There's been an accident."],[0,"Okay. Do you want me to start without you?"],[1,"Yes, please. Could you share the presentation? It's in the shared folder."],[0,"Sure, no worries. Can you join by phone?"],[1,"Good idea. I'll call in when I'm off the bridge."],[0,"Alright. Drive safely!"]],
  questions:[["Why is he late?",["He woke up late","There's an accident on the bridge","His car broke down"],1],["How long will he be?",["About ten minutes","About twenty minutes","About an hour"],1],["How will he join the meeting?",["By phone","He won't join","By email"],0]]},
 {id:"l8", level:"B1", title:"Learning English",
  lines:[[0,"Your English is getting better! How are you practicing?"],[1,"Thanks! I listen to podcasts every day while I'm driving."],[0,"That's smart. Do you understand everything?"],[1,"Not everything. Different accents are still hard for me."],[0,"That's normal. Even native speakers sometimes have trouble with accents."],[1,"Really? That makes me feel better."],[0,"What else do you do?"],[1,"I learn ten new words every day with an app, and I read short stories."],[0,"Keep it up. If you practice like that, you'll be fluent in no time."]],
  questions:[["When does he listen to podcasts?",["While driving","Before sleeping","At lunch"],0],["What is still hard for him?",["Grammar","Different accents","Reading"],1],["How many new words does he learn every day?",["Five","Ten","Twenty"],1]]},
];

// Gerçek insan sesiyle dinleme kaynakları (resmi YouTube oynatma listeleri ve podcast'ler)
// yt: YouTube oynatma listesi kimliği; links: dış bağlantılar
window.PODCASTS = [
 {id:"voa-lle1", level:"A2", title:"Let's Learn English – Level 1", source:"VOA Learning English", accent:"🇺🇸 Amerikan",
  len:"5–10 dk", desc:"Anna'nın Washington'daki hayatını anlatan kısa bölümler. Yavaş, net ve altyazılı. Başlangıç için ideal.",
  yt:"PLd9hCvj34W5it4a-RMzhlwNJ-edf5HU3Q",
  links:[["VOA sitesi (metinli)","https://learningenglish.voanews.com/"]]},
 {id:"bbc-ree", level:"A2", title:"Real Easy English", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"5–10 dk", desc:"Gerçek insanların günlük konular hakkında basit İngilizceyle konuştuğu bölümler.",
  yt:"PLcetZ6gSk96_IQnT7zKUjp7GtQeeGDI1a",
  links:[["BBC Learning English","https://www.bbc.co.uk/learningenglish/"]]},
 {id:"voa-pod", level:"A2–B1", title:"Learning English Podcast", source:"VOA Learning English", accent:"🇺🇸 Amerikan",
  len:"15–30 dk", desc:"Haberler ve günlük konular normalden yavaş okunur. Arabada dinlemek için iyi bir başlangıç.",
  yt:"PLd9hCvj34W5hZxGsu5etKF6bZ9w4Ap2hl",
  links:[["Apple Podcasts","https://podcasts.apple.com/podcast/id109522474"],["Spotify'da ara","https://open.spotify.com/search/VOA%20Learning%20English/podcasts"]]},
 {id:"bbc-conv", level:"A2–B1", title:"Learning English Conversations", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"3–5 dk", desc:"Günlük konuşma kalıplarını gerçek diyaloglarla öğreten kısa bölümler.",
  links:[["Spotify'da ara","https://open.spotify.com/search/Learning%20English%20Conversations/podcasts"],["Apple Podcasts'te ara","https://podcasts.apple.com/us/search?term=Learning%20English%20Conversations"]]},
 {id:"bbc-6min", level:"B1", title:"6 Minute English", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"6–7 dk", desc:"İki sunucu ilginç bir konuyu konuşur ve 6 yeni kelime öğretir. BBC sitesinde her bölümün tam metni var.",
  yt:"PLcetZ6gSk96-FECmH9l7Vlx5VDigvgZpt",
  links:[["Apple Podcasts","https://podcasts.apple.com/podcast/id262026947"],["BBC sitesi (metinli)","https://www.bbc.co.uk/learningenglish/english/features/6-minute-english"]]},
 {id:"bbc-work", level:"B1", title:"English at Work", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"3–5 dk", desc:"Bir ofiste geçen animasyon dizi: toplantı, e-posta, telefon ve iş yeri İngilizcesi.",
  yt:"PLcetZ6gSk969oGvAI0e4_PgVnlGbm64bp",
  links:[["BBC Learning English","https://www.bbc.co.uk/learningenglish/"]]},
 {id:"curious", level:"B1", title:"English Learning for Curious Minds", source:"Leonardo English", accent:"🇬🇧 İngiliz",
  len:"15–25 dk", desc:"İlginç hikâyeler ve tarih, yavaş ve net anlatımla. Uzun dinleme için çok iyi.",
  links:[["Spotify'da ara","https://open.spotify.com/search/English%20Learning%20for%20Curious%20Minds/podcasts"],["Apple Podcasts'te ara","https://podcasts.apple.com/us/search?term=English%20Learning%20for%20Curious%20Minds"]]},
 {id:"bbc-box", level:"B1–B2", title:"6 Minute English – Box Sets (30 dk)", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"30 dk", desc:"Aynı temadaki 6 Minute English bölümlerinin 30 dakikalık derlemeleri. Uzun yolculuklar için.",
  yt:"PLcetZ6gSk969Tk3cxyIF0_RKRuM60zK9Q",
  links:[["BBC Learning English","https://www.bbc.co.uk/learningenglish/"]]},
 {id:"aee", level:"B1–B2", title:"All Ears English", source:"All Ears English", accent:"🇺🇸 Amerikan",
  len:"15–20 dk", desc:"Doğal Amerikan konuşma dili, günlük ve iş hayatından ifadeler.",
  links:[["Spotify'da ara","https://open.spotify.com/search/All%20Ears%20English/podcasts"],["Apple Podcasts'te ara","https://podcasts.apple.com/us/search?term=All%20Ears%20English"]]},
 {id:"luke", level:"B2", title:"Luke's English Podcast", source:"Luke Thompson", accent:"🇬🇧 İngiliz",
  len:"30–90 dk", desc:"Uzun, doğal ve eğlenceli sohbetler. B1'i rahat geçince dene.",
  links:[["Spotify'da ara","https://open.spotify.com/search/Luke's%20English%20Podcast/podcasts"],["Apple Podcasts'te ara","https://podcasts.apple.com/us/search?term=Luke%27s%20English%20Podcast"]]},
 {id:"bbc-all", level:"Karışık", title:"BBC Learning English – tüm videolar", source:"BBC Learning English", accent:"🇬🇧 İngiliz",
  len:"çeşitli", desc:"Kanalın en yeni videoları: haberler, kelime, telaffuz.",
  yt:"UUHaHD477h-FeBbVh9Sh7syA", links:[]},
 {id:"voa-all", level:"Karışık", title:"VOA Learning English – tüm videolar", source:"VOA Learning English", accent:"🇺🇸 Amerikan",
  len:"çeşitli", desc:"Kanalın en yeni videoları: yavaş haberler, dilbilgisi, kültür.",
  yt:"UUKyTokYo0nK2OA-az-sDijA", links:[]},
];
