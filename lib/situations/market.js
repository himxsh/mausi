// A vegetable shop. NOT YET CHECKED by a native speaker in any language.
export const situation = { name: 'Vegetable shop', place: 'At the vegetable shop', speaker: 'Vegetable seller', done: 'You bought vegetables', topics: ['kilo', 'fresh', 'bargain'] };

export const phrases = {
  'hi-IN': {
    kilo: { text: 'एक किलो टमाटर दीजिए', roman: 'ek kilo tamaatar dijiye' },
    fresh: { text: 'ये ताज़े हैं?', roman: 'ye taaze hain?' },
    bargain: { text: 'थोड़ा कम कीजिए', roman: 'thoda kam kijiye' },
  },
  'kn-IN': {
    kilo: { text: 'ಒಂದು ಕಿಲೋ ಟೊಮೆಟೊ ಕೊಡಿ', roman: 'ondu kilo tometo kodi' },
    fresh: { text: 'ಇದು ತಾಜಾ ಇದೆಯಾ?', roman: 'idu taajaa ideyaa?' },
    bargain: { text: 'ಸ್ವಲ್ಪ ಕಮ್ಮಿ ಮಾಡಿ', roman: 'svalpa kammi maadi' },
  },
  'ta-IN': {
    kilo: { text: 'ஒரு கிலோ தக்காளி கொடுங்க', roman: 'oru kilo thakkaali kodunga' },
    fresh: { text: 'இது ஃப்ரெஷ்ஷா?', roman: 'idhu fresh-aa?' },
    bargain: { text: 'கொஞ்சம் கம்மி பண்ணுங்க', roman: 'konjam kammi pannunga' },
  },
  'te-IN': {
    kilo: { text: 'ఒక కిలో టమాటా ఇవ్వండి', roman: 'oka kilo tamaataa ivvandi' },
    fresh: { text: 'ఇవి తాజాగా ఉన్నాయా?', roman: 'ivi taajaagaa unnaayaa?' },
    bargain: { text: 'కొంచెం తగ్గించండి', roman: 'konchem tagginchandi' },
  },
  'mr-IN': {
    kilo: { text: 'एक किलो टोमॅटो द्या', roman: 'ek kilo tomato dya' },
    fresh: { text: 'हे ताजे आहेत का?', roman: 'he taaje aahet ka?' },
    bargain: { text: 'थोडं कमी करा', roman: 'thoda kami kara' },
  },
  'bn-IN': {
    kilo: { text: 'এক কিলো টমেটো দিন', roman: 'ek kilo tometo din' },
    fresh: { text: 'এগুলো টাটকা?', roman: 'egulo taatka?' },
    bargain: { text: 'একটু কম করুন', roman: 'ektu kom korun' },
  },
  'gu-IN': {
    kilo: { text: 'એક કિલો ટામેટાં આપો', roman: 'ek kilo taameta aapo' },
    fresh: { text: 'આ તાજાં છે?', roman: 'aa taaja chhe?' },
    bargain: { text: 'થોડું ઓછું કરો', roman: 'thodu ochhu karo' },
  },
  'ml-IN': {
    kilo: { text: 'ഒരു കിലോ തക്കാളി തരൂ', roman: 'oru kilo thakkaali tharoo' },
    fresh: { text: 'ഇത് ഫ്രഷ് ആണോ?', roman: 'ithu fresh aano?' },
    bargain: { text: 'വില കുറയ്ക്കാമോ?', roman: 'vila kuraykkaamo?' },
  },
  'pa-IN': {
    kilo: { text: 'ਇੱਕ ਕਿਲੋ ਟਮਾਟਰ ਦਿਓ', roman: 'ikk kilo tamaatar dio' },
    fresh: { text: 'ਇਹ ਤਾਜ਼ੇ ਹਨ?', roman: 'eh taaze han?' },
    bargain: { text: 'ਥੋੜ੍ਹਾ ਘੱਟ ਕਰੋ', roman: 'thorha ghatt karo' },
  },
  'od-IN': {
    kilo: { text: 'ଏକ କିଲୋ ଟମାଟୋ ଦିଅନ୍ତୁ', roman: 'eka kilo tamaato diantu' },
    fresh: { text: 'ଏଗୁଡ଼ିକ ତାଜା କି?', roman: 'egudika taajaa ki?' },
    bargain: { text: 'ଟିକେ କମ୍ କରନ୍ତୁ', roman: 'tike kam karantu' },
  },
  'en-IN': {
    kilo: { text: 'One kilo of tomatoes, please', roman: '' },
    fresh: { text: 'Are these fresh?', roman: '' },
    bargain: { text: 'A little less, please', roman: '' },
  },
};

