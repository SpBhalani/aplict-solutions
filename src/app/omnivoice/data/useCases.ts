/**
 * Use-case player scripts and engine logs.
 *
 * TODO: these conversations are DRAFTS written for the demo (no business names, no figures).
 * Have a native speaker review the Hindi, Gujarati and Marathi lines, and replace anything with the
 * approved scripts if they differ. Log timings are illustrative and the page says so.
 *
 * Audio: public/omnivoice/audio/<useCaseId>/<lang>/<turnIndex>.mp3, then put that URL
 * ("/omnivoice/audio/...") in `audio[lang]`. Empty = timed captions only.
 */
export type Direction = 'inbound' | 'outbound';
export type Lang = 'en' | 'hi' | 'gu' | 'mr';
export type Localised = Record<Lang, string>;

export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'EN' }, { id: 'hi', label: 'Hindi' }, { id: 'gu', label: 'Gujarati' }, { id: 'mr', label: 'Marathi' },
];

export type Stage = 'listen' | 'transcribe' | 'decide' | 'knowledge' | 'think' | 'act' | 'speak';

export type BusinessEvent =
  | { type: 'crm'; fields: { label: string; value: string }[] }
  | { type: 'whatsapp'; text: string }
  | { type: 'calendar'; slot: string }
  | { type: 'ticket'; number: string }
  | { type: 'human'; note: string };

export interface LogStep {
  stage: Stage;
  tag: string;
  message: string;
  /** illustrative processing time shown in the log */
  ms: number;
  event?: BusinessEvent;
}

export interface Turn {
  speaker: 'customer' | 'ai';
  text: Localised;
  audio: Localised;
  /** speech length in ms; 0 = estimate from the text length */
  durationMs: number;
  /** engine work this turn triggers (after a customer line) */
  pipelineSteps: LogStep[];
}

export interface UseCase {
  id: string;
  direction: Direction;
  title: string;
  icon: 'reception' | 'help' | 'sales' | 'lead' | 'cart' | 'feedback';
  scenario: string;
  persona: string;
  languages: Lang[];
  turns: Turn[];
  summary: { outcome: string; fieldsCaptured: string; nextAction: string };
}

const none = (): Localised => ({ en: '', hi: '', gu: '', mr: '' });
/** One line in four languages: English, Hindi, Gujarati, Marathi. */
const L = (en: string, hi: string, gu: string, mr: string): Localised => ({ en, hi, gu, mr });
const turn = (speaker: Turn['speaker'], text: Localised, pipelineSteps: LogStep[] = []): Turn => ({
  speaker, text, audio: none(), durationMs: 0, pipelineSteps,
});
const agent = (text: Localised) => turn('ai', text);
const caller = (text: Localised, intent: string, ...actions: LogStep[]) =>
  turn('customer', text, [{ stage: 'decide', tag: 'INTENT', message: intent, ms: 64 }, ...actions]);

const rag = (query: string, found: string): LogStep[] => [
  { stage: 'knowledge', tag: 'RAG', message: `search: ${query}`, ms: 31 },
  { stage: 'knowledge', tag: 'RAG', message: `found: ${found}`, ms: 47 },
];
const crm = (...pairs: [string, string][]): LogStep => ({
  stage: 'act', tag: 'CRM', message: `saved ${pairs.map(([k]) => k.toLowerCase()).join(', ')}`, ms: 88,
  event: { type: 'crm', fields: pairs.map(([label, value]) => ({ label, value })) },
});
const whatsapp = (text: string): LogStep => ({ stage: 'act', tag: 'WHATSAPP', message: `sent: ${text}`, ms: 142, event: { type: 'whatsapp', text } });
const calendar = (slot: string): LogStep => ({ stage: 'act', tag: 'CALENDAR', message: `slot booked: ${slot}`, ms: 96, event: { type: 'calendar', slot } });
const ticket = (number: string): LogStep => ({ stage: 'act', tag: 'TICKET', message: `created ${number}`, ms: 104, event: { type: 'ticket', number } });
const human = (note: string): LogStep => ({ stage: 'act', tag: 'HANDOVER', message: `to team: ${note}`, ms: 120, event: { type: 'human', note } });

