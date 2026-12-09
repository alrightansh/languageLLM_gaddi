// Gaddi lexicon.
// Primary source: Kumari, Mehta, Nair, Nayak, Roy & Sharma (2026), "A Grammar of Gaddi", UCL Press,
// CC BY-NC 4.0, https://doi.org/10.14324/111.9781800089938
// Format per line:  gaddi(IPA) | english | hindi | category | pos | gender | source | note
// Hindi glosses were added for this app. Sources: "WL n" = Appendix II word list entry n,
// "Ch3/Ch4/Ch5" = chapter, "(n)" = numbered example sentence in the grammar.

const RAW = `
səb|all|सब|grammar|adj||WL 1.1|
sɑre|all|सारे|grammar|adj||WL 1.2|
ətɛ|and|और|grammar|conj||WL 2|Also tɛ / ɑtɛ in sentences.
dʒɑnʋər|animal|जानवर|animals|n||WL 3|
dʰuːɽ|ashes / dust / fog|राख / धूल / धुंध|nature|n||WL 4, 36, 57|One word covers ashes, dust and fog.
roʈʈi|roti, bread|रोटी|food|n|f|WL 5|Also written roʈi.
piʈʰ|back|पीठ|body|n||WL 6|
burɑ|bad|बुरा|quality|adj||WL 7|
bɔ̃k|bark (of a dog)|भौंकना|animals|v||WL 8.1|
həɡʈu|bark of a tree|पेड़ की छाल|nature|n||WL 8.2|
kədʒoki|because|क्योंकि|grammar|conj||WL 9|
ɖʰiɖ|belly|पेट|body|n||WL 10|
bəɽɑ|big|बड़ा|quality|adj||WL 11.1|Agrees: bəɽɑ (m) / bəɽi (f) / bəɽe (pl).
moʈʈɑ|big; big vessel|बड़ा; बड़ा बर्तन|quality|adj||WL 11.2|
pəkʰru|bird|पक्षी, पंछी|animals|n|m|WL 12|
kʰɑ|eat; bite|खाना; काटना|action|v||WL 13, 39|Infinitive kʰɑɳɑ.
kɑɭɑ|black|काला|quality|adj||WL 14|kɑːɭɑ (m) / kɑɭi (f) / kɑɭe (pl).
kʰuːɳ|blood|खून|body|n||WL 15|
tʃəl|blow (wind); walk; go|चलना (हवा)|action|v||WL 16.1|Infinitive tʃəlɳɑ.
pʰuk|blow (with the mouth)|फूँकना|action|v||WL 16.2|
həɖɖ|bone|हड्डी|body|n||WL 17|
tʃʰɑti|chest|छाती|body|n|f|WL 18.1|
h̥ik|breast|सीना|body|n||WL 18.2|
hɑ|breath|साँस|body|n||WL 19|Same shape as the indicative hɑ ‘is’.
pʰuki|burn; burnt|जलना; जला हुआ|action|v||WL 20|
ɡobru|boy, male child|लड़का|people|n|m|WL 21.1|Also ɡubru.
kuɭi|girl, female child|लड़की|people|n|f|WL 21.2|
dʒəbbɑ|claw|पंजा|animals|n||WL 22|
bəddəɭ|cloud|बादल|nature|n|m|WL 23|
ʈʰənɖɑ|cold|ठंडा|quality|adj||WL 24|
iɳɑ|to come|आना|action|v||WL 25.1|Root i-. Future i-ɳ-ɑ ‘will come’.
itʃtʃʰu|come|आना|action|v||WL 25.2|
illɑ|come|आना|action|v||WL 25.3|
ɡiɳ|count|गिनना|action|v||WL 26|
bəɖɖʰ|cut|काटना|action|v||WL 27|Perfective bəɖ-u ‘cut’.
dɛʈɑ|day|दिन|time|n||WL 28|
mər|die|मरना|action|v||WL 29|
kʰəɳ|dig|खोदना|action|v||WL 30|
ɡəndɑ|dirty|गंदा|quality|adj||WL 31|
kutr|dog|कुत्ता|animals|n|m|WL 32|Oblique kuttɑ.
piː|drink|पीना|action|v||WL 33|Infinitive piɳɑ.
hukkɑ|dry|सूखा|quality|adj||WL 34|hukkɑ / hukki / hukke.
pʰikkɑ|dull (colour), pale|फीका|quality|adj||WL 35.1|
sust|dull, lazy|सुस्त|feeling|adj||WL 35.2|
kən|ear|कान|body|n|m|WL 37|
dʰərt|earth|धरती|nature|n|f|WL 38|
ɑːnɖɑ|egg|अंडा|food|n|m|WL 40|
hɑkʰr|eye|आँख|body|n||WL 41|
luɽʰ|fall|गिरना|action|v||WL 42|
duːr|far|दूर|place|adv||WL 43|
miː̃dʒʰ|fat, grease|चर्बी|food|n||WL 44|
tʃɑtʃɑ|father|पिता|people|n|m|WL 45.1|Careful: not ‘uncle’ as in Hindi chacha.
bɑpu|father|बापू, पिता|people|n|m|WL 45.2|
ɖər|fear|डर|feeling|n||WL 46|
pʰəŋɡ|feather; wing|पंख|animals|n||WL 47, 199|
kutʃ|few, some|कुछ|grammar|adj||WL 48|
ɡʰuɭ|fight|लड़ना|action|v||WL 49|
əɡɡ|fire|आग|nature|n|f|WL 50|
mətʃʰli|fish|मछली|animals|n|f|WL 51|
tər|float; swim|तैरना|action|v||WL 53, 166|
tʃəɭ|flow|बहना|action|v||WL 54|
pʰul|flower|फूल|nature|n|m|WL 55|Oblique pʰullɑ.
uɖər|fly|उड़ना|action|v||WL 56|Infinitive uɖɳɑ.
pɛr|foot|पैर|body|n|m|WL 58|
ʈənnəɳ|freeze|जमना|action|v||WL 60|
pʰəɭ|fruit|फल|food|n|m|WL 61|
bʰərurɑ|full, filled|भरा हुआ|quality|adj||WL 62|bʰər-urɑ: verb + -urɑ makes an adjective.
di|give|देना|action|v||WL 63|Infinitive diɳɑ.
tʃʰɛɭ|good; beautiful|अच्छा; सुंदर|quality|adj||WL 64|
ɡʰɑ|grass|घास|nature|n||WL 65|
niɭɑ|green|हरा|quality|adj||WL 66|Careful: looks like Hindi nila ‘blue’.
ɑndrɑ|guts, intestines|आँतें|body|n||WL 67|
hərɑɭ|hair|बाल|body|n||WL 68|
hətʰ|hand|हाथ|body|n|m|WL 69|Also hɑ̃nʈʰ, hɑntʰ in sentences.
so|he / she / that; sleep|वह; सोना|pronoun|pron||WL 70, 146, 168|Distal 3rd person. Also the verb root ‘sleep’.
hɛr|head|सिर|body|n||WL 71.1|
məttʰɑ|forehead|माथा|body|n||WL 71.2|
huɳ|hear, listen|सुनना|action|v||WL 72|Grierson: Gaddi kh/h for Hindi s (khuɳna).
dil|heart|दिल|body|n||WL 73|
ɡirkɑ|heavy|भारी|quality|adj||WL 74|
eʈʰi|here|यहाँ|place|adv||WL 75|
mɑr|hit, beat|मारना|action|v||WL 76|
pəkəɽ|hold, catch|पकड़ना|action|v||WL 77|
hiŋɡ|horn; smell (verb)|सींग; सूँघना|animals|n||WL 78, 149|
kədejɑ|how|कैसे|question|adv||WL 79.1|
kĩjɑ|how|कैसे|question|adv||WL 79.2|Also kijẽ, kijɑ̃.
ʃᵊkɑr|hunt|शिकार|action|n||WL 80|
lɑːɽɑ|husband|पति|people|n|m|WL 81|
əũ|I|मैं|pronoun|pron||WL 82|Also ɑũ.
h̥iũ|ice, snow|बर्फ़|nature|n||WL 83, 153|
əɡər|if|अगर|grammar|conj||WL 84|Pairs with tɑ ‘then’.
mɑ|in|में|grammar|post||WL 85.1|
məndʒ|in, inside|में, अंदर|grammar|post||WL 85.2|Locative postposition.
muk|kill|मार डालना|action|v||WL 86|
dʒɑnu|knee|घुटना|body|n||WL 87|
dʒɑ̥ɳ|know|जानना|action|v||WL 88|
təlɑ|pond|तालाब|nature|n||WL 89|
həs|laugh|हँसना|action|v||WL 90|Infinitive həsɳɑ (the model verb of the grammar).
pəttər|leaf|पत्ता|nature|n|m|WL 91|
kʰəbbɑ|left side|बायाँ|place|adj||WL 92|
dʒəŋɡʰ|leg|टाँग|body|n||WL 93|
ɖʰɛ|lie (down)|लेटना|action|v||WL 94|
rɛ|live, stay|रहना|action|v||WL 95.1|Infinitive rɛɳɑ.
dʒi|live, be alive|जीना|action|v||WL 95.2|
kelɑ|banana|केला|food|n|m|WL 96|
ləmbɑ|long, tall|लंबा|quality|adj||WL 97|Also ləmmɑ / ləmmi / ləmme.
dʒuː̃|louse|जूँ|animals|n||WL 98|
mətɛ|many (masc.)|बहुत|grammar|adj||WL 99.1|
məti|many (fem.); a lot|बहुत|grammar|adj||WL 99.2|
məɽd|male, man|मर्द|people|n|m|WL 100|
mɑ̃s|meat (uncooked)|कच्चा माँस|food|n||WL 101.1|
siŋkʰɑ|meat (cooked)|पका माँस|food|n||WL 101.2|
tʃəndɳi|moon|चाँद|nature|n|f|WL 102|
əmmɑ|mother|माँ|people|n|f|WL 103|Oblique əmme.
həppəɽ|mountain|पहाड़|nature|n|m|WL 104.1|
pɑɽ|mountain|पहाड़|nature|n|m|WL 104.2|Plural pɑɽɑ.
mũ|mouth|मुँह|body|n||WL 105|
nɑ̃|name|नाम|people|n||WL 106|
səŋɡɽɑ|narrow|सँकरा|quality|adj||WL 107|
neɽɛ|near|पास|place|adv||WL 108|
kɛɽi|neck|गर्दन|body|n||WL 109|
nəuʋɑ|new (masc.)|नया|quality|adj||WL 110.1|
noi|new (fem.)|नई|quality|adj||WL 110.2|
rɑːt|night|रात|time|n|f|WL 111|rɑːti ‘at night’.
nək|nose|नाक|body|n|f|WL 112|
nɑ|not, no|नहीं|grammar|part||WL 113|Main negator; goes before the verb.
buɖɖɑ|old (person)|बूढ़ा|quality|adj||WL 114.1|
purɑɳɑ|old (thing)|पुराना|quality|adj||WL 114.2|
əkk|one|एक|number|num||WL 115|Also əkʰ, ək.
duːɑ|other, second|दूसरा|grammar|adj||WL 116|
məɳu|person|इंसान, आदमी|people|n|m|WL 117|Also mɑɳu ‘man’.
kʰɛl|play|खेलना|action|v||WL 118|
kʰindʒ|pull|खींचना|action|v||WL 119|
ɖʰəkkɑ|push|धक्का|action|n||WL 120|
bərkʰɑ|rain; elder brother|बारिश; बड़ा भाई|nature|n|f|WL 121, 207.2|Same form for ‘rain’ (f) and ‘elder brother’.
lɑɭ|red|लाल|quality|adj||WL 122|
ʈʰiːk|correct, right|ठीक|quality|adj||WL 123|
sədʒdʒɑ|right (side)|दायाँ|place|adj||WL 124.1|
dɛɳɑ|right (side)|दाहिना|place|adj||WL 124.2|
drɛ|river|नदी|nature|n|m|WL 125|drɛ-rɑ pɑɳi ‘river water’.
səɽək|road|सड़क|place|n|f|WL 126|Oblique səɽkɑ.
dʒəɽ|root|जड़|nature|n|f|WL 127|
dʒoɽɑ|rope|रस्सी|home|n|m|WL 128|
bʰəɽurɑ|rotten|सड़ा हुआ|quality|adj||WL 129|
ɡoɭ|round|गोल|quality|adj||WL 130|
ɡʰɑh|rub|रगड़ना|action|v||WL 131|
luːɳ|salt|नमक|food|n||WL 132|
rɛt|sand|रेत|nature|n|f|WL 133|
bəl|say, speak|बोलना|action|v||WL 134|Grierson: balɳaa ‘to say’.
ɡᵊroɽ|scratch|खरोंचना|action|v||WL 135|
səmundər|sea|समुंदर|nature|n|m|WL 136|
her|see, look|देखना|action|v||WL 137|herɑ! ‘look!’
bi|seed; twenty|बीज; बीस|nature|n||WL 138, 217|
si|sew|सीना (सिलना)|action|v||WL 139|
peinnɑ|sharp|पैना|quality|adj||WL 140|
həlkɑ|short, young; small|छोटा|quality|adj||WL 141.1|
tʃʰoʈʈɑ|short, small|छोटा|quality|adj||WL 141.2|
ɡɑ|sing|गाना|action|v||WL 142|ɡɑɳɑ ɡɑ-ɳ-ɑ ‘sing a song’.
bɛhɑ|sit|बैठना|action|v||WL 143|behi ‘please sit’.
kʰɑɭ|skin (of animal)|खाल|animals|n||WL 144.1|
tʃəmɽi|skin|चमड़ी|body|n|f|WL 144.2|
əmbər|sky|आसमान|nature|n|m|WL 145|
nikkɑ|small; child, boy|छोटा; बच्चा|quality|adj||WL 147|Plural nikke.
musk|smell (noun)|गंध|nature|n||WL 148|
dʰũ|smoke|धुआँ|nature|n||WL 150|
tʃiflɑ|smooth|चिकना|quality|adj||WL 151|
kiɽɑ|snake|साँप|animals|n|m|WL 152|
tʰoɽe|some, a little|थोड़े|grammar|adj||WL 154|
tʰuk|spit|थूकना|action|v||WL 155.2|
bənɖ|split, divide|बाँटना|action|v||WL 155.3|
nətʃoɽ|squeeze|निचोड़ना|action|v||WL 156.1|
boŋɡɽi|bangles|चूड़ियाँ|culture|n|f|WL 157|
kʰəɽ|stand|खड़ा होना|action|v||WL 158|
tɑrɑ|star|तारा|nature|n|m|WL 159|
hoʈʈʰi|stick|डंडा|home|n||WL 160|
nəɽ|stone|पत्थर|nature|n||WL 161|
siddɑ|straight|सीधा|quality|adj||WL 162|
tʃʰuh|suck|चूसना|action|v||WL 163|
surdʒ|sun|सूरज|nature|n|m|WL 164|
sɔdʒ|swell|सूजना|action|v||WL 165.1|
liŋɡɳɑ|tail|पूँछ|animals|n||WL 167|
oɽi|there|वहाँ|place|adv||WL 169|Also uʈʰi.
o|they; he (distal)|वे; वह|pronoun|pron||WL 170|
ɡʰəɳi|thick|घना, मोटा|quality|adj||WL 171|
pətlɑ|thin|पतला|quality|adj||WL 172|
sotʃ|think|सोचना|action|v||WL 173|
e|this; these|यह; ये|pronoun|pron||WL 174|Also ɛ, je.
tusɛ|you|तुम, आप|pronoun|pron||WL 175|Also tussɛ (plural / honorific).
trɑi|three|तीन|number|num||WL 176|Also trɛ.
pʰɛk|throw|फेंकना|action|v||WL 177|
bən|tie; woods, forest|बाँधना; वन|action|v||WL 178, 203|
dʒib|tongue|जीभ|body|n|f|WL 179|
dənd|tooth|दाँत|body|n|m|WL 180|
rukʰ|tree|पेड़|nature|n|m|WL 181|
ɡʰir|turn|घूमना, मुड़ना|action|v||WL 182|
doi|two|दो|number|num||WL 183|Also do.
tʃɑɭu|vomit (by a child)|उल्टी (बच्चे की)|body|n||WL 184.1|
ulʈi|vomit (by adults)|उल्टी|body|n|f|WL 184.2|
tʃɑl|walk|चलना|action|v||WL 185|
kɔʃəndɑ|warm|गरम|quality|adj||WL 186|
dʰu|wash|धोना|action|v||WL 187|Also ɖʰo, dʰo.
pɑɳi|water|पानी|nature|n|m|WL 188|
əse|we|हम|pronoun|pron||WL 189|Also əsɛ.
ɡillɑ|wet|गीला|quality|adj||WL 190.1|
sidʒ|wet clothes|गीले कपड़े|home|n||WL 190.2|
kɛ|what; question particle|क्या|question|pron||WL 191|kɛ at the start or end makes a yes/no question.
kənɛ|when|कब|question|adv||WL 192|Also kəɳe.
kəʈʰi|where|कहाँ|question|adv||WL 193.1|Also kəɖi.
kərɑ|where|कहाँ|question|adv||WL 193.2|
hətʃtʃʰɑ|white|सफ़ेद|quality|adj||WL 194|
kun|who|कौन|question|pron||WL 195|Also kuɳ.
tʃəbʈɑ|wide|चौड़ा|quality|adj||WL 196|
lɑɽi|wife|पत्नी|people|n|f|WL 197|
bjɑr|wind|हवा|nature|n||WL 198|
pudʒ|wipe|पोंछना|action|v||WL 200|
sɔɡɡi|with|साथ|grammar|post||WL 201|Instrumental / comitative.
dʒənɑni|woman|औरत|people|n|f|WL 202|
həŋɡoɭɑ|worm|कीड़ा|animals|n|m|WL 204|
bəɽi|year|बरस, साल|time|n||WL 206|
bʰɑi|brother|भाई|people|n|m|WL 207.1|
oɖəɳə|clothing|कपड़े|home|n||WL 208|
ɽin|cook|पकाना|action|v||WL 209|
nətʃ|dance|नाचना|culture|v||WL 210.1|
ɖəndɑs|male dancer|नर्तक|culture|n|m|WL 210.2|
dəŋɡi|female dancer|नर्तकी|culture|n|f|WL 210.3|
bɛːn|sister|बहन|people|n|f|WL 215|Also bɛɳi, bʰɛin.
drɑʈ|spear|भाला|culture|n||WL 216|
kəm|work|काम|home|n|m|WL 218|Also kɑm, kɑmm.
ʈikkɑ|bindi (forehead mark)|बिंदी|culture|n||WL 219|
bəʈurɑ piʈʈʰɑ|kneaded flour|गुँथा आटा|food|n||WL 220|
minɖi|braid|चोटी|culture|n|f|WL 221|
sisɑ|glass|शीशा|home|n|m|Ch3 (47)|
ʈebl|table|मेज़|home|n|m|Ch3 (47)|
bottəl|bottle|बोतल|home|n|m|Ch3 (47)|
ɑm|mango|आम|food|n|m|Ch3 (47)|Also əmb.
ɖɑl|branch|डाल|nature|n|m|Ch3 (47)|
kitɑːb|book|किताब|home|n|f|Ch3 (48)|Also kətɑb; plural kətɑbɑ̃.
bʰukə|hunger|भूख|feeling|n|f|Ch3 (48)|
seb|apple|सेब|food|n||Ch3 (48)|Oblique sebbɑ.
bʰɛ̃pɽu|long pipe|लंबा पाइप|home|n|m|Ch3 (49)|
tʃʰəllu|kid|बच्चा|people|n|m|Ch3 (50)|
poluɽu|toe-ring|बिछुआ|culture|n|m|Ch3 (51)|
mɑɳu|man|आदमी|people|n|m|Ch3 (52)|
misri|crystal sugar|मिश्री|food|n|f|Ch3 (53)|
kursi|chair|कुर्सी|home|n|f|Ch3 (54)|
bodri|peahen|मोरनी|animals|n|f|Ch3 (55)|
bʰeɖ|sheep (female)|भेड़|animals|n|f|Table 3.1|The Gaddi flock: the heart of the culture.
bʰeɖɖu|sheep (male), ram|मेढ़ा|animals|n|m|Table 3.1|
ɡɑː|cow|गाय|animals|n|f|Table 3.1|
bɑːld|bullock|बैल|animals|n|m|Table 3.1|
kəʈʈi|young buffalo (female)|कटिया|animals|n|f|Table 3.1|
kəʈʈu|young buffalo (male)|कटड़ा|animals|n|m|Table 3.1|
billi|cat (female)|बिल्ली|animals|n|f|Table 3.1|
billa|cat (male)|बिल्ला|animals|n|m|Table 3.1|
ɡʰoɖi|mare|घोड़ी|animals|n|f|Table 3.1|
ɡʰoɖa|horse|घोड़ा|animals|n|m|Table 3.1|
kukɖi|hen|मुर्गी|animals|n|f|Table 3.1|
kukkəɖ|rooster|मुर्गा|animals|n|m|Table 3.1|
urni|lamb (female)|मेमनी|animals|n|f|Table 3.1|Plural urniɑ̃.
urnu|lamb (male)|मेमना|animals|n|m|Table 3.1|Same form in the plural.
bəkri|goat (female)|बकरी|animals|n|f|Table 3.1|
bəkra|goat (male)|बकरा|animals|n|m|Table 3.1|
me|buffalo|भैंस|animals|n||Table 3.2|Plural mei.
hɑtʰi|elephant|हाथी|animals|n|m|(105)|
bɑɡʰ|tiger|बाघ|animals|n|m|(71)|
bəndər|monkey|बंदर|animals|n|m|(136)|
tʃiɽi|bird, sparrow|चिड़िया|animals|n|m|(157)|
matika|forehead ornament|माथे का गहना|culture|n|f|(56)|
bɑːli|earring|बाली|culture|n|f|(56)|
kəɖoɭi|silver bangles|चाँदी के कड़े|culture|n|f|(56)|
tuɑr|Sunday|रविवार|time|n|m|(57)|
suɑr|Monday|सोमवार|time|n|m|(57)|
breb|Thursday|गुरुवार|time|n|m|(57)|
teɭi|oil|तेल|food|n||Ch3|Mass noun.
tʃəuɭ|rice|चावल|food|n||Ch3|Mass noun.
kʰənɖ|sugar|चीनी, खाँड|food|n||Ch3|Mass noun.
kʰɑɳɑ|food|खाना|food|n|m|Ch3|Mass noun.
nikke|children, boys|बच्चे|people|n||(58)|Plural of nikkɑ.
buɖʰɑ|old man|बूढ़ा आदमी|people|n|m|(59)|Plural buɖʰe.
pɛsɑ|money|पैसा|home|n|m|(60)|Plural pɛse.
kɑmrɑ|room|कमरा|home|n|m|(61)|Plural kɑmre.
mokka|opportunity|मौका|grammar|n|m|Table 3.2|
dʒuɑni|youth|जवानी|people|n|f|(64)|From dʒuɑn ‘young’.
utʃai|height|ऊँचाई|quality|n|f|(68)|From utʃi ‘high’.
kʰuʃi|happiness|खुशी|feeling|n|f|(69)|From kʰuʃ ‘happy’.
məndʒɑː|cot for outdoor use|बाहर की चारपाई|home|n||Ch3|Native vocabulary.
kumɭu|flower bud|कली|nature|n||Ch3|Native vocabulary.
kɑːɳi|comb|कंघी|home|n||Ch3|Native vocabulary.
drɑːtʰi|sickle|दराँती|home|n|f|Ch3|Native vocabulary.
boːnkru|cowshed broom|गोशाला का झाड़ू|home|n||Ch3|Gaddi has three words for ‘broom’.
cubbu|indoor broom|घर का झाड़ू|home|n||Ch3|
mɑ̃dʒ|outdoor broom|बाहर का झाड़ू|home|n||Ch3|
bəɡɖi|small farmland|छोटा खेत|home|n|f|Ch3|
kʰan|big farmland|बड़ा खेत|home|n||Ch3|
dʒənəmdɛɖɑ|birthday|जन्मदिन|time|n|m|Ch3|Compound: birth + day.
mundepiːɽɑ|headache|सिरदर्द|body|n|m|Ch3|
tʃitrəmitʃitrɑ|colourful|रंग-बिरंगा|quality|adj||Ch3|
ʃæm|evening, night|शाम|time|n|f|Table 3.3|
dʒarab|socks|मोज़े|home|n||Table 3.3|
naɽeɭ|hookah set-up|हुक्का|culture|n||Table 3.3|
mastər|teacher|अध्यापक|people|n|m|Ch3|From English ‘master’.
ɡʰər|house, home|घर|home|n|m|(83)|Oblique ɡʰərɑ.
skul|school|स्कूल|place|n|m|(135)|
bədʒɑr|market|बाज़ार|place|n|m|(152)|
serɑ|town, city|शहर|place|n|m|(76)|serɑ-dʒo ‘to the town’.
tʃiʈʈʰi|letter|चिट्ठी|home|n|f|(94)|
ɡəɖɖi|car|गाड़ी|place|n|f|(175)|
ɡʰəɽi|watch, clock|घड़ी|home|n|f|(230)|
kərdi|knife|चाकू|home|n|f|(218)|Also tʰuri.
dɑri|window|खिड़की|home|n|f|(188)|
ʈopi|cap|टोपी|culture|n|f|(238)|
səndukə|box, trunk|संदूक|home|n|m|(167)|
ɡipʰəʈ|gift|तोहफ़ा|home|n|m|(203)|
bəɡitʃɑ|garden|बगीचा|nature|n|m|(106)|
mɔsəm|weather|मौसम|nature|n|m|(95)|
dəbbu|boy; children|लड़का; बच्चे|people|n|m|(135)|
ɡɑɳɑ|song|गाना|culture|n|m|(195)|
dʒindɑɡi|life|ज़िंदगी|feeling|n|f|(79)|
bʰəɡɑn|God|भगवान|culture|n|m|(86)|
rɑdʒdʒɑ|king|राजा|people|n|m|(205)|
tɑp|fever|बुखार|body|n|m|(236)|
bənduk|gun|बंदूक|culture|n||WL 214.1|bənduk mɑrɳɑ ‘to shoot’.
ədʒ|today|आज|time|adv||(220)|Also ədʒdʒ.
duttɛ|tomorrow|कल (आने वाला)|time|adv||(76)|
iː|yesterday|कल (बीता हुआ)|time|adv||(119)|Also hi.
əbbɛ|now|अब|time|adv||(115)|Also əbɛ, əbdʒu.
səndʒer|evening|शाम|time|n||(179)|səndʒer-ɛ ‘in the evening’.
bəɡɡə|morning|सुबह|time|n||(186)|
pɛle|earlier, first|पहले|time|adv||(117)|Also pɛɭɭɛ ‘before’.
kədi|ever|कभी|time|adv||(79)|kəddi bʰi ‘never’ (with nɑ).
ɡʰəɽi-ɡʰəɽi|again and again|बार-बार|time|adv||(116)|Reduplication.
bɑr|outside|बाहर|place|adv||(114)|
nitʃɑ|down|नीचे|place|adv||(112)|
əɡɡɛ|ahead, forward|आगे|place|adv||(111)|
picuɑ|behind, after|पीछे|place|adv||(111)|Also pitʃo.
ɑːndər|inside|अंदर|place|adv||(251)|
dʒəʈ-pəʈ|swiftly|फटाफट|quality|adv||(216)|
bəlɛ|slow, slowly|धीरे|quality|adv||(110)|bəlɛ-bəlɛ ‘very slowly’.
təũɭɛ|fast|तेज़|quality|adv||(109)|
dʒɑdɑ|more|ज़्यादा|grammar|adv||(121)|Comparative: X-tʰɑũ dʒɑdɑ ‘more than X’.
bəɖɑ|very|बहुत|grammar|adv||(120)|Intensifier; agrees: bəɖɑ / bəɖe.
hɑ̃|yes|हाँ|grammar|part||(82)|
ni|not|नहीं|grammar|part||(251)|With the copula: ni hɑ.
nətʰi|is not|नहीं है|grammar|part||(251)|Negation fused with the indicative.
mət|don't (prohibitive)|मत|grammar|part||(204)|Also mətʰ.
tɑ|then; as for (topic)|तो|grammar|part||(262)|Conjunction and contrastive topic marker.
hi|only, just|ही|grammar|part||(266)|Focus particle.
bʰi|also, even|भी|grammar|part||(269)|Additive focus.
sirf|only|सिर्फ़|grammar|part||(268)|
pər|but|पर, लेकिन|grammar|conj||(242)|
ki|that; or|कि; या|grammar|conj||(92)|
tɑkki|so that|ताकि|grammar|conj||(151)|
hɑ|is (indicative, singular)|है|grammar|aux||Ch4|Indicative mood marker, singular.
hin|are (indicative, plural/honorific)|हैं|grammar|aux||Ch4|Indicative mood marker, plural.
tʰu|was (masc. sg.)|था|grammar|aux||Ch4|Past auxiliary.
tʰi|was (fem. sg.)|थी|grammar|aux||Ch4|Past auxiliary.
tʰijɛ|were (pl./hon.)|थे|grammar|aux||Ch4|Past auxiliary.
-dʒo|to, for (dative/accusative)|को|grammar|post||Ch3|Also -jo, -o (accusative only).
-rɑ|of (gen. masc.)|का|grammar|post||Ch3|-rɑ / -ri / -rɛ agree with the possessed noun.
tʰɑũ|from (ablative)|से|grammar|post||Ch3|Also hɔ, haũ.
pur|on, at|पर|grammar|post||Ch3|Locative.
site|with|के साथ|grammar|post||(87)|Also sittɛ, te.
vɑh|wow!|वाह!|grammar|intj||(230)|
ʃɑbɑʃ|well done!|शाबाश!|grammar|intj||(235)|
ərɛ|hey!|अरे!|grammar|intj||(232)|ərɑ! (formal)
kʰuʃ|happy|खुश|feeling|adj||(103)|
udɑːs|sad|उदास|feeling|adj||Table 3.14|
kʰidʒi|tired|थका हुआ|feeling|adj||Table 3.14|
bimɑr|sick|बीमार|feeling|adj||Table 3.14|
trihəɳɑ|thirsty|प्यासा|feeling|adj||Table 3.14|
bukkʰɑ|hungry|भूखा|feeling|adj||Table 3.14|
bʰoɭɑ|innocent|भोला|feeling|adj||Table 3.14|
ɡʰəmənɖi|proud|घमंडी|feeling|adj||Table 3.14|
takətwər|strong|ताकतवर|feeling|adj||Table 3.14|
kəmzor|weak|कमज़ोर|feeling|adj||Table 3.14|
tʰɛɭ|healthy|तंदुरुस्त|feeling|adj||Table 3.14|
bədmɑʃ|naughty|बदमाश|feeling|adj||Table 3.14|
miʈʈʰɑ|sweet|मीठा|food|adj||Table 3.14|
sɑf|clean|साफ़|quality|adj||Table 3.14|
kũɭɑ|soft|मुलायम|quality|adj||Table 3.14|
kʰudrɑ|hard|सख़्त|quality|adj||Table 3.14|
kɑtʃtʃɑ|raw|कच्चा|food|adj||Table 3.14|
kʰurdur|rough|खुरदरा|quality|adj||Table 3.14|
hiɭɭɑ|cold|ठंडा|quality|adj||Table 3.14|Also heɭɑ.
tətti|hot|गरम|quality|adj||Table 3.14|
trit|sour|खट्टा|food|adj||Table 3.14|
kəudɑ|bitter|कड़वा|food|adj||Table 3.14|
luɳkɑ|salty|नमकीन|food|adj||Table 3.14|
pʰikɑ|tasteless|फीका|food|adj||Table 3.14|
swɑdi|tasty|स्वादिष्ट|food|adj||Table 3.14|
bʰəddɑ|ugly|भद्दा|quality|adj||Table 3.14|
mehengɑ|expensive|महँगा|quality|adj||Table 3.14|
səstɑ|cheap|सस्ता|quality|adj||Table 3.14|
dʒɑruri|important|ज़रूरी|quality|adj||Table 3.14|
tʃɔɖi|wide|चौड़ी|quality|adj||Table 3.14|
ɡehro|deep|गहरा|quality|adj||Table 3.14|
untʃɑ|high|ऊँचा|quality|adj||Table 3.14|
muʈʈɑ|big, fat|मोटा|quality|adj||Table 3.14|
dʒəwɑn|young|जवान|quality|adj||Table 3.14|
dʒəldi|quick, quickly|जल्दी|quality|adv||Table 3.14|
kʰərɑ|good|अच्छा, खरा|quality|adj||(80)|kʰərɑ ɡobru ‘a good boy’.
pəɽ|read|पढ़ना|action|v||Ch3|Infinitive pəɽɳɑ.
likʰ|write|लिखना|action|v||Ch3|Infinitive likʰɳɑ.
kʰərid|buy|खरीदना|action|v||Ch3|
kɑʈ|cut|काटना|action|v||Ch3|Infinitive kɑʈɳɑ.
ro|cry|रोना|action|v||Ch3|Infinitive roɳɑ.
kʰɑŋɡ|cough|खाँसना|action|v||Ch3|Infinitive kʰɑŋɡɳɑ.
ɡʰum|turn, roam|घूमना|action|v||Ch3|
leɳɑ|to take|लेना|action|v||Ch3|Root le-.
bənɑ|make, cook|बनाना|action|v||Ch3|Also bəɳɑ.
bədəl|change|बदलना|action|v||Ch3|
khol|open|खोलना|action|v||Ch3|
uʈʰ|wake up, rise|उठना|action|v||Ch3|
tʃəkʰ|taste|चखना|action|v||Ch3|
tʃɑ|want|चाहना|action|v||Ch3|
tʃu|touch|छूना|action|v||Ch3|
kʰilɑ|feed|खिलाना|action|v||Ch3|Causative of ‘eat’.
niɡəl|swallow|निगलना|action|v||Ch3|
rəŋɡ|paint|रँगना|action|v||Ch3|
hoɳɑ|to be|होना|action|v||Ch3|Root ho-; epistemic ho-ɭɭ-ɑ ‘would be’.
bʰuɳɑ|to happen, become|होना|action|v||Ch3|Root bʰu-.
kər|do|करना|action|v||Ch3|Also the progressive helper: kər-d-ɑ.
ɡɑɳɑ|to go|जाना|action|v||(76)|Root ɡɑ-/ɡətʃʰ-; perfective ɡ-u ‘went’.
ləɡ|feel; begin|लगना|action|v||Ch3|Inchoative helper: ləɡ-ur-ɑ ‘began’.
səkɳɑ|can, be able|सकना|action|v||(256)|
tʃipak|stick|चिपकना|action|v||Ch3|
ləʈək|hang|लटकना|action|v||Ch3|
bədʒ|ring; break|बजना; टूटना|action|v||Ch3|
mull|meet|मिलना|action|v||(79)|Also muɭ.
dekʰ|see|देखना|action|v||Ch3|Also her.
sun|listen|सुनना|action|v||Ch3|Also huɳ.
boli|language, speech|बोली, भाषा|culture|n|f|Table 2.3|Gaddi boli: the Gaddi language.
kjũ|fava beans|बाकला (सेम)|food|n||(6)|
bɑ̃|pond|तालाब|nature|n||(7)|
ɡrɑ̃ː|village|गाँव|place|n||(7)|
heːɭə|slate (on the roof)|छत की स्लेट|home|n||Table 2.3|Gaddi houses have slate roofs.
koːlə|big bowl|बड़ा कटोरा|home|n||Table 2.3|
ʈɔɳɑ|deaf|बहरा|quality|adj||Table 2.3|
tɔːlə|hammer|हथौड़ा|home|n||Table 2.3|
bʰənoi|brother-in-law|बहनोई|people|n|m|(9)|
keolɑ|coal|कोयला|home|n|m|(9)|
bəũkʰri|broom|झाड़ू|home|n|f|(10)|
dɛ̃i|curd|दही|food|n||(10)|
piũɭɑ|yellow|पीला|quality|adj||(10)|
ɛʈiɳɑ|to climb|चढ़ना|action|v||Table 2.5|
pəɳiː|fodder|चारा|animals|n||Table 2.5|
kʰinnu|ball|गेंद|home|n|m|Table 2.5|
proɳɑ|guest|मेहमान|people|n|m|Table 2.5|
rəso|kitchen; cooking|रसोई|home|n||Table 2.5|
tʃʰori|lass, girl|छोरी|people|n|f|Table 2.6|
dʒoːrə|strength|ज़ोर, ताकत|feeling|n||Table 2.6|
rɑŋɡə|colour|रंग|quality|n||Table 2.6|
nərəm|soft|नरम|quality|adj||Table 2.6|
ʈuːɳɑ|magic|जादू-टोना|culture|n||Table 2.6|
ʈʰellɑ|trunk of a tree|पेड़ का तना|nature|n||Table 2.6|
tʃərnɑ|to graze|चरना|animals|v||Table 2.6|What the flock does all summer on the high pastures.
bʰɑːɳɖɛ|vessels, utensils|बर्तन|home|n||Table 2.6|
`;

