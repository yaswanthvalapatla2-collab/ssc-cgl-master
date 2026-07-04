import type { AchievementDef, Formula, Habit, Subject, VocabWord } from "./types";

/* =====================================================================
   SSC CGL MASTER — central data file.
   Syllabus follows the official SSC CGL Tier-I + Tier-II pattern.
   Edit this file to tune topics, hours, seed vocabulary and formulas.
===================================================================== */

const t = (id: string, name: string, estHours: number, subtopics: string[]) => ({
  id,
  name,
  estHours,
  subtopics,
});

export const SYLLABUS: Subject[] = [
  {
    id: "quant",
    name: "Quantitative Aptitude",
    short: "Quant",
    color: "#FFB454",
    units: [
      {
        id: "q-arith",
        name: "Arithmetic",
        topics: [
          t("q1", "Number System", 10, ["Classification", "Divisibility rules", "Remainders", "Unit digit", "LCM & HCF"]),
          t("q2", "Simplification & Surds", 8, ["BODMAS", "Fractions", "Surds & indices", "Approximation"]),
          t("q3", "Percentage", 9, ["Basic conversions", "Successive change", "Population & price problems"]),
          t("q4", "Ratio & Proportion", 8, ["Basic ratios", "Proportion", "Partnership", "Mixture basics"]),
          t("q5", "Average", 6, ["Weighted average", "Average of series", "Replacement problems"]),
          t("q6", "Profit, Loss & Discount", 10, ["CP/SP/MP", "Successive discount", "Dishonest dealer", "Partnership profit"]),
          t("q7", "Simple & Compound Interest", 9, ["SI basics", "CI basics", "Difference SI–CI", "Installments"]),
          t("q8", "Time & Work", 10, ["Efficiency", "Pipes & cisterns", "Work & wages", "Alternate days"]),
          t("q9", "Time, Speed & Distance", 10, ["Relative speed", "Trains", "Boats & streams", "Races"]),
          t("q10", "Mixture & Alligation", 7, ["Alligation rule", "Replacement", "Mean price"]),
        ],
      },
      {
        id: "q-adv",
        name: "Advanced Maths",
        topics: [
          t("q11", "Algebra", 14, ["Identities", "Polynomials", "Linear equations", "Quadratic equations", "Max–min"]),
          t("q12", "Geometry", 16, ["Lines & angles", "Triangles & congruence", "Circles", "Quadrilaterals", "Centres of triangle"]),
          t("q13", "Mensuration 2D", 9, ["Triangle & quadrilateral areas", "Circle, sector, segment", "Polygon"]),
          t("q14", "Mensuration 3D", 9, ["Cube & cuboid", "Cylinder & cone", "Sphere & hemisphere", "Prism & pyramid", "Frustum"]),
          t("q15", "Trigonometry", 12, ["Ratios & identities", "Values & ranges", "Height & distance"]),
          t("q16", "Coordinate Geometry", 6, ["Distance & section formula", "Line equations", "Slope"]),
        ],
      },
      {
        id: "q-di",
        name: "Data Interpretation",
        topics: [
          t("q17", "Data Interpretation", 8, ["Tables", "Bar & line graphs", "Pie charts", "Mixed DI"]),
          t("q18", "Statistics & Probability", 6, ["Mean, median, mode", "Standard deviation", "Basic probability"]),
        ],
      },
    ],
  },
  {
    id: "reasoning",
    name: "Reasoning",
    short: "Reasoning",
    color: "#8B8CF6",
    units: [
      {
        id: "r-verbal",
        name: "Verbal Reasoning",
        topics: [
          t("r1", "Analogy", 5, ["Word analogy", "Number analogy", "Letter analogy"]),
          t("r2", "Classification", 4, ["Odd one out — words, numbers, letters"]),
          t("r3", "Series", 7, ["Number series", "Alphabet series", "Mixed series"]),
          t("r4", "Coding–Decoding", 7, ["Letter shifting", "Substitution", "Conditional coding"]),
          t("r5", "Blood Relations", 5, ["Direct relations", "Coded relations", "Family tree"]),
          t("r6", "Direction & Distance", 5, ["Turns & displacement", "Shadow problems"]),
          t("r7", "Order & Ranking", 4, ["Position from ends", "Comparison puzzles"]),
          t("r8", "Syllogism", 6, ["Venn method", "Possibility cases"]),
          t("r9", "Statement & Conclusions", 5, ["Assumptions", "Inferences", "Course of action"]),
          t("r10", "Mathematical Operations", 4, ["Symbol substitution", "Balancing equations"]),
        ],
      },
      {
        id: "r-nonverbal",
        name: "Non-Verbal Reasoning",
        topics: [
          t("r11", "Mirror & Water Images", 4, ["Letters & numbers", "Figures"]),
          t("r12", "Paper Folding & Cutting", 4, ["Folding patterns", "Punched holes"]),
          t("r13", "Embedded & Completion of Figures", 4, ["Hidden figures", "Pattern completion"]),
          t("r14", "Figure Series & Analogy", 5, ["Rotation", "Element change"]),
          t("r15", "Dice & Cubes", 5, ["Standard dice", "Cube painting & cutting"]),
          t("r16", "Counting Figures", 4, ["Triangles", "Squares", "Straight lines"]),
          t("r17", "Venn Diagrams", 4, ["Logical Venn", "Region counting"]),
          t("r18", "Matrix & Word Formation", 4, ["Letter matrix", "Word arrangement"]),
        ],
      },
    ],
  },
  {
    id: "english",
    name: "English Language",
    short: "English",
    color: "#4ADE80",
    units: [
      {
        id: "e-grammar",
        name: "Grammar",
        topics: [
          t("e1", "Parts of Speech", 8, ["Noun & pronoun rules", "Adjective & adverb", "Conjunctions & prepositions"]),
          t("e2", "Tenses", 7, ["Time & tense", "Sequence of tenses"]),
          t("e3", "Subject–Verb Agreement", 5, ["Core rules", "Tricky subjects"]),
          t("e4", "Voice (Active–Passive)", 5, ["All tense conversions", "Imperatives"]),
          t("e5", "Narration (Direct–Indirect)", 6, ["Statements", "Questions", "Commands & exclamations"]),
          t("e6", "Error Spotting", 8, ["Common error patterns", "Practice sets"]),
          t("e7", "Sentence Improvement", 6, ["Grammar-based", "Usage-based"]),
          t("e8", "Fill in the Blanks", 5, ["Grammar fills", "Vocab fills"]),
        ],
      },
      {
        id: "e-vocab",
        name: "Vocabulary",
        topics: [
          t("e9", "Synonyms & Antonyms", 8, ["High-frequency words", "PYQ words"]),
          t("e10", "Idioms & Phrases", 7, ["Common idioms", "PYQ idioms"]),
          t("e11", "One Word Substitution", 6, ["Categories", "PYQ list"]),
          t("e12", "Spelling & Homophones", 4, ["Commonly misspelt words", "Confusable pairs"]),
        ],
      },
      {
        id: "e-comp",
        name: "Comprehension & Composition",
        topics: [
          t("e13", "Reading Comprehension", 8, ["Skimming & scanning", "Inference questions", "Tone & theme"]),
          t("e14", "Cloze Test", 5, ["Context clues", "Connector logic"]),
          t("e15", "Para Jumbles", 5, ["Opening line", "Link words", "Chronology"]),
        ],
      },
    ],
  },
  {
    id: "ga",
    name: "General Awareness",
    short: "GA",
    color: "#F87171",
    units: [
      {
        id: "g-hist",
        name: "History & Culture",
        topics: [
          t("g1", "Ancient History", 8, ["Indus Valley", "Vedic age", "Mauryas & Guptas", "Buddhism & Jainism"]),
          t("g2", "Medieval History", 7, ["Delhi Sultanate", "Mughals", "Bhakti & Sufi movements"]),
          t("g3", "Modern History", 10, ["Company rule", "1857 revolt", "National movement", "Gandhian era"]),
          t("g4", "Art & Culture", 5, ["Dances & music", "Festivals", "Monuments & UNESCO sites"]),
        ],
      },
      {
        id: "g-polgeo",
        name: "Polity & Geography",
        topics: [
          t("g5", "Indian Polity", 10, ["Constitution & preamble", "Fundamental rights & duties", "Parliament & judiciary", "Amendments & schedules"]),
          t("g6", "Indian Geography", 8, ["Physiography", "Rivers & soils", "Climate & monsoon", "Agriculture & minerals"]),
          t("g7", "World Geography", 5, ["Continents & oceans", "Important lines & straits", "World climate zones"]),
        ],
      },
      {
        id: "g-scieco",
        name: "Science & Economy",
        topics: [
          t("g8", "Physics", 7, ["Mechanics basics", "Light & sound", "Electricity", "Units & discoveries"]),
          t("g9", "Chemistry", 6, ["Everyday chemistry", "Acids, bases & salts", "Metals & non-metals"]),
          t("g10", "Biology", 8, ["Human body systems", "Diseases & nutrition", "Plant biology"]),
          t("g11", "Indian Economy", 7, ["Basics & sectors", "Banking & RBI", "Budget & taxation", "Five-year plans & NITI"]),
        ],
      },
      {
        id: "g-misc",
        name: "Static GK & Current Affairs",
        topics: [
          t("g12", "Static GK", 6, ["Books & authors", "Awards & honours", "Sports", "Days & themes", "First in India"]),
          t("g13", "Current Affairs (rolling)", 12, ["National", "International", "Schemes", "Appointments", "Sports & summits"]),
        ],
      },
    ],
  },
  {
    id: "computer",
    name: "Computer Knowledge",
    short: "Computer",
    color: "#38BDF8",
    units: [
      {
        id: "c-basics",
        name: "Fundamentals",
        topics: [
          t("c1", "Computer Basics", 4, ["Generations", "Hardware & memory", "Input–output devices"]),
          t("c2", "Software & OS", 4, ["System vs application software", "Windows basics", "File management"]),
          t("c3", "MS Office", 5, ["Word", "Excel shortcuts & functions", "PowerPoint"]),
          t("c4", "Internet & Networking", 4, ["Protocols", "Email", "Web browsers", "Network types"]),
          t("c5", "Cyber Security", 3, ["Viruses & malware", "Safe practices", "Important terms"]),
        ],
      },
    ],
  },
];