const make = (u: Omit<UseCase, 'languages' | 'persona'> & { persona?: string }): UseCase => ({
  persona: 'Caller', languages: ['en', 'hi', 'gu', 'mr'], ...u,
});

export const USE_CASES: UseCase[] = [
  make({
    id: 'receptionist', direction: 'inbound', title: '24/7 Receptionist', icon: 'reception',
    scenario: 'A customer calls a vehicle workshop after closing time to book a service.',
    turns: [
      agent(L('Hello, thank you for calling. The workshop is closed right now, but I can help. What do you need?',
        'नमस्ते, कॉल करने के लिए धन्यवाद। वर्कशॉप अभी बंद है, लेकिन मैं आपकी मदद कर सकता हूँ। बताइए, क्या चाहिए?',
        'નમસ્તે, કૉલ કરવા બદલ આભાર. વર્કશૉપ હમણાં બંધ છે, પણ હું તમારી મદદ કરી શકું છું. કહો, શું જોઈએ છે?',
        'नमस्कार, कॉल केल्याबद्दल धन्यवाद. वर्कशॉप आत्ता बंद आहे, पण मी तुमची मदत करू शकतो. सांगा, काय हवं आहे?')),
      caller(L('My vehicle needs a service. Do you have a slot on Saturday?',
        'मेरी गाड़ी की service करानी है। क्या शनिवार को slot मिलेगा?',
        'મારી ગાડીની સર્વિસ કરાવવી છે. શનિવારે સ્લૉટ મળશે?',
        'माझ्या गाडीची सर्व्हिस करायची आहे. शनिवारी स्लॉट मिळेल का?'),
        'book a service', ...rag('Saturday workshop timings', 'workshop timings'), crm(['Need', 'Vehicle service'], ['Day', 'Saturday'])),
      agent(L('Yes, we are open on Saturday. Would 10 in the morning suit you?',
        'जी, शनिवार को हम खुले रहते हैं। क्या सुबह 10 बजे का समय ठीक रहेगा?',
        'હા, શનિવારે અમે ખુલ્લા હોઈએ છીએ. શું સવારે 10 વાગ્યાનો સમય ચાલશે?',
        'हो, शनिवारी आम्ही उघडे असतो. सकाळी 10 वाजताची वेळ चालेल का?')),
      caller(L('10 is fine. Can you also tell me what documents to bring?',
        '10 बजे ठीक है। और ये भी बताइए कि कौन से documents लाने हैं?',
        '10 વાગ્યે ચાલશે. અને કયા દસ્તાવેજો લાવવાના છે એ પણ કહો.',
        '10 वाजता चालेल. आणि कोणती कागदपत्रे आणायची तेही सांगा.'),
        'confirm time, ask documents', calendar('Saturday, 10:00'), ...rag('documents for a service visit', 'service checklist'), crm(['Visit', 'Saturday 10:00'])),
      agent(L('Your slot is booked. Please bring the registration certificate and the service book. Shall I send the details on this number on WhatsApp?',
        'आपका slot book हो गया है। Registration certificate और service book साथ लाइए। क्या मैं details इसी नंबर पर WhatsApp कर दूँ?',
        'તમારો સ્લૉટ બુક થઈ ગયો છે. રજિસ્ટ્રેશન સર્ટિફિકેટ અને સર્વિસ બુક સાથે લાવજો. શું હું વિગતો આ જ નંબર પર WhatsApp કરી દઉં?',
        'तुमचा स्लॉट बुक झाला आहे. रजिस्ट्रेशन सर्टिफिकेट आणि सर्व्हिस बुक सोबत आणा. मी तपशील याच नंबरवर WhatsApp करू का?')),
      caller(L('Yes, please send it. Thank you.',
        'हाँ, भेज दीजिए। धन्यवाद।',
        'હા, મોકલી દો. આભાર.',
        'हो, पाठवा. धन्यवाद.'),
        'confirm WhatsApp', whatsapp('booking details and checklist'), crm(['Contact', 'WhatsApp confirmed'])),
      agent(L('Sent. See you on Saturday at 10. Have a good day!',
        'भेज दिया है। शनिवार को सुबह 10 बजे मिलते हैं। आपका दिन शुभ हो!',
        'મોકલી દીધું છે. શનિવારે સવારે 10 વાગ્યે મળીએ. તમારો દિવસ શુભ રહે!',
        'पाठवलं आहे. शनिवारी सकाळी 10 वाजता भेटू. तुमचा दिवस शुभ जावो!')),
    ],
    summary: { outcome: 'Service visit booked', fieldsCaptured: 'Need, day, visit time, WhatsApp consent', nextAction: 'Workshop expects the vehicle on Saturday' },
  }),
  make({
    id: 'helpline', direction: 'inbound', title: 'Helpline', icon: 'help',
    scenario: 'A customer reports a washing machine fault and asks for a person.',
    turns: [
      agent(L('Hello, you have reached customer support. How can I help you?',
        'नमस्ते, आप customer support से बात कर रहे हैं। मैं आपकी क्या मदद कर सकता हूँ?',
        'નમસ્તે, તમે કસ્ટમર સપોર્ટ સાથે વાત કરી રહ્યા છો. હું તમારી શું મદદ કરી શકું?',
        'नमस्कार, तुम्ही customer support शी बोलत आहात. मी तुमची काय मदत करू?')),
      caller(L('My washing machine is not draining water.',
        'मेरी washing machine से पानी बाहर नहीं निकल रहा है।',
        'મારી વૉશિંગ મશીનમાંથી પાણી બહાર નીકળતું નથી.',
        'माझ्या वॉशिंग मशीनमधून पाणी बाहेर जात नाही.'),
        'report a fault', ...rag('washing machine not draining', 'troubleshooting guide'), crm(['Issue', 'Not draining'])),
      agent(L('I am sorry about that. Please check that the drain pipe is not bent or blocked, then run the drain cycle once.',
        'इसके लिए खेद है। कृपया देखिए कि drain pipe मुड़ा या बंद तो नहीं है, फिर एक बार drain cycle चलाइए।',
        'તેના માટે દિલગીર છું. કૃપા કરીને જુઓ કે ડ્રેન પાઇપ વળેલી કે બંધ તો નથી, પછી એક વાર ડ્રેન સાઇકલ ચલાવો.',
        'त्याबद्दल क्षमस्व. कृपया ड्रेन पाईप वाकडा किंवा बंद नाही ना ते पाहा, मग एकदा ड्रेन सायकल चालवा.')),
      caller(L('I already did that. It is still not working. Please send someone.',
        'वो मैं कर चुका हूँ। फिर भी नहीं चल रही। कृपया किसी को भेजिए।',
        'એ હું કરી ચૂક્યો છું. હજી પણ ચાલતું નથી. કૃપા કરીને કોઈને મોકલો.',
        'ते मी करून झालं आहे. तरीही चालत नाही. कृपया कोणाला तरी पाठवा.'),
        'needs a technician', ticket('TKT-DEMO-01'), calendar('Tomorrow, 12:00 to 14:00'), crm(['Already tried', 'Drain check'])),
      agent(L('Understood. I have raised a ticket and booked a technician visit for tomorrow between 12 and 2. Shall I share the ticket number on WhatsApp?',
        'समझ गया। मैंने ticket बना दिया है और कल दोपहर 12 से 2 के बीच technician की visit book कर दी है। क्या मैं ticket number WhatsApp पर भेज दूँ?',
        'સમજ્યો. મેં ટિકિટ બનાવી દીધી છે અને કાલે બપોરે 12 થી 2 વચ્ચે ટેકનિશિયનની વિઝિટ બુક કરી છે. શું હું ટિકિટ નંબર WhatsApp પર મોકલું?',
        'समजलं. मी ticket तयार केलं आहे आणि उद्या दुपारी 12 ते 2 दरम्यान technician ची visit बुक केली आहे. ticket नंबर WhatsApp वर पाठवू का?')),
      caller(L('Yes. And can I speak to a person about the warranty?',
        'हाँ भेज दीजिए। और warranty के बारे में क्या मैं किसी इंसान से बात कर सकता हूँ?',
        'હા, મોકલો. અને વૉરંટી વિશે શું હું કોઈ વ્યક્તિ સાથે વાત કરી શકું?',
        'हो, पाठवा. आणि warranty बद्दल मी एखाद्या व्यक्तीशी बोलू शकतो का?'),
        'asks for a person', whatsapp('ticket number'), human('warranty question, ticket raised')),
      agent(L('Of course. I am connecting you to our team and sharing everything you told me, so you do not have to repeat it.',
        'बिल्कुल। मैं आपको हमारी team से जोड़ रहा हूँ और आपकी सारी बातें उन्हें बता रहा हूँ, ताकि आपको दोबारा न बताना पड़े।',
        'ચોક્કસ. હું તમને અમારી ટીમ સાથે જોડું છું અને તમે કહેલી બધી વાતો તેમને જણાવું છું, જેથી તમારે ફરી કહેવું ન પડે.',
        'नक्कीच. मी तुम्हाला आमच्या टीमशी जोडत आहे आणि तुम्ही सांगितलेलं सगळं त्यांना कळवत आहे, म्हणजे तुम्हाला पुन्हा सांगावं लागणार नाही.')),
    ],
    summary: { outcome: 'Ticket raised, visit booked, handed to a person', fieldsCaptured: 'Issue, steps already tried, ticket', nextAction: 'Support agent continues with full context' },
  }),
  make({
    id: 'sales-desk', direction: 'inbound', title: 'Sales Enquiry Desk', icon: 'sales',
    scenario: 'A buyer calls a dealership to ask about a small goods vehicle.',
    turns: [
      agent(L('Hello, thank you for calling. Which vehicle are you looking for?',
        'नमस्ते, कॉल करने के लिए धन्यवाद। आप कौन सी गाड़ी देख रहे हैं?',
        'નમસ્તે, કૉલ કરવા બદલ આભાર. તમે કઈ ગાડી જોઈ રહ્યા છો?',
        'नमस्कार, कॉल केल्याबद्दल धन्यवाद. तुम्ही कोणती गाडी पाहत आहात?')),
      caller(L('I need a small goods vehicle for vegetable delivery in the city.',
        'मुझे शहर में सब्ज़ी की delivery के लिए एक छोटी माल गाड़ी चाहिए।',
        'મારે શહેરમાં શાકભાજીની ડિલિવરી માટે એક નાની માલવાહક ગાડી જોઈએ છે.',
        'मला शहरात भाजीपाल्याच्या delivery साठी एक छोटी मालवाहू गाडी हवी आहे.'),
        'product enquiry', ...rag('small goods vehicle for city delivery', 'product catalogue'), crm(['Use', 'Vegetable delivery'], ['Area', 'City'])),
      agent(L('We have compact goods vehicles made for city routes, in diesel, CNG and electric. How far do you run in a day?',
        'हमारे पास शहर के लिए बनी छोटी माल गाड़ियाँ हैं, diesel, CNG और electric में। आप रोज़ लगभग कितने किलोमीटर चलाते हैं?',
        'અમારી પાસે શહેર માટેની નાની માલવાહક ગાડીઓ છે, ડીઝલ, CNG અને ઇલેક્ટ્રિકમાં. તમે રોજ લગભગ કેટલા કિલોમીટર ચલાવો છો?',
        'आमच्याकडे शहरासाठी बनवलेल्या छोट्या मालवाहू गाड्या आहेत, डिझेल, CNG आणि इलेक्ट्रिकमध्ये. तुम्ही रोज साधारण किती किलोमीटर चालवता?')),
      caller(L('About 50 kilometres a day. CNG sounds good.',
        'रोज़ लगभग 50 किलोमीटर। CNG ठीक रहेगा।',
        'રોજ લગભગ 50 કિલોમીટર. CNG સારું રહેશે.',
        'रोज साधारण 50 किलोमीटर. CNG चांगलं राहील.'),
        'prefers CNG', ...rag('CNG model for 50 km a day', 'CNG model sheet'), crm(['Fuel', 'CNG'], ['Daily running', '50 km'])),
      agent(L('A CNG model suits that well. Would you like a test drive? I can book one at your nearest dealership.',
        'इतने के लिए CNG model अच्छा रहेगा। क्या आप test drive लेना चाहेंगे? मैं आपके नज़दीकी dealership में book कर सकता हूँ।',
        'આટલા માટે CNG મૉડલ સારું રહેશે. શું તમે ટેસ્ટ ડ્રાઇવ લેવા માંગશો? હું તમારા નજીકના ડીલરશિપમાં બુક કરી શકું છું.',
        'इतक्यासाठी CNG मॉडेल चांगलं राहील. तुम्हाला test drive घ्यायची आहे का? मी तुमच्या जवळच्या dealership मध्ये बुक करू शकतो.')),
      caller(L('Yes, book it for Friday and send me the brochure.',
        'हाँ, शुक्रवार के लिए book कर दीजिए और brochure भेज दीजिए।',
        'હા, શુક્રવાર માટે બુક કરી દો અને બ્રોશર મોકલો.',
        'हो, शुक्रवारसाठी बुक करा आणि brochure पाठवा.'),
        'book test drive', calendar('Friday, 11:00'), whatsapp('brochure and test drive details'), crm(['Test drive', 'Friday 11:00'], ['Interest', 'High'])),
      agent(L('Done. Your test drive is booked for Friday at 11 and the brochure is on your WhatsApp. Our sales team will call you before that.',
        'हो गया। आपकी test drive शुक्रवार सुबह 11 बजे book है और brochure आपके WhatsApp पर है। हमारी sales team उससे पहले आपको कॉल करेगी।',
        'થઈ ગયું. તમારી ટેસ્ટ ડ્રાઇવ શુક્રવારે સવારે 11 વાગ્યે બુક છે અને બ્રોશર તમારા WhatsApp પર છે. અમારી સેલ્સ ટીમ એ પહેલાં તમને કૉલ કરશે.',
        'झालं. तुमची test drive शुक्रवारी सकाळी 11 वाजता बुक आहे आणि brochure तुमच्या WhatsApp वर आहे. आमची sales team त्याआधी तुम्हाला कॉल करेल.')),
    ],
    summary: { outcome: 'Qualified buyer, test drive booked', fieldsCaptured: 'Use, area, fuel, daily running, interest', nextAction: 'Sales team calls before Friday' },
  }),
  make({
    id: 'lead-call', direction: 'outbound', title: 'Instant Lead Call', icon: 'lead',
    scenario: 'Someone fills in an interior design enquiry form and gets a call right away.',
    persona: 'Lead',
    turns: [
      agent(L('Hello, you just filled in a form on our website about interior design. Is this a good time to talk?',
        'नमस्ते, आपने अभी हमारी website पर interior design के लिए form भरा था। क्या अभी बात करने का सही समय है?',
        'નમસ્તે, તમે હમણાં જ અમારી વેબસાઇટ પર ઇન્ટિરિયર ડિઝાઇન માટે ફૉર્મ ભર્યું હતું. શું હમણાં વાત કરવાનો યોગ્ય સમય છે?',
        'नमस्कार, तुम्ही आत्ताच आमच्या website वर interior design साठी form भरला होता. आत्ता बोलायला योग्य वेळ आहे का?')),
      caller(L('Yes, go ahead. I want to redo my living room.',
        'हाँ, बोलिए। मुझे अपना living room नया बनवाना है।',
        'હા, બોલો. મારે મારો લિવિંગ રૂમ નવો બનાવડાવવો છે.',
        'हो, बोला. मला माझा living room नव्याने करायचा आहे.'),
        'interested in a living room', ...rag('living room design process', 'design process guide'), crm(['Project', 'Living room'])),
      agent(L('Great. Roughly what size is the room, and when would you like to start?',
        'बहुत बढ़िया। कमरा लगभग कितना बड़ा है, और आप काम कब शुरू करवाना चाहेंगे?',
        'સરસ. રૂમ લગભગ કેટલો મોટો છે અને તમે કામ ક્યારે શરૂ કરાવવા માંગો છો?',
        'छान. खोली साधारण किती मोठी आहे आणि तुम्हाला काम कधी सुरू करायचं आहे?')),
      caller(L('About 300 square feet. I would like to start next month.',
        'लगभग 300 square feet का है। मैं अगले महीने शुरू करना चाहता हूँ।',
        'લગભગ 300 સ્ક્વેર ફૂટનો છે. હું આવતા મહિને શરૂ કરવા માંગું છું.',
        'साधारण 300 square feet आहे. मला पुढच्या महिन्यात सुरू करायचं आहे.'),
        'shares size and timing', crm(['Room size', '300 sq ft'], ['Start', 'Next month'])),
      agent(L('Thank you. The next step is a short call with our designer. Shall I book one for tomorrow evening?',
        'धन्यवाद। अगला कदम हमारे designer के साथ एक छोटी call है। क्या मैं कल शाम के लिए book कर दूँ?',
        'આભાર. આગલું પગલું અમારા ડિઝાઇનર સાથે ટૂંકો કૉલ છે. શું હું કાલે સાંજ માટે બુક કરી દઉં?',
        'धन्यवाद. पुढचं पाऊल आमच्या designer सोबत एक छोटा कॉल आहे. मी उद्या संध्याकाळसाठी बुक करू का?')),
      caller(L('Yes, tomorrow at 6 works. Please send me some past work as well.',
        'हाँ, कल शाम 6 बजे ठीक रहेगा। कुछ पुराना काम भी भेज दीजिए।',
        'હા, કાલે સાંજે 6 વાગ્યે ચાલશે. થોડું જૂનું કામ પણ મોકલો.',
        'हो, उद्या संध्याकाळी 6 वाजता चालेल. काही जुनं काम पण पाठवा.'),
        'confirms meeting', calendar('Tomorrow, 18:00'), whatsapp('meeting link and sample work'), crm(['Meeting', 'Tomorrow 18:00'])),
      agent(L('Booked. The meeting link and some sample work are on your WhatsApp. Talk to you tomorrow!',
        'book हो गया। Meeting link और कुछ sample work आपके WhatsApp पर हैं। कल बात करते हैं!',
        'બુક થઈ ગયું. મીટિંગ લિંક અને થોડું સેમ્પલ વર્ક તમારા WhatsApp પર છે. કાલે વાત કરીએ!',
        'बुक झालं. meeting link आणि काही sample work तुमच्या WhatsApp वर आहे. उद्या बोलूया!')),
    ],
    summary: { outcome: 'Designer meeting booked within minutes of the enquiry', fieldsCaptured: 'Project, room size, start date, meeting time', nextAction: 'Designer call tomorrow at 6' },
  }),
  make({
    id: 'cart-recovery', direction: 'outbound', title: 'Abandoned Cart Recovery', icon: 'cart',
    scenario: 'A shopper left clothes in the cart without paying.',
    persona: 'Shopper',
    turns: [
      agent(L('Hello, you left a few items in your cart. Can I help you finish your order?',
        'नमस्ते, आपने अपने cart में कुछ items छोड़ दिए थे। क्या मैं आपका order पूरा करने में मदद करूँ?',
        'નમસ્તે, તમે તમારા કાર્ટમાં થોડી વસ્તુઓ છોડી દીધી હતી. શું હું તમારો ઑર્ડર પૂરો કરવામાં મદદ કરું?',
        'नमस्कार, तुम्ही तुमच्या cart मध्ये काही वस्तू ठेवल्या होत्या. तुमची ऑर्डर पूर्ण करायला मी मदत करू का?')),
      caller(L('I was not sure about the size. Can I return it if it does not fit?',
        'मुझे size को लेकर पक्का नहीं था। अगर fit न हो तो क्या मैं return कर सकता हूँ?',
        'મને સાઇઝ વિશે ખાતરી નહોતી. જો ફિટ ન થાય તો શું હું રિટર્ન કરી શકું?',
        'मला size बद्दल खात्री नव्हती. fit झालं नाही तर मी return करू शकतो का?'),
        'doubt about size and returns', ...rag('size exchange and return policy', 'returns and exchange policy'), crm(['Blocker', 'Size and returns'])),
      agent(L('Yes, you can exchange or return as per our policy. I can also send you the size guide. Which size are you thinking of?',
        'जी, हमारी policy के अनुसार आप exchange या return कर सकते हैं। मैं आपको size guide भी भेज सकता हूँ। आप कौन सा size सोच रहे हैं?',
        'હા, અમારી પૉલિસી મુજબ તમે એક્સચેન્જ કે રિટર્ન કરી શકો છો. હું તમને સાઇઝ ગાઇડ પણ મોકલી શકું છું. તમે કઈ સાઇઝ વિચારી રહ્યા છો?',
        'हो, आमच्या policy नुसार तुम्ही exchange किंवा return करू शकता. मी तुम्हाला size guide पण पाठवू शकतो. तुम्ही कोणता size विचारात आहात?')),
      caller(L('Medium, I think. Please send the guide.',
        'शायद Medium। Guide भेज दीजिए।',
        'કદાચ મીડિયમ. ગાઇડ મોકલી દો.',
        'बहुतेक Medium. guide पाठवा.'),
        'asks for the size guide', whatsapp('size guide and return policy'), crm(['Size', 'Medium'])),
      agent(L('Sent to your WhatsApp. Shall I also send the payment link so you can finish the order now?',
        'आपके WhatsApp पर भेज दिया है। क्या मैं payment link भी भेज दूँ ताकि आप अभी order पूरा कर सकें?',
        'તમારા WhatsApp પર મોકલી દીધું છે. શું હું પેમેન્ટ લિંક પણ મોકલું જેથી તમે હમણાં ઑર્ડર પૂરો કરી શકો?',
        'तुमच्या WhatsApp वर पाठवलं आहे. मी payment link पण पाठवू का, म्हणजे तुम्ही आत्ता ऑर्डर पूर्ण करू शकाल?')),
      caller(L('Yes, send it. I will pay now.',
        'हाँ, भेज दीजिए। मैं अभी payment कर देता हूँ।',
        'હા, મોકલો. હું હમણાં જ પેમેન્ટ કરી દઉં છું.',
        'हो, पाठवा. मी आत्ताच payment करतो.'),
        'ready to pay', whatsapp('payment link for the cart'), crm(['Status', 'Paying now'])),
      agent(L('The payment link is on its way. Thank you for shopping with us!',
        'Payment link आपको मिल जाएगा। हमारे साथ shopping करने के लिए धन्यवाद!',
        'પેમેન્ટ લિંક તમને મળી જશે. અમારી સાથે શૉપિંગ કરવા બદલ આભાર!',
        'payment link तुम्हाला मिळेल. आमच्याकडून खरेदी केल्याबद्दल धन्यवाद!')),
    ],
    summary: { outcome: 'Doubt answered, payment link sent', fieldsCaptured: 'Blocker, size, payment status', nextAction: 'Check that the payment completes' },
  }),
  make({
    id: 'feedback', direction: 'outbound', title: 'Feedback and Product Check-in', icon: 'feedback',
    scenario: 'A follow-up call a week after a vehicle service.',
    persona: 'Customer',
    turns: [
      agent(L('Hello, I am calling to ask how your vehicle service went last week. Do you have a minute?',
        'नमस्ते, मैं पूछने के लिए कॉल कर रहा हूँ कि पिछले हफ़्ते आपकी गाड़ी की service कैसी रही। क्या आपके पास एक मिनट है?',
        'નમસ્તે, હું પૂછવા કૉલ કરું છું કે ગયા અઠવાડિયે તમારી ગાડીની સર્વિસ કેવી રહી. શું તમારી પાસે એક મિનિટ છે?',
        'नमस्कार, मी विचारायला कॉल करत आहे की गेल्या आठवड्यात तुमच्या गाडीची सर्व्हिस कशी झाली. तुमच्याकडे एक मिनिट आहे का?')),
      caller(L('Yes. The service was good, but the staff took a long time.',
        'हाँ। Service अच्छी थी, लेकिन staff ने काफ़ी समय लगाया।',
        'હા. સર્વિસ સારી હતી, પણ સ્ટાફે ઘણો સમય લીધો.',
        'हो. सर्व्हिस चांगली होती, पण staff ने खूप वेळ घेतला.'),
        'feedback: good service, slow', crm(['Service', 'Good'], ['Concern', 'Waiting time'])),
      agent(L('Thank you for telling me. Is the vehicle running well now, or is there any problem?',
        'बताने के लिए धन्यवाद। क्या गाड़ी अब ठीक चल रही है, या कोई दिक़्क़त है?',
        'જણાવવા બદલ આભાર. શું ગાડી હવે બરાબર ચાલે છે, કે કોઈ તકલીફ છે?',
        'सांगितल्याबद्दल धन्यवाद. गाडी आता नीट चालते आहे का, की काही अडचण आहे?')),
      caller(L('It runs well, but there is a noise from the front wheel when I brake.',
        'ठीक चल रही है, लेकिन brake लगाने पर आगे वाले पहिये से आवाज़ आती है।',
        'બરાબર ચાલે છે, પણ બ્રેક મારું ત્યારે આગળના પૈડામાંથી અવાજ આવે છે.',
        'नीट चालते, पण ब्रेक लावल्यावर पुढच्या चाकातून आवाज येतो.'),
        'reports brake noise', ...rag('front wheel noise when braking', 'service follow-up guide'), ticket('TKT-DEMO-02'), crm(['Issue', 'Brake noise'])),
      agent(L('I am sorry to hear that. I have raised a ticket so the workshop can check it. Would Monday morning suit you?',
        'यह सुनकर खेद हुआ। मैंने ticket बना दिया है ताकि workshop इसे जाँच सके। क्या सोमवार सुबह का समय ठीक रहेगा?',
        'આ સાંભળીને દિલગીર છું. મેં ટિકિટ બનાવી દીધી છે જેથી વર્કશૉપ તેને તપાસી શકે. શું સોમવારે સવારનો સમય ચાલશે?',
        'हे ऐकून खेद वाटला. मी ticket तयार केलं आहे, म्हणजे workshop ते तपासू शकेल. सोमवारी सकाळची वेळ चालेल का?')),
      caller(L('Monday morning is fine.',
        'सोमवार सुबह ठीक है।',
        'સોમવારે સવારે ચાલશે.',
        'सोमवारी सकाळी चालेल.'),
        'confirms re-check', calendar('Monday, 10:00'), whatsapp('ticket number and visit time'), crm(['Re-check', 'Monday 10:00'])),
      agent(L('Booked. The details are on your WhatsApp. Thank you for your feedback!',
        'book हो गया। Details आपके WhatsApp पर हैं। आपके feedback के लिए धन्यवाद!',
        'બુક થઈ ગયું. વિગતો તમારા WhatsApp પર છે. તમારા ફીડબૅક બદલ આભાર!',
        'बुक झालं. तपशील तुमच्या WhatsApp वर आहेत. तुमच्या feedback बद्दल धन्यवाद!')),
    ],
    summary: { outcome: 'Feedback recorded, issue ticketed, re-check booked', fieldsCaptured: 'Service rating, concern, issue', nextAction: 'Workshop re-checks on Monday' },
  }),
];
