export type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  year: number;
  description: string;
  available: boolean;
  rating: string;
  coverTone: "blue" | "rose" | "gold" | "green" | "violet" | "sand";
};

export const books: Book[] = [
  {
    id: "days-gone-by",
    title: "O‘tkan kunlar",
    author: "Abdulla Qodiriy",
    category: "Badiiy adabiyot",
    year: 1925,
    description:
      "O‘zbek romanchiligining ilk namunalaridan biri. Otabek va Kumushning muhabbati orqali XIX asr Turkiston hayoti, urf-odatlari va davr ziddiyatlari tasvirlanadi.",
    available: true,
    rating: "4.9",
    coverTone: "blue",
  },
  {
    id: "the-little-prince",
    title: "Kichkina shahzoda",
    author: "Antuan de Sent-Ekzyuperi",
    category: "Jahon adabiyoti",
    year: 1943,
    description:
      "Yulduzlararo sayohat qilgan kichkina shahzoda uchratgan insonlar haqida hikoya. Do‘stlik, mehr va hayotning muhim qadriyatlari haqida nafis asar.",
    available: true,
    rating: "4.8",
    coverTone: "gold",
  },
  {
    id: "days-of-the-past",
    title: "Mehrobdan chayon",
    author: "Abdulla Qodiriy",
    category: "Badiiy adabiyot",
    year: 1929,
    description:
      "Tarixiy muhitda kechadigan roman. Asarda muhabbat, adolat va insoniy jasorat mavzulari yoritilgan.",
    available: false,
    rating: "4.7",
    coverTone: "rose",
  },
  {
    id: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    category: "Shaxsiy rivojlanish",
    year: 2016,
    description:
      "Chalg‘ituvchi omillar ko‘p bo‘lgan zamonda diqqatni jamlab, mazmunli va samarali ishlash ko‘nikmasi haqida amaliy qo‘llanma.",
    available: true,
    rating: "4.6",
    coverTone: "green",
  },
  {
    id: "atomic-habits",
    title: "Atom odatlar",
    author: "James Clear",
    category: "Shaxsiy rivojlanish",
    year: 2018,
    description:
      "Kichik kundalik o‘zgarishlar qanday qilib katta natijalarga olib kelishini tushuntiruvchi, odatlarni shakllantirish bo‘yicha amaliy kitob.",
    available: true,
    rating: "4.8",
    coverTone: "violet",
  },
  {
    id: "days-of-our-lives",
    title: "Alkimyogar",
    author: "Paulo Koelo",
    category: "Jahon adabiyoti",
    year: 1988,
    description:
      "O‘z xazinasini izlab yo‘lga chiqqan cho‘pon Santyagoning sarguzashtlari haqida ilhomlantiruvchi roman.",
    available: true,
    rating: "4.7",
    coverTone: "sand",
  },
];

export const categories = [
  "Barchasi",
  "Badiiy adabiyot",
  "Jahon adabiyoti",
  "Shaxsiy rivojlanish",
];