export const SUBJECT_IDS = SYLLABUS.map((s) => s.id);

export const subjectById = (id: string): Subject =>
  SYLLABUS.find((s) => s.id === id) ?? SYLLABUS[0];

export const allTopicsFlat = () =>
  SYLLABUS.flatMap((s) =>
    s.units.flatMap((u) =>
      u.topics.map((tp) => ({
        subject: s.id,
        subjectName: s.name,
        subjectColor: s.color,
        unitName: u.name,
        ...tp,
      }))
    )
  );

export const TOTAL_SYLLABUS_HOURS = allTopicsFlat().reduce((a, b) => a + b.estHours, 0);

/* ---------------------------------------------------------------------
   Daily motivation — quote of the day is picked by day-of-year.
--------------------------------------------------------------------- */
export const QUOTES: { text: string; by: string }[] = [
  { text: "Success is the sum of small efforts, repeated day in and day out.", by: "Robert Collier" },
  { text: "The secret of getting ahead is getting started.", by: "Mark Twain" },
  { text: "Discipline is choosing between what you want now and what you want most.", by: "Abraham Lincoln" },
  { text: "It always seems impossible until it is done.", by: "Nelson Mandela" },
  { text: "Arise, awake, and stop not till the goal is reached.", by: "Swami Vivekananda" },
  { text: "Don't watch the clock; do what it does. Keep going.", by: "Sam Levenson" },
  { text: "A river cuts through rock not because of its power, but its persistence.", by: "James Watkins" },
  { text: "Dreams don't work unless you do.", by: "John C. Maxwell" },
  { text: "The expert in anything was once a beginner.", by: "Helen Hayes" },
  { text: "You don't have to be great to start, but you have to start to be great.", by: "Zig Ziglar" },
  { text: "Hard work beats talent when talent doesn't work hard.", by: "Tim Notke" },
  { text: "Little by little, one travels far.", by: "J. R. R. Tolkien" },
  { text: "The pain of discipline weighs ounces; the pain of regret weighs tonnes.", by: "Jim Rohn" },
  { text: "Focus on progress, not perfection.", by: "Bill Walsh" },
  { text: "Your future is created by what you do today, not tomorrow.", by: "Robert Kiyosaki" },
  { text: "Winners are not people who never fail, but people who never quit.", by: "Edwin Louis Cole" },
  { text: "Study while others are sleeping; work while others are loafing.", by: "William A. Ward" },
  { text: "One day, or day one. You decide.", by: "Paulo Coelho" },
  { text: "Motivation gets you going; habit keeps you growing.", by: "John C. Maxwell" },
  { text: "The best way to predict your future is to create it.", by: "Peter Drucker" },
  { text: "Excellence is not an act, but a habit.", by: "Will Durant" },
  { text: "If you get tired, learn to rest, not to quit.", by: "Banksy" },
  { text: "Great things are done by a series of small things brought together.", by: "Vincent van Gogh" },
  { text: "Push yourself, because no one else is going to do it for you.", by: "Unknown" },
  { text: "The harder you work for something, the greater you'll feel when you achieve it.", by: "Unknown" },
  { text: "Doubt kills more dreams than failure ever will.", by: "Suzy Kassem" },
  { text: "Every champion was once a contender who refused to give up.", by: "Rocky Balboa" },
  { text: "First they will ask why you're doing it. Later they will ask how you did it.", by: "Unknown" },
  { text: "Strength does not come from winning. Your struggles develop your strengths.", by: "Arnold Schwarzenegger" },
  { text: "A year from now you may wish you had started today.", by: "Karen Lamb" },
  { text: "Do something today that your future self will thank you for.", by: "Sean Patrick Flanery" },
  { text: "Small daily improvements are the key to staggering long-term results.", by: "Robin Sharma" },
  { text: "The only place where success comes before work is in the dictionary.", by: "Vidal Sassoon" },
  { text: "Consistency is what transforms average into excellence.", by: "Tony Robbins" },
  { text: "You may delay, but time will not.", by: "Benjamin Franklin" },
  { text: "Fall seven times, stand up eight.", by: "Japanese proverb" },
  { text: "Believe you can and you're halfway there.", by: "Theodore Roosevelt" },
];