// Loanwords that speech to text may write in Latin letters.
export const aliases = {
  'hi-IN': { kilo: 'किलो' },
  'kn-IN': { kilo: 'ಕಿಲೋ', tomato: 'ಟೊಮೆಟೊ' },
  'ta-IN': { kilo: 'கிலோ', fresh: 'ஃப்ரெஷ்ஷா' },
  'te-IN': { kilo: 'కిలో' },
  'mr-IN': { kilo: 'किलो', tomato: 'टोमॅटो' },
  'bn-IN': { kilo: 'কিলো', tomato: 'টমেটো' },
  'gu-IN': { kilo: 'કિલો' },
  'ml-IN': { kilo: 'കിലോ', fresh: 'ഫ്രഷ്' },
  'pa-IN': { kilo: 'ਕਿਲੋ' },
  'od-IN': { kilo: 'କିଲୋ', tomato: 'ଟମାଟୋ' },
  'en-IN': {},
};

// What the seller says.
export const speaker = {
  'hi-IN': { kilo: 'क्या दूँ?', fresh: 'ये लीजिए, टमाटर।', bargain: 'चालीस रुपये।', market_end: 'ठीक है, पैंतीस दीजिए।' },
  'kn-IN': { kilo: 'ಏನು ಕೊಡ್ಲಿ?', fresh: 'ತಗೊಳ್ಳಿ, ಟೊಮೆಟೊ.', bargain: 'ನಲವತ್ತು ರೂಪಾಯಿ.', market_end: 'ಸರಿ, ಮೂವತ್ತೈದು ಕೊಡಿ.' },
  'ta-IN': { kilo: 'என்ன வேணும்?', fresh: 'இந்தாங்க, தக்காளி.', bargain: 'நாற்பது ரூபாய்.', market_end: 'சரி, முப்பத்தஞ்சு கொடுங்க.' },
  'te-IN': { kilo: 'ఏం ఇవ్వాలి?', fresh: 'తీసుకోండి, టమాటా.', bargain: 'నలభై రూపాయలు.', market_end: 'సరే, ముప్పై ఐదు ఇవ్వండి.' },
  'mr-IN': { kilo: 'काय देऊ?', fresh: 'घ्या, टोमॅटो.', bargain: 'चाळीस रुपये.', market_end: 'ठीक आहे, पस्तीस द्या.' },
  'bn-IN': { kilo: 'কী দেব?', fresh: 'এই নিন, টমেটো।', bargain: 'চল্লিশ টাকা।', market_end: 'ঠিক আছে, পঁয়ত্রিশ দিন।' },
  'gu-IN': { kilo: 'શું આપું?', fresh: 'લો, ટામેટાં.', bargain: 'ચાલીસ રૂપિયા.', market_end: 'સારું, પાંત્રીસ આપો.' },
  'ml-IN': { kilo: 'എന്ത് വേണം?', fresh: 'ഇതാ, തക്കാളി.', bargain: 'നാൽപ്പത് രൂപ.', market_end: 'ശരി, മുപ്പത്തഞ്ച് തരൂ.' },
  'pa-IN': { kilo: 'ਕੀ ਦੇਵਾਂ?', fresh: 'ਲਓ, ਟਮਾਟਰ।', bargain: 'ਚਾਲੀ ਰੁਪਏ।', market_end: 'ਠੀਕ ਹੈ, ਪੈਂਤੀ ਦਿਓ।' },
  'od-IN': { kilo: 'କଣ ଦେବି?', fresh: 'ନିଅନ୍ତୁ, ଟମାଟୋ।', bargain: 'ଚାଳିଶ ଟଙ୍କା।', market_end: 'ଠିକ୍ ଅଛି, ପଇଁତିରିଶ ଦିଅନ୍ତୁ।' },
  'en-IN': { kilo: 'What can I get you?', fresh: 'Here are your tomatoes.', bargain: 'Forty rupees.', market_end: 'Alright, give me thirty-five.' },
};

