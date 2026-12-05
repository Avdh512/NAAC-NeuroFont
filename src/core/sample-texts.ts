/**
 * Demo corpus. English samples are public domain (pre-1929) or written for this
 * project; the Hindi sample is project-authored. Nothing here is copied from a
 * living author, so it can ship with the repo.
 */
export type SampleLanguage = 'en' | 'hi';
export type SampleLevel = 'easy' | 'standard' | 'hard';

export interface SampleText {
  id: string;
  title: string;
  language: SampleLanguage;
  level: SampleLevel;
  text: string;
  source: string;
}

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: 'plain-language',
    title: 'Plain language · reading on a screen',
    language: 'en',
    level: 'easy',
    text: `Reading on a screen is not the same as reading on paper. The letters are made of light, the page can scroll, and a notification can arrive at any moment. Small changes help. A wider line height gives the eye room to find the next line. A little space between letters stops similar shapes from blurring together. A shorter line means fewer return sweeps. None of these changes makes the text simpler. They make it easier to stay with the text you already have.`,
    source: 'Written for NeuroFont',
  },
  {
    id: 'oz',
    title: 'The Wonderful Wizard of Oz',
    language: 'en',
    level: 'standard',
    text: `Dorothy lived in the midst of the great Kansas prairies, with Uncle Henry, who was a farmer, and Aunt Em, who was the farmer's wife. Their house was small, for the lumber to build it had to be carried by wagon many miles. There were four walls, a floor and a roof, which made one room; and this room contained a rusty looking cookstove, a cupboard for the dishes, a table, three or four chairs, and the beds. Uncle Henry and Aunt Em had a big bed in one corner, and Dorothy a little bed in another corner. There was no garret at all, and no cellar—except a small hole dug in the ground, called a cyclone cellar.`,
    source: 'L. Frank Baum, 1900 · public domain',
  },
  {
    id: 'two-cities',
    title: 'A Tale of Two Cities',
    language: 'en',
    level: 'hard',
    text: `It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way—in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.`,
    source: 'Charles Dickens, 1859 · public domain',
  },
  {
    id: 'hindi-reading',
    title: 'पढ़ना और स्क्रीन',
    language: 'hi',
    level: 'standard',
    text: `स्क्रीन पर पढ़ना कागज़ पर पढ़ने जैसा नहीं होता। अक्षर रोशनी से बनते हैं, पन्ना लगातार बदलता रहता है, और बीच में कोई सूचना आ सकती है। छोटे बदलाव मदद करते हैं। पंक्तियों के बीच थोड़ी जगह आँख को अगली पंक्ति तक पहुँचने में सहायता करती है। अक्षरों के बीच हल्का अंतर मिलते-जुलते आकारों को धुँधला होने से रोकता है। छोटी पंक्ति में आँख को बार-बार पीछे नहीं लौटना पड़ता। इन बदलावों से भाषा आसान नहीं होती, पर उसी पाठ के साथ टिकना आसान हो जाता है।`,
    source: 'NeuroFont के लिए लिखा गया',
  },
];

export function findSample(id: string): SampleText | undefined {
  return SAMPLE_TEXTS.find((sample) => sample.id === id);
}