export const LEXICON = RAW.trim().split('\n').map((line, i) => {
  const [g, en, hi, cat, pos, gen, src, note] = line.split('|');
  return { id: i, g: g.trim(), en, hi, cat, pos, gen: gen || '', src, note: note || '' };
});

export const CATEGORIES = {
  people: { en: 'People & family', hi: 'लोग और परिवार', icon: '👪' },
  body: { en: 'Body', hi: 'शरीर', icon: '✋' },
  nature: { en: 'Mountains & nature', hi: 'पहाड़ और प्रकृति', icon: '🏔️' },
  animals: { en: 'Flock & animals', hi: 'रेवड़ और जानवर', icon: '🐑' },
  food: { en: 'Food & taste', hi: 'खाना और स्वाद', icon: '🫓' },
  home: { en: 'Home & things', hi: 'घर और चीज़ें', icon: '🏡' },
  action: { en: 'Actions (verbs)', hi: 'क्रियाएँ', icon: '🏃' },
  quality: { en: 'Describing words', hi: 'विशेषण', icon: '🎨' },
  feeling: { en: 'Feelings', hi: 'भावनाएँ', icon: '💛' },
  pronoun: { en: 'Pronouns', hi: 'सर्वनाम', icon: '🙋' },
  question: { en: 'Questions', hi: 'प्रश्न', icon: '❓' },
  grammar: { en: 'Grammar words', hi: 'व्याकरण', icon: '🔗' },
  time: { en: 'Time', hi: 'समय', icon: '🕯️' },
  place: { en: 'Places & directions', hi: 'जगह और दिशा', icon: '🧭' },
  number: { en: 'Numbers', hi: 'संख्या', icon: '🔢' },
  culture: { en: 'Culture & dress', hi: 'संस्कृति', icon: '🪔' },
};