export const cognates = {
  kilo: [
    { 'hi-IN': 'टमाटर', 'kn-IN': 'ಟೊಮೆಟೊ', 'te-IN': 'టమాటా', 'mr-IN': 'टोमॅटो', 'bn-IN': 'টমেটো', 'gu-IN': 'ટામેટાં', 'pa-IN': 'ਟਮਾਟਰ', 'od-IN': 'ଟମାଟୋ', 'en-IN': 'tomato' },
    { 'ta-IN': 'தக்காளி', 'ml-IN': 'തക്കാളി' },
  ],
  fresh: [
    { 'hi-IN': 'ताज़े', 'kn-IN': 'ತಾಜಾ', 'te-IN': 'తాజాగా', 'mr-IN': 'ताजे', 'gu-IN': 'તાજાં', 'pa-IN': 'ਤਾਜ਼ੇ', 'od-IN': 'ତାଜା' },
  ],
  bargain: [
    { 'hi-IN': 'कम', 'kn-IN': 'ಕಮ್ಮಿ', 'ta-IN': 'கம்மி', 'mr-IN': 'कमी', 'bn-IN': 'কম', 'od-IN': 'କମ୍' },
    { 'hi-IN': 'थोड़ा', 'mr-IN': 'थोडं', 'gu-IN': 'થોડું', 'pa-IN': 'ਥੋੜ੍ਹਾ' },
    { 'ta-IN': 'கொஞ்சம்', 'te-IN': 'కొంచెం' },
  ],
};

export const lines = {
  'en-IN': {
    hello_market: "Hi! I'm your teacher. In a few minutes you'll buy vegetables in a new language.",
    lead_kilo: "First, let's ask for tomatoes. You want to say:",
    lead_fresh: "Now let's check that they're fresh. You want to say:",
    lead_bargain: "Last one. Let's bargain a little. You want to say:",
    scene_market: "Now the real thing. You're at a vegetable shop, and the seller is talking to you. Answer them.",
    finish_market: 'You just bought vegetables in a new language, and got a better price. Try it at the market!',
  },
  'hi-IN': {
    hello_market: 'नमस्ते! मैं आपकी टीचर हूँ। कुछ ही मिनटों में आप एक नई भाषा में सब्ज़ी ख़रीदेंगे।',
    lead_kilo: 'सबसे पहले, टमाटर माँगते हैं। आप कहना चाहते हैं:',
    lead_fresh: 'अब पूछते हैं कि टमाटर ताज़े हैं या नहीं। आप कहना चाहते हैं:',
    lead_bargain: 'आख़िरी वाक्य। अब थोड़ा मोल-भाव करते हैं। आप कहना चाहते हैं:',
    scene_market: 'अब असली मौक़ा। आप सब्ज़ी की दुकान पर हैं, और दुकानदार आपसे बात कर रहे हैं। उन्हें जवाब दीजिए।',
    finish_market: 'आपने अभी एक नई भाषा में सब्ज़ी ख़रीद ली, और दाम भी कम करवा लिया। बाज़ार में आज़माइए!',
  },
};
