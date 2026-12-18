export type NeurotransmitterCategory =
  | 'monoamine'
  | 'amino_acid'
  | 'cholinergic'
  | 'neuropeptide'
  | 'modulator';

export interface NeurotransmitterCategoryMeta {
  labelAr: string;
  labelFr: string;
}

export const NEUROTRANSMITTER_CATEGORIES: Record<
  NeurotransmitterCategory,
  NeurotransmitterCategoryMeta
> = {
  monoamine: { labelAr: 'أحاديات الأمين', labelFr: 'Monoamines' },
  amino_acid: { labelAr: 'أحماض أمينية', labelFr: 'Acides aminés' },
  cholinergic: { labelAr: 'كوليني', labelFr: 'Cholinergique' },
  neuropeptide: { labelAr: 'ببتيدات عصبية وهرمونات', labelFr: 'Neuropeptides & hormones' },
  modulator: { labelAr: 'معدِّلات عصبية', labelFr: 'Neuromodulateurs' },
};

export interface NeurotransmitterDisorderNote {
  state: string;
  description: string;
}

export interface NeurotransmitterInfo {
  id: string;
  arabicName: string;
  frenchName: string;
  abbreviation: string;
  category: NeurotransmitterCategory;
  effectType: string;
  frenchEffectType: string;
  accentHex: string;
  simpleSummary: string;
  simpleClinical: string;
  primaryOrigin: string;
  keyPathways: string;
  physiologicalRole: string;
  clinicalPsychology: string;
  disordersAndImbalance: NeurotransmitterDisorderNote[];
  pharmacologicalClasses: string;
  relatedRegionIds: string[];
  matchKeywords: string[];
}

