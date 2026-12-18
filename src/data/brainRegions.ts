export type RegionCategory = 'cortex' | 'sensory' | 'deep';
export type HemisphereSide = 'R' | 'L' | 'midline';

export interface LateralizationNote {
  title: string;
  description: string;
}

export interface BrainRegionLateralization {
  right?: LateralizationNote;
  left?: LateralizationNote;
  midline?: LateralizationNote;
  dominantOnly?: 'L' | 'R';
}

export interface BrainRegionInfo {
  id: string;
  arabicName: string;
  frenchName: string;
  latinName: string;
  brodmannArea?: string;
  systemLabel: string;
  frenchSystemLabel: string;
  category: RegionCategory;
  colorHex: string;
  accentHex: string;
  cameraFocus: {
    position: [number, number, number];
    target: [number, number, number];
  };
  simpleSummary: string;
  simpleClinical: string;
  summary: string;
  anatomyAndFunction: string;
  pathwaysAndConnections: string;
  clinicalPsychology: string;
  clinicalAssessment: string;
  therapeuticImplications: string;
  associatedDisorders: Array<{
    name: string;
    mechanism: string;
  }>;
  neurotransmitters: string[];
  clinicalCaseNote: string;
  lateralization?: BrainRegionLateralization;
}

export const BRAIN_REGIONS: BrainRegionInfo[] = [
  // =========================================================================
  // 1. CORTICAL LOBES (القشرة الدماغية والفصوص)
  // =========================================================================
  {
    id: 'frontal',
    arabicName: 'الفص الجبهي (القشرة الأمام-جبهية)',
    frenchName: 'Lobe frontal · Cortex préfrontal',
    latinName: 'Lobus Frontalis · PFC',
    brodmannArea: 'BA 9, 10, 11, 46, 47',
    systemLabel: 'الوظائف التنفيذية وضبط الانفعال',
    frenchSystemLabel: 'Fonctions exécutives & régulation émotionnelle',
    category: 'cortex',
    colorHex: '#e7b9a7',
    accentHex: '#f59e0b',
    cameraFocus: {
      position: [1.85, 1.05, 3.25],
      target: [0, 0.22, 0.58],
    },
    simpleSummary:
      'قائد العمليات العقلية العليا؛ يدير التخطيط، اتخاذ القرار، الانتباه، وضبط الاندفاعات والمشاعر.',
    simpleClinical:
      'يسمح للفرد بالتفكير قبل التصرف وتعديل استجاباته الانفعالية؛ وضعفه يظهر في الاندفاعية، تشتت الانتباه، أو صعوبة التخطيط.',
    summary:
      'المركز التنفيذي الأعلى للدماغ (Fonctions exécutives)؛ يتولى التخطيط، اتخاذ القرار، الذاكرة العاملة، الكفّ السلوكي، والضبط المعرفي للانفعالات.',
    anatomyAndFunction:
      'يشغل القسم الأمامي من نصفي الكرة المخية أمام التلفيف أمام المركزي، وينقسم عبر التلمين الجبهيين العلوي والسفلي إلى ثلاثة تلافيف رئيسية (علوي، أوسط، وسفلي)، إضافةً إلى القشرة الجبهية الحجاجية (Cortex orbitofrontal) والقشرة الظهرية الجانبية (Cortex préfrontal dorsolatéral - DLPFC).',
    pathwaysAndConnections:
      'يرتبط بالبنى العميقة عبر الحزم الجبهية-المخططية (Boucles fronto-striatales)، والحزمة الشصية (Faisceau unciné) الواصلة إلى اللوزة الدماغية، والمهاد عبر الإشعاعات المهادية الأمامية لتنسيق الضبط التثبيطي النازل (Contrôle descendant).',
    clinicalPsychology:
      'حجر الأساس في التقييم النيوروسيكولوجي العيادي (Bilan neuropsychologique)؛ فسلامة المسارات الجبهية-الحوفية تحدد قدرة الفرد على كبح الاندفاعات وإعادة التقييم المعرفي (Réévaluation cognitive) أثناء العلاج المعرفي السلوكي.',
    clinicalAssessment:
      'يُفحص سريرياً عبر بطاريات الوظائف التنفيذية مثل اختبار ستروب للكفّ (Test de Stroop)، واختبار فرز البطاقات لويسكونسن للمرونة المعرفية (WCST)، واختبارات الطلاقة اللفظية (Fluence verbale)، واختبار تتبع المسار (Trail Making Test A/B).',
    therapeuticImplications:
      'تستهدف الجلسات المعرفية السلوكية (TCC) وتدريب الذاكرة العاملة تقوية الكبح القشري الأمام-جبهي فوق المراكز الانفعالية التحت-قشرية، وتُعد أساسية في إعادة التأهيل المعرفي (Remédiation cognitive).',
    associatedDisorders: [
      {
        name: 'الفصام والأعراض السلبية (Schizophrénie · Hypofrontalité)',
        mechanism: 'نقص الاستقلاب في القشرة الجبهية الظهرية الجانبية يفسّر تبلّد الوجدان وضعف التخطيط والمبادرة.',
      },
      {
        name: 'اضطراب الوسواس القهري (TOC · Trouble obsessionnel compulsif)',
        mechanism: 'فرط نشاط الدائرة الجبهية الحجاجية-المخططية يؤدي إلى أفكار تطفلية (Obsessions) يصعب كفّها.',
      },
      {
        name: 'اضطراب نقص الانتباه وفرط الحركة (TDAH)',
        mechanism: 'ضعف الضبط الكفّي والذاكرة العاملة في الدوائر الجبهية التنفيذية.',
      },
    ],
    neurotransmitters: ['الدوبامين (المسار الوسطي القشري · Voie mésocorticale)', 'الغلوتامات (Glutamate)', 'السيروتونين (Sérotonine)', 'GABA'],
    clinicalCaseNote:
      'تُختبر الوظائف الجبهية سريرياً بملاحظة المثابرة الخطئية (Persévérations)، ضعف المبادرة (Apathie)، أو السلوك المنفلت اجتماعياً (Désinhibition).',
    lateralization: {
      right: {
        title: 'النصف الأيمن · Lobe frontal droit',
        description:
          'يتخصص في كبح الاندفاعات، اليقظة المستدامة، الإدراك الاجتماعي والتعاطف، وتنظيم المزاج؛ وإصابته قد ترتبط بالهوس الثانوي، الانفلات السلوكي، أو ضعف البصيرة (Anosognosie).',
      },
      left: {
        title: 'النصف الأيسر · Lobe frontal gauche',
        description:
          'يهيمن على التخطيط اللفظي المتسلسل، الذاكرة العاملة اللغوية، الطلاقة الكلامية، والمبادرة السلوكية؛ وترتبط آفته الأمامية بضعف المبادرة واللامبالاة وأعراض شبيهة بالاكتئاب.',
      },
    },
  },
  {
    id: 'parietal',
    arabicName: 'الفص الجداري الترابطي',
    frenchName: 'Lobe pariétal associatif',
    latinName: 'Lobus Parietalis',
    brodmannArea: 'BA 5, 7, 39, 40',
    systemLabel: 'التكامل المكاني وصورة الجسد',
    frenchSystemLabel: 'Intégration spatiale & schéma corporel',
    category: 'cortex',
    colorHex: '#e3b3a2',
    accentHex: '#38bdf8',
    cameraFocus: {
      position: [2.25, 2.25, -0.85],
      target: [0, 0.42, -0.35],
    },
    simpleSummary:
      'منسّق الخريطة المكانية للجسم؛ يحدد موقعنا في الفضاء ويدمج الرؤية واللمس والحركة معاً.',
    simpleClinical:
      'أساسي للإحساس بحدود الجسد والانتباه للفضاء المحيط؛ واختلاله يفسر إهمال أحد نصفي الجسد أو اضطرابات صورة الجسد.',
    summary:
      'منظومة التكامل الحسي متعدد الوسائط والوعي المكاني (Cognition spatiale)؛ ينظّم خريطة الجسد في الفضاء والانتباه البصري المكاني.',
    anatomyAndFunction:
      'يقع خلف التلفيف خلف المركزي وأمام التلم الجداري القذالي، وينقسم عبر التلم داخل الجداري (Sillon intrapariétal) إلى الفصيص الجداري العلوي والفصيص الجداري السفلي المتضمن للتلفيف فوق الهامشي (Gyrus supramarginal) والتلفيف الزاوي (Gyrus angulaire · BA 39/40).',
    pathwaysAndConnections:
      'يشكّل محور المسار البصري الظهري ("أين وكيف" · Voie dorsale) الواصل من القذالي إلى الفص الجبهي عبر الحزمة الطولانية العلوية (Faisceau longitudinal supérieur) لتوجيه الانتباه والحركة نحو الأشياء.',
    clinicalPsychology:
      'يرتبط بصورة الجسد (Schéma corporel)، والانتباه الموجّه، والتمثيل المكاني. يفسّر اختلال الوصل الجداري-الصدغي (Jonction temporo-pariétale) ظواهر تبدد الشخصية واضطرابات إدراك الحدود الجسدية.',
    clinicalAssessment:
      'يُقيّم عبر اختبار نسخ شكل راي-أوستريث المعقد (Figure complexe de Rey)، واختبار التنصيف الخطي (Bissection de lignes)، واختبارات شطب الأهداف (Tests de barrage) للكشف عن الإهمال النصفي أو الأبراكسيا.',
    therapeuticImplications:
      'تعتمد برامج التأهيل العصبي والنفسي على تدريبات إعادة توجيه الانتباه المكاني وتقنيات الوعي الجسدي لاستعادة التمثيل المنسجم للجسد في حالات الصدمة واضطرابات الأكل.',
    associatedDisorders: [
      {
        name: 'الإهمال المكاني النصفي (Héminégligence spatiale)',
        mechanism: 'إصابة الفص الجداري الأيمن تجعل المريض يتجاهل النصف الأيسر من الفضاء وجسده.',
      },
      {
        name: 'اضطراب تبدّد الشخصية والواقع (Dépersonnalisation / Déréalisation)',
        mechanism: 'اختلال التكامل الحسي-المكاني في الوصل الجداري الصدغي.',
      },
      {
        name: 'تشوّه صورة الجسد (Dysmorphophobie / Anorexie mentale)',
        mechanism: 'اضطراب التمثيل الجسدي الجداري في فقدان الشهية العصبي واضطرابات صورة الجسد.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'الأسيتيل كولين (Acétylcholine)', 'GABA'],
    clinicalCaseNote:
      'يجب التمييز بين عدم الانتباه الحسي العضوي الناتج عن آفة جدارية وبين التجاهل النفسي أو التفكك الانفعالي عبر اختبارات الرسم والتنصيف.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · Lobe pariétal droit',
        description:
          'مركز الانتباه المكاني الشامل وخريطة الجسد في الفضاء؛ وإصابته هي السبب الأبرز لمتلازمة الإهمال المكاني النصفي الأيسر (Héminégligence gauche) واضطرابات التوجه المكاني.',
      },
      left: {
        title: 'النصف الأيسر · Lobe pariétal gauche',
        description:
          'يرتبط بالحساب، الكتابة، القراءة، والتخطيط الإيمائي الهادف؛ وتسبب إصابته الأبراكسيا الإيديوموتورية أو متلازمة غيرستمان (صعوبة الحساب والتمييز بين اليمين واليسار).',
      },
    },
  },
  {
    id: 'temporal',
    arabicName: 'الفص الصدغي',
    frenchName: 'Lobe temporal',
    latinName: 'Lobus Temporalis',
    brodmannArea: 'BA 20, 21, 37, 38',
    systemLabel: 'الذاكرة الدلالية والتعرف على الوجوه',
    frenchSystemLabel: 'Mémoire sémantique & reconnaissance des visages',
    category: 'cortex',
    colorHex: '#deac9b',
    accentHex: '#2dd4bf',
    cameraFocus: {
      position: [3.2, 0.15, 0.85],
      target: [0.28, -0.15, 0.1],
    },
    simpleSummary:
      'مخزن معاني الكلمات والأشياء، ومركز التعرف على الوجوه وربط ما نسمعه ونراه بذكرياتنا.',
    simpleClinical:
      'اختلاله قد يسبب صعوبة في تسمية الأشياء أو فهم الوجوه، كما ترتبط بؤره بنوبات الخوف والديجافو والهلاوس.',
    summary:
      'مركز الذاكرة الدلالية (Mémoire sémantique)، معالجة الملامح الوجدانية للوجوه، وربط الخبرات الحسية بالمعنى السيري.',
    anatomyAndFunction:
      'يتموضع أسفل التلم الوحشي لسيلفيوس (Scissure de Sylvius)، وينقسم عبر التلمين الصدغيين العلوي والسفلي إلى ثلاثة تلافيف صدغية متوازية، بينما تغلّف وجهته الإنسية البنى الحوفية العميقة (الحصين واللوزة) والتلفيف المغزلي (Gyrus fusiforme).',
    pathwaysAndConnections:
      'يمثل المحطة النهائية للمسار البصري البطني ("ماذا" · Voie ventrale) لتحديد هوية الأشياء والوجوه، ويتصل بالقطب الجبهي عبر الحزمة الشصية وبمراكز اللغة عبر الحزمة المقوسة (Faisceau arqué).',
    clinicalPsychology:
      'أساسي لفهم الذاكرة الدلالية، ومعالجة التعبيرات الوجهية الانفعالية في التفاعل الاجتماعي (Cognition sociale)، كما تنشط مناطقه ذاتياً في الهلاوس السمعية والخبرات الانفصالية.',
    clinicalAssessment:
      'يُختبر عبر مهام التسمية التصويرية (Dénomination d’images)، واختبار التعرف على الوجوه المألوفة والتعبيرات الانفعالية، واختبارات الذاكرة اللفظية الدلالية (اختبار غروبر وبوشكي RL/RI-16).',
    therapeuticImplications:
      'يُراعى في التدخل العيادي التحقق من الخلفية العصبية (مثل صرع الفص الصدغي) قبل تفسير نوبات الخوف المفاجئ أو الظواهر الحسية الغريبة كأعراض نفسية بحتة.',
    associatedDisorders: [
      {
        name: 'صرع الفص الصدغي (Épilepsie du lobe temporal)',
        mechanism: 'بؤر كهربائية صدغية تثير نوبات خوف مفاجئة، ديجافو (Déjà-vu)، أو تبدلات انفعالية عابرة.',
      },
      {
        name: 'عمه تعرف الوجوه (Prosopagnosie)',
        mechanism: 'خلل في التلفيف المغزلي الصدغي السفلي يفقد القدرة على تمييز الوجوه.',
      },
      {
        name: 'الخرف الدلالي (Démence sémantique)',
        mechanism: 'ضمور القطب الصدغي الأمامي يفقد المريض معاني المفاهيم والأشياء.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'الأسيتيل كولين (Acétylcholine)', 'الدوبامين (Dopamine)'],
    clinicalCaseNote:
      'التمييز بين الأعراض الذهانية النفسية ونوبات الفص الصدغي يتطلب انتباهاً دقيقاً للهلوسات الشمية أو السمعية العابرة.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · Lobe temporal droit',
        description:
          'يُعنى بالذاكرة البصرية والمكانية، والتعرّف على الوجوه (التلفيف المغزلي الأيمن)، وفهم النبرة العاطفية والموسيقى؛ وإصابته ترتبط بعمه الوجوه (Prosopagnosie).',
      },
      left: {
        title: 'النصف الأيسر · Lobe temporal gauche',
        description:
          'يهيمن على الذاكرة اللفظية والدلالية وتسمية الأشياء وفهم المعاني اللغوية؛ وتؤدي آفته إلى صعوبات في استحضار الكلمات والذاكرة السردية اللفظية.',
      },
    },
  },
  {
    id: 'occipital',
    arabicName: 'الفص القذالي الترابطي',
    frenchName: 'Lobe occipital associatif',
    latinName: 'Lobus Occipitalis',
    brodmannArea: 'BA 18, 19',
    systemLabel: 'التحليل البصري والترابطي',
    frenchSystemLabel: 'Analyse visuelle associative',
    category: 'cortex',
    colorHex: '#d8a596',
    accentHex: '#a78bfa',
    cameraFocus: {
      position: [1.55, 0.55, -3.4],
      target: [0, 0.05, -0.55],
    },
    simpleSummary:
      'يعطي معنىً بصرياً للأشكال والألوان والحركة التي تصل إلى مؤخرة الدماغ، فنتمكن من تمييز الأشياء.',
    simpleClinical:
      'ضروري لتفسير اختبارات الإدراك البصري مثل الرسم، والتمييز بين الهلاوس البصرية العضوية والاضطرابات النفسية.',
    summary:
      'القشرة الترابطية المسؤولة عن تفسير الأشكال المعقدة والألوان والحركة والرموز البصرية (Traitement visuel associatif).',
    anatomyAndFunction:
      'يشغل القسم الخلفي من نصف الكرة المخية خلف التلم الجداري القذالي (Sillon pariéto-occipital) وفوق خيمة المخيخ، ويحيط بالقشرة البصرية الأولية ليضم الباحتين 18 و19 لبرودمان.',
    pathwaysAndConnections:
      'تنطلق منه الحزمتان البصريتان الكبيرتان: المسار الظهري (Voie dorsale) نحو الفص الجداري لتحديد الموقع والحركة، والمسار البطني (Voie ventrale) عبر الحزمة الطولانية السفلية نحو الصدغي للتعرف على الشكل.',
    clinicalPsychology:
      'محوري في تفسير الإدراك البصري في الاختبارات النفسية الإدراكية والإسقاطية (مثل رورشاخ وبندر-جشتالت) وفي التمييز بين الهلاوس البصرية العضوية واضطرابات الإدراك النفسية.',
    clinicalAssessment:
      'يُفحص عبر اختبارات تمييز الأشكال المتداخلة (Figures enchevêtrées de Poppelreuter)، واختبارات التطابق البصري-الإدراكي (VOSP)، وتقييم البراعة البصرية الإنشائية.',
    therapeuticImplications:
      'في حالات الخرف المصحوب بهلاوس بصرية أو العمه البصري، يوجّه الأخصائي الأسرة لتعديل البيئة البصرية والإضاءة بدلاً من مجادلة المريض منطقياً حول إدراكه.',
    associatedDisorders: [
      {
        name: 'العمه البصري الترابطي (Agnosie visuelle associative)',
        mechanism: 'سلامة الإبصار الأولي مع العجز عن إدراك معنى الشيء المرئي أو تسميته.',
      },
      {
        name: 'الهلاوس البصرية العضوية (Hallucinations visuelles organiques)',
        mechanism: 'اضطراب الترابط القذالي-الصدغي كما في خرف أجسام ليوي (Démence à corps de Lewy).',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'السيروتونين (Sérotonine)', 'GABA'],
    clinicalCaseNote:
      'وجود هلاوس بصرية واضحة ومشكّلة مع تدهور معرفي متذبذب يستدعي استبعاد خرف أجسام ليوي أو الآفات القذالية.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · Lobe occipital droit',
        description:
          'يعالج الترابط البصري للمجال البصري الأيسر والأشكال الكلية والعلاقات الهندسية؛ وترتبط آفته بصعوبة إدراك الأنماط والوجوه والمنظور المكاني.',
      },
      left: {
        title: 'النصف الأيسر · Lobe occipital gauche',
        description:
          'يعالج المجال البصري الأيمن ويشارك في تحليل الحروف والكلمات المكتوبة (التعرف البصري اللفظي) بالتعاون مع التلفيف المغزلي والزاوي الأيسرين.',
      },
    },
  },
  {
    id: 'cerebellum',
    arabicName: 'المخيخ',
    frenchName: 'Cervelet',
    latinName: 'Cerebellum',
    systemLabel: 'التوازن والتآزر الحركي والمعرفي',
    frenchSystemLabel: 'Équilibre, coordination motrice & cognitive',
    category: 'cortex',
    colorHex: '#c88a80',
    accentHex: '#fb7185',
    cameraFocus: {
      position: [1.85, -0.45, -3.1],
      target: [0, -0.55, -0.7],
    },
    simpleSummary:
      'منسّق التوازن ودقة الحركة، ويساهم أيضاً في سلاسة التفكير وضبط إيقاع المشاعر.',
    simpleClinical:
      'يؤثر خلله في تناسق الحركة والكلام وقد يسبب صعوبات في التنظيم الانفعالي وتشتتاً ذهنياً.',
    summary:
      'منسّق التوازن والحركات الدقيقة (Coordination motrice)، وشريك معترف به حديثاً في تنظيم سلاسة التفكير والانفعال.',
    anatomyAndFunction:
      'يتموضع في الحفرة القحفية الخلفية أسفل القذالي وخلف الجسر، ويتألف من نصفي كرة مخيخيين (Hémisphères cérébelleux) ودودة متوسطة (Vermis) بثنيات أفقية دقيقة (Folia) وشق أولي فاصل.',
    pathwaysAndConnections:
      'يتصل بجذع الدماغ عبر السويقات المخيخية الثلاث (Pédoncules cérébelleux)، ويرسل إشاراته عبر النواة المسننة والمهاد إلى القشرة الجبهية عبر الحلقات المخيخية-المهادية-القشرية (Boucles cérébello-thalamo-corticales).',
    clinicalPsychology:
      'ينظم التوقيت المعرفي والانفعالي (Dysméthrie de la pensée)؛ ويؤدي خلل الدودة المخيخية والفصوص الخلفية إلى تبلّد الوجدان أو عدم استقراره وصعوبات الانتباه والتوقع.',
    clinicalAssessment:
      'يُقيّم من خلال ملاحظة التآزر الحركي (إصبع-أنف)، إيقاع الكلام وعسر التلفظ (Dysarthrie)، واختبارات التخطيط التنفيذي والطلاقة في سياق المتلازمة المخيخية المعرفية العاطفية.',
    therapeuticImplications:
      'يدعم فهم الدور المعرفي للمخيخ دمج الأنشطة الإيقاعية والحركية المنسّقة في برامج الدعم النيوروسيكولوجي لاضطرابات النمو والتوحد.',
    associatedDisorders: [
      {
        name: 'المتلازمة المخيخية المعرفية العاطفية (Syndrome de Schmahmann)',
        mechanism: 'تلف الوصلات المخيخية الجبهية يسبب تشتتاً وتسطحاً وجدانياً وصعوبة تخطيط.',
      },
      {
        name: 'اضطراب طيف التوحد (TSA · Trouble du spectre de l’autisme)',
        mechanism: 'تغيرات في خلايا بركنجي (Cellules de Purkinje) ترتبط بصعوبات التوقع الحسي والحركي.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'GABA (خلايا بركنجي · Cellules de Purkinje)'],
    clinicalCaseNote:
      'ملاحظة التناسق الحركي وإيقاع النطق أثناء المقابلة الإكلينيكية يعطي مؤشراً غير مباشر على سلامة الحلقات المخيخية.',
    lateralization: {
      right: {
        title: 'نصف الكرة المخيخي الأيمن · Hémisphère cérébelleux droit',
        description:
          'يضبط دقة الحركة في الجانب الأيمن من الجسم (تحكم نفسي الجانب · Ipsilatéral)، ويرتبط تصالبياً بالنصف المخي الأيسر لدعم سلاسة اللغة والتخطيط اللفظي.',
      },
      left: {
        title: 'نصف الكرة المخيخي الأيسر · Hémisphère cérébelleux gauche',
        description:
          'يضبط دقة الحركة في الجانب الأيسر من الجسم (تحكم نفسي الجانب)، ويرتبط تصالبياً بالنصف المخي الأيمن لدعم المعالجة البصرية المكانية والتنظيم المعرفي.',
      },
      midline: {
        title: 'الدودة المخيخية · Vermis cérébelleux',
        description:
          'الجزء الأوسط المسؤول عن توازن الجذع والمشية، ويؤدي دوراً عاطفياً خاصاً ("المخيخ الحوفي") في ضبط الانفعال والاستثارة الذاتية.',
      },
    },
  },

  // =========================================================================
  // 2. SENSORY, MOTOR & LANGUAGE CORTICAL ZONES (المناطق الحسية والحركية واللغوية)
  // =========================================================================
  {
    id: 'motor_cortex',
    arabicName: 'القشرة الحركية الأولية (التلفيف أمام المركزي)',
    frenchName: 'Cortex moteur primaire (Gyrus précentral · M1)',
    latinName: 'Gyrus Precentralis · M1',
    brodmannArea: 'BA 4',
    systemLabel: 'التنفيذ الحركي الإرادي (الأنيس الحركي)',
    frenchSystemLabel: 'Exécution motrice volontaire (Homoncule moteur)',
    category: 'sensory',
    colorHex: '#e08b7d',
    accentHex: '#f97316',
    cameraFocus: {
      position: [2.5, 1.55, 0.65],
      target: [0, 0.42, 0.02],
    },
    simpleSummary:
      'الشريط المسؤول عن إرسال أوامر الحركة الإرادية لعضلات الجسم وفق خريطة دقيقة للأعضاء.',
    simpleClinical:
      'مهمة لفهم الأعراض الحركية ذات المنشأ النفسي مثل الشلل التحويلي، والبطء الحركي في الاكتئاب، أو الجامود.',
    summary:
      'شريط القشرة المسؤول عن إطلاق الأوامر الحركية الإرادية للعضلات وفق خريطة تمثيل جسدي مقلوبة (Homoncule moteur).',
    anatomyAndFunction:
      'شريط قشري مائل يمتد مباشرة أمام التلم المركزي لرولاندو (Sillon central de Rolando) وخلف التلم أمام المركزي. تحوي طبقته الخامسة خلايا بيتز الهرمية العملاقة (Cellules pyramidales de Betz).',
    pathwaysAndConnections:
      'تنزل محاورها عبر المحفظة الداخلية (Capsule interne) في السبيل القشري النخاعي (Faisceau corticospinal / pyramidal) لتتصالب في البصلة وتتحكم في عضلات النصف المقابل من الجسم.',
    clinicalPsychology:
      'تفسّر القشرة الحركية الأولية التظاهرات الجسدية الحركية في الاضطرابات النفسية (كالتأخر النفسحركي · Ralentissement psychomoteur في الاكتئاب، أو الكاتاتونيا، أو اضطراب الأعراض العصبية الوظيفية).',
    clinicalAssessment:
      'يفرّق الفحص السريري بين الخزل العضوي والاضطراب الحركي الوظيفي (Trouble moteur fonctionnel) عبر علامات مثل علامة هوفر (Signe de Hoover) وملاحظة تغير الأعراض عند صرف الانتباه.',
    therapeuticImplications:
      'يفيد التفعيل السلوكي والعلاج النفسي الجسدي وإعادة التأهيل التدريجي في استعادة الإحساس بالتحكم الإرادي في الاضطرابات التحويلية والجامود.',
    associatedDisorders: [
      {
        name: 'اضطراب الحركة الوظيفي / التحويلي (Trouble neurologique fonctionnel)',
        mechanism: 'شلل أو ضعف حركي حقيقي لدى المريض دون تلف عضوي، ناتج عن كبت وظيفي جبهي-حركي.',
      },
      {
        name: 'الجامود (Catatonie)',
        mechanism: 'اختلال الإشارات الحركية الجبهية-المخططية عبر GABA في التلفيف أمام المركزي.',
      },
    ],
    neurotransmitters: ['الغلوتامات (الألياف الهرمية)', 'GABA (تعديل القشرة الحركية)'],
    clinicalCaseNote:
      'يفرّق الأخصائي العيادي بين الضعف العضلي العضوي والشلل التحويلي عبر تقييم التناسق السريري وتاريخ الصدمة النفسية.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · M1 droit',
        description:
          'يتحكم في الحركات الإرادية للجانب الأيسر من الجسم والوجه السفلي بعد تصالب الألياف في البصلة السيسائية.',
      },
      left: {
        title: 'النصف الأيسر · M1 gauche',
        description:
          'يتحكم في الحركات الإرادية للجانب الأيمن من الجسم (بما فيها اليد المهيمنة لدى معظم الأفراد) وعضلات النطق بالتعاون مع منطقة بروكا.',
      },
    },
  },
  {
    id: 'somatosensory_cortex',
    arabicName: 'القشرة الحسية الجسدية الأولية (التلفيف خلف المركزي)',
    frenchName: 'Cortex somesthésique primaire (Gyrus postcentral · S1)',
    latinName: 'Gyrus Postcentralis · S1',
    brodmannArea: 'BA 3, 1, 2',
    systemLabel: 'استقبال اللمس والألم والحس العميق',
    frenchSystemLabel: 'Tact, douleur & proprioception',
    category: 'sensory',
    colorHex: '#7eb2bd',
    accentHex: '#06b6d4',
    cameraFocus: {
      position: [2.55, 1.55, -0.45],
      target: [0, 0.42, -0.18],
    },
    simpleSummary:
      'تستقبل الإحساس باللمس والحرارة والألم ووضعية الأطراف من النصف المقابل للجسم.',
    simpleClinical:
      'مرتبطة باضطرابات الأعراض الجسدية والألم المزمن، وكذلك بالخدر النفسي أو فرط الحساسية اللمسية.',
    summary:
      'شريط استقبال الإحساسات اللمسية والحرارية والألمية ووضع الجسم في الفضاء (Somesthésie & proprioception) من النصف المقابل للجسد.',
    anatomyAndFunction:
      'شريط قشري مائل يقع مباشرة خلف التلم المركزي وأمام التلم خلف المركزي، وينقسم نسيجياً إلى الباحات 3a و3b و1 و2 وفق الأنيس الحسي الجسدي (Homoncule somesthésique).',
    pathwaysAndConnections:
      'تستقبل الإسقاطات الحسية القادمة عبر الفتيل الإنسي والسبيل الشوكي المهادي مروراً بالنواة البطنية الخلفية الوحشية للمهاد (Noyau ventral postéro-latéral du thalamus).',
    clinicalPsychology:
      'تُعد أساسية في فهم اضطرابات الأعراض الجسدية (Troubles à symptomatologie somatique)، والإحساس المضخّم بالألم المزمن، والخدر الوظيفي، وفرط الحساسية اللمسية في طيف التوحد.',
    clinicalAssessment:
      'تُفحص سريرياً بتقييم التمييز اللمسي والتناظر التشريحي (هل يتبع التنميل التوزيع العصبي أم يأخذ حدوداً غير تشريحية كالقفاز والجورب؟).',
    therapeuticImplications:
      'تقنيات التأصيل الجسدي (Ancrage corporel / Grounding) واليقظة الذهنية تنشّط الإحساس الحاضر في S1 لتخفيف التفكك والخدر الصدمي.',
    associatedDisorders: [
      {
        name: 'اضطراب الألم المزمن النفسي المنشأ (Douleur chronique)',
        mechanism: 'تضخيم الإشارات الحسية في S1 والقشرة الحزامية بفعل القلق والاكتئاب.',
      },
      {
        name: 'الخدر الحسي الوظيفي (Anesthésie fonctionnelle)',
        mechanism: 'انفصال وظيفي بين الانتباه الجسدي واستقبال الإشارات في التلفيف خلف المركزي.',
      },
    ],
    neurotransmitters: ['الغلوتامات (المهادية-القشرية)', 'GABA'],
    clinicalCaseNote:
      'التنميل غير المطابق للتوزع العصبي العضوي يشير غالباً إلى آلية انفصالية أو اضطراب عرض عصبي وظيفي.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · S1 droit',
        description:
          'يستقبل الإحساسات اللمسية والحرارية والألمية ووضع المفاصل من النصف الأيسر للجسم.',
      },
      left: {
        title: 'النصف الأيسر · S1 gauche',
        description:
          'يستقبل الإحساسات اللمسية والحرارية والألمية ووضع المفاصل من النصف الأيمن للجسم.',
      },
    },
  },
  {
    id: 'broca_area',
    arabicName: 'منطقة بروكا (إنتاج الكلام)',
    frenchName: 'Aire de Broca · Production du langage',
    latinName: 'Area Broca · Pars Opercularis & Triangularis',
    brodmannArea: 'BA 44, 45',
    systemLabel: 'التخطيط الحركي والنحوي للكلام',
    frenchSystemLabel: 'Programmation motrice & syntaxe verbale',
    category: 'sensory',
    colorHex: '#e6a863',
    accentHex: '#f59e0b',
    cameraFocus: {
      position: [-3.1, 0.55, 1.45],
      target: [-0.4, 0.12, 0.42],
    },
    simpleSummary:
      'مركز إنتاج الكلام وبناء الجمل في النصف الأيسر من الدماغ؛ يحوّل الأفكار إلى نطق سليم.',
    simpleClinical:
      'يتعطل نشاطها مؤقتاً أثناء استرجاع الصدمات الشديدة ("الصمت الصدمي")، كما تسبب إصابتها صعوبة النطق مع بقاء الفهم سليماً.',
    summary:
      'المركز التعبيري للكلام (Production langagière) في النصف المهيمن (الأيسر غالباً)؛ ينسّق القواعد النحوية وحركة النطق.',
    anatomyAndFunction:
      'تتموضع في التلفيف الجبهي السفلي للنصف الأيسر (الجزء الغطائي والمثلثي · Pars opercularis et triangularis) أعلى الفرع الصاعد للتلم الوحشي لسيلفيوس مباشرةً.',
    pathwaysAndConnections:
      'تتصل بمنطقة فيرنيكه عبر الحزمة المقوسة (Faisceau arqué) لاستلام التمثيلات الصوتية، وترسل الأوامر إلى القشرة الحركية للوجه واللسان والحنجرة لتنفيذ النطق.',
    clinicalPsychology:
      'يبرز دورها في فحص الطلاقة التعبيرية والتلعثم تحت الضغط النفسي؛ إذ تُظهر دراسات التصوير العصبي انخفاض نشاط منطقة بروكا لحظة استرجاع الصدمات النفسية الشديدة ("الصمت الصدمي" · Sidération verbale).',
    clinicalAssessment:
      'تُقيّم عبر اختبار التلقائية الكلامية، وبناء الجمل المعقدة، وتكرار العبارات، والطلاقة الفونيمية والدلالية (Fluence verbale) ضمن فحوصات الحبسة.',
    therapeuticImplications:
      'انخفاض نشاط بروكا أثناء استحضار الصدمة يفسّر ضرورة البدء بتهدئة الجهاز العصبي وبالوسائط غير اللفظية (كالرسم أو EMDR) قبل مطالبة المريض بالسرد اللفظي المفصل.',
    associatedDisorders: [
      {
        name: 'حبسة بروكا (Aphasie de Broca / Aphasie expressive)',
        mechanism: 'صعوبة إنتاج جمل متصلة (كلام تلغرافي) رغم سلامة الفهم والوعي بالعجز، ما يولّد إحباطاً واكتئاباً.',
      },
      {
        name: 'تثبيط التعبير الصدمي (Sidération traumatique · TSPT)',
        mechanism: 'تعطّل مؤقت في باحة بروكا أثناء نوبات استرجاع الصدمة، مما يصعّب السرد اللفظي للحدث.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'الدوبامين (Dopamine)'],
    clinicalCaseNote:
      'صمت المريض أثناء استحضار الصدمة ليس دائماً مقاومة نفسية واعية، بل قد يعكس تثبيطاً عابراً في باحة بروكا.',
    lateralization: {
      dominantOnly: 'L',
      left: {
        title: 'النصف الأيسر المهيمن · Hémisphère gauche dominant',
        description:
          'تتموضع باحة بروكا الكلاسيكية في التلفيف الجبهي السفلي الأيسر لدى معظم الأفراد (أكثر من 95% من مستخدمي اليد اليمنى).',
      },
    },
  },
  {
    id: 'wernicke_area',
    arabicName: 'منطقة فيرنيكه (استيعاب اللغة)',
    frenchName: 'Aire de Wernicke · Compréhension du langage',
    latinName: 'Area Wernicke · Gyrus Temporalis Superior',
    brodmannArea: 'BA 22',
    systemLabel: 'فهم الكلام وتكوين المعنى اللغوي',
    frenchSystemLabel: 'Compréhension verbale & sémantique',
    category: 'sensory',
    colorHex: '#5fa88d',
    accentHex: '#10b981',
    cameraFocus: {
      position: [-3.1, 0.45, -0.95],
      target: [-0.4, 0.05, -0.25],
    },
    simpleSummary:
      'المركز المسؤول عن فهم معاني الكلمات التي نسمعها أو نقرؤها واختيار الكلمات المناسبة أثناء الحديث.',
    simpleClinical:
      'ضرورية للتمييز في العيادة بين التفكك اللغوي الذهاني وبين الحبسة الاستقبالية الناتجة عن إصابة دماغية.',
    summary:
      'المركز الاستقبالي لفهم معاني الكلمات المنطوقة والمكتوبة (Compréhension du langage) في القسم الخلفي من التلفيف الصدغي العلوي الأيسر.',
    anatomyAndFunction:
      'تقع في الثلث الخلفي للتلفيف الصدغي العلوي بالنصف الأيسر (Gyrus temporal supérieur) مجاورةً للتلم الوحشي والقشرة السمعية، وتتكامل مع التلفيف الزاوي لإدراك الدلالات اللغوية.',
    pathwaysAndConnections:
      'تتلقى المدخلات من القشرة السمعية الأولية ومن القشرة البصرية (للقراءة)، وترتبط بباحة بروكا عبر الحزمة المقوسة (Faisceau arqué) لتحويل المعنى إلى تعبير نطقي.',
    clinicalPsychology:
      'ضرورية لتمييز اضطراب الفكر الذهاني ("سلطة الكلمات" · Salade de mots في الفصام) عن الحبسة الاستقبالية العضوية التي يفقد فيها المريض ربط الصوت بالمعنى دون هذيان.',
    clinicalAssessment:
      'تُفحص عبر اختبار تنفيذ الأوامر المتدرجة (بسيطة ثم مركبة من 3 خطوات مثل اختبار بيير ماري)، ومطابقة الكلمات بالصور، واختبار الفهم السياقي.',
    therapeuticImplications:
      'في حال الاشتباه في حبسة فيرنيكه، يجب استخدام التواصل البصري والإيمائي البسيط وإحالة الحالة فوراً للتقييم العصبي والأرطوفوني (Orthophonie).',
    associatedDisorders: [
      {
        name: 'حبسة فيرنيكه (Aphasie de Wernicke / réceptive)',
        mechanism: 'كلام غزير وطلق لكنه مليء ببدائل لفظية غير مفهومة (Paraphasies) مع ضعف فهم كلام الآخرين.',
      },
      {
        name: 'الهلاوس السمعية وتفكك الدلالة (Désorganisation sémantique)',
        mechanism: 'تداخل الإشارات الداخلية في باحة فيرنيكه مع الإدراك السمعي.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'الأسيتيل كولين (Acétylcholine)'],
    clinicalCaseNote:
      'المريض المصاب بحبسة فيرنيكه قد يبدو غاضباً أو مضطرباً لأنه لا يفهم حديث الآخرين ولا يدرك أن كلامه غير مفهوم.',
    lateralization: {
      dominantOnly: 'L',
      left: {
        title: 'النصف الأيسر المهيمن · Hémisphère gauche dominant',
        description:
          'تتموضع باحة فيرنيكه في الثلث الخلفي من التلفيف الصدغي العلوي الأيسر؛ بينما يعالج نظيرها الأيمن النبرة الانفعالية للكلام (Prosodie).',
      },
    },
  },
  {
    id: 'auditory_cortex',
    arabicName: 'القشرة السمعية الأولية',
    frenchName: 'Cortex auditif primaire (A1)',
    latinName: 'Gyrus Temporalis Transversus · A1',
    brodmannArea: 'BA 41, 42',
    systemLabel: 'التحليل الصوتي والنغمي الأولي',
    frenchSystemLabel: 'Traitement acoustique & prosodie',
    category: 'sensory',
    colorHex: '#8d84bf',
    accentHex: '#8b5cf6',
    cameraFocus: {
      position: [3.2, 0.45, 0.15],
      target: [0.45, 0.0, -0.02],
    },
    simpleSummary:
      'تستقبل الأصوات وتحلل حدتها وإيقاعها ونبرة الصوت العاطفية القادمة من الأذنين.',
    simpleClinical:
      'تنخرط في فهم الهلاوس السمعية (حين تنشط ذاتياً)، وفي إدراك النبرة الانفعالية للكلام أو فرط الحساسية للأصوات.',
    summary:
      'تستقبل وتحلل الترددات الصوتية والإيقاع ونبرة الصوت (Prosodie) انطلاقاً من الأذن الداخلية عبر المهاد.',
    anatomyAndFunction:
      'تقع على التلافيف الصدغية المستعرضة (تلافيف هيشل · Gyrus de Heschl) في الحافة العلوية للتلفيف الصدغي العلوي داخل التلم الوحشي، مع تمثيل ترددي منتظم (Organisation tonotopique).',
    pathwaysAndConnections:
      'تتلقى الألياف السمعية من الجسم الركبي الإنسي للمهاد (Corps genouillé médial) عبر الإشعاعات السمعية، وتنقلها إلى القشرة الترابطية وباحة فيرنيكه في اليسار وإلى مراكز النبرة الانفعالية في اليمين.',
    clinicalPsychology:
      'ترتبط بتفسير النبرة الانفعالية للكلام (في النصف الأيمن خصوصاً) وبنشوء الهلاوس السمعية (Hallucinations auditives) حين تُستثار تلقائياً دون مؤثر خارجي.',
    clinicalAssessment:
      'يُفحص التمييز الصوتي، والتعرف على الانفعالات الصوتية (Prosodie affective)، واستقصاء طبيعة الأصوات المتصورة (داخلية أم خارجية) في المقابلة السريرية.',
    therapeuticImplications:
      'تستهدف العلاجات المعرفية للهلاوس السمعية إعادة نسب الأصوات إلى النشاط الداخلي وتقليل التهديد الانفعالي المرتبط بها.',
    associatedDisorders: [
      {
        name: 'الهلاوس السمعية في الاضطرابات الذهانية (Hallucinations auditives)',
        mechanism: 'تنشّط ذاتي في A1 مع خلل التغذية الراجعة الجبهية التي تميز الصوت الداخلي عن الخارجي.',
      },
      {
        name: 'فرط التحسس السمعي والقلق (Hyperacousie)',
        mechanism: 'تيقظ زائد في المسار السمعي-الحوفي لدى المصابين بالصدمة النفسية أو التوحد.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'GABA', 'السيروتونين (Sérotonine)'],
    clinicalCaseNote:
      'ضعف إدراك النبرة العاطفية في الكلام (Aprosodie) قد يظهر لدى مرضى إصابات القشرة السمعية اليمنى ويُشخَّص خطأً كبرود عاطفي.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · A1 droit',
        description:
          'يميل لتحليل النغمات الموسيقية، الإيقاع العام، والنبرة الانفعالية للكلام (Prosodie affective).',
      },
      left: {
        title: 'النصف الأيسر · A1 gauche',
        description:
          'يتخصص بدقة عالية في التقاط الفروق الصوتية الزمنية السريعة اللازمة لفكّ شفرة المقاطع الكلامية ونقلها لباحة فيرنيكه.',
      },
    },
  },
  {
    id: 'visual_cortex',
    arabicName: 'القشرة البصرية الأولية',
    frenchName: 'Cortex visuel primaire (V1)',
    latinName: 'Cortex Visualis Primaria · V1',
    brodmannArea: 'BA 17',
    systemLabel: 'استقبال الحقول البصرية والتباين',
    frenchSystemLabel: 'Réception rétinotopique & contraste',
    category: 'sensory',
    colorHex: '#b87b9c',
    accentHex: '#ec4899',
    cameraFocus: {
      position: [1.1, 0.35, -3.55],
      target: [0, 0.0, -0.8],
    },
    simpleSummary:
      'أول محطة تصلها الإشارات البصرية من العين؛ تحلل الضوء والخطوط والحواف والألوان الأساسية.',
    simpleClinical:
      'تفيد في التأكد من سلامة الإبصار الأولي قبل الاختبارات النفسية البصرية، وفي تمييز العمى التحويلي عن العمى القشري.',
    summary:
      'البوابة القشرية الأولى للإبصار (Cortex strié · V1) عند القطب القذالي؛ تفكّك الخطوط والحواف والتباين واللون من شبكية العين.',
    anatomyAndFunction:
      'تتركز حول التلم المهمازي (Scissure calcarine) على السطح الإنسي والقطب الخلفي للفص القذالي، وتنظم مدخلاتها وفق خريطة شبكية دقيقة (Organisation rétinotopique).',
    pathwaysAndConnections:
      'تستقبل الألياف من النواة الركبية الوحشية للمهاد (Corps genouillé latéral) عبر الإشعاعات البصرية (Radiations optiques)، ثم ترسلها إلى الباحتين V2 وV3 لتكوين الإدراك البصري الكامل.',
    clinicalPsychology:
      'تمكّن من تقييم سلامة الإدراك البصري الأولي قبل تطبيق الاختبارات النفسية المعرفية، وتفسر الظواهر البصرية العابرة أو فقدان البصر التحويلي (Cécité hystérique / fonctionnelle).',
    clinicalAssessment:
      'قبل تفسير أخطاء الرسم في الاختبارات النيوروسيكولوجية كخلل معرفي، يتحقق الفاحص من عدم وجود عيوب في الحقل البصري (Hémianopsie) أو هالات بصرية.',
    therapeuticImplications:
      'في متلازمة تشارلز بونيه أو فقدان البصر الوظيفي، يُعد طمأنة المريض وشرح الآلية الدماغية خطوة علاجية أساسية لتخفيف القلق الثانوي.',
    associatedDisorders: [
      {
        name: 'العمى القشري ومتلازمة أنطون (Cécité corticale · Syndrome d’Anton)',
        mechanism: 'تلف V1 الثنائي مع إنكار المريض لفقدان البصر أحياناً (Anosognosie).',
      },
      {
        name: 'متلازمة تشارلز بونيه (Syndrome de Charles Bonnet)',
        mechanism: 'هلاوس بصرية حية نتيجة حرمان V1 من المدخلات البصرية لدى ضعاف البصر دون اضطراب ذهاني.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'GABA', 'السيروتونين (Sérotonine)'],
    clinicalCaseNote:
      'فقدان البصر الحاد دون سبب عيني يستدعي التفريق بين العمى القشري واضطراب التحويل البصري الوظيفي.',
    lateralization: {
      right: {
        title: 'النصف الأيمن · V1 droit',
        description:
          'يستقبل المعلومات البصرية من النصف الأيسر للمجال البصري لكلتا العينين (إصابتها تسبب عمىً شقياً أيسر).',
      },
      left: {
        title: 'النصف الأيسر · V1 gauche',
        description:
          'يستقبل المعلومات البصرية من النصف الأيمن للمجال البصري لكلتا العينين (إصابتها تسبب عمىً شقياً أيمن).',
      },
    },
  },

  // =========================================================================
  // 3. DEEP INTERNAL & LIMBIC STRUCTURES (البنى الداخلية والجهاز الحوفي)
  // =========================================================================
  {
    id: 'corpus_callosum',
    arabicName: 'الجسم الثفني',
    frenchName: 'Corps calleux',
    latinName: 'Corpus Callosum',
    systemLabel: 'الألياف الصوارية بين نصفي الدماغ',
    frenchSystemLabel: 'Commissure interhémisphérique',
    category: 'deep',
    colorHex: '#f4e8d6',
    accentHex: '#facc15',
    cameraFocus: {
      position: [1.85, 0.95, 1.15],
      target: [0, 0.25, 0.0],
    },
    simpleSummary:
      'الجسر العصبي الرئيسي الذي يربط بين نصف الدماغ الأيمن والأيسر ليتبادلا المعلومات بسرعة.',
    simpleClinical:
      'يساعد على ربط المشاعر والخبرات الجسدية بالكلمات؛ وضعف تواصله يرتبط بصعوبة التعبير عن المشاعر وأثر الصدمات المبكرة.',
    summary:
      'أكبر حزمة ألياف بيضاء صوارية في الدماغ (Commissure interhémisphérique)؛ توحّد الوعي عبر تبادل المعلومات الفوري بين النصفين الأيمن والأيسر.',
    anatomyAndFunction:
      'يضم 200–250 مليون محور عصبي مغلف بالميالين، وينقسم تشريحياً من الأمام إلى الخلف إلى: المنقار (Rostrum)، الركبة (Genou)، الجذع (Tronc)، والشريط الخلفي (Splénium)، ويرتبط أسفله بالحاجز الشفاف (Septum pellucidum).',
    pathwaysAndConnections:
      'تصل أليافه العرضية المناطق المتناظرة في الفصين الجبهيين (عبر الملقط الأمامي · Forceps minor) والفصين القذاليين (عبر الملقط الخلفي · Forceps major) لتنسيق التكامل ثنائي الجانب.',
    clinicalPsychology:
      'يربط المعالجة التحليلية اللفظية في النصف الأيسر بالمعالجة الانفعالية الشمولية في النصف الأيمن؛ ويؤثر ضعف تكامله في صعوبات التعبير اللفظي عن المشاعر.',
    clinicalAssessment:
      'يُستدل على كفاءة النقل بين النصفين عبر اختبارات التآزر ثنائي اليد، وتقييم القدرة على تسمية الأشياء الملموسة باليد اليسرى، ومقاييس الألكسيثيميا مثل مقياس تورونتو (TAS-20).',
    therapeuticImplications:
      'تستفيد العلاجات التكاملية من تحفيز التنشيط الثنائي والربط بين الوعي الجسدي-الانفعالي الأيمن والسرد اللغوي المنطقي الأيسر.',
    associatedDisorders: [
      {
        name: 'ألكسيثيميا / العمى العاطفي (Alexithymie)',
        mechanism: 'ضعف نقل الإشارات الانفعالية من النصف الأيمن إلى المراكز اللغوية في النصف الأيسر.',
      },
      {
        name: 'صدمات الطفولة المبكرة (Traumatismes précoces)',
        mechanism: 'تراجع تكوّن الميالين ومساحة الجسم الثفني تحت تأثير الإجهاد المزمن المبكر.',
      },
    ],
    neurotransmitters: ['نقل محوري غلوتاماتي سريع عبر ألياف الميالين (Fibres myélinisées)'],
    clinicalCaseNote:
      'صعوبة تحويل المشاعر الجسدية إلى كلمات لدى الناجين من صدمات مبكرة تعكس جزئياً ضعف التكامل بين النصفين.',
  },
  {
    id: 'thalamus',
    arabicName: 'المهاد والغدة الصنوبرية',
    frenchName: 'Thalamus et Épithalamus',
    latinName: 'Thalamus & Epithalamus',
    systemLabel: 'المحطة الحسية وبوابة الانتباه',
    frenchSystemLabel: 'Relais sensoriel & filtrage attentionnel',
    category: 'deep',
    colorHex: '#d68f7c',
    accentHex: '#fb923c',
    cameraFocus: {
      position: [1.55, 0.55, 1.35],
      target: [0, 0.05, -0.05],
    },
    simpleSummary:
      'البوابة المركزية التي تمر عبرها معظم الحواس نحو القشرة، وتصفّي المثيرات لتنظيم الانتباه واليقظة.',
    simpleClinical:
      'فشل وظيفة التصفية فيه قد يغرق المريض بفيضان من الأصوات والمثيرات، كما تنظم الغدة الصنوبرية المرتبطة به دورة النوم.',
    summary:
      'البوابة المصفّية لجميع الحواس (عدا الشم) قبل القشرة، ومنسّق اليقظة والانتباه الانتقائي (Filtrage thalamo-cortical).',
    anatomyAndFunction:
      'كتلتان بيضاويتان من المادة الرمادية على جانبي البطين الثالث تتصلان بالالتصاق بين المهادين (Adhésion interthalamique)، وتتسعان خلفياً في الوسادة المهادية (Pulvinar) والجسمين الركبيين، مع الغدة الصنوبرية (Glande pinéale).',
    pathwaysAndConnections:
      'تحيط به النواة الشبكية المهادية (Noyau réticulaire thalamique) التي تعمل كبوابة تثبيطية، بينما تصعد الإشعاعات المهادية نحو كافة الفصوص القشرية في حلقات متبادلة.',
    clinicalPsychology:
      'يعمل كفلتر معرفي؛ وفشل التصفية المهادية-القشرية (Déficit de filtrage sensoriel) يغرق وعي المريض بالمثيرات ويفسر تشتت الانتباه والفيضان الحسي في الذهان.',
    clinicalAssessment:
      'تُقاس كفاءة البوابة المهادية بحثياً وسريرياً عبر اختبارات الانتباه الانتقائي وتجارب كبت النبضة المزدوجة (Suppression de l’onde P50).',
    therapeuticImplications:
      'يساعد تنظيم المثيرات البيئية وتثبيت إيقاع النوم (عبر إيقاع الميلاتونين الصنوبري) على تخفيف الحمل الحسي الزائد لدى المرضى الحساسين.',
    associatedDisorders: [
      {
        name: 'اضطراب التصفية الحسية في الفصام (Déficit de filtrage sensoriel)',
        mechanism: 'قصور البوابة المهادية في كبح المثيرات المتكررة غير المهمة.',
      },
      {
        name: 'اضطرابات النوم واليقظة (Troubles veille-sommeil)',
        mechanism: 'اختلال الإيقاع المهادي-القشري وتنظيم الميلاتونين الصنوبري.',
      },
    ],
    neurotransmitters: ['الغلوتامات (Glutamate)', 'GABA', 'الميلاتونين (Mélatonine)'],
    clinicalCaseNote:
      'شكوى المريض من أن "كل الأصوات والأضواء تقتحم عقله في وقت واحد" تعكس خللاً في التصفية المهادية-القشرية.',
  },
  {
    id: 'hypothalamus',
    arabicName: 'الوطاء والغدة النخامية',
    frenchName: 'Hypothalamus et Hypophyse',
    latinName: 'Hypothalamus & Hypophysis',
    systemLabel: 'محور التوتر HPA والتوازن الحيوي',
    frenchSystemLabel: 'Axe du stress (HPA) & homéostasie',
    category: 'deep',
    colorHex: '#e06e56',
    accentHex: '#f43f5e',
    cameraFocus: {
      position: [1.35, -0.15, 1.55],
      target: [0, -0.25, 0.18],
    },
    simpleSummary:
      'منظم التوازن الجسدي الداخلي (الجوع، النوم، الحرارة) والمحرك الأول لاستجابة الجسم للتوتر والضغوط.',
    simpleClinical:
      'يمثل الجسر بين النفس والجسد؛ فهو الذي يحوّل القلق النفسي إلى هرمونات توتر وأعراض جسدية كالأرق وفقدان الشهية.',
    summary:
      'منسّق التوازن الداخلي (Homéostasie) ومحور الاستجابة للضغط النفسي (Axe hypothalamo-hypophyso-surrénalien · HPA) والنوم والشهية.',
    anatomyAndFunction:
      'بنية دماغية بينية أسفل المهاد تضم نوى متخصصة (فوق التصالبة، جانب البطين) والأجسام الحلمية (Corps mamillaires)، وتتصل عبر السويقة النخامية بالغدة النخامية (Hypophyse).',
    pathwaysAndConnections:
      'يتلقى إشارات التهديد من اللوزة الدماغية، ويطلق هرمون CRH نحو النخامية لتحفيز الكورتيزول (Cortisol)، كما يرسل أليافاً نازلة إلى مراكز الجهاز العصبي الذاتي في جذع الدماغ.',
    clinicalPsychology:
      'يمثل الجسر العضوي الأساسي في علم النفس الجسدي (Psychosomatique)؛ إذ يحوّل التهديد النفسي إلى إفراز كورتيزول وتنشيط سمبثاوي متواصل.',
    clinicalAssessment:
      'يتابع الأخصائي العيادي المؤشرات النباتية المرتبطة بالوطاء: اضطراب إيقاع النوم واليقظة، تغيرات الشهية والوزن، والرغبة الجنسية، وأعراض الإجهاد المزمن.',
    therapeuticImplications:
      'تخفف تقنيات الاسترخاء الفسيولوجي، وتنظيم ساعات النوم والضوء، والعلاج المعرفي من فرط تنشيط محور HPA المزمن.',
    associatedDisorders: [
      {
        name: 'التوتر المزمن والاضطرابات النفسجسدية (Stress chronique · Psychosomatique)',
        mechanism: 'فرط تفعيل محور HPA وارتفاع الكورتيزول المستمر مع إرهاق جسدي ومناعي.',
      },
      {
        name: 'الأعراض النباتية في الاكتئاب واضطرابات الأكل (Troubles alimentaires)',
        mechanism: 'اختلال الساعة البيولوجية (Noyau suprachiasmatique) ومراكز الشبع والجوع الوطائية.',
      },
    ],
    neurotransmitters: ['الكورتيكوتروبين (CRH)', 'الأوكسيتوسين (Ocytocine)', 'الأوريكسين (Orexine)', 'الهيستامين'],
    clinicalCaseNote:
      'الأعراض الجسدية للاكتئاب والقلق (الأرق المبكر، تغير الوزن، الخفقان) ترتبط مباشرة بمحور الوطاء-النخامية.',
  },
  {
    id: 'hippocampus',
    arabicName: 'الحُصين والقبو',
    frenchName: 'Hippocampe et Fornix',
    latinName: 'Hippocampus & Fornix',
    systemLabel: 'تثبيت الذاكرة والسياق الزمني',
    frenchSystemLabel: 'Consolidation mnésique & contexte temporel',
    category: 'deep',
    colorHex: '#e3b454',
    accentHex: '#eab308',
    cameraFocus: {
      position: [1.85, 0.25, 1.35],
      target: [0.35, -0.15, -0.05],
    },
    simpleSummary:
      'بنية على شكل فرس البحر تثبّت الذكريات الجديدة وتضع الأحداث في زمانها ومكانها الصحيحين.',
    simpleClinical:
      'يتضرر من التوتر المزمن والكورتيزول؛ وضعفه في الصدمات النفسية يجعل الذكرى المؤلمة تبدو وكأنها تحدث الآن.',
    summary:
      'بنية فرس البحر المسؤولة عن تحويل الذاكرة قصيرة المدى إلى طويلة المدى (Consolidation mnésique) ووضع التجارب في سياقها الزمني الآمن.',
    anatomyAndFunction:
      'قوس مزدوج في عمق الفص الصدغي الإنسي يبدأ أمامياً بتعرجات قدم الحصين (Pes hippocampi) والتلفيف المسنن (Gyrus denté)، ويمتد خلفياً عبر الخمل وقوس القبو (Fornix) وصولاً إلى الأجسام الحلمية.',
    pathwaysAndConnections:
      'يمثل المحور الرئيسي في دائرة بابيز للذاكرة والانفعال (Circuit de Papez): الحصين ← القبو ← الأجسام الحلمية ← النواة الأمامية للمهاد ← القشرة الحزامية ← الحصين.',
    clinicalPsychology:
      'شديد الحساسية لارتفاع الكورتيزول المزمن؛ فضعف ترميزه السياقي يجعل الذكرى الصدمية تسترجع على هيئة ومضات حاضرة (Flashbacks) دون إدراك أنها انتهت في الماضي.',
    clinicalAssessment:
      'يُقيّم سريرياً عبر اختبارات التذكر العرضي المباشر والمؤجل (Mémoire épisodique) مثل اختبار غروبر وبوشكي واختبار تذكر شكل راي، واختبارات التوجه الزمني والمكاني.',
    therapeuticImplications:
      'تستهدف علاجات الصدمة مثل إزالة التحسس وإعادة المعالجة بحركات العين (EMDR) والعلاج بالتعرض السردي مساعدة الحصين على أرشفة الصدمة في سياق زمني آمن.',
    associatedDisorders: [
      {
        name: 'اضطراب ما بعد الصدمة (TSPT · Trouble de stress post-traumatique)',
        mechanism: 'ضمور وظيفي أو بنيوي نسبي في الحصين يعيق أرشفة الصدمة ضمن الماضي.',
      },
      {
        name: 'الاكتئاب المتكرر ومرض ألزهايمر (Dépression récurrente · Alzheimer)',
        mechanism: 'تراجع التلدّن العصبي (Neurogenèse) وعامل BDNF في التلفيف المسنن.',
      },
    ],
    neurotransmitters: ['الأسيتيل كولين (Acétylcholine)', 'الغلوتامات (التقوية طويلة الأمد · LTP)', 'السيروتونين'],
    clinicalCaseNote:
      'ممارسة الرياضة المنتظمة والعلاج النفسي الفعال يرفعان عامل التغذية العصبية BDNF الداعم لتجدد خلايا الحصين.',
  },
  {
    id: 'amygdala',
    arabicName: 'اللوزة الدماغية',
    frenchName: 'Amygdale (Complexe amygdalien)',
    latinName: 'Corpus Amygdaloideum',
    systemLabel: 'الإنذار الانفعالي ومعالجة الخوف',
    frenchSystemLabel: 'Alerte émotionnelle & peur conditionnée',
    category: 'deep',
    colorHex: '#d64550',
    accentHex: '#f43f5e',
    cameraFocus: {
      position: [1.55, -0.1, 1.55],
      target: [0.35, -0.3, 0.3],
    },
    simpleSummary:
      'جرس الإنذار السريع للمشاعر في الدماغ؛ يرصد الخطر ويولّد الخوف والغضب قبل التفكير المنطقي.',
    simpleClinical:
      'فرط نشاطها هو المحرك الأساسي لنوبات الهلع والرهاب واضطرابات القلق والتقلب الانفعالي السريع.',
    summary:
      'مركز الإنذار العاطفي السريع (Système d’alerte émotionnelle)؛ يرصد التهديد قبل الوعي القشري الكامل ويشفّر الشحنة الانفعالية للذكريات.',
    anatomyAndFunction:
      'كتلة نَوَوِيّة لوزية الشكل (Complexe amygdalien) تتموضع أمام قدم الحصين وعند نهاية ذيل النواة المذنبة في الفص الصدغي الإنسي.',
    pathwaysAndConnections:
      'تتلقى مسارين: طريقاً سريعاً مباشراً من المهاد ("الطريق المنخفض" لاستجابة الفزع الفورية)، وطريقاً دقيقاً من القشرة عبر الحزمة الشصية، وترسل أوامرها إلى الوطاء وجذع الدماغ.',
    clinicalPsychology:
      'محور القلق والرهاب واضطرابات التنظيم الانفعالي؛ حيث يغلب فرط استثارتها على الكبح الجبهي النازل، مما يؤدي إلى الاستجابة الفورية للإنذارات الكاذبة.',
    clinicalAssessment:
      'تُلاحظ استثارتها السريرية في فرط اليقظة (Hypervigilance)، وسرعة الفزع، وتقييم الاستجابة الانفعالية لمحفزات الخوف أو الوجوه المهدِّدة.',
    therapeuticImplications:
      'تعمل تقنيات التنفس البطيء والتعرض التدريجي (Exposition) وإعادة البناء المعرفي على خفض استثارة اللوزة وتقوية المسار التثبيطي من القشرة الجبهية الإنسية.',
    associatedDisorders: [
      {
        name: 'اضطرابات القلق والهلع والرهاب (Troubles anxieux & Phobies)',
        mechanism: 'فرط استثارة اللوزة وخفض عتبة الاستجابة للخطر (Conditionnement de la peur).',
      },
      {
        name: 'اضطراب الشخصية الحدية (Trouble de la personnalité borderline)',
        mechanism: 'استجابة وجدانية سريعة ومفرطة تجاه إشارات الهجر والرفض الاجتماعي.',
      },
    ],
    neurotransmitters: ['النورأدرينالين (Noradrénaline)', 'GABA', 'الدوبامين', 'السيروتونين'],
    clinicalCaseNote:
      'في لحظة الذعر الحاد، لا يفيد النقاش المنطقي الطويل لأن اللوزة تثبّط القشرة الأمام-جبهية مؤقتاً؛ الأولوية تكون للتهدئة الفسيولوجية.',
  },
  {
    id: 'basal_ganglia',
    arabicName: 'العقد القاعدية والنواة المتكئة',
    frenchName: 'Noyaux gris centraux (Striatum & NAcc)',
    latinName: 'Nuclei Basales · Striatum',
    systemLabel: 'المكافأة الدوبامينية وتكوين العادات',
    frenchSystemLabel: 'Circuit de la récompense & habitudes',
    category: 'deep',
    colorHex: '#5a98c4',
    accentHex: '#0ea5e9',
    cameraFocus: {
      position: [1.85, 0.45, 1.55],
      target: [0.25, 0.05, 0.2],
    },
    simpleSummary:
      'منظومة الدافعية والمكافأة التي تحبب إلينا الأهداف وتثبّت العادات السلوكية المتكررة.',
    simpleClinical:
      'تفسر النواة المتكئة التعلق القهري في الإدمان وفقدان اللذة في الاكتئاب، بينما ترتبط النواة المذنبة بالطقوس القهرية.',
    summary:
      'منظومة انتقاء السلوك، أتمتة العادات (Automatisation des habitudes)، ودائرة المكافأة الدوبامينية (Circuit de la récompense) التي تحكم الرغبة والدافعية.',
    anatomyAndFunction:
      'تتكون من النواة المذنبة (Noyau caudé) المقوسة فوق المهاد، والبطامة (Putamen) والكرة الشاحبة (Globus pallidus) جانبياً، والنواة المتكئة (Noyau accumbens) بطنياً عند التقاء الرأس المذنب بالبطامة.',
    pathwaysAndConnections:
      'تنتظم في حلقات متوازية من القشرة إلى المخطط فالكرة الشاحبة (Globus pallidus) فالمهاد ثم القشرة، وتتلقى إسقاطات الدوبامين من المنطقة السقيفية البطنية (VTA) نحو النواة المتكئة.',
    clinicalPsychology:
      'تفسّر النواة المتكئة التوق (Craving) والاعتماد في الإدمان، بينما تفسّر الحلقات الجبهية-المذنبة صعوبة إيقاف الأفعال التكرارية في الوسواس القهري.',
    clinicalAssessment:
      'يُقيّم الأخصائي مستوى الدافعية وانعدام التلذذ (Anhédonie)، وسلوكيات البحث القهري عن المكافأة، والطقوس الحركية أو الذهنية المتكررة.',
    therapeuticImplications:
      'يعتمد التفعيل السلوكي (Activation comportementale) في الاكتئاب وإعادة تشكيل العادات والتعرض مع منع الاستجابة (EPR) في الوسواس على إعادة تدريب هذه الحلقات.',
    associatedDisorders: [
      {
        name: 'الإدمان واضطرابات تعاطي المواد (Addictions)',
        mechanism: 'تضخيم الدوبامين في النواة المتكئة يرسّخ التعلّم القهري للمكافأة والتوق.',
      },
      {
        name: 'الوسواس القهري وانعدام التلذذ (TOC & Anhédonie)',
        mechanism: 'خلل بوابة النواة المذنبة أو تراجع التوقع الدوباميني للمكافأة في الاكتئاب.',
      },
    ],
    neurotransmitters: ['الدوبامين (المسار الوسطي الطرفي · Voie mésolimbique)', 'GABA', 'الأسيتيل كولين'],
    clinicalCaseNote:
      'التفريق بين فقدان الرغبة الدوباميني وانعدام القدرة على الاستمتاع يساعد في توجيه خطة التفعيل السلوكي.',
  },
  {
    id: 'midbrain',
    arabicName: 'الدماغ المتوسط (الميزنسيفالون)',
    frenchName: 'Mésencéphale (Cerveau moyen)',
    latinName: 'Mesencephalon',
    systemLabel: 'السويقتان المخيتان · الأكيمات الأربع · VTA وPAG',
    frenchSystemLabel: 'Pédoncules cérébraux · Colliculi · Substance noire & VTA',
    category: 'deep',
    colorHex: '#e5d0b8',
    accentHex: '#14b8a6',
    cameraFocus: {
      position: [1.55, 0.10, 1.45],
      target: [0, -0.15, -0.18],
    },
    simpleSummary:
      'الجزء العلوي من جذع الدماغ؛ يربط المخ بالجسر، ويضم مراكز الدوبامين الأساسية للمكافأة والحركة، وردود الفعل البصرية والسمعية السريعة.',
    simpleClinical:
      'يحتوي على المنطقة السقيفية البطنية (VTA) المسؤولة عن الدافعية والمكافأة، والمادة السوداء، والمادة الرمادية حول المسال (PAG) المرتبطة بالألم واستجابة التجمّد الصدمي.',
    summary:
      'أعلى أقسام جذع الدماغ (Mésencéphale)؛ يشكّل الجسر بين الدماغ البيني والجسر، ويحتضن أهم منابع الدوبامين (VTA والمادة السوداء) ودوائر الدفاع الغريزي (PAG).',
    anatomyAndFunction:
      'يتكون أمامياً من السويقتين المخيتين (Pédoncules cérébraux) اللتين تنقلان الألياف الحركية النازلة والحفرة بين السويقتين حيث يخرج العصب المحرك للعين (CN III)، وخلفياً من الصفيحة السقفية ذات الأكيمات الأربع (Colliculi supérieurs et inférieurs) المسؤولة عن المنعكسات البصرية والسمعية.',
    pathwaysAndConnections:
      'يضم المسارات الدوبامينية الكبرى الصاعدة من المنطقة السقيفية البطنية (Aire tegmentale ventrale · VTA) نحو النواة المتكئة والقشرة الجبهية، ومن المادة السوداء (Substance noire) نحو الجسم المخطط، إضافةً إلى مسار المادة الرمادية حول المسال (PAG).',
    clinicalPsychology:
      'يمثّل نواة فهم الدافعية، والإدمان، والفصام (الفرضية الدوبامينية)، وتعديل الألم النفسي، والاستجابات الدفاعية اللاإرادية السريعة عند الخطر الشديد.',
    clinicalAssessment:
      'تُقيّم وظائفه سريرياً عبر ملاحظة الأعراض خارج الهرمية (مثل البطء الحركي والارتعاش كآثار جانبية لمضادات الذهان)، وحركات العين، ودرجة الدافعية وانعدام التلذذ.',
    therapeuticImplications:
      'يفسّر فهم الدماغ المتوسط ضرورة الموازنة الدوائية بين تهدئة الذهان وتجنّب حصر الدوبامين السوداوي، ويدعم استخدام تقنيات خفض التهديد الحسي في الصدمات النفسية.',
    associatedDisorders: [
      {
        name: 'الفصام والإدمان (Schizophrénie & Addictions · Voie VTA)',
        mechanism: 'فرط نشاط الدوبامين الوسطي الطرفي الصاعد من VTA يرفع البروز التحفيزي للهلوسات أو للمواد الإدمانية.',
      },
      {
        name: 'داء باركنسون والأعراض خارج الهرمية (Parkinson & Effets extrapyramidaux)',
        mechanism: 'تنكس المادة السوداء أو حجب مستقبلات D2 فيها يسبب جموداً حركياً واكتئاباً عضوياً مرافقاً.',
      },
      {
        name: 'استجابة التجمّد والألم الصدمي (Figement · PAG)',
        mechanism: 'تنشّط المادة الرمادية حول المسال (Substance grise périaqueducale) في حالات التهديد الساحق لتثبيط الألم والحركة.',
      },
    ],
    neurotransmitters: ['الدوبامين (VTA · المادة السوداء)', 'السيروتونين (تعديل الألم)', 'الغلوتامات', 'GABA'],
    clinicalCaseNote:
      'ظهور تبلّد حركي أو تململ (Akathisia) لدى مريض ذهاني قد يكون أثراً جانبياً على الدماغ المتوسط وليس أعراضاً سلبية أو قلقاً نفسياً.',
  },
  {
    id: 'pons',
    arabicName: 'الجسر (قنطرة فارول)',
    frenchName: 'Pont de Varole (Protubérance annulaire)',
    latinName: 'Pons',
    systemLabel: 'الألياف المستعرضة · الموضع الأزرق · العصب الخامس',
    frenchSystemLabel: 'Fibres pontiques · Locus coeruleus · Nerf trijumeau (V)',
    category: 'deep',
    colorHex: '#ecdbc7',
    accentHex: '#10b981',
    cameraFocus: {
      position: [1.60, -0.35, 1.55],
      target: [0, -0.46, -0.14],
    },
    simpleSummary:
      'الجزء الأوسط البارز من جذع الدماغ؛ ينسّق الإشارات بين المخ والمخيخ، ويضم المركز الرئيسي للنورأدرينالين وتنظيم النوم واليقظة.',
    simpleClinical:
      'موطن الموضع الأزرق (Locus coeruleus)؛ فالتنشيط المفاجئ فيه يطلق نوبات الهلع، وفرط نشاطه الدائم يفسر الأرق وفرط اليقظة في الصدمات.',
    summary:
      'القسم الأوسط البارز من جذع الدماغ (Pont de Varole)؛ يعمل كجسر اتصالي نحو المخيخ، ويحتضن الموضع الأزرق المنظّم لليقظة والاستجابة للهلع ونوم حركة العين السريعة (REM).',
    anatomyAndFunction:
      'يبرز أمامياً بألياف مستعرضة يتوسطها التلم القاعدي (Sillon basilaire)، ويتمدد خلفياً وجانبياً عبر السويقتين المخيخيتين الوسطيين (Pédoncules cérébelleux moyens). يخرج من جانبيه جذر العصب ثلاثي التوائم (CN V)، ومن الموصل الجسري-البصلي الأعصاب القحفية VI وVII وVIII.',
    pathwaysAndConnections:
      'ينشر الموضع الأزرق (Locus coeruleus) محاور نورأدرينالينية إلى كامل القشرة المخية، واللوزة الدماغية، والحصين، والمخيخ لضبط الانتباه والاستثارة الذاتية.',
    clinicalPsychology:
      'محور فهم اضطراب الهلع، وفرط اليقظة الصدمي (Hypervigilance)، واضطرابات النوم والأحلام المزعجة (الكوابيس المتكررة في PTSD) المرتبطة بنوم الـ REM.',
    clinicalAssessment:
      'يستدل على نشاط الجسر والموضع الأزرق عبر فحص أنماط النوم (الأرق، الكوابيس، استيقاظ الفزع)، وتواتر نوبات الخفقان والتعرّق والارتجاف.',
    therapeuticImplications:
      'تُعد تمارين تنظيم التنفس وإرخاء العضلات والتدخلات الدوائية أو النفسية للقلق والنوم وسائل فعالة لتهدئة التفريغ النورأدريناليني المفرط في الموضع الأزرق.',
    associatedDisorders: [
      {
        name: 'نوبات الهلع واضطراب الهلع (Attaques de panique)',
        mechanism: 'تفريغ نورأدريناليني حاد من الموضع الأزرق يثير عاصفة سمبثاوية (خفقان، ضيق نفس، دوار، خوف الموت).',
      },
      {
        name: 'فرط اليقظة والكوابيس الصدمية (Hyperéveil · TSPT)',
        mechanism: 'اختلال التهدئة النورأدرينالينية في الجسر يعيق كبت الذاكرة الانفعالية أثناء نوم REM.',
      },
    ],
    neurotransmitters: ['النورأدرينالين (الموضع الأزرق · Locus coeruleus)', 'الأسيتيل كولين (تنظيم REM)', 'الغلوتامات'],
    clinicalCaseNote:
      'قد تسبق الكوابيس والاستيقاظ المفاجئ بأعراض جسدية الأعراض المعرفية للقلق، ما يعكس استثارة الموضع الأزرق الجسري.',
  },
  {
    id: 'medulla',
    arabicName: 'البصلة السيسائية (النخاع المستطيل)',
    frenchName: 'Bulbe rachidien (Moelle allongée)',
    latinName: 'Medulla Oblongata',
    systemLabel: 'الأهرامات والزيتونة · العصب المبهم · المراكز الحيوية',
    frenchSystemLabel: 'Pyramides · Olives · Complexe vagal · Centres vitaux',
    category: 'deep',
    colorHex: '#e1cfb9',
    accentHex: '#22c55e',
    cameraFocus: {
      position: [1.55, -0.78, 1.55],
      target: [0, -0.82, -0.22],
    },
    simpleSummary:
      'القاعدة السفلى لجذع الدماغ المتصلة بالحبل الشوكي؛ تتحكم آلياً في التنفس ونبض القلب وضغط الدم وتوازن الجهاز الذاتي.',
    simpleClinical:
      'تضم نوى العصب المبهم (الأساس في النظرية متعددة المبهم)، وتفسّر تهدئة التنفس للقلق، وكذلك الإغماء أو التجمّد عند الصدمة الشديدة.',
    summary:
      'القسم السفلي الحيوي من جذع الدماغ (Bulbe rachidien)؛ يربط الدماغ بالنخاع الشوكي، ويدير المراكز القلبية-التنفسية ونوى العصب المبهم ونوى الرفاء السيروتونينية السفلية.',
    anatomyAndFunction:
      'عمود دماغي مخروطي يضم أمامياً الهرمين البصليين (Pyramides bulbaires) حيث تتصالب الألياف الحركية النازلة، وجانبياً الجسمين الزيتونيين (Olives bulbaires)، مع مخارج الأعصاب القحفية السفلية (CN IX وX المبهم وXII تحت اللسان).',
    pathwaysAndConnections:
      'تحتوي على النواة المبهمية الظهرية (Noyau dorsal du vague) والنواة الغامضة (Noyau ambigu) المتصلتين بالقلب والرئتين والأحشاء عبر العصب المبهم، إضافةً إلى نوى الرفاء الخلفية المرسلة للسيروتونين.',
    clinicalPsychology:
      'أساس علم النفس الفسيولوجي والوقاية الجسدية من التوتر؛ إذ تشرح كيفية تأثير التنفس البطيء وتنوع معدل ضربات القلب (VFC / HRV) في استعادة الإحساس بالأمان النفسي (Théorie polyvagale).',
    clinicalAssessment:
      'تُلاحظ استجاباتها سريرياً من خلال الأعراض الذاتية (ضيق النفس، تسارع النبض، الغثيان العصبي، الدوار أو الإغماء الوعائي المبهمي أثناء الرهاب الشديد).',
    therapeuticImplications:
      'تستهدف تقنيات التماسك القلبي (Cohérence cardiaque)، والزفير البطيء المطوّل، وتحفيز الأمان الاجتماعي مسار العصب المبهم البطني لتخفيف القلق والصدمة.',
    associatedDisorders: [
      {
        name: 'استجابة التجمّد والإغماء المبهمي (Figement & Syncope vasovagale)',
        mechanism: 'تنشيط مفرط للمسار المبهمي الظهري البصلي يسبب هبوطاً مفاجئاً في النبض وانفصالاً جسدياً دفاعياً.',
      },
      {
        name: 'الأعراض الجسدية للقلق واضطراب الرهاب الدموي',
        mechanism: 'تأرجح سريع بين التنشيط السمبثاوي والتثبيط المبهمي في المراكز القلبية-التنفسية البصلية.',
      },
    ],
    neurotransmitters: ['الأسيتيل كولين (المسار المبهمي)', 'السيروتونين (نوى الرفاء السفلية)', 'GABA', 'الغلوتامات'],
    clinicalCaseNote:
      'إطالة الزفير مقارنة بالشهيق (مثلاً 4 ثوانٍ شهيق / 6 ثوانٍ زفير) تنشّط مباشرة التهدئة المبهمية النابعة من البصلة السيسائية.',
  },
];

export const BRAIN_REGION_MAP: Record<string, BrainRegionInfo> = Object.fromEntries(
  BRAIN_REGIONS.map((region) => [region.id, region]),
);
