import type { Post } from "@/lib/types";

/** Seed-only shape — keyed by a stable id; the slug is derived from the English title. */
/** Seed rows carry no timestamps — the database sets them on insert. */
export type SeedPost = Omit<Post, "slug" | "publishedAt" | "updatedAt"> & {
  id: string;
};

export const BUILTIN_POSTS: SeedPost[] = [
  {
    id: "b1",
    img: "/images/p11.png",
    builtin: true,
    tag: { en: "Behind the scenes", ar: "كواليس" },
    date: { en: "May 28, 2026", ar: "٢٨ مايو ٢٠٢٦" },
    title: {
      en: "Inside the Gypsuma workshop: how a tray is born",
      ar: "داخل ورشة جيبسوما: كيف تولد الصينية",
    },
    excerpt: {
      en: "From liquid gypsum to the final splatter — the full journey of a single piece through our hands.",
      ar: "من الجبس السائل حتى آخر رشّة لون — رحلة القطعة الواحدة كاملة بين أيدينا.",
    },
    paras: {
      en: [
        "Every Gypsuma piece starts the same way: a bag of natural gypsum stone, water, and a silicone mould we designed ourselves. We mix in small batches — never more than six pieces at a time — because gypsum waits for no one. Once it starts to set, you have minutes, not hours.",
        "After demoulding, each piece rests for two full days. Gypsum holds moisture deep inside, and rushing this stage is how pieces crack weeks later in a customer’s home. Patience is the cheapest ingredient and the hardest one.",
        "Then comes sanding. Edges, bases, the inside of every letter. It is the least glamorous hour of the process and the one that separates a handmade piece from a hasty one.",
        "The splatter is the signature — and the scariest part. One flick of a loaded brush and the piece is committed. We practice the gesture on cardboard first, but the truth is every splatter is a small improvisation. That is why no two Gypsuma pieces are alike.",
        "Finally, names. Letters are cast one by one, sanded, painted, and seated into the tray. When we line up a finished name in the workshop light, that is the moment this stops being plaster and becomes a gift.",
      ],
      ar: [
        "كل قطعة من جيبسوما تبدأ بنفس الطريقة: كيس من حجر الجبس الطبيعي، ماء، وقالب سيليكون صممناه بأنفسنا. نخلط بكميات صغيرة — لا تزيد عن ست قطع في المرة — لأن الجبس لا ينتظر أحدًا. بمجرد أن يبدأ في التماسك، أمامك دقائق وليس ساعات.",
        "بعد إخراج القطعة من القالب، ترتاح يومين كاملين. الجبس يحتفظ بالرطوبة في عمقه، والاستعجال في هذه المرحلة هو سبب تشقق القطع بعد أسابيع في بيت العميل. الصبر أرخص مكوّن وأصعبه.",
        "ثم يأتي الصنفرة. الحواف والقواعد وداخل كل حرف. إنها الساعة الأقل بريقًا في العملية، وهي التي تفرّق بين قطعة مصنوعة بحب وقطعة متعجلة.",
        "السبلاش هو التوقيع — والجزء الأكثر رهبة. رشّة واحدة من فرشاة محمّلة باللون والقطعة التزمت بشكلها النهائي. نتدرب على الحركة على الكرتون أولًا، لكن الحقيقة أن كل سبلاش ارتجال صغير. لهذا لا توجد قطعتان متشابهتان من جيبسوما.",
        "وأخيرًا، الأسماء. تُصب الحروف واحدًا واحدًا، تُصنفر وتُدهن وتُثبت في الصينية. عندما نرص اسمًا مكتملًا في ضوء الورشة، هذه هي اللحظة التي يتوقف فيها الجبس عن كونه جبسًا ويصبح هدية.",
      ],
    },
  },
  {
    id: "b2",
    img: "/images/p01.png",
    builtin: true,
    tag: { en: "Styling", ar: "تنسيق" },
    date: { en: "May 12, 2026", ar: "١٢ مايو ٢٠٢٦" },
    title: {
      en: "Five ways to style a name tray at home",
      ar: "خمس طرق لتنسيق صينية الاسم في بيتك",
    },
    excerpt: {
      en: "Entryways, coffee tables, vanities — where your tray works hardest and how to dress it.",
      ar: "المدخل، طاولة القهوة، التسريحة — أين تتألق صينيتك وكيف تنسقينها.",
    },
    paras: {
      en: [
        "The entryway is the classic. Keys, a small vase, and your family name greeting everyone who walks in. Keep it to three objects maximum — the tray is the host, not the storage box.",
        "On a coffee table, pair the tray with one tall element (a donut vase with dried stems) and one low element (a tealight bowl). The height difference is what makes it look styled rather than placed.",
        "On a vanity, the tray becomes jewelry storage with a personality. Rings live in the tealight bowl; the letters do the decorating.",
        "For weddings and engagements, a welcome tray with the couple’s names at the gift table is the single most photographed object of the evening — we know because brides send us the photos.",
        "And our favorite: the gift that stays out. Most presents end up in a drawer within a month. A name in sculpted gypsum stays on the table for years. That is the whole point of Gypsuma.",
      ],
      ar: [
        "المدخل هو الكلاسيكية الأولى. المفاتيح وفازة صغيرة واسم العائلة يستقبل كل من يدخل. اكتفي بثلاثة عناصر كحد أقصى — الصينية مضيفة وليست صندوق تخزين.",
        "على طاولة القهوة، نسقي الصينية مع عنصر مرتفع (فازة دونات بورد مجفف) وعنصر منخفض (وعاء شمعة). فرق الارتفاع هو ما يجعلها تبدو منسقة لا موضوعة.",
        "على التسريحة، تتحول الصينية إلى منظم إكسسوارات له شخصية. الخواتم تسكن في وعاء الشمعة، والحروف تتولى الزينة.",
        "في الأفراح والخطوبة، صينية الاستقبال بأسماء العروسين على طاولة الهدايا هي أكثر قطعة يتم تصويرها في السهرة — نعرف ذلك لأن العرائس يرسلن لنا الصور.",
        "والمفضلة عندنا: الهدية التي تبقى ظاهرة. معظم الهدايا تنتهي في درج خلال شهر. الاسم المنحوت في الجبس يبقى على الطاولة لسنوات. وهذا هو جوهر جيبسوما.",
      ],
    },
  },
  {
    id: "b3",
    img: "/images/p08.png",
    builtin: true,
    tag: { en: "Care guide", ar: "العناية" },
    date: { en: "April 30, 2026", ar: "٣٠ أبريل ٢٠٢٦" },
    title: {
      en: "How to care for handmade gypsum",
      ar: "كيف تعتني بقطع الجبس اليدوية",
    },
    excerpt: {
      en: "Gypsum is stone, but it has feelings. Four rules to keep your pieces perfect for years.",
      ar: "الجبس حجر، لكن له مشاعر. أربع قواعد تحافظ على قطعك مثالية لسنوات.",
    },
    paras: {
      en: [
        "Rule one: keep it dry. Gypsum is sealed and painted, but it is not a flower pot. Use dried stems in vases — gypsophila, pampas, lavender. If you must use fresh flowers, slip a glass tube inside first.",
        "Rule two: dust with a dry cloth or a soft brush. Never a wet wipe — water lifts the matte finish over time and dulls the splatter.",
        "Rule three: lift, don’t slide. The bases are sanded smooth, but dragging a tray across marble or glass can scratch both surfaces. Two hands for the big sets.",
        "Rule four: sunlight is fine, radiators are not. Gypsum loves a bright shelf but direct heat can create hairline cracks. Keep pieces at least a meter away from heaters and ovens.",
        "Follow these four and your piece will genuinely outlast the furniture under it. We have trays from our very first batch in 2023 still looking freshly cast.",
      ],
      ar: [
        "القاعدة الأولى: حافظي عليه جافًا. الجبس معزول ومدهون، لكنه ليس أصيص زرع. استخدمي الورد المجفف في الفازات — جبسوفيليا، بامباس، لافندر. وإذا أردتِ وردًا طبيعيًا، ضعي أنبوب زجاج بالداخل أولًا.",
        "القاعدة الثانية: نظفي الغبار بقماشة جافة أو فرشاة ناعمة. ممنوع المناديل المبللة — الماء يرفع اللمسة المطفية مع الوقت ويبهت السبلاش.",
        "القاعدة الثالثة: ارفعي ولا تسحبي. القواعد مصنفرة ناعمة، لكن سحب الصينية على الرخام أو الزجاج قد يخدش السطحين. استخدمي اليدين للأطقم الكبيرة.",
        "القاعدة الرابعة: ضوء الشمس مقبول، الدفايات لا. الجبس يحب الرف المضيء لكن الحرارة المباشرة قد تسبب شعيرات تشقق. أبعدي القطع مترًا على الأقل عن الدفايات والأفران.",
        "التزمي بهذه القواعد الأربع وستعيش قطعتك أطول من الأثاث الذي تحتها. لدينا صوانٍ من أول دفعة صنعناها في ٢٠٢٣ ما زالت تبدو وكأنها صُبت أمس.",
      ],
    },
  },
];
