/**
 * The demo catalogue.
 *
 * Everything here is invented: the products, the prices, the stock. The pictures
 * are drawn by scripts/draw-catalogue.ts. Descriptions say what a garment covers
 * and how it closes, and make no medical claims.
 */

export interface DemoSize {
  label: string;
  stock: number;
  /** Added to the product price, in EGP. */
  extra?: string;
}

export interface DemoProduct {
  slug: string;
  name: string;
  nameAr: string;
  shortDescriptionAr: string;
  descriptionAr: string;
  price: string;
  sku: string;
  tags: string[];
  sizes: DemoSize[];
}

export interface DemoCategory {
  slug: string;
  name: string;
  nameAr: string;
  descriptionAr: string;
  /** The product whose picture stands for the whole category. */
  cover: string;
  comingSoonAr?: string;
  products: DemoProduct[];
}

const sizes = (
  stock: [s: number, m: number, l: number, xl: number],
  extraForXl = "0"
): DemoSize[] => [
  { label: "S", stock: stock[0] },
  { label: "M", stock: stock[1] },
  { label: "L", stock: stock[2] },
  { label: "XL", stock: stock[3], extra: extraForXl },
];

const DEMO_NOTE = "هذا منتج تجريبي لعرض المتجر، وليس معروضاً للبيع.";
const describe = (text: string) => `${text} ${DEMO_NOTE}`;

