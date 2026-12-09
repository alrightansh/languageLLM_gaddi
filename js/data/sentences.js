// Authentic Gaddi sentences from "A Grammar of Gaddi" (UCL Press 2026, CC BY-NC 4.0).
// Format: example-no | Gaddi (hyphens mark morpheme breaks) | simplified gloss | English (from the book) | Hindi (added for this app) | tags
// Glosses are simplified from the book's Leipzig glosses for learners.
const RAW = `
75|əũ bəsəbdʒu-hi su-ɳ-ɑ tʃəl-ur-ɑ hɑ|I early-only sleep-INF-M go-PRF-M IND|I will go to sleep early.|मैं जल्दी सोने जाऊँगा।|future,daily
76|mu duttɛ serɑ-dʒo ɡɑ-ɳ-ɑ|I(OBL) tomorrow town-DAT go-INF-M|I will go to the town tomorrow.|मैं कल शहर जाऊँगा।|future,daily,place
82|hɑ̃, ɛ kətɑbə tinni pəɽ-ur-i hɑ|yes this book he.ERG read-PRF-F IND|Yes, he has read this book.|हाँ, उसने यह किताब पढ़ी है।|perfect,ergative
83|dʒəh ɡʰər kuɳɳi bəɳ-ur-ɑ ho-ɭɭ-ɑ|this house who.ERG make-PRF-M be-EPIS-M|Who built this house?|यह घर किसने बनाया होगा?|question,epistemic
84|is kurtɛ-jo ɖʰo-ɳɛ-ri dʒərurət hɑ|this kurta-DAT wash-INF-GEN.F need IND|This shirt needs to be washed.|इस कुर्ते को धोने की ज़रूरत है।|daily
85|təs ɡobru-rɑ hɑ̃nʈʰ hiɭɭɑ hɑ|this boy-GEN.M hand cold IND|This boy's hand is cold.|इस लड़के का हाथ ठंडा है।|description,body
86|bʰəɡɑn tusu pərrə əpɳi kripɑ bənɑi rəkk-ɑ|God you.PL.OBL on own blessing make keep-IMP|May God bless you.|भगवान आप पर अपनी कृपा बनाए रखे।|blessing,culture
88|iti mɑ̃ terɑ bʰɑi koɳ ɑ|these among your brother who IND|Among them, who is your brother?|इनमें तेरा भाई कौन है?|question,family
89|rɑm pɑɳi pi-u kər-d-ɑ hɑ|Ram water drink-PFV do-IPFV-M IND|Ram is drinking water.|राम पानी पी रहा है।|progressive,daily
90|rɑm sohənnɑ-dʒo pɑɳi pi-ɑ-u kər-d-ɑ hɑ|Ram Sohan-DAT water drink-CAUS-PFV do-IPFV-M IND|Ram is making Sohan drink water.|राम सोहन को पानी पिला रहा है।|causative,progressive
91|rohan sohənnɑ-dʒo mɔsi-tʰəũ pɑɳi pil-ʋɑ-u kər-d-ɑ hɑ|Rohan Sohan-DAT aunt-from water drink-CAUS2-PFV do-IPFV-M IND|Rohan is getting the aunt to make Sohan drink water.|रोहन मौसी से सोहन को पानी पिलवा रहा है।|causative,progressive
92|kɛ tussi-dʒo pətɑ hɑ ki sitɑ-rɑ ɑksidənʈ bʰutʃtʃ-i ɡ-u hɑ|Q you-DAT know IND that Sita-GEN accident happen-PFV go-PFV IND|Did you know that Sita met with an accident?|क्या तुम्हें पता है कि सीता का एक्सीडेंट हो गया?|question,complex
93|hɑ̃, əũ te-site kɛ-bəri mull-i tʃuk-ur-ɑ|yes I him-with many-times meet-PFV finish-PRF-M|Yes, I have met him often.|हाँ, मैं उससे कई बार मिल चुका हूँ।|perfect,complex
94|so tʃiʈʈʰi likʰ-i kər-d-ɑ tʰ-u|he letter write-PFV do-IPFV-M PST-M|He was writing a letter.|वह चिट्ठी लिख रहा था।|progressive,past
95|mɔsəm bədəl-ɳ-ɑ ləɡ-ur-ɑ|weather change-INF-M begin-PRF-M|The weather is beginning to change.|मौसम बदलने लगा है।|inchoative,weather
100|seri nək ləmmi hɑ|his/her nose long.F IND|He/She has a long nose.|उसकी नाक लंबी है।|description,body
101|pɑːɳi heɭɑ hɑ|water cold.M IND|The water is cold.|पानी ठंडा है।|description,weather
102|həs-ɳ-ɑ setɑ ʋɑste tʃʰɛɭ bʰun-d-ɑ|laugh-INF-M health for good happen-IPFV-M|Laughing is good for health.|हँसना सेहत के लिए अच्छा होता है।|habitual,feelings
103|nikkɑ kʰuʃ hɑ|child happy IND|The child is happy.|बच्चा खुश है।|description,feelings
105|buɖɖɑ hɑtʰi nɑ mər-u|old elephant NEG die-PFV|The old elephant did not die.|बूढ़ा हाथी नहीं मरा।|negation,past
106|merɛ ɡʰərɑ pitʃo bəɽɑ bəɡitʃɑ hɑ|my.OBL house.OBL behind big garden IND|There is a big garden behind my house.|मेरे घर के पीछे एक बड़ा बगीचा है।|place,home
107|ɡubrue tʃʰɛɭ kʰel-u|boy.ERG good play-PFV|The boy played well.|लड़का अच्छा खेला।|past,ergative
108|ɡʰərɑdʒo ɡʰumi-kəri herɑ|house-DAT properly see.IMP|Look at the house properly.|घर को ठीक से देखो।|command
109|prem bəɖe təũɭɛ-təũɭɛ kəm nɑ kərd-ɑ|Prem very fast-fast work NEG do-M|Prem does not work very fast.|प्रेम बहुत तेज़-तेज़ काम नहीं करता।|negation,habitual
110|o bəlɛ-bəlɛ tʃəl-ur-ɑ tʰ-u|he slow-slow walk-PRF-M PST-M|He was walking very slowly.|वह धीरे-धीरे चल रहा था।|past
111|tuhɛ əɡɡɛ-əɡɡɛ tʃəl-ɑ, əũ picuɑ-picuɑ in-d-i|you.HON ahead-ahead walk-IMP, I behind-behind come-IPFV-F|You go ahead; I will come after you.|आप आगे-आगे चलो, मैं पीछे-पीछे आती हूँ।|command,place
112|so nitʃɑ mɑ bɛh-i ɡo|he down in sit-PFV go.PFV|He sat down on the floor.|वह नीचे बैठ गया।|past,place
113|mindʒo tundɑ eʈʰi iː-ɳ-ɑ pəsənd ni ɑ|me.DAT your here come-INF-M like NEG IND|I don't like you coming here.|मुझे तुम्हारा यहाँ आना पसंद नहीं है।|negation,feelings
114|bɑr ɡətʃtʃʰ-ɑ|outside go-IMP|Get out!|बाहर जाओ!|command
115|əmme əbbɛ kʰɑɳɑ bəɳɑ-ɳ-ɑ|mother.OBL now food make-INF-M|Mother will cook now.|माँ अब खाना बनाएगी।|future,family,daily
116|ɡʰəɽi-ɡʰəɽi ɑː|again-again come|He came again and again.|वह बार-बार आया।|past
117|əɡər so pɛle tʃʰurɑ bʰun-d-ɑ tɑ̃ tiɳi tʃiʈʈʰi heri lɛ-ur-i bʰun-d-i|if he early come-PRF-M happen-IPFV-M then he.ERG letter see-PFV take-PRF-F happen-IPFV-F|If he had come earlier, he would have seen the letter.|अगर वह पहले आया होता, तो उसने चिट्ठी देख ली होती।|conditional,complex
118|hɑ̃, əũ te-site ək bɑri muɭɭ-i tʰ-i|yes I her-with one time meet-PFV PST-F|Yes, I met her at least once.|हाँ, मैं उससे एक बार मिली थी।|past
119|meri bɛɳi bəll-u iː rɑːti məti bərkʰɑ tʰ-i|my.F sister say-PFV yesterday night lot rain PST-F|My sister told me that it rained heavily last night.|मेरी बहन ने बताया कि कल रात बहुत बारिश हुई थी।|weather,family,past
120|merɑ ɡɑr bəɖɑ moʈɑ hɑ|my house very big IND|My house is very big.|मेरा घर बहुत बड़ा है।|description,home
121|drɛ-rɑ pɑɳi dʒʰilɑ-re pɑɳi-tʰɑũ dʒɑdɑ sɑf hɑ|river-GEN water lake-GEN water-ABL more clean IND|The water in the river is cleaner than the water in the lake.|नदी का पानी झील के पानी से ज़्यादा साफ़ है।|comparison,nature
135|dəbbu skul ɡən-d-e hin|children school go-IPFV-PL IND.PL|Children go to school.|बच्चे स्कूल जाते हैं।|habitual,daily
136|bəndər roti kʰə-u kər-d-ɑ hɑ|monkey roti eat-PFV do-IPFV-M IND|The monkey is eating the roti.|बंदर रोटी खा रहा है।|progressive,animals
137|so sut-ur-ɛ hin|they sleep-PRF-PL IND.PL|They have slept.|वे सो गए हैं।|perfect
139|rɑdʒib tɛr-u kər-dɑ|Rajiv swim-PFV do-IPFV-M|Rajiv swims.|राजीव तैरता है।|habitual
140|sisɑ bədʒ-i ɡ-u|glass break-PFV go-PFV|The glass broke.|शीशा टूट गया।|past
141|so kʰidʒ-i ɡətʰ-ur-ɑ tʰ-u|he tire-PFV go-PRF-M PST-M|He was tired.|वह थक गया था।|past,feelings
142|səmme rəmmɑ-dʒo kitɑːb dit-ur-i hɑ|Shyam.ERG Ram.OBL-DAT book give-PRF-F IND|Shyam has given a book to Ram.|श्याम ने राम को किताब दी है।|perfect,ergative
143|pəŋkədʒɑ-dʒo bʰukə ləɡ-ur-i hɑ|Pankaj-DAT hunger feel-PRF-F IND|Pankaj is feeling hungry.|पंकज को भूख लगी है।|feelings,dative
144|rəvi-ɛ bottəl-o ʈebl-ɑ puʈʈʰi rəkkʰ-i hɑ|Ravi-ERG bottle-ACC table-OBL on keep-PFV IND|Ravi kept the bottle on the table.|रवि ने बोतल मेज़ पर रखी है।|ergative,place
148|rəmmɑ duttɛ ɑm kʰɑ-ɳ-ɑ hɑ|Ram.SUBJ-OBL tomorrow mango eat-INF-M IND|Ram will eat mangoes tomorrow.|राम कल आम खाएगा।|future,subject-oblique
150|tes ɑbɛ tʃiʈʈi likʰ-ɳ-i hɑ|he.OBL now letter write-INF-F IND|He will write a letter now.|वह अब चिट्ठी लिखेगा।|future,subject-oblique
152|bədʒɑr eɽi tʰɑũ duːr hɑ|market here from far IND|The market is far from here.|बाज़ार यहाँ से दूर है।|place
153|ɖɑlɑ tʰɑũ seb pej-i|branch.OBL from apple fall-PFV|An apple fell from the branch.|डाल से सेब गिरा।|past,nature
155|təsidʒɛ pʰəl tʰuri sɔgi bəɖɖ-u|he.ERG fruit knife with cut-PFV|He cut the fruit with the knife.|उसने चाकू से फल काटा।|ergative,past
157|buʈʈɑː pur ək tʃiɽi hɑ|tree.OBL on one bird IND|There is a bird on the tree.|पेड़ पर एक चिड़िया है।|place,animals
158|səɽkɑ məndʒ kutr kʰər-ur-ɑ hɑ|road.OBL in dog stand-PRF-M IND|A dog is standing beside the road.|सड़क पर एक कुत्ता खड़ा है।|place,animals
164|sitɛ kutʰɛ her-ɛ|Sita.ERG dogs see-PFV.PL|Sita saw dogs.|सीता ने कुत्ते देखे।|ergative,past
167|merɑ səndukə kɑːɭɑ hɑ|my box black.M IND|My box is black.|मेरा संदूक काला है।|description,agreement
169|uɖɖəɽɳə hukke hin|clothes dry.PL IND.PL|The clothes are dry.|कपड़े सूखे हैं।|description,agreement
170|o lutʃtʃɑ nikkɑ hɑ|he rascal boy IND|He is a rascal.|वह शरारती लड़का है।|description
171|so ək ləmmi tʃɔɖi moʈi kuɭi hɑ|she one tall.F broad.F fat.F girl IND|She is a tall, broad and fat girl.|वह एक लंबी, चौड़ी और मोटी लड़की है।|description,agreement
173|indɛ deʃɑ-rɑ nɑ bʰɑrət hɑ|our country-GEN name Bharat IND|Our country is called Bharat.|हमारे देश का नाम भारत है।|description,culture
174|mɑniʃ skullɑ-rɛ kəɳɑ-rɛ tʃəɭ-ur-ɑ hɑ|Manish school-GEN direction-GEN walk-PRF-M IND|Manish is walking towards the school.|मनीष स्कूल की तरफ़ चल रहा है।|place
175|min-dʒo hi ɛ ɡəɖɖi ʈəkkər mɑr-ɳ-ɛ ʋɑl-i tʰ-i|me-DAT yesterday this car crash hit-INF-OBL about.to-F PST-F|Yesterday this car nearly ran me over.|कल यह गाड़ी मुझे टक्कर मारने वाली थी।|past,complex
176|ɛ ɡʰərɛ bəɖɑ moʈʈɑ tʰ-u|this house very big PST-M|The house was very big.|घर बहुत बड़ा था।|past,home
177|terɛ bʰɛin kɛ ɖɑuɭ tʰ-i|your sister what reaction PST-F|What was your sister's reaction?|तुम्हारी बहन की क्या प्रतिक्रिया थी?|question,family
179|mu səndʒer-ɛ tʃiʈʈʰi likʰ-ɳ-i hɑ|I(OBL) evening-LOC letter write-INF-F IND|I will write a letter in the evening.|मैं शाम को चिट्ठी लिखूँगी।|future,daily
180|duttɛ pɑɳi hiɭɭɑ bʰu-ɳ-ɑ|tomorrow water cold be-INF-M|Tomorrow the water will be cold.|कल पानी ठंडा होगा।|future,weather
182|kjɑ tei merɑ pɛinʈinɡ dekʰ-ur-ɑ|Q you.ERG my painting see-PRF-M|Did you see my painting?|क्या तुमने मेरी पेंटिंग देखी?|question,perfect
183|əũ ɑpɳɛ tʃɛʈɛ-dʒo kʰəɖɖɑ-məndʒ dʰu-ɳ-ɑ tʃəl-ur-i hɑ|I own clothes-ACC river-in wash-INF-M go-PRF-F IND|I am going to wash my clothes in the river.|मैं अपने कपड़े नदी में धोने जा रही हूँ।|daily,nature
184|bərkʰɑ-ri bədʒu-tʰəu ɖʰɑɳɳə həɖɖi ɡətʃ-ur-ɛ hin|rain-GEN reason-from grains rot go-PRF-PL IND.PL|The rain has caused the grains to rot.|बारिश की वजह से अनाज सड़ गया है।|weather,perfect
185|tundɑ bʰɑi əbɛ kɛ kɑm kər-d-ɑ|your brother now what work do-IPFV-M|What does your brother do now?|तुम्हारा भाई अब क्या काम करता है?|question,family,habitual
186|əũ bəɡɡə tʃijɑ bəjɛ uʈʰ-d-i|I morning six o'clock wake-IPFV-F|I rise at six in the morning.|मैं सुबह छह बजे उठती हूँ।|habitual,daily
188|tʃorrə ɡʰərɑ-məndʒ dɑri-məttɛ bəɖ-u bʰu-ɳ-ɑ hɑ|thief house-in window-from enter-PFV be-INF-M IND|The thief must have entered the house through this window.|चोर इस खिड़की से घर में घुसा होगा।|epistemic,home
189|kɛ tei kʰɑɳɑ kʰɑ-ɳɛ-tʰəu pɛɭɭɛ hɑntʰ ɖʰo-ɛ tʰi-jɛ ki nɑ ɖʰo-ɛ tʰi-jɛ|Q you.ERG food eat-INF-from before hands wash-PFV.PL PST-PL or NEG wash-PFV.PL PST-PL|Did you wash your hands before eating or not?|क्या तुमने खाना खाने से पहले हाथ धोए थे या नहीं?|question,daily
190|məi pritti-jo ədʒdʒ bədʒɑrɑ-məndʒ her-u|I.ERG Priti-ACC today market-in see-PFV|I saw Priti in the market today.|मैंने आज प्रीति को बाज़ार में देखा।|ergative,place
191|tinni tʃiʈʈʰi hi likʰ-i le-i bʰu-ɳ-i hɑ|he.ERG letter yesterday write-PFV take-PFV be-INF-F IND|He must have written the letter yesterday.|उसने कल चिट्ठी लिख ली होगी।|epistemic,ergative
193|əũ tʃiʈʈʰi likʰɳɛ-rɑ kɑmm sotʃtʃ-i kər-d-i|I letter writing-GEN work think-PFV do-IPFV-F|I am thinking of writing a letter.|मैं चिट्ठी लिखने की सोच रही हूँ।|progressive
194|əkk ɡobru ɑtɛ əkk kuɭi səɖəkkɑ-məndʒ kʰəɖɖ-i kər-d-ɛ tʰi-jɛ|one boy and one girl road-in play-PFV do-IPFV-PL PST-PL|A boy and a girl were playing on the street.|एक लड़का और एक लड़की सड़क पर खेल रहे थे।|progressive,past
195|so ɡɑɳɑ ɡɑ-ɳ-ɑ ləɡ-ur-i tʰ-i|she song sing-INF-SG begin-PRF-F PST-F|She was beginning to sing the song.|वह गाना गाने लगी थी।|inchoative,culture
196|ɖɑɭɑ-rɛ pəttər ʈer-ɳ-ɛ ləɡ-ur-ɛ hin|branch-GEN leaves fall-INF-PL begin-PRF-PL IND.PL|The leaves are beginning to fall from the branch.|डाल के पत्ते गिरने लगे हैं।|inchoative,nature
199|mere bʰɑi-ɛ ɛ bəl-ur-ɑ tʰ-u ki ədʒdʒ bərkʰɑ bʰu-ɳ-i hɑ|my brother-ERG this say-PRF-M PST-M that today rain be-INF-F IND|My brother said that it will rain today.|मेरे भाई ने कहा था कि आज बारिश होगी।|weather,complex
200|nɑ, billi miou-miou kər-d-i hin|no cats meow-meow do-IPFV-F IND.PL|No, cats meow.|नहीं, बिल्लियाँ म्याऊँ-म्याऊँ करती हैं।|habitual,animals
201|bʰɑi kɛ kər-d-ɑ ho-ɭɭ-ɑ|brother what do-IPFV-M be-EPIS-M|What would Brother be doing?|भाई क्या कर रहा होगा?|epistemic,question,family
202|duttɛ əɡər bərkʰɑ bʰu-ɭɭ-i tɑ su ɡʰər-ɛ hi rɛ-ɳ-ɑ|tomorrow if rain be-EPIS-F then we house-LOC only stay-INF-M|If it rains tomorrow, we will be at home.|अगर कल बारिश हुई, तो हम घर पर ही रहेंगे।|conditional,weather,epistemic
203|jehɳɛ tessi-jo pɛssɛ mu-ɭɭ-ɛ tɑ tinni kuɭi-jo əkk ɡipʰəʈ kʰərid-u|when him-DAT money get-EPIS-PL then he.ERG girl-DAT one gift buy-PFV|When he gets the money, he will buy the girl a gift.|जब उसे पैसे मिलेंगे, तो वह लड़की के लिए तोहफ़ा खरीदेगा।|conditional,epistemic
204|her-ɑ! uʈʰi tʃikdɑ-məndʒ pərɖ mət tʰənd-ɑ|look-IMP there mud-in leg don't put-IMP|Look! Don't put your foot in the mud there!|देखो! वहाँ कीचड़ में पैर मत डालो!|command,negation
205|rɑdʒdʒɑ tʃəl-i ɑɛ|king walk-PFV come.HON|The king has come!|राजा आ गए!|honorific,exclaim
206|tɛi pətr likʰ-u hɑ|you.ERG letter write-PFV IND|You wrote a letter.|तुमने चिट्ठी लिखी।|ergative,past
213|rɑmmɛ əmb bəɖ-u|Ram.ERG mango cut-PFV|Ram cut the mango.|राम ने आम काटा।|ergative,past,word-order
214|əmb rɑmmɛ bəɖ-u, ʃjɑm ni bəɖ-u|mango Ram.ERG cut-PFV, Shyam NEG cut-PFV|Ram cut the mango, not Shyam.|आम राम ने काटा, श्याम ने नहीं।|word-order,focus
215|ək kʰərɑ ɡubru|one good boy|a good boy|एक अच्छा लड़का|description
218|nikk-ɛ kərdi sittɛ əmb bəɖ-u|children-ERG knife with mango cut-PFV|The children cut the mango with a knife.|बच्चों ने चाकू से आम काटा।|ergative,word-order
219|rɑdʰ-ɛ bussɑ mɑ əmb kʰə-u|Radha-ERG bus.OBL in mango eat-PFV|Radha ate the mango on the bus.|राधा ने बस में आम खाया।|ergative,place
220|kɛ tusɛ ədʒ əkhbɑr pəɽ-i|Q you today newspaper read-PFV|Did you read the newspaper today?|क्या तुमने आज अख़बार पढ़ा?|question,daily
221|rəmme kɛ kʰəridd-u|Ram.ERG what buy-PFV|What did Ram buy?|राम ने क्या खरीदा?|question
222|kuɳ kriket kʰeɭ-u kər-d-ɑ hɑ|who cricket play-PFV do-IPFV-M IND|Who is playing cricket?|कौन क्रिकेट खेल रहा है?|question,progressive
224|ərdʒun kərɳɑ-dʒo kəɖi mɑr-ɳ-ɑ|Arjun Karan-ACC where hit-INF-M|Where will Arjun hit Karan?|अर्जुन करण को कहाँ मारेगा?|question,future
225|ərdʒunne kərɳɑ-dʒo kəjo mɑr-u|Arjun.ERG Karan-ACC why hit-PFV|Why did Arjun hit Karan?|अर्जुन ने करण को क्यों मारा?|question,ergative
226|əmb bəɖɖ-ɑ|mango cut-IMP|Cut the mango.|आम काटो।|command
227|əndrɑdʒo əij-ɑ|inside come-IMP|Come in.|अंदर आओ।|command,welcome
228|behi|sit.IMP|Please sit down.|बैठिए।|command,welcome
229|i-ɳ-ɑ mənɑ hɑ|come-INF-M forbidden IND|Entry is prohibited.|आना मना है।|negation
230|vɑh! ɛ ɡʰəɽi kətri tʃɛɭ hɑ|wow this watch how.much beautiful IND|Wow! This watch is so beautiful.|वाह! यह घड़ी कितनी सुंदर है।|exclaim
231|hɛ bʰəɡvɑn! ɛ kɛ bʰudʒ-i ɡ-u|oh God this what happen-PFV go-PFV|Oh God! What has happened?|हे भगवान! यह क्या हो गया?|exclaim
232|ərɛ! ədʒdʒə tu kijɑ̃ ʃəl-i|hey today you how come-PFV|Hey! How come you came today?|अरे! आज तुम कैसे आ गए?|exclaim,question
234|oː! jɛ tɑ bəɖɑ burɑ bʰuɑ|oh this TOP very bad happen|Oh! That's very sad.|ओह! यह तो बहुत बुरा हुआ।|exclaim,feelings
235|ʃɑbɑʃ! teĩ mtejɑ̃nɑ-məndʒ əɖɛ ədijɑ numbər ənɖɛ|well.done you.ERG exams-in very good marks get|Well done! You got very good marks in the exams.|शाबाश! तुम्हें परीक्षा में बहुत अच्छे नंबर मिले।|exclaim
236|dʒes nikke dʒo tɑp tʰ-u so i mər-i ɡ-u|which boy DAT fever PST-M that.one die-PFV go-PFV|The boy who had a fever died.|जिस लड़के को बुखार था, वह मर गया।|relative
237|dʒəs nikk-ɛ ɡilɑs bənn-u təssɑ dʒo hɛddɑ|which boy-ERG glass break-PFV him DAT call.IMP|Call the boy who broke the glass.|जिस लड़के ने गिलास तोड़ा, उसे बुलाओ।|relative,command
238|mɛkʰɑ pur ʈuŋ-ur-i ʈopi pɛ-i ɡə-i|nail on hang-PRF-F cap fall-PFV go-PFV.F|The cap that was hung on the nail fell.|कील पर टँगी टोपी गिर गई।|relative
240|rɑm tɛ sitɑ dʰoi pʰilm her-n-ɛ ɡ-ɛ|Ram and Sita both film see-INF-PL go-PFV.PL|Ram and Sita both went to watch the movie.|राम और सीता दोनों फ़िल्म देखने गए।|coordination
241|nikkɛ kʰɑnɑ kʰə-u tɛ ʈʰənɖ-ɑ pɑɳi pi-u|child food eat-PFV and cold-M water drink-PFV|The child ate and drank cold water.|बच्चे ने खाना खाया और ठंडा पानी पिया।|coordination,daily
242|rɑdʰɑ tʃʰɛɽ hɑ pər bəttəmiz hɑ|Radha beautiful IND but rude IND|Radha is beautiful but rude.|राधा सुंदर है पर बदतमीज़ है।|coordination,description
246|rɑm kɛ dʒɑɳ-d-ɑ hɑ dʒe sitɑ kɛ kʰɑ-ɳ-ɑ|Ram what know-IPFV-M IND that Sita what eat-INF-M|Does Ram know what Sita will eat?|क्या राम जानता है कि सीता क्या खाएगी?|question,complex
247|rɑm dʒɑɳ-d-ɑ hɑ dʒe sitɛ kɛ kʰə-u|Ram know-IPFV-M IND that Sita.ERG what eat-PFV|Ram knows what Sita ate.|राम जानता है कि सीता ने क्या खाया।|complex
251|rɑm pɑləmpur-o nɑ i-ɳ-ɑ|Ram Palampur-DAT NEG come-INF-M|Ram will not come to Palampur.|राम पालमपुर नहीं आएगा।|negation,future,place
252|rɑm kʰərɑ ɡobru ni hɑ|Ram good boy NEG IND|Ram is not a good boy.|राम अच्छा लड़का नहीं है।|negation,description
253|rɑm kʰərɑ ɡobru nətʰi|Ram good boy NEG.IND|Ram is not a good boy.|राम अच्छा लड़का नहीं है।|negation,description
254|ɑːndər-ɔu mətʰ ɡətʃtʃʰ|inside-LOC don't go.IMP|Don't go inside!|अंदर मत जाओ!|negation,command
255|rɑm ʃimlɑ-dʒo nɑ ɡətʃʰ-ur-ɑ tʰ-u|Ram Shimla-DAT NEG go-PRF-M PST-M|Ram had not gone to Shimla.|राम शिमला नहीं गया था।|negation,past
256|rɑm ʃimlɑ-dʒo nɑ ɡən-d-ɑ|Ram Shimla-DAT NEG go-IPFV-M|Ram does not go to Shimla.|राम शिमला नहीं जाता।|negation,habitual
257|rɑm ʃimlɑ-dʒo nɑ tʃəl-u kər-d-ɑ|Ram Shimla-DAT NEG walk-PFV do-IPFV-M|Ram is not going to Shimla.|राम शिमला नहीं जा रहा।|negation,progressive
258|rɑm ʃimlɛ-dʒo nɑ ɡətʃʰ-i sək-d-ɑ|Ram Shimla-DAT NEG go-PFV can-IPFV-M|Ram cannot go to Shimla.|राम शिमला नहीं जा सकता।|negation,modal
259|rəmmɛ ɡʰər nɑ tʃʰəɖɖ-i ditʰ-ur-ɑ|Ram.ERG house NEG leave-PFV give-PRF-M|Ram did not leave the house.|राम ने घर नहीं छोड़ा।|negation,complex
260|sitʰɑ-dʒo krikeʈ kʰeɭ-n-ɑ dʒərɑ bʰi kʰərɑ nɑ ləɡ-d-ɑ|Sita-DAT cricket play-INF-M little even good NEG feel-IPFV-M|Sita does not like to play cricket at all.|सीता को क्रिकेट खेलना ज़रा भी अच्छा नहीं लगता।|negation,feelings
261|tɛs kəsi sitʰɛ bʰi nɑ muɭ-n-ɑ|he anyone with even NEG meet-INF-M|He/She will not meet anyone.|वह किसी से भी नहीं मिलेगा।|negation,future
262|rɑmmɛ seb kʰə-u|Ram.ERG apple eat-PFV|Ram ate an apple.|राम ने सेब खाया।|ergative,past,topic
263|seb rɑmmɛ kʰə-u|apple Ram.ERG eat-PFV|Ram ate an apple (topic: the apple).|सेब राम ने खाया।|topic,word-order
264|rɑmmɛ tɑ seb kʰə-u|Ram.ERG TOP apple eat-PFV|Ram, for his part, ate an apple.|राम ने तो सेब खाया।|topic
265|lɑlɑ-ri bəs rɑti-dʒo tʰ-i tɑ so rɑti-dʒo uth-u|Lala-GEN bus night-DAT PST-F so he night-DAT wake-PFV|Lala's bus was at night, so he woke up at night.|लाला की बस रात को थी, तो वह रात को उठा।|coordination,past
266|əɡər rɑm ʃimlɛ-dʒo nɑ ɡ-u, tɑ tɛs bədʒɑrɑ-dʒo ɡɑ-ɳ-ɑ|if Ram Shimla-DAT NEG go-PFV, then he market-DAT go-INF-M|If Ram has not gone to Shimla, he will go to the market.|अगर राम शिमला नहीं गया, तो वह बाज़ार जाएगा।|conditional
267|rɑmme hi kətɑb kʰərid-i|Ram.ERG only book buy-PFV|Only Ram bought books.|राम ने ही किताबें खरीदीं।|focus
268|sirf rɑmme kətɑb kʰərid-i|only Ram.ERG book buy-PFV|Only Ram bought books.|सिर्फ़ राम ने किताबें खरीदीं।|focus
269|lɑll-ɛ bʰi kətɑb kʰərid-i|Lala-ERG too book buy-PFV|Lala too bought a book.|लाला ने भी किताब खरीदी।|focus
270|əũ əbdʒu-hi su-ɳ-ɑ ləɡ-ur-ɑ hɑ|I now-only sleep-INF-M begin-PRF-M IND|I will go to sleep right now.|मैं अभी सोने जा रहा हूँ।|focus,inchoative
79|nɑ, əũ əpɳ-i dʒindɑɡi-məndʒ kədi nɑ mull-u|no, I own-F life-in ever NEG meet-PFV|No, I have never met him in my life.|नहीं, मैं अपनी ज़िंदगी में उससे कभी नहीं मिला।|negation,feelings
77|tei min-dʒo kʰɑɳɑ bənɑne-rɑ bəɖɖa kər-ur-ɑ tʰ-u|you.ERG me-DAT food making-GEN promise do-PRF-M PST-M|You promised to make some food for me.|तुमने मेरे लिए खाना बनाने का वादा किया था।|past,complex
78|dʒɛɳɛ tussu i-ɳ-ɑ tɑ esɑ tʃiʈʈi likʰ-i di-ɛ|when you.PL.OBL return-INF-M then this letter write-PFV give-PL|When you (pl.) return, I will write a letter.|जब आप लौटेंगे, तब मैं चिट्ठी लिख दूँगा।|conditional,subject-oblique
80|uɳi əpɳe bʰɑi-dʒo dʰokʰɑ dikər-i kʰərɑ nɑ kər-u|he.HON own brother-DAT cheating having.done good NEG do-PFV|He did not do well by cheating his own brother.|उसने अपने भाई को धोखा देकर अच्छा नहीं किया।|negation,honorific
81|tɑ kehɳɛ tɛjɑr bʰu-ɳ-ɑ|then when ready be-INF-M|Then when will it be ready?|तो यह कब तैयार होगा?|question,future
87|tusu site burɑ bʰu-ɑ|you.PL.OBL with bad happen-PFV|You have been wronged.|आपके साथ बुरा हुआ।|feelings,honorific
`;

export const SENTENCES = RAW.trim().split('\n').map(line => {
  const [n, g, gl, en, hi, tags] = line.split('|');
  return { n: +n, g, gl, en, hi, tags: (tags || '').split(',') };
});

// Strip morpheme hyphens (keeps real compounds such as ɡʰəɽi-ɡʰəɽi readable enough).
export const plain = g => g.replace(/(\S)-(?=\S)/g, '$1');
