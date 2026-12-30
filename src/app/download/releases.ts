/** Every app version and what it brought (newest first). Add the new one at the top with each release. */
export interface Release { v: string; date: string; sw: string[]; en: string[]; }

export const RELEASES: Release[] = [
  {
    "v": "1.0.48",
    "date": "2026-12-30",
    "sw": [
      "Video fupi yenye sauti (Ripoti > Jicho): bonyeza alama ya video kwenye kamera, upate sekunde 10 kabla ya kubonyeza na sekunde 10 baada. Kukiwa na kesi (mteja bila bili au mtu usiku) video inakuja yenyewe.",
      "Video imezimwa hadi CEO au Meneja aiwashe kwenye mipangilio ya kamera; sauti inaweza kuzimwa peke yake. Weka tangazo kwamba eneo lina kamera na linarekodi sauti.",
      "Video zinaonekana kwa CEO na Meneja tu, na zinajifuta baada ya siku 7. Inahitaji Jicho 0.1.7 kwenye computer ya branch."
    ],
    "en": [
      "Short videos with sound (Reports > Jicho): press the video icon on a camera and get the 10 seconds before you pressed and the 10 after. For a case (a customer with no bill, or somebody at night) the video comes by itself.",
      "Video is off until the CEO or a manager switches it on in the camera's settings; the sound can be switched off on its own. Put up a notice that the place has a camera and records sound.",
      "Only the CEO and managers see the videos, and they are deleted after 7 days. It needs Jicho 0.1.7 on the branch computer."
    ]
  },
  {
    "v": "1.0.47",
    "date": "2026-12-29",
    "sw": [
      "Picha ya kamera na fremu za watu sasa zinalingana daima. Kabla, baada ya kufungua kamera tena, picha ya zamani iliweza kubaki chini ya fremu mpya."
    ],
    "en": [
      "The camera picture and the frames on it now always match. Before, after opening the camera again, an old picture could stay under the new frames."
    ]
  },
  {
    "v": "1.0.46",
    "date": "2026-12-29",
    "sw": [
      "Kamera ipige picha (Ripoti > Mlango > Nyuso za wahudumu): kamera ya branch yenyewe inamsajili mhudumu kama inavyomwona. Asimame karibu na aitazame, bonyeza Picha mpya, kisha gusa fremu yake. \"uso ✓\" = uso uko wazi na utasajiliwa; nguo na sehemu alipo zinakumbukwa kwa siku hiyo.",
      "Ukiomba picha mpya ya kamera, picha ya zamani inaondoka papo hapo hadi mpya ifike.",
      "Jicho inakuwa makini zaidi na nyuso ndogo au za mbali, ili isichanganye watu wawili (Jicho 0.1.5 kwenye computer ya branch)."
    ],
    "en": [
      "Let the camera take it (Reports > Door > Team faces): the branch camera itself registers a staff member as it sees them. They stand close and look at it, press New picture, then touch their frame. \"face ✓\" = the face is clear and will be registered; clothes and place are remembered for that day.",
      "When you ask for a new camera picture, the old one leaves the screen at once until the new one comes.",
      "Jicho is more careful with small or distant faces, so it does not mix up two people (Jicho 0.1.5 on the branch computer)."
    ]
  },
  {
    "v": "1.0.45",
    "date": "2026-12-29",
    "sw": [
      "Huyu ni... (Ripoti > Jicho > Weka viti): kila mtu aliyeonekana kwenye picha ya kamera ana fremu. Mguse, kisha chagua mhudumu; kwa siku hiyo Jicho itamtambua kwa nguo zake akiwa sehemu hiyo. Picha za nguo zinafutwa kesho yake. Mhudumu lazima awe amekubali kwanza.",
      "Wahudumu waliosajiliwa nyuso wanatambuliwa na Jicho wakitazama kamera, ili wasihesabiwe kama wateja. Piga picha za uso kwa karibu: mbele, kushoto kidogo, kulia kidogo.",
      "Picha mpya ya kamera inafika ndani ya sekunde chache badala ya dakika (Jicho 0.1.4 kwenye computer ya branch)."
    ],
    "en": [
      "This is... (Reports > Jicho > set chairs): everyone seen on the camera picture has a frame. Tap one and pick the staff member; for that day Jicho knows them by their clothes at that spot. The clothes pictures are deleted the next day. The staff member must have agreed first.",
      "Staff with registered faces are recognised by Jicho when they look towards the camera, so they are not counted as customers. Take the face photos close up: front, slightly left, slightly right.",
      "A new camera picture arrives within seconds instead of a minute (Jicho 0.1.4 on the branch computer)."
    ]
  },
  {
    "v": "1.0.44",
    "date": "2026-12-24",
    "sw": [
      "Jicho (Ripoti > Jicho, CEO na Meneja): unganisha computer ya branch inayoangalia kamera kwa code ya namba 6, ongeza kamera kwa namba yake ya NVR, chora viti juu ya picha ya kamera na uchague kinyozi wa kila kiti. Mteja (si mhudumu) akikaa kitini kisha akaondoka bila bili ya kinyozi huyo, CEO na Meneja wanapata taarifa yenye picha; weka Kweli au Si kweli. Pia viti vyenye wateja sasa hivi, hesabu ya watu na ulinzi wa usiku."
    ],
    "en": [
      "Jicho (Reports > Jicho, CEO and manager): connect the branch computer that watches the cameras with a 6-digit code, add cameras by their NVR number, draw the chairs on the camera picture and pick each chair's barber. When a customer (not staff) sits and leaves with no bill from that barber, the CEO and manager get a notice with a picture; mark it True or Not true. Also the chairs in use right now, people counts and night security."
    ]
  },
  {
    "v": "1.0.43",
    "date": "2026-12-12",
    "sw": [
      "QR ya Ofisi (Mipangilio > QR ya Ofisi, zamani QR ya Huduma): QR moja ya ofisi. Mteja akiiskani anaona jina, mahali, simu, saa za kazi, WhatsApp na mitandao ya ofisi, huduma zote na bei zake, na wahudumu pamoja na picha za kazi zao na nyota. CEO anaandika saa za kazi, WhatsApp, Instagram, TikTok, Facebook na maneno machache kuhusu ofisi.",
      "Risiti yenye QR: kila risiti ya bili iliyolipwa ina QR. Ukiiskani unaona bili hiyo (huduma, wahudumu, jumla na njia ya malipo) pamoja na taarifa za ofisi. Risiti pia inaonyesha mahali na simu ya ofisi.",
      "QR zimepunguzwa: QR ya kadi ya mteja na QR ya kamisheni ya mhudumu zimeondolewa. Mteja anatafutwa kwa namba ya simu; mhudumu anatumiwa kiungo cha kamisheni yake."
    ],
    "en": [
      "Office QR (Settings > Office QR, formerly Services QR): one QR for the office. A guest who scans it sees the office's name, place, phone, opening hours, WhatsApp and social pages, every service with its price, and the stylists with their work photos and stars. The CEO writes the hours, WhatsApp, Instagram, TikTok, Facebook and a few words about the office.",
      "Receipt with a QR: every paid bill's receipt has a QR. Scanning it shows that bill (services, stylists, total and how it was paid) with the office's details. The receipt also shows the office's place and phone.",
      "Fewer QRs: the customer card QR and the stylist commission QR are gone. Customers are found by phone number; a stylist gets a link to their commission."
    ]
  },
  {
    "v": "1.0.42",
    "date": "2026-12-12",
    "sw": [
      "Mwongozo kila dirisha: kitufe cha kitabu juu ya Mwanzo, Mauzo, Watumishi, Huduma, Store, Ripoti, Mipangilio na Utawala kinafungua mwongozo wa dirisha hilo (picha zenye mishale na video fupi). Unaweza kuusoma, kuuchapisha (print) au kuuhifadhi kama PDF. Miongozo yote: www.salonixtz.com/manual/index.html"
    ],
    "en": [
      "A manual for every window: the book button at the top of Home, Sales, Staff, Services, Store, Reports, Settings and Admin opens that window's manual (pictures with arrows and short videos). Read it, print it or keep it as a PDF. All manuals: www.salonixtz.com/manual/index.html"
    ]
  },
  {
    "v": "1.0.41",
    "date": "2026-11-20",
    "sw": [
      "Mipangilio > Muonekano (ROOT na DIRECTOR): chagua nafasi (CEO, Meneja, Keshia...), kisha washa au zima kila menyu, tabo na kitufe ambacho nafasi hiyo inaona - kwenye website na kwenye app. Kila badiliko linahifadhiwa papo hapo. Mwenye nafasi mbili anaona kinachoonekana kwa angalau moja yao; ROOT anaona vyote daima."
    ],
    "en": [
      "Settings > Screen access (ROOT and DIRECTOR): pick a role (CEO, Manager, Cashier...), then switch on or off each menu, tab and button that role sees - on the website and in the app. Every change is saved at once. Someone with two roles sees what either of them sees; ROOT always sees everything."
    ]
  },
  {
    "v": "1.0.40",
    "date": "2026-11-19",
    "sw": [
      "Nyuso za wahudumu (CEO na Meneja): Ripoti > Mlango > Nyuso za wahudumu. Kila mhudumu akubali kwanza, kisha mpige picha 3 hadi 5 za uso. Kamera ya mlango itawatambua wahudumu na kuhesabu wateja peke yao. Picha zinaonekana kwa CEO na Meneja tu; mhudumu akikataa, picha zake zote zinafutwa."
    ],
    "en": [
      "Team faces (CEO and Manager): Reports > Door > Team faces. Each team member agrees first, then take 3 to 5 face pictures. The door camera will recognise the team and count customers only. Only the CEO and Manager see the pictures; if a team member declines, all their pictures are deleted."
    ]
  },
  {
    "v": "1.0.39",
    "date": "2026-11-19",
    "sw": [
      "Ripoti > Mlango dhidi ya Bili (CEO na Meneja): kamera ya mlango inahesabu wateja wanaoingia, mfumo unalinganisha na bili zenye huduma kila siku na kila saa. Pengo likifika kiwango, CEO na Meneja wanapata taarifa. Kamera za mlango: anwani ya kuweka kwenye kamera, kuingia kwa wafanyakazi kwa siku na pengo la taarifa."
    ],
    "en": [
      "Reports > Door against Bills (CEO and Manager): the door camera counts customers coming in, and the system compares them with bills with services, each day and each hour. When the gap reaches the limit, the CEO and Manager are told. Door cameras: the address to enter on the camera, staff entries per day and the alert gap."
    ]
  },
  {
    "v": "1.0.38",
    "date": "2026-11-18",
    "sw": [
      "Sasisho la lazima: toleo jipya likiwekwa, app inaonyesha skrini ya \"Toleo jipya\", inapakua APK yenyewe na kufungua installer - unagusa Install tu. Mara ya kwanza Android inaomba ruhusa ya ku-install kutoka SalonixTz."
    ],
    "en": [
      "Forced update: when a new version is out, the app shows a \"New version\" screen, downloads the APK itself and opens the installer - you only tap Install. The first time, Android asks you to allow installs from SalonixTz."
    ]
  },
  {
    "v": "1.0.37",
    "date": "2026-11-18",
    "sw": [
      "Lipia usajili: ROOT, Director na Staff wanachagua branch ya kulipia (mfano MAJANI CUTTING SALOON), bei ni ya branch hiyo. Mipangilio > Tawi > branch > \"Lipia Branch Hii\"."
    ],
    "en": [
      "Pay subscription: ROOT, Director and Staff pick the branch to pay for (e.g. MAJANI CUTTING SALOON), at that branch's price. Settings > Branch > a branch > \"Pay for This Branch\"."
    ]
  },
  {
    "v": "1.0.36",
    "date": "2026-11-17",
    "sw": [
      "Director (Mkurugenzi) anaona na kufanya kila kitu ndani ya POS kama CEO: mauzo, malipo, kufuta, ripoti, zamu na hesabu ya store, na Mipangilio ya POS (Mgawanyo wa Matumizi Mengineyo, QR ya Huduma)."
    ],
    "en": [
      "The Director sees and does everything inside POS, like the CEO: sales, payments, deletes, reports, shifts and store count, and POS Setting (Other split, Services QR)."
    ]
  },
  {
    "v": "1.0.35",
    "date": "2026-11-15",
    "sw": [
      "Ripoti > Ripoti ya Store: bidhaa zilizotumika kwa kipindi - zilizofunguliwa, zilizoisha, mara zilizotumika na kwa huduma gani, gharama dhidi ya kilichoingia, na kila kipimo kilichofunguliwa.",
      "Kila kopo (kipimo chenye code) linaonyesha ni safari ya ngapi: mfano \"Safari 10–12 kati ya 12\"; ukiligusa unaona safari zake zote - tarehe na saa, huduma, mhudumu, bili na pesa."
    ],
    "en": [
      "Reports > Store Report: items used in the period - opened, finished, times used and for which services, cost against money in, and each opened item.",
      "Each opened item (by its code) shows which trip it is on: e.g. \"Trips 10–12 of 12\"; tap it for every trip - date and time, service, stylist, bill and money."
    ]
  },
  {
    "v": "1.0.34",
    "date": "2026-11-14",
    "sw": [
      "Store: bidhaa moja inaweza kutumika na huduma kadhaa - chagua \"Huduma nyingine zinazotumia bidhaa hii\"; ikifunguliwa inahesabika kwa huduma zote hizo kwenye mauzo."
    ],
    "en": [
      "Store: one item can serve several services - pick \"Other services that use this item\"; once opened it counts for all of them at a sale."
    ]
  },
  {
    "v": "1.0.33",
    "date": "2026-11-14",
    "sw": [
      "Huduma: kitufe kimoja \"Ongeza Huduma\" - kinaonyesha huduma zote za mfumo, zilizopo tayari kwenye branch zinakuja zimetikiwa; chini yake \"Ongeza mwenyewe\".",
      "Huduma haiwezi kurudiwa: jina lililopo tayari kwenye branch linakataliwa.",
      "Logo ya menyu ya pembeni: kisanduku kirefu kidogo."
    ],
    "en": [
      "Services: one \"Add Service\" button - it lists every system service, the branch's own come ticked; below it \"Add your own\".",
      "No duplicate services: a name already in the branch is refused.",
      "Side menu logo: a slightly taller box."
    ]
  },
  {
    "v": "1.0.32",
    "date": "2026-11-14",
    "sw": [
      "Kamisheni (website): vitufe vya Ongeza na Simamia vimeondolewa - huduma zote zinaonekana pamoja, kila moja na Weka kamisheni au mgawanyo wake.",
      "Kamisheni yangu iliyowekwa kwenye simu inafunguka moja kwa moja kwenye kamisheni ya mhudumu, si login."
    ],
    "en": [
      "Commission (website): the Add and Manage buttons are gone - every service shows together, each with Set commission or its split.",
      "My commission added to the phone opens straight on the stylist's commission, not the login."
    ]
  },
  {
    "v": "1.0.31",
    "date": "2026-11-14",
    "sw": [
      "QR ya kamisheni kwa kila mhudumu (Watumishi > QR): akiiscan anaona kamisheni yake ya leo, wiki na mwezi, huduma alizofanya, alicholipwa na anachodai.",
      "Mhudumu anaweza kuweka ukurasa wake wa kamisheni kwenye simu (\"Weka kwenye simu yangu\") na kuufungua muda wowote.",
      "Logo ya menyu ya pembeni ndani ya kisanduku, katikati."
    ],
    "en": [
      "A commission QR for every stylist (Staff > QR): scanning it shows their commission for today, this week and this month, the services they did, what they were paid and what is owed.",
      "The stylist can add their commission page to the phone (\"Add to my phone\") and open it any time.",
      "The side menu logo sits centred in its own box."
    ]
  },
  {
    "v": "1.0.30",
    "date": "2026-11-14",
    "sw": [
      "Bili: huduma kwenye bili ya mwenzako haziwezi kuondolewa - ni aliyeifungua tu anayeongeza au kuondoa."
    ],
    "en": [
      "Bills: services on someone else's bill cannot be removed - only the opener adds or removes."
    ]
  },
  {
    "v": "1.0.29",
    "date": "2026-11-14",
    "sw": [
      "Bili: kila mtu (CEO, MANAGER, CASHIER) anaongeza huduma kwenye bili aliyoifungua yeye tu; bili inaonyesha \"Imefunguliwa na ...\".",
      "Mauzo: anayeuza anaona orodha ya watumishi ili kuchagua mhudumu."
    ],
    "en": [
      "Bills: each person (CEO, MANAGER, CASHIER) adds services only to bills they opened; a bill shows \"Opened by ...\".",
      "Sales: whoever sells sees the staff list to pick the stylist."
    ]
  },
  {
    "v": "1.0.28",
    "date": "2026-11-14",
    "sw": [
      "Lugha: ukichagua Kiswahili, mfumo wote unaonyesha Kiswahili - fomu, vitufe, arifa, kurasa, tarehe na ujumbe wa mfumo.",
      "Store: Hariri bidhaa (jina, idadi, bei, huduma) na Futa bidhaa; zilizofunguliwa zinabaki kwenye historia.",
      "Store kwenye simu (website): taarifa zote zinaonekana, hazikatwi tena."
    ],
    "en": [
      "Language: with Swahili chosen, the whole system shows Swahili - forms, buttons, alerts, pages, dates and system messages.",
      "Store: edit an item (name, quantity, price, service) and delete an item; opened ones stay in the history.",
      "Store on a phone (website): everything shows, nothing is cut off."
    ]
  },
  {
    "v": "1.0.27",
    "date": "2026-11-14",
    "sw": [
      "Huduma za mfumo (Mipangilio ya ofisi kuu): huduma zinasajiliwa mara moja - jina, kundi, muda na maelezo.",
      "Mipangilio > Huduma: huduma za mfumo ambazo branch haina zinaonekana juu - tiki, Endelea, weka bei tu.",
      "Huduma iliyopo tayari kwa jina lilelile inaunganishwa, haiongezwi mara mbili."
    ],
    "en": [
      "System services (main office Settings): each service is registered once - name, group, time and description.",
      "Settings > Services: system services the branch lacks show on top - tick, Continue, just set the price.",
      "A service already there under the same name is linked, not added twice."
    ]
  },
  {
    "v": "1.0.26",
    "date": "2026-11-14",
    "sw": [
      "Kamisheni (Mipangilio > Kamisheni): huduma zote zinaonekana - zenye kamisheni na zisizo nazo, kitufe \"Weka kamisheni\" kwa zisizo nazo."
    ],
    "en": [
      "Commission (Settings > Commission): every service shows - with and without a split, with a \"Set commission\" button for those without."
    ]
  },
  {
    "v": "1.0.25",
    "date": "2026-11-14",
    "sw": [
      "Kuongeza huduma: hakuna tena kuandika code - mfumo unatoa code wenyewe (H001, H002...).",
      "Chaguo la \"Shared\" limeondolewa kwenye fomu ya huduma."
    ],
    "en": [
      "Adding a service: no code to type any more - the system gives one (H001, H002...).",
      "The \"Shared\" choice is removed from the service form."
    ]
  },
  {
    "v": "1.0.24",
    "date": "2026-11-14",
    "sw": [
      "Historia ya matoleo: kila toleo na kilichoongezwa, ndani ya app (Matoleo) na kwenye ukurasa wa kupakua."
    ],
    "en": [
      "Release history: every version and what it added, in the app (Releases) and on the download page."
    ]
  },
  {
    "v": "1.0.23",
    "date": "2026-11-14",
    "sw": [
      "QR ya Huduma (Mipangilio > QR ya Huduma): chapisha QR ubandike ndani ya saluni.",
      "Mteja akiscan anaona huduma, maelezo, bei, muda na wasusi - bila app wala kuingia.",
      "Kitufe cha \"QR mpya\" QR ikipotea au ikinakiliwa.",
      "Foleni ya mlangoni imeondolewa; QR ya TV ya saluni sasa inaonyesha huduma."
    ],
    "en": [
      "Services QR (Settings > Services QR): print a QR to put up inside the salon.",
      "A guest who scans it sees services, descriptions, prices, time and stylists - no app, no login.",
      "A \"New QR\" button if the QR is lost or copied.",
      "The door queue is removed; the salon TV QR now shows the services."
    ]
  },
  {
    "v": "1.0.22",
    "date": "2026-11-11",
    "sw": [
      "Mashindano: wahudumu bora wa wiki (wateja, wa kudumu, nyota).",
      "Kazi za mhudumu: picha za kazi, nyota na maoni ya wateja.",
      "Picha za mtindo za mteja (Kabla / Baada) kwenye bili."
    ],
    "en": [
      "Contest: the week's best stylists (guests, regulars, stars).",
      "Stylist's work: work photos, stars and guests' comments.",
      "A customer's style photos (Before / After) on the bill."
    ]
  },
  {
    "v": "1.0.21",
    "date": "2026-11-11",
    "sw": [
      "Kadi ya mteja kwenye bili: kila ziara N mteja anapata punguzo.",
      "Foleni ya mlango (iliondolewa 1.0.23)."
    ],
    "en": [
      "Customer card on the bill: every N visits the customer earns a discount.",
      "Door queue (removed in 1.0.23)."
    ]
  },
  {
    "v": "1.0.20",
    "date": "2026-11-11",
    "sw": [
      "App inatumia anwani mpya ya mfumo: api.salonixtz.com."
    ],
    "en": [
      "The app uses the new system address: api.salonixtz.com."
    ]
  },
  {
    "v": "1.0.18 - 1.0.19",
    "date": "2026-11-09",
    "sw": [
      "Jina jipya SalonixTz, nembo mpya, ikoni ya S na rangi mpya."
    ],
    "en": [
      "New name SalonixTz, new logo, S icon and new colours."
    ]
  },
  {
    "v": "1.0.17",
    "date": "2026-10-10",
    "sw": [
      "Akaunti mpya inabadilisha neno la siri inapoingia mara ya kwanza."
    ],
    "en": [
      "A new account changes its password at first sign-in."
    ]
  },
  {
    "v": "1.0.16",
    "date": "2026-10-10",
    "sw": [
      "Mfumo umehamia server yenye kasi zaidi (Railway)."
    ],
    "en": [
      "The system moved to a faster server (Railway)."
    ]
  },
  {
    "v": "1.0.15",
    "date": "2026-10-09",
    "sw": [
      "Kufunga zamu: kila njia ya malipo na historia ya makabidhiano kwa vitufe."
    ],
    "en": [
      "Cash-up: each payment method and the handover history as tap-to-open buttons."
    ]
  },
  {
    "v": "1.0.8 - 1.0.14",
    "date": "2026-10-08",
    "sw": [
      "Zamu: fungua, funga na kabidhi pesa na store.",
      "Arifa, Kiswahili/Kiingereza, wasifu, kubadili neno la siri na kulipia usajili.",
      "Hifadhi: kufuta rekodi za branch kwa kipindi."
    ],
    "en": [
      "Shifts: open, close and hand over money and store.",
      "Notifications, Swahili/English, profile, change password and subscription payment.",
      "Storage: clear a branch's records for a period."
    ]
  },
  {
    "v": "1.0.0 - 1.0.7",
    "date": "2026-10-08",
    "sw": [
      "App ya kwanza: Mauzo (bili, huduma, LIPA, risiti), Watumishi, Huduma, Store, Kamisheni na Ripoti.",
      "Store: bei, utafutaji na bidhaa zilizofunguliwa; Matumizi Mengineyo; kuonekana online."
    ],
    "en": [
      "First app: Sales (bills, services, pay, receipts), Staff, Services, Store, Commission and Reports.",
      "Store: prices, search and opened items; Other expenses; online status."
    ]
  }
];
