export type Language = 'en' | 'ha' | 'pid' | 'other';

export const translations = {
  en: {
    welcome: "Hello! I am your FarmGuard friend. I help you keep your crops fresh so you can earn more.",
    choose_lang: "Hello! Which language do you want to use — English, Hausa, or Pidgin?",
    step_crop: "What did you harvest?",
    step_harvest_time: "When did you harvest it — today, yesterday, or how many days ago?",
    step_storage: "How are you keeping it right now — in the open, in sacks or baskets, in a shaded cool place, or in cold storage?",
    step_market: "Which market are you thinking of — Jos, Kaduna, or Abuja?",
    choose_mode: "How do you want to use FarmGuard?",
    mode_text: "Read & Type",
    mode_voice: "Listen & Speak",
    voice_listening: "Listening...",
    voice_error: "Sorry, I didn't catch that. Can you say it again?",
    
    crops: {
      tomato: "Tomato",
      pepper: "Pepper",
      leafy_greens: "Leafy Vegetables",
      onion: "Onions",
      irish_potato: "Irish Potatoes",
      cabbage: "Cabbage",
      green_pepper: "Green Peppers",
      watermelon: "Watermelon",
      green_peas: "Green Peas",
      other: "Other Produce"
    },
    
    harvest_times: {
      today: "Today",
      yesterday: "Yesterday",
      two_days: "2 days ago",
      three_days: "3 days ago",
      more: "More than 3 days ago"
    },
    
    storage_methods: {
      open_air: "Open air",
      sacks: "Sacks",
      baskets: "Baskets",
      shaded: "Cool/Shaded area",
      cold_storage: "Cold storage",
      none: "No special storage"
    },
    
    markets: {
      jos: "Jos (Local)",
      kaduna: "Kaduna",
      abuja: "Abuja"
    },
    
    spoilage_report: (crop: string, days: number) => 
      `Your ${crop} has about ${days} days before it starts losing quality. Try to sell it by the end of that time.`,
    general_estimate: "This is a general estimate, not an exact measurement.",
    tips_title: "Here are two things you can do:",
    market_advice_title: "Market Advice:",
    whatsapp_template: (crop: string, harvest: string, quality_date: string, market: string, quantity: string, location: string, contact: string) =>
      `Hello, I have ${crop} harvested ${harvest}. It is best before ${quality_date}. I am sending it to ${market}. ${quantity ? 'Quantity: ' + quantity : ''} ${location ? 'Location: ' + location : ''} ${contact ? 'Contact: ' + contact : ''}`,
    
    next: "Next",
    back: "Back",
    finish: "Finish",
    start_over: "Start Over",
    ask_whatsapp: "Would you like a short message you can send to a buyer?",
    ask_quantity: "How much of it do you have?",
    ask_location: "Where is your farm or shop?",
    ask_contact: "What phone number should the buyer call?",
    placeholder_quantity: "Enter quantity",
    placeholder_location: "Enter location",
    placeholder_contact: "Enter phone number",
    other_lang_msg: "I will try my best to speak your language. If I cannot, I will use English.",
    yes: "Yes",
    no: "No"
  },
  ha: {
    welcome: "Sannu! Ni abokin ku ne na FarmGuard. Ina taimaka muku kiyaye amfanin gonarku don ku sami kuɗi sosai.",
    choose_lang: "Sannu! Wane yare kuke son amfani da shi — Turanci (English), Hausa, ko Pidgin?",
    step_crop: "Me kuka girbe?",
    step_harvest_time: "Yaushe kuka girbe shi — yau, jiya, ko kwanaki nawa da suka wuce?",
    step_storage: "Ta yaya kuke ajiye shi a halin yanzu — a fili, a buhuna ko kwanduna, a wuri mai sanyi, ko a gidan sanyi?",
    step_market: "Wace kasuwa kuke tunanin kai wa — Jos, Kaduna, ko Abuja?",
    choose_mode: "Ta yaya kuke son amfani da FarmGuard?",
    mode_text: "Karanta da Rubutawa",
    mode_voice: "Saurara da Yin Magana",
    voice_listening: "Ina saurara...",
    voice_error: "Yi haƙuri, ban ji me kuka ce ba. Za ku iya sake faɗa?",
    
    crops: {
      tomato: "Tumatur",
      pepper: "Barkono",
      leafy_greens: "Ganyaye",
      onion: "Albasa",
      irish_potato: "Dankalin Turawa",
      cabbage: "Kabeji",
      green_pepper: "Tatattasai",
      watermelon: "Kankana",
      green_peas: "Pis",
      other: "Sauran Amfanin Gona"
    },
    
    harvest_times: {
      today: "Yau",
      yesterday: "Jiya",
      two_days: "Kwanaki 2 da suka wuce",
      three_days: "Kwanaki 3 da suka wuce",
      more: "Fiye da kwanaki 3"
    },
    
    storage_methods: {
      open_air: "A fili",
      sacks: "Buhuna",
      baskets: "Kwanduna",
      shaded: "Wuri mai sanyi/inuwa",
      cold_storage: "Gidan sanyi",
      none: "Babu ajiyar musamman"
    },
    
    markets: {
      jos: "Jos (Cikin gari)",
      kaduna: "Kaduna",
      abuja: "Abuja"
    },
    
    spoilage_report: (crop: string, days: number) => 
      `${crop} ɗinku yana da kusan kwanaki ${days} kafin ya fara lalacewa. Yi ƙoƙarin sayarwa kafin wannan lokacin.`,
    general_estimate: "Wannan kiyasi ne kawai, ba lallai ba ne ya kasance haka daidai.",
    tips_title: "Ga abubuwa biyu da za ku iya yi:",
    market_advice_title: "Shawarar Kasuwa:",
    whatsapp_template: (crop: string, harvest: string, quality_date: string, market: string, quantity: string, location: string, contact: string) =>
      `Sannu, Ina da ${crop} wanda aka girbe ${harvest}. Zai fi kyau kafin ${quality_date}. Ina tura shi kasuwar ${market}. ${quantity ? 'Yawa: ' + quantity : ''} ${location ? 'Wuri: ' + location : ''} ${contact ? 'Lamba: ' + contact : ''}`,
    
    next: "Gaba",
    back: "Baya",
    finish: "Gama",
    start_over: "Sake farawa",
    ask_whatsapp: "Kuna son saƙon da zaku iya tura wa mai siya?",
    ask_quantity: "Nawa kuke da shi?",
    ask_location: "Ina gonarku ko shagonku yake?",
    ask_contact: "Wace lamba mai siya zai kira?",
    placeholder_quantity: "Shigar da yawa",
    placeholder_location: "Shigar da wuri",
    placeholder_contact: "Shigar da lambar waya",
    other_lang_msg: "Zan yi iya ƙoƙarina in yi magana da yarenku. Idan na kasa, zan yi amfani da Turanci.",
    yes: "Eh",
    no: "A'a"
  },
  pid: {
    welcome: "Howfar! I be your FarmGuard friend. I go help you keep your crops fresh so you go fit make more money.",
    choose_lang: "Howfar! Which language you wan use — English, Hausa, or Pidgin?",
    step_crop: "Wetin you harvest?",
    step_harvest_time: "When you harvest am — today, yesterday, or how many days ago?",
    step_storage: "How you dey keep am now — for open air, for sack or basket, for cool place, or for cold room?",
    step_market: "Which market you dey think of — Jos, Kaduna, or Abuja?",
    choose_mode: "How you wan use FarmGuard?",
    mode_text: "Read & Type",
    mode_voice: "Listen & Speak",
    voice_listening: "I dey listen...",
    voice_error: "Abeg no vex, I no hear wetin you talk. You fit talk am again?",
    
    crops: {
      tomato: "Tomato",
      pepper: "Pepper",
      leafy_greens: "Leafy Vegetable",
      onion: "Onions",
      irish_potato: "Irish Potatoes",
      cabbage: "Cabbage",
      green_pepper: "Green Peppers",
      watermelon: "Watermelon",
      green_peas: "Green Peas",
      other: "Other Produce"
    },
    
    harvest_times: {
      today: "Today",
      yesterday: "Yesterday",
      two_days: "2 days ago",
      three_days: "3 days ago",
      more: "More than 3 days ago"
    },
    
    storage_methods: {
      open_air: "Open air",
      sacks: "Sack bag",
      baskets: "Basket",
      shaded: "Cold/Shade place",
      cold_storage: "Cold room",
      none: "I no get special storage"
    },
    
    markets: {
      jos: "Jos (Local)",
      kaduna: "Kaduna",
      abuja: "Abuja"
    },
    
    spoilage_report: (crop: string, days: number) => 
      `Your ${crop} get like ${days} days before e go start to spoil. Try sell am before that time finish.`,
    general_estimate: "This one na just estimate, no be exact measurement.",
    tips_title: "See two things you fit do:",
    market_advice_title: "Market Advice:",
    whatsapp_template: (crop: string, harvest: string, quality_date: string, market: string, quantity: string, location: string, contact: string) =>
      `Howfar, I get ${crop} wey I harvest ${harvest}. E go good reach ${quality_date}. I dey send am go ${market} market. ${quantity ? 'Quantity: ' + quantity : ''} ${location ? 'Location: ' + location : ''} ${contact ? 'Contact: ' + contact : ''}`,
    
    next: "Next",
    back: "Back",
    finish: "Finish",
    start_over: "Start Over",
    ask_whatsapp: "You wan short message wey you fit send to buyer?",
    ask_quantity: "How many you get?",
    ask_location: "Where your farm or shop dey?",
    ask_contact: "Which number buyer go call?",
    placeholder_quantity: "Put quantity",
    placeholder_location: "Put location",
    placeholder_contact: "Put phone number",
    other_lang_msg: "I go try my best to speak your language. If I no fit, I go use English.",
    yes: "Yes",
    no: "No"
  }
};