/* ---------------------------------------------------------------------
   Habits (defaults). Water is a count habit (glasses).
--------------------------------------------------------------------- */
export const DEFAULT_HABITS: Habit[] = [
  { id: "wake", name: "Wake up on time", icon: "🌅", kind: "check" },
  { id: "exercise", name: "Exercise", icon: "🏃", kind: "check" },
  { id: "meditation", name: "Meditation", icon: "🧘", kind: "check" },
  { id: "study", name: "Study session", icon: "📚", kind: "check" },
  { id: "revision", name: "Revision", icon: "🔁", kind: "check" },
  { id: "newspaper", name: "Read newspaper", icon: "📰", kind: "check" },
  { id: "vocab", name: "Vocabulary", icon: "🔤", kind: "check" },
  { id: "ca", name: "Current affairs", icon: "🌏", kind: "check" },
  { id: "sleep", name: "Sleep by 11 PM", icon: "😴", kind: "check" },
  { id: "water", name: "Water intake", icon: "💧", kind: "count", target: 8 },
];

/* ---------------------------------------------------------------------
   Achievements
--------------------------------------------------------------------- */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "streak7", title: "One Week Warrior", desc: "7-day study streak", icon: "🔥" },
  { id: "streak15", title: "Fortnight Fighter", desc: "15-day study streak", icon: "🔥" },
  { id: "streak30", title: "Monthly Machine", desc: "30-day study streak", icon: "🔥" },
  { id: "streak50", title: "Fifty & Fierce", desc: "50-day study streak", icon: "🔥" },
  { id: "streak100", title: "Century of Focus", desc: "100-day study streak", icon: "🏆" },
  { id: "streak180", title: "Half-Year Hero", desc: "180-day study streak", icon: "🏆" },
  { id: "streak365", title: "The Full Journey", desc: "365-day study streak", icon: "👑" },
  { id: "h100", title: "First 100", desc: "100 total study hours", icon: "⏱️" },
  { id: "h250", title: "Grinding 250", desc: "250 total study hours", icon: "⏱️" },
  { id: "h500", title: "Relentless 500", desc: "500 total study hours", icon: "⚡" },
  { id: "h1000", title: "The 1000 Club", desc: "1000 total study hours", icon: "💎" },
  { id: "sub-quant", title: "Quant Conqueror", desc: "Complete Quantitative Aptitude", icon: "📐" },
  { id: "sub-english", title: "English Expert", desc: "Complete English Language", icon: "✒️" },
  { id: "sub-reasoning", title: "Reasoning Ruler", desc: "Complete Reasoning", icon: "🧩" },
  { id: "sub-ga", title: "GK Guru", desc: "Complete General Awareness", icon: "🌏" },
  { id: "sub-computer", title: "Tech Titan", desc: "Complete Computer Knowledge", icon: "💻" },
  { id: "perfect-mock", title: "Perfect Mock", desc: "Score 95%+ in a mock test", icon: "🎯" },
  { id: "top-accuracy", title: "Sniper Accuracy", desc: "90%+ accuracy in a mock test", icon: "🎯" },
];

