// Gaddi numerals: Appendix III of "A Grammar of Gaddi" (data collected by Kumari Mamta).
const CARD = `əkʰ do trɛ tʃɑr pəndʒ tʃʰe sət əʈʰ nɔ dəs jɑrɑ̃ bɑrɑ̃ terɑ̃ tʃodɑ̃ pəndrɑ̃ solɑ̃ sətɑrɑ̃ ʈʰɑrɑ̃ unni bi
ikki bɑi trei tʃobbi pəndʒi tʃʰəbbi sətɑi ʈʰɑi nəti tri kətti bətti tetti tʃotti pẽti tʃʰətti sətətti ʈʰətti untɑli tʃɑli
ektɑli betɑli tertɑli tʃurtɑli pɛ̃tɑli tʃʰətɑli səntɑli əʈʰtɑli unundʒɑ pejɑ̃ kundʒɑ bundʒɑ trundʒɑ tʃurundʒɑ pətʃundʒɑ tʃʰuna sətunjɑ ʈʰunjɑ unɑʈʰ səʈʰ
ekɑʈʰ bɑʈʰ treʈʰ tʃoʈʰ pɛ̃ʈʰ tʃʰijɑʈʰ sətɑʈʰ ʈʰɑʈʰ unəttər səttər kəttər bəttər trettər tʃurəttər pətʃəttər tʃʰejəttər sətətter ʈʰəttər unɑsi əssi
ekɑsi bejɑsi terɑsi tʃurɑsi pətʃɑsi tʃʰejɑsi sətɑsi ʈʰɑsi nɑnʋe nəbbɛ kɑnʋe ʋənʋe terɑnʋe tʃurɑnʋe pətʃɑnʋe tʃʰijɑnʋe sətɑnʋe ʈʰɑnʋe nəɽinʋe sɔ`;

export const CARDINALS = CARD.split(/\s+/).map((g, i) => ({ n: i + 1, g }));

export const BIG = [
  { n: 1000, g: 'jɑr', en: 'thousand', hi: 'हज़ार' },
  { n: 100000, g: 'ləkʰ', en: 'lakh (100,000)', hi: 'लाख' },
  { n: 10000000, g: 'kror', en: 'crore (10,000,000)', hi: 'करोड़' },
  { n: 1000000000, g: 'ərəb', en: 'arab (billion)', hi: 'अरब' },
];

export const ORDINALS = `pɛlɑ duɑ trijɑ tʃotʰɑ pəimɑ tʃʰemmɑ sətuʋɑ əʈʰʋɑ nomɑ dəsmɑ jɑrmɑ bɑrmɑ termɑ tʃodmɑ pəndrəmɑ solmɑ sətɑrmɑ ʈʰɑrmɑ unnimɑ bimɑ ikkimɑ bɑimɑ`
  .split(' ').map((g, i) => ({ n: i + 1, g }));

export const FRACTIONS = [
  { g: 'pɔːni', en: 'quarter', hi: 'पाव' },
  { g: 'ɑddə', en: 'half', hi: 'आधा' },
  { g: 'ɑkiɑ̃ trijɑ', en: 'one third', hi: 'एक तिहाई' },
  { g: 'doijɑ̃ trijɑ', en: 'two thirds', hi: 'दो तिहाई' },
  { g: 'trijɑ coutʰɑ', en: 'three quarters', hi: 'पौना' },
];

export const DISTRIBUTIVES = [
  { g: 'ək ək', en: 'one each', hi: 'एक-एक' },
  { g: 'trɛ trɛ', en: 'three each', hi: 'तीन-तीन' },
  { g: 'pəndʒ pəndʒ', en: 'five each', hi: 'पाँच-पाँच' },
  { g: 'ək ək kəri kəre', en: 'one by one', hi: 'एक-एक करके' },
  { g: 'do do kəri kəre', en: 'two by two', hi: 'दो-दो करके' },
];

const HI_NUM = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस'];
export const hindiDigit = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
export const smallHindi = n => HI_NUM[n] || hindiDigit(n);

// Gaddi for any number 1..99,99,99,999 (Indian grouping), built from the attested parts.
export function numberToGaddi(n) {
  n = Math.floor(n);
  if (n <= 0) return null;
  if (n <= 100) return CARDINALS[n - 1].g;
  const parts = [];
  const push = (count, word) => { if (count) parts.push((count === 1 ? '' : numberToGaddi(count) + ' ') + word); };
  const crore = Math.floor(n / 1e7); n %= 1e7;
  const lakh = Math.floor(n / 1e5); n %= 1e5;
  const thousand = Math.floor(n / 1e3); n %= 1e3;
  const hundred = Math.floor(n / 100); n %= 100;
  if (crore) parts.push((crore === 1 ? 'əkʰ ' : numberToGaddi(crore) + ' ') + 'kror');
  if (lakh) parts.push((lakh === 1 ? 'əkʰ ' : numberToGaddi(lakh) + ' ') + 'ləkʰ');
  if (thousand) parts.push((thousand === 1 ? 'əkʰ ' : numberToGaddi(thousand) + ' ') + 'jɑr');
  push(hundred, 'sɔ');
  if (n) parts.push(CARDINALS[n - 1].g);
  return parts.join(' ');
}