// Personal pronouns by case (Tables 3.5–3.11).
export const PRONOUNS = {
  cases: ['Nominative', 'Accusative', 'Dative', 'Genitive', 'Ergative', 'Subject-oblique'],
  rows: [
    { p: '1sg', en: 'I', hi: 'मैं', forms: ['ɑũ / əũ', 'mindʒo', 'mindʒo, mu', 'merɑ / meri / mere', 'mei', 'mu'] },
    { p: '2sg', en: 'you', hi: 'तू', forms: ['tu', 'tidʒdʒo', 'tidʒdʒo', 'terɑ / teri / tere', 'tei / tẽi', '—'] },
    { p: '3sg', en: 'he / she / it', hi: 'वह / यह', forms: ['e (near), so (far)', 'tessijo (near), tijɑ̃ (far)', 'tessijo', 'serɑ / seri / serɛ', 'tinni', 'tessə'] },
    { p: '1pl', en: 'we', hi: 'हम', forms: ['əsɛ', 'əsudʒo', 'əsudʒo', 'indɑ / indi / indɛ', 'ahɛ', 'su, əsu'] },
    { p: '2pl', en: 'you (pl.)', hi: 'तुम सब', forms: ['tussɛ', 'tusidʒo', 'tusijo', 'təjɑrɑ / təjɑre, tinjɛ', 'tussɛ', 'tussu'] },
    { p: '3pl', en: 'they', hi: 'वे', forms: ['e (near), ɑho (far)', 'ijẽdʒo (near), tijẽdʒo (far)', 'ijẽdʒo / tijẽdʒo', 'userɑ / useri, uʋɛrɑ', 'tiɳje', '—'] },
  ],
  honorific: [
    { p: '2 hon.', en: 'you (respectful)', forms: ['tussɛ', 'tusijo', '—', 'tundɛ', 'tussɛ', '—'] },
    { p: '3 hon.', en: 'he/she (respectful)', forms: ['uɳi', 'tijẽdʒo', 'ijẽdʒo', '—', '—', '—'] },
  ],
};

// Case markers for the noun rɑm (Table 3.15).
export const CASES = [
  ['Nominative', 'rɑm', 'राम', 'subject of intransitive, imperfective and progressive verbs'],
  ['Accusative', 'rəmmɑ-dʒo / -o', 'राम को', 'direct object'],
  ['Dative', 'rəmmɑ-dʒo', 'राम को', 'recipient, experiencer (“to Ram”)'],
  ['Ergative', 'rəmmɛ', 'राम ने', 'subject of transitive verbs in the perfect / perfective'],
  ['Oblique', 'rəmmɑ', 'राम', 'stem before postpositions'],
  ['Subject-oblique', 'rəmmɑ', 'राम (भविष्य)', 'subject of an unrealised (future/irrealis) event'],
  ['Ablative', 'rəmmɑ-tʰɑũ / -hɔ / -hɑũ', 'राम से', 'from'],
  ['Instrumental', 'rəmmɑ-te / -hoɡɡi / -sɔɡi', 'राम के साथ / से', 'with, by means of'],
  ['Locative', 'rəmmɑ-pur / -məndʒ', 'राम पर / में', 'on, in'],
];