/* ---------------------------------------------------------------------
   Vocabulary seed — SSC high-frequency words. 5 are served per day.
--------------------------------------------------------------------- */
const w = (
  word: string,
  meaning: string,
  example: string,
  synonyms: string[],
  antonyms: string[]
): VocabWord => ({
  id: `w-${word.toLowerCase()}`,
  word,
  meaning,
  example,
  synonyms,
  antonyms,
  learned: false,
  stage: 0,
});

export const VOCAB_SEED: VocabWord[] = [
  w("Abate", "To become less intense or widespread", "The storm finally abated by evening.", ["Subside", "Diminish"], ["Intensify", "Escalate"]),
  w("Candid", "Truthful and straightforward", "She gave a candid opinion about the plan.", ["Frank", "Honest"], ["Evasive", "Deceptive"]),
  w("Debacle", "A sudden and complete failure", "The product launch turned into a debacle.", ["Fiasco", "Collapse"], ["Success", "Triumph"]),
  w("Eloquent", "Fluent and persuasive in speaking", "His eloquent speech moved the audience.", ["Articulate", "Expressive"], ["Inarticulate", "Dull"]),
  w("Frugal", "Careful about spending money", "A frugal lifestyle helped him save for the exam years.", ["Thrifty", "Economical"], ["Extravagant", "Wasteful"]),
  w("Gregarious", "Fond of company; sociable", "Gregarious students form study groups easily.", ["Sociable", "Outgoing"], ["Reclusive", "Introverted"]),
  w("Hamper", "To hinder or obstruct", "Poor sleep can hamper your memory.", ["Impede", "Obstruct"], ["Assist", "Facilitate"]),
  w("Immaculate", "Perfectly clean or without fault", "Keep an immaculate error notebook.", ["Spotless", "Flawless"], ["Dirty", "Flawed"]),
  w("Jubilant", "Feeling great happiness", "He was jubilant after clearing the cutoff.", ["Elated", "Overjoyed"], ["Dejected", "Gloomy"]),
  w("Keen", "Eager or highly developed", "She has a keen interest in polity.", ["Eager", "Sharp"], ["Indifferent", "Dull"]),
  w("Lucid", "Clear and easy to understand", "His notes are short and lucid.", ["Clear", "Coherent"], ["Confusing", "Vague"]),
  w("Meticulous", "Very careful and precise", "Be meticulous while marking OMR sheets.", ["Thorough", "Careful"], ["Careless", "Sloppy"]),
  w("Novice", "A beginner", "Even a novice can master reasoning with practice.", ["Beginner", "Amateur"], ["Expert", "Veteran"]),
  w("Obsolete", "No longer in use", "Some computer terms become obsolete quickly.", ["Outdated", "Archaic"], ["Modern", "Current"]),
  w("Pragmatic", "Dealing with things practically", "Take a pragmatic approach to revision.", ["Practical", "Realistic"], ["Idealistic", "Impractical"]),
  w("Quell", "To suppress or put an end to", "Deep breathing helps quell exam anxiety.", ["Suppress", "Subdue"], ["Provoke", "Incite"]),
  w("Resilient", "Able to recover quickly", "Resilient aspirants bounce back after a bad mock.", ["Tough", "Hardy"], ["Fragile", "Weak"]),
  w("Scrutinize", "To examine closely", "Scrutinize every wrong answer after a test.", ["Inspect", "Examine"], ["Ignore", "Overlook"]),
  w("Tenacious", "Holding firmly to something", "Tenacious effort wins long exams.", ["Persistent", "Determined"], ["Yielding", "Irresolute"]),
  w("Ubiquitous", "Present everywhere", "Smartphones are ubiquitous distractions.", ["Omnipresent", "Pervasive"], ["Rare", "Scarce"]),
  w("Vigilant", "Keeping careful watch", "Stay vigilant about negative marking.", ["Alert", "Watchful"], ["Careless", "Inattentive"]),
  w("Wary", "Cautious about possible danger", "Be wary of guesswork in Tier-II.", ["Cautious", "Careful"], ["Reckless", "Rash"]),
  w("Zenith", "The highest point", "Consistency takes your score to its zenith.", ["Peak", "Summit"], ["Nadir", "Bottom"]),
  w("Alleviate", "To make suffering less severe", "Breaks alleviate mental fatigue.", ["Ease", "Relieve"], ["Aggravate", "Worsen"]),
  w("Benevolent", "Kind and generous", "A benevolent mentor guides without expecting returns.", ["Kind", "Charitable"], ["Malevolent", "Cruel"]),
  w("Coerce", "To force someone to act", "No one can coerce you into consistency; it is a choice.", ["Compel", "Pressure"], ["Persuade", "Allow"]),
  w("Diligent", "Showing steady effort and care", "Diligent revision beats last-minute cramming.", ["Industrious", "Hardworking"], ["Lazy", "Negligent"]),
  w("Ephemeral", "Lasting a very short time", "Motivation is ephemeral; discipline endures.", ["Transient", "Fleeting"], ["Permanent", "Enduring"]),
  w("Feasible", "Possible to do easily", "Six hours of daily study is feasible with a plan.", ["Possible", "Viable"], ["Impossible", "Impractical"]),
  w("Gullible", "Easily deceived", "Gullible aspirants fall for shortcut scams.", ["Naive", "Credulous"], ["Sceptical", "Shrewd"]),
  w("Hostile", "Unfriendly or antagonistic", "Do not let a hostile environment break your routine.", ["Antagonistic", "Unfriendly"], ["Friendly", "Cordial"]),
  w("Impeccable", "Faultless", "Aim for impeccable accuracy in English.", ["Flawless", "Perfect"], ["Defective", "Faulty"]),
  w("Judicious", "Having good judgement", "Be judicious while choosing which questions to attempt.", ["Wise", "Prudent"], ["Foolish", "Imprudent"]),
  w("Lament", "To express sorrow", "Don't lament a bad score; analyse it.", ["Mourn", "Grieve"], ["Celebrate", "Rejoice"]),
  w("Mitigate", "To make less severe", "Mock analysis mitigates repeat mistakes.", ["Lessen", "Reduce"], ["Aggravate", "Intensify"]),
  w("Nonchalant", "Casually calm and relaxed", "Stay nonchalant under exam pressure.", ["Unconcerned", "Calm"], ["Anxious", "Agitated"]),
  w("Opulent", "Wealthy and luxurious", "The palace hall looked opulent.", ["Lavish", "Luxurious"], ["Austere", "Modest"]),
  w("Prudent", "Acting with care and thought", "A prudent aspirant tracks time per question.", ["Careful", "Sensible"], ["Careless", "Rash"]),
  w("Reticent", "Not revealing one's thoughts readily", "He was reticent about his mock scores.", ["Reserved", "Quiet"], ["Talkative", "Candid"]),
  w("Sagacious", "Having keen judgement", "A sagacious plan divides the syllabus by weightage.", ["Wise", "Shrewd"], ["Foolish", "Ignorant"]),
  w("Tedious", "Too long and boring", "Break tedious chapters into 25-minute sprints.", ["Monotonous", "Dull"], ["Exciting", "Interesting"]),
  w("Vindicate", "To clear from blame; justify", "Results will vindicate your daily grind.", ["Justify", "Absolve"], ["Blame", "Convict"]),
  w("Adamant", "Refusing to change one's mind", "Stay adamant about your daily target.", ["Unyielding", "Resolute"], ["Flexible", "Yielding"]),
  w("Brittle", "Hard but easily broken", "Cramming builds brittle knowledge.", ["Fragile", "Breakable"], ["Sturdy", "Durable"]),
  w("Concur", "To agree", "Toppers concur that PYQs matter most.", ["Agree", "Assent"], ["Disagree", "Dissent"]),
  w("Deter", "To discourage from acting", "Negative marking deters blind guessing.", ["Discourage", "Prevent"], ["Encourage", "Promote"]),
  w("Exemplary", "Serving as a model", "Maintain exemplary attendance in your own study room.", ["Model", "Ideal"], ["Deplorable", "Unworthy"]),
  w("Fickle", "Changing frequently", "Fickle schedules kill momentum.", ["Changeable", "Erratic"], ["Constant", "Stable"]),
  w("Hiatus", "A pause or gap", "Even a two-day hiatus can dent a habit.", ["Break", "Gap"], ["Continuation", "Continuity"]),
  w("Insinuate", "To suggest indirectly", "The article insinuated a change in exam pattern.", ["Imply", "Hint"], ["Declare", "State"]),
];