export const CATALOGUE: DemoCategory[] = [
  {
    slug: "burns-garments",
    name: "Burns garments",
    nameAr: "ملابس الحروق",
    descriptionAr: "قطع ضاغطة للجذع والذراع واليد والوجه",
    cover: "burn-vest",
    products: [
      {
        slug: "burn-vest",
        name: "Compression vest",
        nameAr: "سترة ضاغطة للجذع",
        shortDescriptionAr: "سترة بأكمام قصيرة وسحاب أمامي، تغطي الصدر والظهر والبطن.",
        descriptionAr: describe(
          "سترة ضاغطة من قماش مرن في الاتجاهين، بسحاب أمامي طويل وخياطة مسطحة حتى لا تحتك بالجلد."
        ),
        price: "1200.00",
        sku: "BRN-VEST",
        tags: ["سحاب أمامي", "خياطة مسطحة"],
        sizes: sizes([12, 18, 14, 6], "100.00"),
      },
      {
        slug: "burn-arm-sleeve",
        name: "Arm sleeve",
        nameAr: "كم ضاغط للذراع",
        shortDescriptionAr: "كم من الرسغ إلى أعلى الذراع، بحافة علوية لا تنزلق.",
        descriptionAr: describe(
          "كم ضاغط قطعة واحدة من الرسغ إلى أعلى الذراع. الحافة العلوية مبطنة لتثبيته في مكانه."
        ),
        price: "450.00",
        sku: "BRN-SLEEVE",
        tags: ["قطعة واحدة"],
        sizes: sizes([20, 25, 15, 8]),
      },
      {
        slug: "burn-glove",
        name: "Compression glove",
        nameAr: "قفاز ضاغط",
        shortDescriptionAr: "قفاز بأطراف أصابع مفتوحة، يسهل معه الإمساك والكتابة.",
        descriptionAr: describe(
          "قفاز ضاغط يغطي كف اليد والأصابع حتى المفصل الأخير، بأطراف مفتوحة وإغلاق لاصق عند الرسغ."
        ),
        price: "380.00",
        sku: "BRN-GLOVE",
        tags: ["أصابع مفتوحة"],
        sizes: sizes([15, 0, 10, 5]),
      },
      {
        slug: "burn-face-mask",
        name: "Face mask",
        nameAr: "قناع ضاغط للوجه",
        shortDescriptionAr: "قناع بفتحات للعينين والأنف والفم، وإغلاق خلفي قابل للضبط.",
        descriptionAr: describe(
          "قناع ضاغط يغطي الوجه والذقن، بفتحات للعينين والأنف والفم والأذنين، ويُغلق من الخلف بشريط لاصق."
        ),
        price: "620.00",
        sku: "BRN-MASK",
        tags: ["إغلاق خلفي"],
        sizes: sizes([6, 9, 7, 3]),
      },
    ],
  },
  {
    slug: "liposuction",
    name: "After liposuction",
    nameAr: "بعد شفط الدهون",
    descriptionAr: "بدل ومشدات وشورتات ضاغطة",
    cover: "lipo-bodysuit",
    products: [
      {
        slug: "lipo-bodysuit",
        name: "Full bodysuit",
        nameAr: "بدلة ضاغطة كاملة",
        shortDescriptionAr: "بدلة من الكتفين إلى الركبتين، بسحاب جانبي وحمالات قابلة للضبط.",
        descriptionAr: describe(
          "بدلة ضاغطة تغطي البطن والظهر والفخذين، بسحاب جانبي مبطن وحمالات كتف قابلة للضبط."
        ),
        price: "1850.00",
        sku: "LIP-SUIT",
        tags: ["سحاب جانبي", "حمالات"],
        sizes: sizes([8, 12, 9, 4], "150.00"),
      },
      {
        slug: "abdominal-corset",
        name: "Abdominal corset",
        nameAr: "مشد ضاغط للبطن",
        shortDescriptionAr: "مشد بصفين من الخطافات لضبط الشد، ودعامات مرنة على الجانبين.",
        descriptionAr: describe(
          "مشد للخصر والبطن بصفين من الخطافات الأمامية، حتى يُشد على مرحلتين، ودعامات مرنة تمنعه من الالتفاف."
        ),
        price: "980.00",
        sku: "LIP-CORSET",
        tags: ["خطافات أمامية"],
        sizes: sizes([10, 16, 12, 7], "50.00"),
      },
      {
        slug: "compression-shorts",
        name: "High-waist shorts",
        nameAr: "شورت ضاغط عالي الخصر",
        shortDescriptionAr: "شورت من أسفل الصدر إلى فوق الركبة، بحواف لا تترك أثراً.",
        descriptionAr: describe(
          "شورت ضاغط عالي الخصر يصل إلى فوق الركبة، بحواف عريضة مرنة ومن دون خياطة جانبية."
        ),
        price: "760.00",
        sku: "LIP-SHORT",
        tags: ["خصر عالٍ"],
        sizes: sizes([14, 20, 16, 9]),
      },
    ],
  },
  {
    slug: "cosmetic-surgery",
    name: "After cosmetic surgery",
    nameAr: "بعد جراحات التجميل",
    descriptionAr: "قطع ضاغطة للوجه والصدر",
    cover: "post-op-bra",
    products: [
      {
        slug: "chin-strap",
        name: "Chin and face strap",
        nameAr: "رباط ضاغط للذقن والوجه",
        shortDescriptionAr: "رباط يلتف حول الذقن وأعلى الرأس، بإغلاق لاصق من الجانبين.",
        descriptionAr: describe(
          "رباط مبطن يلتف حول الذقن والخدين وأعلى الرأس، ويترك الأذنين مكشوفتين، بإغلاق لاصق من الجانبين."
        ),
        price: "340.00",
        sku: "COS-STRAP",
        tags: ["إغلاق لاصق"],
        sizes: sizes([18, 22, 12, 6]),
      },
      {
        slug: "post-op-bra",
        name: "Front-closing support bra",
        nameAr: "حمالة صدر ضاغطة",
        shortDescriptionAr: "حمالة بإغلاق أمامي وأحزمة كتف عريضة، من دون سلك.",
        descriptionAr: describe(
          "حمالة صدر ضاغطة من دون سلك، بإغلاق أمامي حتى لا تُرفع الذراعان عند لبسها، وأحزمة كتف عريضة قابلة للضبط."
        ),
        price: "690.00",
        sku: "COS-BRA",
        tags: ["إغلاق أمامي", "من دون سلك"],
        sizes: sizes([10, 15, 11, 5], "40.00"),
      },
    ],
  },
  {
    slug: "varicose-veins",
    name: "Compression stockings",
    nameAr: "جوارب ضاغطة",
    descriptionAr: "جوارب للركبة والفخذ وكولون كامل",
    cover: "knee-high-stockings",
    products: [
      {
        slug: "knee-high-stockings",
        name: "Knee-high stockings",
        nameAr: "جورب ضاغط حتى الركبة",
        shortDescriptionAr: "زوج جوارب حتى الركبة، بمقدمة مغلقة وكعب مدعم.",
        descriptionAr: describe(
          "زوج جوارب ضاغطة حتى أسفل الركبة، بمقدمة مغلقة وكعب مدعم وحافة علوية عريضة."
        ),
        price: "320.00",
        sku: "VEN-KNEE",
        tags: ["زوج", "كعب مدعم"],
        sizes: sizes([30, 40, 25, 12]),
      },
      {
        slug: "thigh-high-stockings",
        name: "Thigh-high stockings",
        nameAr: "جورب ضاغط حتى الفخذ",
        shortDescriptionAr: "زوج جوارب حتى أعلى الفخذ، بشريط سيليكون يمنع الانزلاق.",
        descriptionAr: describe(
          "زوج جوارب ضاغطة حتى أعلى الفخذ، بمقدمة مفتوحة وشريط سيليكون داخلي يثبتها من دون حزام."
        ),
        price: "480.00",
        sku: "VEN-THIGH",
        tags: ["زوج", "شريط سيليكون"],
        sizes: sizes([16, 24, 18, 10], "30.00"),
      },
      {
        slug: "compression-tights",
        name: "Compression tights",
        nameAr: "كولون ضاغط",
        shortDescriptionAr: "كولون كامل بخصر مرن عريض، ومقدمة مغلقة.",
        descriptionAr: describe(
          "كولون ضاغط كامل بخصر مرن عريض وقطعة قطنية مبطنة، ومقدمة مغلقة وكعب مدعم."
        ),
        price: "650.00",
        sku: "VEN-TIGHTS",
        tags: ["خصر مرن"],
        sizes: sizes([9, 13, 10, 1], "40.00"),
      },
    ],
  },
  {
    slug: "neck-holders",
    name: "Neck supports",
    nameAr: "دعامات الرقبة",
    descriptionAr: "دعامة لينة ودعامة صلبة قابلة للضبط",
    cover: "soft-neck-collar",
    products: [
      {
        slug: "soft-neck-collar",
        name: "Soft neck collar",
        nameAr: "دعامة رقبة لينة",
        shortDescriptionAr: "دعامة من الإسفنج المغطى بالقطن، بإغلاق لاصق خلفي.",
        descriptionAr: describe(
          "دعامة رقبة لينة من إسفنج متوسط الكثافة، بغطاء قطني يُنزع ويُغسل، وإغلاق لاصق خلفي."
        ),
        price: "210.00",
        sku: "NCK-SOFT",
        tags: ["غطاء يُغسل"],
        sizes: sizes([25, 30, 20, 10]),
      },
      {
        slug: "rigid-neck-collar",
        name: "Rigid neck collar",
        nameAr: "دعامة رقبة صلبة",
        shortDescriptionAr: "دعامة من قطعتين بسند للذقن وفتحة أمامية، قابلة لضبط الارتفاع.",
        descriptionAr: describe(
          "دعامة رقبة صلبة من قطعتين، بسند للذقن وفتحة أمامية للتهوية وبطانة إسفنجية، ويمكن ضبط ارتفاعها."
        ),
        price: "390.00",
        sku: "NCK-RIGID",
        tags: ["قطعتان", "ارتفاع قابل للضبط"],
        sizes: sizes([8, 12, 9, 4]),
      },
    ],
  },
  {
    slug: "hernia-belts",
    name: "Hernia belts",
    nameAr: "أحزمة الفتق",
    descriptionAr: "أحزمة دعم للبطن",
    cover: "hernia-belt",
    comingSoonAr: "قادم قريباً",
    products: [],
  },
];

/** What an approved doctor pays less, by the number of pieces in one order. */
export const DOCTOR_TIER = {
  name: "خصم الأطباء",
  description: "بيانات تجريبية",
  tiers: [
    { minQuantity: 1, maxQuantity: 4, discountPercent: 5 },
    { minQuantity: 5, maxQuantity: 9, discountPercent: 10 },
    { minQuantity: 10, maxQuantity: null, discountPercent: 15 },
  ],
};
