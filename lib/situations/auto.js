// An auto ride. NOT YET CHECKED by a native speaker in any language.
export const situation = { name: 'Auto ride', place: 'In the auto', speaker: 'Auto driver', done: 'You took an auto', topics: ['go', 'fare', 'stop'] };

export const phrases = {
  'hi-IN': {
    go: { text: 'स्टेशन जाना है', roman: 'steshan jaana hai' },
    fare: { text: 'कितना लेंगे?', roman: 'kitna lenge?' },
    stop: { text: 'यहाँ रोक दीजिए', roman: 'yahaan rok dijiye' },
  },
  'kn-IN': {
    go: { text: 'ಸ್ಟೇಷನ್‌ಗೆ ಹೋಗಬೇಕು', roman: 'steshange hogabeku' },
    fare: { text: 'ಎಷ್ಟು ತಗೋತೀರಾ?', roman: 'eshtu tagoteeraa?' },
    stop: { text: 'ಇಲ್ಲಿ ನಿಲ್ಲಿಸಿ', roman: 'illi nillisi' },
  },
  'ta-IN': {
    go: { text: 'ஸ்டேஷன் போகணும்', roman: 'steshan poganum' },
    fare: { text: 'எவ்வளவு ஆகும்?', roman: 'evvalavu aagum?' },
    stop: { text: 'இங்க நிறுத்துங்க', roman: 'inga niruthunga' },
  },
  'te-IN': {
    go: { text: 'స్టేషన్‌కి వెళ్ళాలి', roman: 'steshanki vellaali' },
    fare: { text: 'ఎంత తీసుకుంటారు?', roman: 'enta teesukuntaaru?' },
    stop: { text: 'ఇక్కడ ఆపండి', roman: 'ikkada aapandi' },
  },
  'mr-IN': {
    go: { text: 'स्टेशनला जायचं आहे', roman: 'steshanla jaaycha aahe' },
    fare: { text: 'किती घेणार?', roman: 'kiti ghenaar?' },
    stop: { text: 'इथे थांबवा', roman: 'ithe thaambva' },
  },
  'bn-IN': {
    go: { text: 'স্টেশন যাব', roman: 'steshon jaabo' },
    fare: { text: 'কত নেবেন?', roman: 'koto neben?' },
    stop: { text: 'এখানে থামান', roman: 'ekhaane thaamaan' },
  },
  'gu-IN': {
    go: { text: 'સ્ટેશન જવું છે', roman: 'steshan javu chhe' },
    fare: { text: 'કેટલા લેશો?', roman: 'ketla lesho?' },
    stop: { text: 'અહીં ઊભી રાખો', roman: 'ahi oobhi raakho' },
  },
  'ml-IN': {
    go: { text: 'സ്റ്റേഷനിൽ പോകണം', roman: 'steshanil pokanam' },
    fare: { text: 'എത്ര ആകും?', roman: 'ethra aakum?' },
    stop: { text: 'ഇവിടെ നിർത്തൂ', roman: 'ivide nirthoo' },
  },
  'pa-IN': {
    go: { text: 'ਸਟੇਸ਼ਨ ਜਾਣਾ ਹੈ', roman: 'steshan jaana hai' },
    fare: { text: 'ਕਿੰਨੇ ਲਓਗੇ?', roman: 'kinne laoge?' },
    stop: { text: 'ਇੱਥੇ ਰੋਕ ਦਿਓ', roman: 'itthe rok dio' },
  },
  'od-IN': {
    go: { text: 'ଷ୍ଟେସନ ଯିବି', roman: 'steshan jibi' },
    fare: { text: 'କେତେ ନେବେ?', roman: 'kete nebe?' },
    stop: { text: 'ଏଠି ରଖନ୍ତୁ', roman: 'ethi rakhantu' },
  },
  'en-IN': {
    go: { text: 'I want to go to the station', roman: '' },
    fare: { text: 'How much will you charge?', roman: '' },
    stop: { text: 'Stop here, please', roman: '' },
  },
};

// Speech to text may write "station" in Latin letters.
export const aliases = {
  'hi-IN': { station: 'स्टेशन' }, 'kn-IN': { station: 'ಸ್ಟೇಷನ್‌ಗೆ' }, 'ta-IN': { station: 'ஸ்டேஷன்' },
  'te-IN': { station: 'స్టేషన్‌కి' }, 'mr-IN': { station: 'स्टेशनला' }, 'bn-IN': { station: 'স্টেশন' },
  'gu-IN': { station: 'સ્ટેશન' }, 'ml-IN': { station: 'സ്റ്റേഷനിൽ' }, 'pa-IN': { station: 'ਸਟੇਸ਼ਨ' },
  'od-IN': { station: 'ଷ୍ଟେସନ' }, 'en-IN': {},
};