/* ---------------------------------------------------------------------
   Formula book seed — searchable, bookmarkable.
--------------------------------------------------------------------- */
const f = (id: string, subject: Formula["subject"], chapter: string, title: string, body: string): Formula => ({
  id,
  subject,
  chapter,
  title,
  body,
  bookmarked: false,
});

export const FORMULA_SEED: Formula[] = [
  f("f1", "quant", "Percentage", "Percentage change", "% change = (Change / Original) × 100. Successive changes a% and b%: net = a + b + ab/100."),
  f("f2", "quant", "Percentage", "Fraction ↔ percent table", "1/2=50%, 1/3=33.33%, 1/4=25%, 1/5=20%, 1/6=16.66%, 1/7=14.28%, 1/8=12.5%, 1/9=11.11%, 1/11=9.09%, 1/12=8.33%."),
  f("f3", "quant", "Profit & Loss", "Core relations", "Profit% = (SP − CP)/CP × 100. SP = CP(1 ± g/100). Successive discounts a%, b%: net = a + b − ab/100."),
  f("f4", "quant", "Interest", "SI and CI", "SI = PRT/100. CI amount = P(1 + R/100)^T. CI − SI for 2 years = P(R/100)²."),
  f("f5", "quant", "Time & Work", "Efficiency method", "Work = LCM of days. Efficiency = Work/Days. A+B together: 1/T = 1/a + 1/b."),
  f("f6", "quant", "Speed & Distance", "Core relations", "D = S × T. Average speed (equal distance) = 2xy/(x+y). Train crossing pole: T = L/S; crossing platform: T = (L+P)/S."),
  f("f7", "quant", "Boats & Streams", "Upstream / downstream", "Down = b + s, Up = b − s. Boat speed = (D+U)/2, Stream = (D−U)/2."),
  f("f8", "quant", "Ratio & Mixture", "Alligation rule", "(Cheaper qty)/(Dearer qty) = (Dearer price − Mean)/(Mean − Cheaper price)."),
  f("f9", "quant", "Algebra", "Key identities", "a²−b²=(a+b)(a−b); (a+b)²+(a−b)²=2(a²+b²); a³+b³=(a+b)(a²−ab+b²); if a+b+c=0 then a³+b³+c³=3abc."),
  f("f10", "quant", "Algebra", "x + 1/x patterns", "If x+1/x=k: x²+1/x²=k²−2; x³+1/x³=k³−3k; x⁴+1/x⁴=(k²−2)²−2."),
  f("f11", "quant", "Geometry", "Triangle centres", "Centroid divides median 2:1. Circumcentre: equidistant from vertices. Incentre: equidistant from sides. Orthocentre: intersection of altitudes."),
  f("f12", "quant", "Geometry", "Circle theorems", "Angle in semicircle = 90°. Angle at centre = 2 × angle at circumference. Tangents from external point are equal. Cyclic quadrilateral: opposite angles sum 180°."),
  f("f13", "quant", "Mensuration 2D", "Areas", "Triangle = ½bh = √(s(s−a)(s−b)(s−c)). Equilateral = (√3/4)a². Circle = πr². Sector = (θ/360)πr². Trapezium = ½(a+b)h. Rhombus = ½d₁d₂."),
  f("f14", "quant", "Mensuration 3D", "Volumes & surfaces", "Cylinder V=πr²h, CSA=2πrh. Cone V=⅓πr²h, CSA=πrl, l=√(r²+h²). Sphere V=4/3πr³, SA=4πr². Cube V=a³, TSA=6a²."),
  f("f15", "quant", "Trigonometry", "Identities", "sin²θ+cos²θ=1; 1+tan²θ=sec²θ; 1+cot²θ=cosec²θ. sin(90−θ)=cosθ. Max of a·sinθ + b·cosθ = √(a²+b²)."),
  f("f16", "quant", "Trigonometry", "Standard values", "sin: 0, 1/2, 1/√2, √3/2, 1 for 0°,30°,45°,60°,90°. tan: 0, 1/√3, 1, √3, ∞."),
  f("f17", "quant", "Number System", "Divisibility & counting", "Sum 1..n = n(n+1)/2. Sum of squares = n(n+1)(2n+1)/6. Divisibility 11: alternating digit sum divisible by 11. HCF × LCM = product of two numbers."),
  f("f18", "quant", "Statistics", "Central tendency", "Mean = Σx/n. Median = middle value of sorted data. Mode = most frequent. Empirical: Mode ≈ 3·Median − 2·Mean."),
  f("f19", "reasoning", "Coding", "Letter positions", "A=1 … Z=26. Opposite letter rule: pairs sum to 27 (A–Z, B–Y, C–X…). EJOTY: E=5, J=10, O=15, T=20, Y=25."),
  f("f20", "reasoning", "Series", "Common patterns", "Check: constant difference, difference of differences, ×2±k, squares/cubes ±k, alternating series, prime-based jumps."),
  f("f21", "reasoning", "Dice", "Standard dice rule", "In two views sharing a common face, rotate to compare: opposite faces never appear together. Sum of opposite faces on a standard die = 7."),
  f("f22", "reasoning", "Cubes", "Painted cube cut n×n×n", "3 faces painted: 8 (corners). 2 faces: 12(n−2). 1 face: 6(n−2)². 0 faces: (n−2)³."),
  f("f23", "reasoning", "Counting figures", "Quick counts", "Triangles in a triangle split by cevians: count unit + combined. Squares in n×n grid = n(n+1)(2n+1)/6. Rectangles in m×n grid = mC2 × nC2 style: [m(m+1)/2]·[n(n+1)/2]."),
  f("f24", "reasoning", "Calendar", "Odd days", "Ordinary year = 1 odd day, leap year = 2. Century odd days: 100→5, 200→3, 300→1, 400→0."),
  f("f25", "english", "Grammar", "Subject–verb agreement", "Either/neither…nor → verb agrees with nearer subject. 'The number of' → singular; 'A number of' → plural. Collective nouns usually singular."),
  f("f26", "english", "Grammar", "Conditionals", "Type 1: If + present, will + V1. Type 2: If + past, would + V1. Type 3: If + had + V3, would have + V3."),
  f("f27", "english", "Grammar", "Narration key shifts", "said → said; said to → told. Present → past; will → would; can → could; today → that day; tomorrow → the next day; here → there."),
  f("f28", "english", "Grammar", "Voice pattern", "Object → subject; V changes to be + V3 matching tense. Modal: modal + be + V3. Imperative: Let + object + be + V3."),
  f("f29", "english", "Usage", "Confusable pairs", "Affect (verb) vs Effect (noun). Its vs It's. Their/There/They're. Advice (noun) vs Advise (verb). Lose vs Loose."),
  f("f30", "ga", "Polity", "Key articles", "Art 14 Equality • Art 19 Freedoms • Art 21 Life & liberty • Art 32 Constitutional remedies • Art 51A Fundamental duties • Art 368 Amendment • Art 356 President's rule."),
  f("f31", "ga", "Polity", "Parliament quick facts", "Lok Sabha max 550, term 5 yrs. Rajya Sabha max 250, permanent house, 1/3 retire every 2 yrs. Money bill: only Lok Sabha, Speaker certifies (Art 110)."),
  f("f32", "ga", "Geography", "Rivers & origins", "Ganga–Gangotri • Yamuna–Yamunotri • Brahmaputra–Chemayungdung (Tibet) • Godavari–Trimbakeshwar • Krishna–Mahabaleshwar • Kaveri–Talakaveri • Narmada–Amarkantak (westward)."),
  f("f33", "ga", "Economy", "RBI & rates", "RBI est. 1935, nationalised 1949. Repo: RBI lends to banks. Reverse repo: banks park funds with RBI. CRR: cash with RBI. SLR: liquid assets with banks."),
  f("f34", "ga", "Science", "SI units", "Force–Newton • Work/Energy–Joule • Power–Watt • Pressure–Pascal • Frequency–Hertz • Charge–Coulomb • Resistance–Ohm • Luminous intensity–Candela."),
  f("f35", "ga", "History", "Key congress sessions", "1885 Bombay (first, W.C. Bonnerjee) • 1907 Surat split • 1929 Lahore (Purna Swaraj) • 1931 Karachi (fundamental rights resolution)."),
  f("f36", "computer", "Basics", "Memory units", "4 bits = 1 nibble, 8 bits = 1 byte. KB→MB→GB→TB, each ×1024. Cache is fastest, then RAM, then storage."),
  f("f37", "computer", "MS Office", "Excel essentials", "SUM, AVERAGE, COUNT, IF, VLOOKUP, CONCATENATE. Ctrl+; inserts date. F4 toggles absolute reference ($A$1)."),
  f("f38", "computer", "Internet", "Protocols", "HTTP/HTTPS – web • FTP – file transfer • SMTP – sending mail • POP3/IMAP – receiving mail • TCP/IP – core suite • DNS – name resolution."),
  f("f39", "computer", "Security", "Threat terms", "Virus needs a host; worm self-replicates; trojan disguises as useful; phishing steals credentials via fake pages; ransomware encrypts data for money."),
  f("f40", "computer", "Shortcuts", "Windows & Office", "Ctrl+C/X/V copy/cut/paste • Ctrl+Z/Y undo/redo • Alt+Tab switch • Win+L lock • Ctrl+P print • F2 rename • Ctrl+F find."),
];

/* ---------------------------------------------------------------------
   Spaced-repetition intervals (days) — 1, 3, 7, 15, 30, 60.
--------------------------------------------------------------------- */
export const SR_INTERVALS = [1, 3, 7, 15, 30, 60];

export const SUBJECT_LABELS: Record<string, string> = Object.fromEntries(
  SYLLABUS.map((s) => [s.id, s.name])
);

export const MOCK_SECTIONS_DEFAULT = [
  { name: "Quantitative Aptitude", max: 50 },
  { name: "Reasoning", max: 50 },
  { name: "English Language", max: 50 },
  { name: "General Awareness", max: 50 },
];
