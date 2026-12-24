// Everything the teacher can say that is written by hand.
// To add a language: add it to LANGUAGES, PHRASES, STALL and (where a word is shared) COGNATES,
// here and in each file under situations/.
// Have a native speaker check each block before you show it to people.

import * as auto from './situations/auto.js';
import * as market from './situations/market.js';

export const LANGUAGES = {
  'hi-IN': { name: 'हिन्दी', english: 'Hindi' },
  'kn-IN': { name: 'ಕನ್ನಡ', english: 'Kannada' },
  'ta-IN': { name: 'தமிழ்', english: 'Tamil' },
  'te-IN': { name: 'తెలుగు', english: 'Telugu' },
  'mr-IN': { name: 'मराठी', english: 'Marathi' },
  'bn-IN': { name: 'বাংলা', english: 'Bengali' },
  'gu-IN': { name: 'ગુજરાતી', english: 'Gujarati' },
  'ml-IN': { name: 'മലയാളം', english: 'Malayalam' },
  'pa-IN': { name: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  'od-IN': { name: 'ଓଡ଼ିଆ', english: 'Odia' },
  'en-IN': { name: 'English', english: 'English' },
};

export const DEFAULT_PAIR = { from: 'hi-IN', to: 'kn-IN' };

// Where a lesson takes place. Topic names must be unique across situations.
// More situations live in situations/ and are merged in at the end of this file.
export const SITUATIONS = {
  coffee: { name: 'Coffee stall', place: 'At the coffee stall', speaker: 'Coffee stall', done: 'You ordered a coffee', topics: ['coffee', 'sugar', 'price'] },
};

// The same sentences in every language. A phrase's meaning, for the
// learner, is simply the same entry in the learner's own language.
export const PHRASES = {
  'hi-IN': {
    coffee: { text: 'एक कॉफ़ी दीजिए', roman: 'ek kofi dijiye' },
    sugar: { text: 'शक्कर कम डालिए', roman: 'shakkar kam daliye' },
    price: { text: 'कितना हुआ?', roman: 'kitna hua?' },
  },
  'kn-IN': {
    coffee: { text: 'ಒಂದು ಕಾಫಿ ಕೊಡಿ', roman: 'ondu kaafi kodi' },
    sugar: { text: 'ಸಕ್ಕರೆ ಕಮ್ಮಿ ಹಾಕಿ', roman: 'sakkare kammi haaki' },
    price: { text: 'ಎಷ್ಟು ಆಯ್ತು?', roman: 'eshtu aaytu?' },
  },
  'ta-IN': {
    coffee: { text: 'ஒரு காபி கொடுங்க', roman: 'oru kaapi kodunga' },
    sugar: { text: 'சர்க்கரை கம்மியா போடுங்க', roman: 'sakkarai kammiyaa podunga' },
    price: { text: 'எவ்வளவு ஆச்சு?', roman: 'evvalavu aachu?' },
  },
  'te-IN': {
    coffee: { text: 'ఒక కాఫీ ఇవ్వండి', roman: 'oka kaafee ivvandi' },
    sugar: { text: 'చక్కెర తక్కువ వేయండి', roman: 'chakkera takkuva veyandi' },
    price: { text: 'ఎంత అయింది?', roman: 'enta ayindi?' },
  },
  'mr-IN': {
    coffee: { text: 'एक कॉफी द्या', roman: 'ek kofi dya' },
    sugar: { text: 'साखर कमी घाला', roman: 'saakhar kami ghaala' },
    price: { text: 'किती झाले?', roman: 'kiti jhaale?' },
  },
  'bn-IN': {
    coffee: { text: 'একটা কফি দিন', roman: 'ekta kofi din' },
    sugar: { text: 'চিনি কম দিন', roman: 'chini kom din' },
    price: { text: 'কত হলো?', roman: 'koto holo?' },
  },
  'gu-IN': {
    coffee: { text: 'એક કોફી આપો', roman: 'ek kofi aapo' },
    sugar: { text: 'ખાંડ ઓછી નાખજો', roman: 'khaand ochhi naakhjo' },
    price: { text: 'કેટલા થયા?', roman: 'ketla thaya?' },
  },
  'ml-IN': {
    coffee: { text: 'ഒരു കാപ്പി തരൂ', roman: 'oru kaappi tharoo' },
    sugar: { text: 'പഞ്ചസാര കുറച്ച് മതി', roman: 'panchasaara kurachu mathi' },
    price: { text: 'എത്ര ആയി?', roman: 'ethra aayi?' },
  },
  'pa-IN': {
    coffee: { text: 'ਇੱਕ ਕੌਫ਼ੀ ਦਿਓ', roman: 'ikk kofi dio' },
    sugar: { text: 'ਖੰਡ ਘੱਟ ਪਾਓ', roman: 'khand ghatt paao' },
    price: { text: 'ਕਿੰਨੇ ਹੋਏ?', roman: 'kinne hoe?' },
  },
  'od-IN': {
    coffee: { text: 'ଗୋଟିଏ କଫି ଦିଅନ୍ତୁ', roman: 'gotie kofi diantu' },
    sugar: { text: 'ଚିନି କମ୍ ଦିଅନ୍ତୁ', roman: 'chini kam diantu' },
    price: { text: 'କେତେ ହେଲା?', roman: 'kete hela?' },
  },
  'en-IN': {
    coffee: { text: 'One coffee, please', roman: '' },
    sugar: { text: 'Less sugar, please', roman: '' },
    price: { text: 'How much is it?', roman: '' },
  },
};

// Speech to text may write a loanword in Latin letters or a number as a digit.
// Both mean the learner said the right word.
export const ALIASES = {
  'hi-IN': { coffee: 'कॉफ़ी', 1: 'एक' },
  'kn-IN': { coffee: 'ಕಾಫಿ', 1: 'ಒಂದು' },
  'ta-IN': { coffee: 'காபி', 1: 'ஒரு' },
  'te-IN': { coffee: 'కాఫీ', 1: 'ఒక' },
  'mr-IN': { coffee: 'कॉफी', 1: 'एक' },
  'bn-IN': { coffee: 'কফি', 1: 'একটা' },
  'gu-IN': { coffee: 'કોફી', 1: 'એક' },
  'ml-IN': { coffee: 'കാപ്പി', 1: 'ഒരു' },
  'pa-IN': { coffee: 'ਕੌਫ਼ੀ', 1: 'ਇੱਕ' },
  'od-IN': { coffee: 'କଫି', 1: 'ଗୋଟିଏ' },
  'en-IN': { 1: 'one' },
};

// What the person behind the counter says in the role play.
export const STALL = {
  'hi-IN': { coffee: 'क्या चाहिए?', sugar: 'शक्कर कितनी डालूँ?', price: 'लीजिए, कॉफ़ी।', coffee_end: 'बीस रुपये।' },
  'kn-IN': { coffee: 'ಏನು ಬೇಕು?', sugar: 'ಸಕ್ಕರೆ ಎಷ್ಟು ಹಾಕಲಿ?', price: 'ತಗೊಳ್ಳಿ, ಕಾಫಿ.', coffee_end: 'ಇಪ್ಪತ್ತು ರೂಪಾಯಿ.' },
  'ta-IN': { coffee: 'என்ன வேணும்?', sugar: 'சர்க்கரை எவ்வளவு போடட்டும்?', price: 'இந்தாங்க, காபி.', coffee_end: 'இருபது ரூபாய்.' },
  'te-IN': { coffee: 'ఏం కావాలి?', sugar: 'చక్కెర ఎంత వేయాలి?', price: 'తీసుకోండి, కాఫీ.', coffee_end: 'ఇరవై రూపాయలు.' },
  'mr-IN': { coffee: 'काय हवं?', sugar: 'साखर किती घालू?', price: 'घ्या, कॉफी.', coffee_end: 'वीस रुपये.' },
  'bn-IN': { coffee: 'কী লাগবে?', sugar: 'চিনি কতটা দেব?', price: 'এই নিন, কফি।', coffee_end: 'কুড়ি টাকা।' },
  'gu-IN': { coffee: 'શું જોઈએ?', sugar: 'ખાંડ કેટલી નાખું?', price: 'લો, કોફી.', coffee_end: 'વીસ રૂપિયા.' },
  'ml-IN': { coffee: 'എന്ത് വേണം?', sugar: 'പഞ്ചസാര എത്ര വേണം?', price: 'ഇതാ, കാപ്പി.', coffee_end: 'ഇരുപത് രൂപ.' },
  'pa-IN': { coffee: 'ਕੀ ਚਾਹੀਦਾ ਹੈ?', sugar: 'ਖੰਡ ਕਿੰਨੀ ਪਾਵਾਂ?', price: 'ਲਓ, ਕੌਫ਼ੀ।', coffee_end: 'ਵੀਹ ਰੁਪਏ।' },
  'od-IN': { coffee: 'କଣ ଦରକାର?', sugar: 'ଚିନି କେତେ ଦେବି?', price: 'ନିଅନ୍ତୁ, କଫି।', coffee_end: 'କୋଡ଼ିଏ ଟଙ୍କା।' },
  'en-IN': { coffee: 'What would you like?', sugar: 'How much sugar?', price: "Here's your coffee.", coffee_end: 'Twenty rupees.' },
};

// Words the two languages share. The teacher points them out: "you already
// know this one". Only list words that really are related.
export const COGNATES = {
  sugar: [
    { 'hi-IN': 'शक्कर', 'kn-IN': 'ಸಕ್ಕರೆ', 'ta-IN': 'சர்க்கரை', 'te-IN': 'చక్కెర', 'mr-IN': 'साखर', 'en-IN': 'sugar' },
    { 'hi-IN': 'कम', 'kn-IN': 'ಕಮ್ಮಿ', 'ta-IN': 'கம்மி', 'mr-IN': 'कमी', 'bn-IN': 'কম', 'od-IN': 'କମ୍' },
    { 'gu-IN': 'ખાંડ', 'pa-IN': 'ਖੰਡ' },
  ],
};

// The teacher's own lines. Hindi and English are written by hand; any other
// learner language is translated from English once, then kept in .cache/.
export const LINES = {
  'en-IN': {
    hello_coffee: "Hi! I'm your teacher. In a few minutes you'll order a coffee in a new language.",
    how: "You don't have to read anything. Listen, and speak when I stop. If you have a question, just ask me in your own language.",
    lead_coffee: "First, let's ask for a coffee. You want to say:",
    lead_sugar: "Now let's ask for less sugar. You want to say:",
    lead_price: "Last one. Let's ask how much it costs. You want to say:",
    here: "Here's how you say it:",
    known: 'You already know part of this. Your word:',
    becomes: 'here becomes:',
    now: 'Now you say it.',
    praise_1: "Yes, that's it!",
    praise_2: 'Lovely. I understood every word.',
    praise_3: 'Perfect!',
    almost: 'So close! One part got lost. Listen to it slowly:',
    whole: 'And now the whole sentence:',
    retry: "Let's try that once more. Listen:",
    unheard: "I couldn't hear you. Tap the button and say it a little louder.",
    moveon: "That's a tricky one, and that's fine. We'll keep going.",
    back: "Let's go back to our sentence:",
    scene_coffee: "Now the real thing. You're at a coffee stall, and the person behind the counter is talking to you. Answer them.",
    finish_coffee: 'You just ordered a coffee in a new language. Try it on someone today!',
  },
  'hi-IN': {
    hello_coffee: 'नमस्ते! मैं आपकी टीचर हूँ। कुछ ही मिनटों में आप एक नई भाषा में कॉफ़ी मँगवाएँगे।',
    how: 'कुछ पढ़ना नहीं है। बस सुनिए, और जब मैं रुकूँ, तब बोलिए। कोई सवाल हो, तो अपनी भाषा में ही पूछ लीजिए।',
    lead_coffee: 'सबसे पहले, कॉफ़ी माँगते हैं। आप कहना चाहते हैं:',
    lead_sugar: 'अब शक्कर कम करवाते हैं। आप कहना चाहते हैं:',
    lead_price: 'आख़िरी वाक्य। अब दाम पूछते हैं। आप कहना चाहते हैं:',
    here: 'इसे ऐसे कहते हैं:',
    known: 'इसमें से कुछ आप पहले से जानते हैं। आपका शब्द:',
    becomes: 'यहाँ बन जाता है:',
    now: 'अब आप बोलिए।',
    praise_1: 'बिलकुल सही!',
    praise_2: 'बहुत बढ़िया। हर शब्द समझ आया।',
    praise_3: 'वाह, एकदम सही!',
    almost: 'बस ज़रा सी कमी रह गई। यह हिस्सा धीरे से सुनिए:',
    whole: 'अब पूरा वाक्य:',
    retry: 'एक बार फिर कोशिश करते हैं। सुनिए:',
    unheard: 'आपकी आवाज़ नहीं आई। बटन दबाकर थोड़ा ज़ोर से बोलिए।',
    moveon: 'यह थोड़ा मुश्किल है, कोई बात नहीं। आगे बढ़ते हैं।',
    back: 'चलिए, अपने वाक्य पर लौटते हैं:',
    scene_coffee: 'अब असली मौक़ा। आप कॉफ़ी की दुकान पर हैं, और दुकानदार आपसे बात कर रहे हैं। उन्हें जवाब दीजिए।',
    finish_coffee: 'आपने अभी एक नई भाषा में कॉफ़ी मँगवा ली। आज ही किसी के साथ आज़माइए!',
  },
};

const MORE = { auto, market };
for (const [id, s] of Object.entries(MORE)) {
  SITUATIONS[id] = s.situation;
  for (const lang of Object.keys(LANGUAGES)) {
    Object.assign(PHRASES[lang], s.phrases[lang]);
    Object.assign(STALL[lang], s.speaker[lang]);
    Object.assign(ALIASES[lang], s.aliases[lang]);
  }
  Object.assign(COGNATES, s.cognates);
  for (const lang of Object.keys(LINES)) Object.assign(LINES[lang], s.lines[lang]);
}