// What the driver says.
export const speaker = {
  'hi-IN': { go: 'कहाँ जाना है?', fare: 'ठीक है, बैठिए।', stop: 'स्टेशन आ गया।', auto_end: 'सौ रुपये।' },
  'kn-IN': { go: 'ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?', fare: 'ಸರಿ, ಕೂತ್ಕೊಳ್ಳಿ.', stop: 'ಸ್ಟೇಷನ್ ಬಂತು.', auto_end: 'ನೂರು ರೂಪಾಯಿ.' },
  'ta-IN': { go: 'எங்க போகணும்?', fare: 'சரி, உட்காருங்க.', stop: 'ஸ்டேஷன் வந்தாச்சு.', auto_end: 'நூறு ரூபாய்.' },
  'te-IN': { go: 'ఎక్కడికి వెళ్ళాలి?', fare: 'సరే, కూర్చోండి.', stop: 'స్టేషన్ వచ్చింది.', auto_end: 'వంద రూపాయలు.' },
  'mr-IN': { go: 'कुठे जायचं आहे?', fare: 'ठीक आहे, बसा.', stop: 'स्टेशन आलं.', auto_end: 'शंभर रुपये.' },
  'bn-IN': { go: 'কোথায় যাবেন?', fare: 'ঠিক আছে, বসুন।', stop: 'স্টেশন এসে গেছে।', auto_end: 'একশো টাকা।' },
  'gu-IN': { go: 'ક્યાં જવું છે?', fare: 'સારું, બેસો.', stop: 'સ્ટેશન આવી ગયું.', auto_end: 'સો રૂપિયા.' },
  'ml-IN': { go: 'എവിടെ പോകണം?', fare: 'ശരി, ഇരിക്കൂ.', stop: 'സ്റ്റേഷൻ എത്തി.', auto_end: 'നൂറ് രൂപ.' },
  'pa-IN': { go: 'ਕਿੱਥੇ ਜਾਣਾ ਹੈ?', fare: 'ਠੀਕ ਹੈ, ਬੈਠੋ।', stop: 'ਸਟੇਸ਼ਨ ਆ ਗਿਆ।', auto_end: 'ਸੌ ਰੁਪਏ।' },
  'od-IN': { go: 'କୁଆଡ଼େ ଯିବେ?', fare: 'ଠିକ୍ ଅଛି, ବସନ୍ତୁ।', stop: 'ଷ୍ଟେସନ ଆସିଗଲା।', auto_end: 'ଶହେ ଟଙ୍କା।' },
  'en-IN': { go: 'Where to?', fare: 'Alright, get in.', stop: "Here's the station.", auto_end: 'A hundred rupees.' },
};

export const cognates = {
  go: [
    { 'hi-IN': 'स्टेशन', 'kn-IN': 'ಸ್ಟೇಷನ್', 'ta-IN': 'ஸ்டேஷன்', 'te-IN': 'స్టేషన్', 'mr-IN': 'स्टेशन', 'bn-IN': 'স্টেশন', 'gu-IN': 'સ્ટેશન', 'pa-IN': 'ਸਟੇਸ਼ਨ', 'od-IN': 'ଷ୍ଟେସନ', 'en-IN': 'station' },
  ],
  stop: [{ 'hi-IN': 'रोक', 'pa-IN': 'ਰੋਕ' }],
};

export const lines = {
  'en-IN': {
    hello_auto: "Hi! I'm your teacher. In a few minutes you'll take an auto in a new language.",
    lead_go: "First, let's tell the driver where to go. You want to say:",
    lead_fare: "Now let's ask the fare. You want to say:",
    lead_stop: "Last one. Let's ask the driver to stop. You want to say:",
    scene_auto: "Now the real thing. You've waved down an auto, and the driver is talking to you. Answer them.",
    finish_auto: 'You just took an auto in a new language. Try it on your next ride!',
  },
  'hi-IN': {
    hello_auto: 'नमस्ते! मैं आपकी टीचर हूँ। कुछ ही मिनटों में आप एक नई भाषा में ऑटो लेंगे।',
    lead_go: 'सबसे पहले, ऑटो वाले को बताते हैं कि कहाँ जाना है। आप कहना चाहते हैं:',
    lead_fare: 'अब किराया पूछते हैं। आप कहना चाहते हैं:',
    lead_stop: 'आख़िरी वाक्य। अब ऑटो रुकवाते हैं। आप कहना चाहते हैं:',
    scene_auto: 'अब असली मौक़ा। आपने ऑटो रोका है, और ऑटो वाले आपसे बात कर रहे हैं। उन्हें जवाब दीजिए।',
    finish_auto: 'आपने अभी एक नई भाषा में ऑटो ले लिया। अगली सवारी में आज़माइए!',
  },
};
