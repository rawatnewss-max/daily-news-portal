import type { Story } from "./data";

export const illustrations = {
  milk: ["दूध", "Milk_2.jpg", "Daria-Yakovleva", "CC0", "publicdomain/zero/1.0"],
  rail: ["अजमेर–दिल्ली वंदे भारत", "Ajmer_Delhi_Cantt_VB_train_20230425_111727.jpg", "Harshul12345", "CC BY-SA 4.0", "licenses/by-sa/4.0"],
  platform: ["स्टेशन पर अजमेर–दादर एक्सप्रेस", "Ajmer_Dadar_Express_with_a_Vadodara_WAP_4_engine.jpg", "Superfast1111", "CC BY-SA 4.0", "licenses/by-sa/4.0"],
  engine: ["भारतीय रेल", "Shatabdi_Express.jpg", "John Haslam", "CC BY 2.0", "licenses/by/2.0"],
  lake: ["आना सागर झील", "Ana_Sagar_Lake_Baradari,Ajmer.jpg", "Dharma Teja Karri", "CC BY-SA 4.0", "licenses/by-sa/4.0"],
  dargah: ["अजमेर शरीफ़ दरगाह", "Sharif_Dargah.Ajmer.jpg", "Dharma Teja Karri", "CC BY-SA 4.0", "licenses/by-sa/4.0"],
  ajmer: ["अजमेर शहर", "Ajmer_city_view.jpg", "Shahrukhalam334", "CC BY-SA 4.0", "licenses/by-sa/4.0"],
};
export type Illustration = keyof typeof illustrations;

// Only use clearly labelled contextual photos when no editorial photo is available.
export function illustrationFor(story: Story, cover = false): Illustration | undefined {
  if (story.categories?.slug !== "ajmer") return;
  const title = story.title;
  if (/हादस|दुर्घटना|मौत|घायल|हत्या|टक्कर|टकरा|आग लगी|गिरफ्तार|दुष्कर्म/.test(title)) return;
  if (/दूध|डेयरी/.test(title)) return "milk";
  if (/वंदे भारत/.test(title)) return "rail";
  if (/(?:^|[^\p{L}\p{M}])(?:रेल|ट्रेन|स्टेशन पर.*यात्री)/u.test(title)) {
    if (/ब्लॉक|रेलखंड|रेलवे/.test(title)) return "engine";
    if (/विशेष ट्रेन|यात्री|स्पेशल ट्रेन/.test(title)) return "platform";
    return "rail";
  }
  if (/उर्स|दरगाह/.test(title)) return "dargah";
  if (/मौसम|तापमान|सर्दी|आना ?सागर|झील/.test(title)) return "lake";
  if (cover) return "ajmer";
}