export const NEUROTRANSMITTERS: NeurotransmitterInfo[] = [
  {
    id: 'dopamine',
    arabicName: 'الدوبامين',
    frenchName: 'Dopamine',
    abbreviation: 'DA',
    category: 'monoamine',
    effectType: 'معدِّل (استثاري أو مثبّط حسب المستقبل)',
    frenchEffectType: 'Modulateur (D1–D5)',
    accentHex: '#0ea5e9',
    simpleSummary:
      'ناقل الدافعية والمكافأة والبحث عن الهدف؛ يدفعنا للتعلّم والحركة والشعور بالحماس نحو المكافآت المتوقعة.',
    simpleClinical:
      'نقصه يرتبط بفقدان الرغبة والبطء الحركي ومرض باركنسون، وفرط نشاطه في المسار الطرفي يرتبط بالأعراض الذهانية والإدمان.',
    primaryOrigin:
      'المنطقة السقيفية البطنية (Aire tegmentale ventrale · VTA) والمادة السوداء (Substance noire) في الدماغ المتوسط.',
    keyPathways:
      'أربعة مسارات رئيسية: المسار الوسطي الطرفي (VTA ← النواة المتكئة) للمكافأة والذهان الإيجابي؛ الوسطي القشري (VTA ← القشرة الأمام-جبهية) للوظائف التنفيذية؛ السوداوي المخططي للحركة؛ والحدبي القمعي لتنظيم البرولاكتين.',
    physiologicalRole:
      'يضبط خطأ التنبؤ بالمكافأة (Erreur de prédiction de récompense)، والانتباه التنفيذي، والذاكرة العاملة، وسلاسة المبادرة الحركية.',
    clinicalPsychology:
      'يمثل محور الفرضية الدوبامينية للفصام (حيث يرتفع البروز التحفيزي · Saillance aberrante في الفصوص الطرفية وينخفض في القشرة الجبهية)، إضافةً إلى فهم التوق القهري في الإدمان وانعدام الدافعية في الاكتئاب واضطراب نقص الانتباه.',
    disordersAndImbalance: [
      {
        state: 'فرط النشاط الوسطي الطرفي (Hyperactivité mésolimbique)',
        description:
          'الأعراض الإيجابية للفصام (هلاوس وضلالات)، والسلوك الإدماني والتوق القهري للمكافأة.',
      },
      {
        state: 'نقص النشاط الوسطي القشري أو السوداوي',
        description:
          'الأعراض السلبية للفصام، تشتت الانتباه التنفيذي (TDAH)، انعدام التلذذ التوقعي، ومرض باركنسون.',
      },
    ],
    pharmacologicalClasses:
      'مضادات الذهان (حاصرات مستقبلات D2)، والمنبهات العصبية الموصوفة لاضطراب نقص الانتباه (مثل الميثيلفينيدات).',
    relatedRegionIds: ['midbrain', 'basal_ganglia', 'frontal', 'amygdala', 'temporal', 'broca_area'],
    matchKeywords: ['دوبامين', 'dopamine', 'مكافأة'],
  },
  {
    id: 'serotonin',
    arabicName: 'السيروتونين',
    frenchName: 'Sérotonine (5-hydroxytryptamine)',
    abbreviation: '5-HT',
    category: 'monoamine',
    effectType: 'معدِّل (مثبّط غالباً)',
    frenchEffectType: 'Modulateur (5-HT1 à 5-HT7)',
    accentHex: '#10b981',
    simpleSummary:
      'منظّم المزاج والهدوء الداخلي والمرونة الانفعالية؛ يساهم في النوم والشهية وضبط الاندفاعية وتعديل الألم.',
    simpleClinical:
      'انخفاض فعاليته يرتبط بالاكتئاب والقلق والوسواس القهري والاندفاعية؛ وتستهدفه معظم مضادات الاكتئاب الحديثة.',
    primaryOrigin:
      'نوى الرفاء (Noyaux du raphé) الممتدة على طول خط الوسط في جذع الدماغ، وخصوصاً في الجسر والبصلة السيسائية والدماغ المتوسط.',
    keyPathways:
      'إسقاطات واسعة تصعد من نوى الرفاء إلى القشرة الأمام-جبهية والحوفية (اللوزة والحصين) وتنزل نحو النخاع الشوكي لتثبيط إشارات الألم.',
    physiologicalRole:
      'يوازن استجابة التوتر، ويدعم استقرار المزاج ودورة النوم واليقظة، ويشارك في تنظيم الشبع والحساسية للألم والعدوانية الاندفاعية.',
    clinicalPsychology:
      'تُبرز النماذج العيادية الحديثة أن السيروتونين لا يقتصر على "السعادة"، بل يحكم المرونة المعرفية وتكيّف الدماغ مع التحولات السلبية (التعامل مع الخسارة والتهديد والاجترار الفكري).',
    disordersAndImbalance: [
      {
        state: 'انخفاض الفعالية السيروتونينية',
        description:
          'نوبات الاكتئاب، اضطرابات القلق والهلع، الوسواس القهري (TOC)، الأرق، والسلوكيات الاندفاعية أو العدوانية.',
      },
      {
        state: 'فرط السيروتونين الدوائي (Syndrome sérotoninergique)',
        description:
          'حالة طبية طارئة ناتجة عن تداخل دوائي مفرط تتسم بالهياج، الحرارة، والارتجاف العضلي.',
      },
    ],
    pharmacologicalClasses:
      'مثبطات استرجاع السيروتونين الانتقائية (ISRS / SSRIs) ومثبطات استرجاع السيروتونين والنورأدرينالين (IRSN / SNRIs).',
    relatedRegionIds: ['frontal', 'amygdala', 'hippocampus', 'midbrain', 'medulla', 'occipital'],
    matchKeywords: ['سيروتونين', 'sérotonine', 'serotonin', '5-ht'],
  },
  {
    id: 'norepinephrine',
    arabicName: 'النورأدرينالين',
    frenchName: 'Noradrénaline (Norépinéphrine)',
    abbreviation: 'NA / NE',
    category: 'monoamine',
    effectType: 'استثاري / معدِّل لليقظة',
    frenchEffectType: 'Excitateur / éveil & vigilance',
    accentHex: '#f59e0b',
    simpleSummary:
      'ناقل اليقظة والتركيز والاستعداد لمواجهة الخطر؛ يرفع الانتباه ويهيئ الجسم للاستجابة السريعة في المواقف الصعبة.',
    simpleClinical:
      'فرط تفريغه من الجسر يثير نوبات الهلع والكوابيس وفرط اليقظة الصدمي، بينما نقصه يسبب الخمول وتشتت الانتباه.',
    primaryOrigin:
      'الموضع الأزرق (Locus coeruleus) في القسم الظهري من الجسر (Pont de Varole) في جذع الدماغ.',
    keyPathways:
      'تتشعّب محاور الموضع الأزرق إلى كامل القشرة المخية (خاصة الجبهية والجدارية)، اللوزة الدماغية، الحصين، المهاد، والمخيخ.',
    physiologicalRole:
      'يرفع نسبة الإشارة إلى الضوضاء في الانتباه الانتقائي، ويثبّت الذكريات المشحونة انفعالياً، وينشّط الجهاز العصبي السمبثاوي في استجابة الكرّ أو الفرّ.',
    clinicalPsychology:
      'يفسّر تداخل الأعراض الجسدية والمعرفية في القلق والهلع واضطراب ما بعد الصدمة (TSPT)؛ إذ يعيق استمرار نشاطه الليلي معالجة الذكريات المؤلمة أثناء نوم حركة العين السريعة (REM).',
    disordersAndImbalance: [
      {
        state: 'فرط النشاط النورأدريناليني',
        description:
          'نوبات الهلع، فرط اليقظة (Hypervigilance)، الأرق، الكوابيس المتكررة، وسرعة الاستثارة القلبية.',
      },
      {
        state: 'انخفاض النشاط النورأدريناليني',
        description:
          'انخفاض الطاقة والدافعية في الاكتئاب، وضعف الانتباه المستدام في TDAH.',
      },
    ],
    pharmacologicalClasses:
      'مثبطات استرجاع النورأدرينالين والدوبامين/السيروتونين (IRSN)، وحاصرات بيتا أو ألفا لتخفيف الأعراض الجسدية للهلع والكوابيس.',
    relatedRegionIds: ['pons', 'amygdala', 'frontal', 'hippocampus'],
    matchKeywords: ['نورأدرينالين', 'noradrénaline', 'noradrenaline', 'norepinephrine'],
  },
  {
    id: 'epinephrine',
    arabicName: 'الأدرينالين',
    frenchName: 'Adrénaline (Épinéphrine)',
    abbreviation: 'A / E',
    category: 'monoamine',
    effectType: 'استثاري (هرمون وناقل استجابة للطوارئ)',
    frenchEffectType: 'Excitateur périphérique & central',
    accentHex: '#f97316',
    simpleSummary:
      'الرسول الكيميائي للاستنفار الجسدي السريع عند الخطر المفاجئ؛ يسرّع ضربات القلب والتنفس ويضخ الطاقة للعضلات.',
    simpleClinical:
      'أساسي لفهم الأعراض الجسدية الحادة للخوف والهلع (الخفقان، التعرّق، الارتجاف)، ويُستخدم الوعي بآليته لتهدئة المريض.',
    primaryOrigin:
      'لبّ الغدة الكظرية (Médullosurrénale) محيطياً، ومجموعات نَوَوِيّة محدودة في البصلة السيسائية مركزياً.',
    keyPathways:
      'يُفرَز في مجرى الدم بتحفيز مباشر من الجهاز العصبي السمبثاوي النازل عبر الوطاء وجذع الدماغ لحظة إدراك التهديد.',
    physiologicalRole:
      'يزيد معدل ضربات القلب وضغط الدم وتدفق الدم للعضلات، ويوسّع الشعب الهوائية، ويرفع الغلوكوز لتأمين طاقة فورية للدفاع أو الهروب.',
    clinicalPsychology:
      'في نوبات الهلع، قد يفسّر الفرد الارتفاع الفسيولوجي العابر للأدرينالين تفسيراً كارثياً ("سأموت" أو "أفقد عقلي")، ما يطلق حلقة تغذية راجعة تعمّق النوبة في النموذج المعرفي السلوكي.',
    disordersAndImbalance: [
      {
        state: 'التحفيز المتكرر أو الحاد',
        description:
          'أعراض نوبات الهلع الجسدية، فرط الاستثارة القلبية في القلق الحاد، والإرهاق المزمن مع استمرار التوتر.',
      },
      {
        state: 'خلل الاستجابة والتفسير الكارثي',
        description:
          'الاستجابة التحسسية للمؤشرات الجسدية (Sensibilité à l’anxiété) وربطها بمواقف التجنّب الرهابي.',
      },
    ],
    pharmacologicalClasses:
      'لا يُستهدف نفسياً مباشرة، لكن حاصرات بيتا (Bêta-bloquants) تحد من آثاره المحيطية في قلق الأداء.',
    relatedRegionIds: ['hypothalamus', 'amygdala', 'medulla'],
    matchKeywords: ['أدرينالين', 'adrénaline', 'épinéphrine', 'epinephrine'],
  },
  {
    id: 'glutamate',
    arabicName: 'الغلوتامات',
    frenchName: 'Glutamate',
    abbreviation: 'Glu',
    category: 'amino_acid',
    effectType: 'استثاري رئيسي',
    frenchEffectType: 'Excitateur principal (AMPA / NMDA)',
    accentHex: '#eab308',
    simpleSummary:
      'المحرك الاستثاري الأكبر في الدماغ؛ ينقل الغالبية العظمى من الرسائل السريعة ويسمح بتشكيل الذكريات والتعلّم.',
    simpleClinical:
      'ضروري للتلدّن العصبي والتكيّف، لكن فرطه المزمن قد يجهد الخلايا العصبية ويساهم في القلق والاضطرابات المزاجية.',
    primaryOrigin:
      'يُصنَّع وينتشر في معظم الخلايا الهرمية في القشرة المخية، والحصين، والمهاد، والمخيخ، والألياف الصوارية.',
    keyPathways:
      'الألياف القشرية-القشرية، والجسم الثفني، والسبيل القشري النخاعي، والإسقاطات المهادية-القشرية، والدوائر الحُصينية للتقوية طويلة الأمد (LTP).',
    physiologicalRole:
      'يفتح مستقبلات AMPA وNMDA لإطلاق الكمونات الاستثارية السريعة وبناء اللدونة المشبكية (Plasticité synaptique) اللازمة لاكتساب المهارات والذكريات.',
    clinicalPsychology:
      'يلعب دوراً مركزياً في تثبيت الذكريات (بما فيها الصدمية)، ويفسّر خلل مستقبلات NMDA فرضيات حديثة في الفصام والاكتئاب المقاوم للعلاج.',
    disordersAndImbalance: [
      {
        state: 'فرط النشاط / السمّية الاستثارية (Excitotoxicité)',
        description:
          'إجهاد خلوي عصبي تحت الضغط المزمن أو الصرع، ويساهم في القلق والاضطرابات الوجدانية.',
      },
      {
        state: 'قصور مستقبلات NMDA',
        description:
          'مرتبط بنماذج الفصام والأعراض المعرفية والسلبية، وصعوبات التعلّم والذاكرة.',
      },
    ],
    pharmacologicalClasses:
      'معدِّلات مستقبلات NMDA (مثل الميمانتين في الخرف، أو الكيتامين بإشراف طبي دقيق للاكتئاب المقاوم).',
    relatedRegionIds: [
      'frontal',
      'parietal',
      'temporal',
      'occipital',
      'hippocampus',
      'corpus_callosum',
      'thalamus',
      'motor_cortex',
      'somatosensory_cortex',
      'cerebellum',
      'broca_area',
      'wernicke_area',
      'auditory_cortex',
      'visual_cortex',
      'midbrain',
      'pons',
      'medulla',
    ],
    matchKeywords: ['غلوتامات', 'غلوتاماتي', 'glutamate'],
  },
  {
    id: 'gaba',
    arabicName: 'غابا (حمض غاما-أمينوبوتيريك)',
    frenchName: 'GABA (Acide gamma-aminobutyrique)',
    abbreviation: 'GABA',
    category: 'amino_acid',
    effectType: 'مثبّط رئيسي',
    frenchEffectType: 'Inhibiteur principal (GABA-A / GABA-B)',
    accentHex: '#38bdf8',
    simpleSummary:
      'المكابح الطبيعية للدماغ؛ يهدّئ النشاط العصبي الزائد، ويخفف التوتر والقلق، ويمكّن الدماغ من التركيز والراحة.',
    simpleClinical:
      'توازنه مع الغلوتامات أساسي للاستقرار النفسي؛ وضعفه يرتبط بالقلق المعمّم، والأرق، والجامود (الكاتاتونيا)، ونوبات الصرع.',
    primaryOrigin:
      'العصبونات البينية المثبِّطة (Interneurones) المنتشرة في القشرة الدماغية، والنواة الشبكية للمهاد، وخلايا بركنجي في المخيخ، والعقد القاعدية.',
    keyPathways:
      'دوائر التثبيط الموضعي القشري، والمحور المهادي الشبكي لتصفية المثيرات، والمسارات المثبطة من الجسم المخطط واللوزة.',
    physiologicalRole:
      'يزيد نفاذية أيونات الكلوريد (عبر GABA-A) لخفض قابلية استثارة الخلايا العصبية، مما يضبط إيقاع الموجات الدماغية ويمنع الفوضى الكهربائية.',
    clinicalPsychology:
      'يساهم في إطفاء الاستجابة القلقية في اللوزة، وتنظيم بوابة الانتباه المهادية، ويُفسّر الخلل فيه الأعراض الجسدية والانفعالية في اضطرابات القلق والجامود.',
    disordersAndImbalance: [
      {
        state: 'نقص الفعالية التثبيطية',
        description:
          'القلق المعمّم، الأرق، فرط التوتر العضلي، نوبات الصرع، والجامود (Catatonie).',
      },
      {
        state: 'التثبيط الدوائي المفرط',
        description:
          'النعاس الشديد، ضعف الذاكرة التثبيتي، بطء رد الفعل، وخطر الاعتماد مع المهدئات.',
      },
    ],
    pharmacologicalClasses:
      'البنزوديازيبينات (Anxiolytiques / Benzodiazépines) والمهدئات المنومة ومضادات الاختلاج (الباربيتورات أو الفالبروات).',
    relatedRegionIds: [
      'amygdala',
      'thalamus',
      'frontal',
      'cerebellum',
      'basal_ganglia',
      'motor_cortex',
      'somatosensory_cortex',
      'parietal',
      'occipital',
      'auditory_cortex',
      'visual_cortex',
      'midbrain',
      'medulla',
    ],
    matchKeywords: ['gaba', 'غابا', 'غاما'],
  },
  {
    id: 'acetylcholine',
    arabicName: 'الأسيتيل كولين',
    frenchName: 'Acétylcholine',
    abbreviation: 'ACh',
    category: 'cholinergic',
    effectType: 'استثاري / معدِّل (نيكوتيني ومسكاريني)',
    frenchEffectType: 'Excitateur / modulateur (nAChR / mAChR)',
    accentHex: '#2dd4bf',
    simpleSummary:
      'ناقل الانتباه والذاكرة والتعلّم ونوم الأحلام؛ كما ينقل أوامر الدماغ إلى العضلات ويهدئ القلب عبر العصب المبهم.',
    simpleClinical:
      'تنكس خلاياه في مرض ألزهايمر يسبب تدهور الذاكرة؛ كما يمثل الناقل الرئيسي للتهدئة الذاتية عبر العصب المبهم.',
    primaryOrigin:
      'النواة القاعدية لماينرت (Noyau basal de Meynert) في الدماغ الأمامي القاعدي، إضافةً إلى نوى الجسر ونواة العصب المبهم في البصلة السيسائية.',
    keyPathways:
      'المسار الكوليني الصاعد نحو الحصين والقشرة المخية (الذاكرة والانتباه)، مسار نوم REM في الجسر، والمسار اللاودي المبهمي النازل للأحشاء.',
    physiologicalRole:
      'يعزّز ترميز المعلومات الجديدة وتوحيدها في الحصين، وينظّم اليقظة والانتباه الانتقائي، ويتحكم في الانقباض العضلي والتباطؤ القلبي المهدّئ.',
    clinicalPsychology:
      'مركزي في التقييم المعرفي للشيخوخة والخرف (ألزهايمر)، وفي فهم آليات التهدئة الجسدية والنفسية المرتبطة بالتنفس البطيء والنظرية متعددة المبهم.',
    disordersAndImbalance: [
      {
        state: 'نقص الأسيتيل كولين المركزي',
        description:
          'ضعف تثبيت الذكريات الجديدة والتشوش الذهني في مرض ألزهايمر وخرف أجسام ليوي.',
      },
      {
        state: 'فرط التنشيط أو الاختلال الكوليني-الدوباميني',
        description:
          'اضطرابات حركية وتوتر عضلي أو اختلالات في النوم والمزاج عند استخدام مضادات كولينية.',
      },
    ],
    pharmacologicalClasses:
      'مثبطات إنزيم الأسيتيل كولين إستراز (Inhibiteurs de l’AChE) المستخدمة لإبطاء تراجع الأعراض في ألزهايمر.',
    relatedRegionIds: ['hippocampus', 'temporal', 'parietal', 'wernicke_area', 'basal_ganglia', 'pons', 'medulla'],
    matchKeywords: ['أسيتيل كولين', 'acétylcholine', 'acetylcholine', 'كوليني'],
  },
  {
    id: 'histamine',
    arabicName: 'الهيستامين',
    frenchName: 'Histamine',
    abbreviation: 'HA',
    category: 'monoamine',
    effectType: 'استثاري لليقظة',
    frenchEffectType: 'Éveil cortical (H1–H4)',
    accentHex: '#a78bfa',
    simpleSummary:
      'مفتاح الإبقاء على الدماغ مستيقظاً ونشطاً خلال النهار؛ ويساهم أيضاً في ضبط الشهية والتوازن الداخلي.',
    simpleClinical:
      'تثبيطه في الدماغ يفسّر النعاس وزيادة الوزن كأثرين جانبيين شائعين لبعض مضادات الهستامين ومضادات الاكتئاب أو الذهان.',
    primaryOrigin:
      'النواة الحدبية الحلمية (Noyau tubéromamillaire) في الوطاء الخلفي (Hypothalamus postérieur).',
    keyPathways:
      'إسقاطات واسعة من الوطاء نحو كامل القشرة المخية والمهاد وجذع الدماغ للحفاظ على حالة الصحو.',
    physiologicalRole:
      'ينشّط الانتباه الصباحي، وينسّق الشهية (كبح الجوع عبر مستقبلات H1)، ويضبط استجابة التوازن الحسي.',
    clinicalPsychology:
      'يعين الأخصائي العيادي على فهم التغيرات في مستوى النشاط والنعاس والوزن المرافقة لبعض العلاجات الدوائية النفسية دون إرجاعها خطأً للاكتئاب وحده.',
    disordersAndImbalance: [
      {
        state: 'تثبيط مستقبلات H1 مركزياً',
        description:
          'خمول ونعاس نهاري وتراجع اليقظة وزيادة الشهية والوزن.',
      },
      {
        state: 'اختلال الإيقاع الهيستاميني',
        description:
          'اضطرابات الصحو والنوم أو الأرق المزمن في سياق التوتر واضطرابات التوازن الوطائي.',
      },
    ],
    pharmacologicalClasses:
      'مضادات الهيستامين من الجيل الأول (تُستعمل أحياناً كمساعد مهدئ مؤقت)، وتأثيرات H1 الجانبية لبعض مضادات الاكتئاب ثلاثية الحلقات.',
    relatedRegionIds: ['hypothalamus'],
    matchKeywords: ['هيستامين', 'هستامين', 'histamine'],
  },
  {
    id: 'oxytocin',
    arabicName: 'الأوكسيتوسين',
    frenchName: 'Ocytocine',
    abbreviation: 'OXT',
    category: 'neuropeptide',
    effectType: 'معدِّل اجتماعي ومهدِّئ للإنذار',
    frenchEffectType: 'Neuropeptide prosocial & anxiolytique',
    accentHex: '#ec4899',
    simpleSummary:
      'ببتيد الترابط الإنساني والثقة والشعور بالأمان؛ يفرَز عند الدعم العاطفي والاحتضان والتواصل الاجتماعي الدافئ.',
    simpleClinical:
      'يساعد على تهدئة اللوزة الدماغية وخفض الكورتيزول، وهو محوري في فهم التعلّق الآمن (Attachement) وتأثير العلاقات العلاجية.',
    primaryOrigin:
      'النواتان جانب البطين وفوق البصرية في الوطاء، ويُفرز محيطياً عبر الفص الخلفي للغدة النخامية.',
    keyPathways:
      'يتجه نحو اللوزة الدماغية، النواة المتكئة، القشرة الجبهية الإنسية، وجذع الدماغ لتنظيم الترابط وتخفيض التهديد.',
    physiologicalRole:
      'يدعم الترابط بين الوالد والطفل، والتعرّف على المشاعر الاجتماعية، ويقلل استجابة محور التوتر HPA.',
    clinicalPsychology:
      'يشكّل أساساً عصبياً لفهم أهمية التحالف العلاجي (Alliance thérapeutique) والأمان الاجتماعي في شفاء الصدمات العلائقية واضطرابات التعلّق.',
    disordersAndImbalance: [
      {
        state: 'ضعف التنظيم الاجتماعي أو الإجهاد العلائقي المزمن',
        description:
          'صعوبات الثقة والشعور المزمن بالتهديد في اضطرابات التعلّق أو الشخصية الحدية أو الصدمات المبكرة.',
      },
      {
        state: 'اختلافات المعالجة الاجتماعية',
        description:
          'يدرس دوره بكثافة في صعوبات قراءة الإشارات الاجتماعية في طيف التوحد (TSA).',
      },
    ],
    pharmacologicalClasses:
      'لا يُستخدم دوائياً كعلاج روتيني للاضطرابات النفسية، لكن الدعم الاجتماعي والاحتواء العاطفي يحفّزان إفرازه الطبيعي.',
    relatedRegionIds: ['hypothalamus', 'amygdala', 'basal_ganglia'],
    matchKeywords: ['أوكسيتوسين', 'ocytocine', 'oxytocin'],
  },
  {
    id: 'endorphins',
    arabicName: 'الإندورفينات (الأفيونيات الداخلية)',
    frenchName: 'Endorphines (Opioïdes endogènes)',
    abbreviation: 'β-END',
    category: 'neuropeptide',
    effectType: 'مثبّط للألم / معدِّل للارتياح',
    frenchEffectType: 'Analgésique & modulateur de bien-être',
    accentHex: '#fb7185',
    simpleSummary:
      'مسكّنات الألم الطبيعية التي ينتجها الدماغ؛ تمنح شعوراً بالارتياح والهدوء بعد المجهود البدني أو الضحك أو الدعم الاجتماعي.',
    simpleClinical:
      'تفسّر آلية التسكين المؤقت عند التجمّد الصدمي، وتدخل في فهم بعض سلوكيات التنظيم الذاتي الخاطئ كإيذاء الذات والإدمان.',
    primaryOrigin:
      'الوطاء والغدة النخامية، إضافةً إلى المادة الرمادية حول المسال (PAG) في الدماغ المتوسط.',
    keyPathways:
      'المسارات الأفيونية النازلة من الدماغ المتوسط (PAG) نحو النخاع الشوكي لتثبيط إشارات الألم، والتقاطع مع دائرة المكافأة الدوبامينية.',
    physiologicalRole:
      'ترتبط بمستقبلات الأفيون الداخلية (Mu) لتخفيف الألم الجسدي والانفعالي وموازنة استجابة الإجهاد الشديد.',
    clinicalPsychology:
      'تساعد على فهم التسكين الانفعالي المؤقت عند المراهقين الذين يلجؤون لإيذاء الذات غير الانتحاري، كما تفسر الأثر الإيجابي للرياضة المنتظمة في تخفيف الاكتئاب والقلق.',
    disordersAndImbalance: [
      {
        state: 'اختلال الاستجابة الأفيونية الداخلية',
        description:
          'تضخّم الألم الجسدي والنفسي، أو اللجوء لمواد أفيونية خارجية وسلوكيات إيذاء الذات طلباً لتخدير الألم العاطفي.',
      },
      {
        state: 'استجابة التجمّد الصدمي الحادة',
        description:
          'إفراز مرتفع لحظة الصدمة الساحقة يسبب خدرًا حسياً وتفككاً لحماية الكائن مؤقتاً.',
      },
    ],
    pharmacologicalClasses:
      'الأفيونيات (مضادات ألم طبية ذات خطر إدمان مرتفع)، وحاصرات الأفيون (مثل النالتريكسون في علاج بعض أشكال الإدمان).',
    relatedRegionIds: ['midbrain', 'hypothalamus', 'basal_ganglia'],
    matchKeywords: ['إندورفين', 'endorphine', 'opioïde', 'أفيون'],
  },
  {
    id: 'orexin',
    arabicName: 'الأوريكسين (الهيبوكريتين)',
    frenchName: 'Orexine (Hypocrétine)',
    abbreviation: 'OX',
    category: 'neuropeptide',
    effectType: 'استثاري لليقظة والشهية',
    frenchEffectType: 'Stabilisateur veille-sommeil & appétit',
    accentHex: '#facc15',
    simpleSummary:
      'منظّم الاستقرار بين اليقظة والنوم والطاقة؛ يبقي الدماغ منتبهاً ومنظماً لإيقاع الجوع والنشاط اليومي.',
    simpleClinical:
      'نقصه الشديد يسبب نوبات النوم المفاجئ (النوم القهري)، بينما فرطه يساهم في الأرق المزمن وحالة اليقظة الدائمة.',
    primaryOrigin:
      'الوطاء الجانبي (Hypothalamus latéral) حصرياً.',
    keyPathways:
      'يرسل إسقاطات منشطة نحو الموضع الأزرق (NA)، نوى الرفاء (5-HT)، النواة الحدبية الحلمية (HA)، ومراكز الدوبامين.',
    physiologicalRole:
      'يثبّت الانتقال المنظم بين اليقظة والنوم العميق ونوم REM، ويحفز الشهية والطاقة السلوكية نحو الطعام والأهداف.',
    clinicalPsychology:
      'يربط بين الإجهاد المزمن والأرق الليلي وتغيرات الشهية في الاضطرابات المزاجية، كما يفسر أعراض التداخل الغريب بين الحلم واليقظة في الخدار.',
    disordersAndImbalance: [
      {
        state: 'نقص الأوريكسين',
        description:
          'النوم القهري (Narcolepsie)، الجمدة الانفعالية (فقدان توتر عضلي مفاجئ مع الضحك أو الانفعال)، ونوبات النعاس الشديدة.',
      },
      {
        state: 'فرط تنشيط الأوريكسين',
        description:
          'أرق مزمن ومقاومة للخلود للنوم مع استثارة دماغية ليلية.',
      },
    ],
    pharmacologicalClasses:
      'حاصرات مستقبلات الأوريكسين (Antagonistes des récepteurs de l’orexine) الموصوفة حديثاً لعلاج الأرق.',
    relatedRegionIds: ['hypothalamus', 'pons'],
    matchKeywords: ['أوريكسين', 'orexine', 'orexin', 'هيبوكريتين'],
  },
  {
    id: 'crh',
    arabicName: 'الكورتيكوتروبين (CRH)',
    frenchName: 'Corticolibérine (CRH)',
    abbreviation: 'CRH',
    category: 'neuropeptide',
    effectType: 'منشّط لمحور التوتر HPA',
    frenchEffectType: 'Déclencheur de l’axe du stress (HPA)',
    accentHex: '#f43f5e',
    simpleSummary:
      'شرارة البدء الكيميائية لاستجابة التوتر في الجسم؛ يأمر الغدة النخامية بإطلاق سلسلة هرمونات تنتهي بالكورتيزول.',
    simpleClinical:
      'فرط نشاطه المزمن يمثل الرابط الحيوي بين الصدمات النفسية والاكتئاب الشديد واضطرابات القلق والأمراض النفسجسدية.',
    primaryOrigin:
      'النواة جانب البطين (Noyau paraventriculaire) في الوطاء، إضافةً إلى نوى في اللوزة الدماغية.',
    keyPathways:
      'الوطاء ← السويقة النخامية ← النخامية الأمامية (إطلاق ACTH) ← قشرة الكظر (إطلاق الكورتيزول)، مع تأثير راجع على اللوزة والموضع الأزرق.',
    physiologicalRole:
      'يهيئ الموارد الطاقوية والمناعية لمواجهة الضغوط النفسية أو الجسدية ويضبط عودة الجسم إلى التوازن بعد زوال الخطر.',
    clinicalPsychology:
      'حجر الزاوية في فهم أثر الإجهاد المزمن وصدمات الطفولة المبكرة على البنية الدماغية (مثل تراجع حجم الحصين وتضخّم حساسية اللوزة).',
    disordersAndImbalance: [
      {
        state: 'فرط النشاط المزمن لمحور CRH / HPA',
        description:
          'الاكتئاب الشديد ذو الأعراض النباتية، القلق المزمن، اضطراب ما بعد الصدمة، وإرهاق الجهاز المناعي.',
      },
      {
        state: 'اختلال الحساسية الراجعة',
        description:
          'تثبّط غير متوقع لمستوى الكورتيزول أو ارتفاع متواصل يصاحبه أرق مبكر وفقدان شهية.',
      },
    ],
    pharmacologicalClasses:
      'تستهدفه التدخلات النفسية-الجسدية وخفض التوتر وتنظيم النوم أكثر من الأدوية المباشرة الروتينية.',
    relatedRegionIds: ['hypothalamus', 'amygdala', 'hippocampus'],
    matchKeywords: ['كورتيكوتروبين', 'crh', 'corticolibérine', 'كورتيزول'],
  },
  {
    id: 'melatonin',
    arabicName: 'الميلاتونين',
    frenchName: 'Mélatonine',
    abbreviation: 'MEL',
    category: 'modulator',
    effectType: 'منظّم الإيقاع اليومي والنوم',
    frenchEffectType: 'Chronobiotique & régulateur circadien',
    accentHex: '#8b5cf6',
    simpleSummary:
      'إشارة الظلام الحيوية في الدماغ؛ يخبر الجسم بأن وقت النوم قد حان وينسّق الساعة البيولوجية الداخلية.',
    simpleClinical:
      'يتعطل إفرازه بسبب الإضاءة الليلية للشاشات والقلق، واضطرابه يساهم في الأرق والاكتئاب الموسمي وتدهور التركيز.',
    primaryOrigin:
      'الغدة الصنوبرية (Glande pinéale / Épithalamus) المجاورة للمهاد الخلفي، بتحكم من النواة فوق التصالبة في الوطاء.',
    keyPathways:
      'الشبكية ← النواة فوق التصالبة (الساعة البيولوجية) ← العقدة الرقبية العلوية ← الغدة الصنوبرية ← إفراز ليلي في الدم.',
    physiologicalRole:
      'يدشّن انخفاض درجة حرارة الجسم ليلاً، ويضبط توقيت مراحل النوم، ويعمل كمضاد أكسدة عصبي.',
    clinicalPsychology:
      'يمثّل تنظيف إيقاع الضوء والنوم (Hygiène du sommeil) مدخلاً عملياً مباشراً لتحسين المزاج والقدرة على التحمل الانفعالي قبل أو بالتوازي مع العلاج النفسي.',
    disordersAndImbalance: [
      {
        state: 'تثبيط أو تأخر إفراز الميلاتونين',
        description:
          'الأرق، تأخر طور النوم لدى المراهقين بسبب الشاشات، واضطرابات المزاج المرتبطة بضعف النوم.',
      },
      {
        state: 'اختلال الإيقاع الفصلي',
        description:
          'الاكتئاب العاطفي الموسمي (Dépression saisonnière) وتقلب الطاقة مع قصر ساعات النهار.',
      },
    ],
    pharmacologicalClasses:
      'مكمّلات الميلاتونين أو ناهضات مستقبلاته (مثل الأغوميلاتين) في بعض حالات الأرق واضطرابات الإيقاع اليومي.',
    relatedRegionIds: ['thalamus', 'hypothalamus'],
    matchKeywords: ['ميلاتونين', 'mélatonine', 'melatonin'],
  },
  {
    id: 'adenosine',
    arabicName: 'الأدينوزين',
    frenchName: 'Adénosine',
    abbreviation: 'ADO',
    category: 'modulator',
    effectType: 'مثبّط / مولّد لضغط النوم',
    frenchEffectType: 'Neuromodulateur inhibiteur & pression de sommeil',
    accentHex: '#64748b',
    simpleSummary:
      'مؤشر التعب العصبي المتراكم طوال اليوم؛ يبطئ نشاط الدماغ تدريجياً ليخلق الرغبة الطبيعية في النوم العميق.',
    simpleClinical:
      'يساعد الأخصائي على تفسير كيف يعرقل الكافيين النوم ويزيد القلق (لأنه يسدّ مستقبلات الأدينوزين ويحرم الدماغ من إشارة التعب).',
    primaryOrigin:
      'ينتج تدريجياً في الدماغ الأمامي القاعدي والقشرة المخية كناتج طبيعي لاستهلاك الطاقة (ATP) أثناء اليقظة.',
    keyPathways:
      'يثبط الخلايا المنشِّطة في الدماغ الأمامي القاعدي والمهاد ويعزز نشاط النواة أمام البصرية البطنية الجانبية (VLPO) المسؤولة عن النوم.',
    physiologicalRole:
      'يبني "ضغط النوم" (Pression de sommeil) طوال ساعات الصحو ويتراجع بسرعة خلال النوم العميق لإعادة شحن اليقظة.',
    clinicalPsychology:
      'عنصر جوهري في التثقيف النفسي حول القلق والأرق؛ إذ يؤدي الإفراط في الكافيين إلى إخفاء التعب مؤقتاً مع زيادة الخفقان والتوتر وتقويض جودة النوم التعويضي.',
    disordersAndImbalance: [
      {
        state: 'حصر مستقبلات الأدينوزين بالكافيين',
        description:
          'تفويت إشارة النوم، تفاقم أعراض القلق والخفقان، وتقليل عمق النوم البطيء في الليل.',
      },
      {
        state: 'ارتفاع التراكم في الحرمان المزمن من النوم',
        description:
          'بطء المعالجة المعرفية، هفوات انتباهية، وتدهور التنظيم الانفعالي وسرعة الانفعال.',
      },
    ],
    pharmacologicalClasses:
      'يُحصر بمضادات مستقبلات الأدينوزين (الكافيين والثيوفيلين)؛ ولا يُعد هدفاً علاجياً نفسياً مباشراً.',
    relatedRegionIds: ['thalamus', 'hypothalamus', 'frontal'],
    matchKeywords: ['أدينوزين', 'adénosine', 'adenosine'],
  },
];

export const NEUROTRANSMITTER_MAP: Record<string, NeurotransmitterInfo> = Object.fromEntries(
  NEUROTRANSMITTERS.map((nt) => [nt.id, nt]),
);

/**
 * Matches a descriptive neurotransmitter bullet from BrainRegionInfo.neurotransmitters
 * back to its rich dictionary entry so users can click to inspect it.
 */
export function findNeurotransmitterForText(text: string): NeurotransmitterInfo | null {
  const normalized = text.toLowerCase();
  for (const nt of NEUROTRANSMITTERS) {
    if (nt.matchKeywords.some((kw) => normalized.includes(kw.toLowerCase()))) {
      return nt;
    }
  }
  return null;
}
