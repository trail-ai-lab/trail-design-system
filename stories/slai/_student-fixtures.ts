import type { StudentInsight } from "@/components/slai/student-insight-card"
import { overallVerdict } from "@/components/slai/lib/verdict"
import { STANDARDS } from "./_standard-fixtures"
import type { StudentProgressData } from "@/components/slai/lib/student-progress"

/** Sample classroom shared by the student-progress and goals stories. */
export const SESSION_LABELS = [
  "Equal groups",
  "Equal sharing",
  "Division 12÷3",
  "Remainders",
  "Mult. & division",
]

export const INSIGHTS: StudentInsight[] = [
  {
    id: "mei",
    name: "Mei",
    primaryLanguage: "Mandarin",
    words: 84,
    standard: {
      verdict: "not-yet",
      reasoning:
        "Mei compared the rows by adding, not by a constant ratio, and didn't connect the table to the graph.",
    },
    evidence: [
      {
        quote: "每次都加三，所以是对的。",
        translation: "You add three every time, so it's right.",
        language: "Mandarin",
        time: "3:12",
      },
    ],
    academicTerms: [{ term: "table" }, { term: "比例", language: "ZH" }],
    actionPrompt:
      "Ask Mei to divide flour by sugar in each row and compare the results.",
  },
  {
    id: "liam",
    name: "Liam",
    primaryLanguage: "English",
    words: 212,
    standard: {
      verdict: "met",
      reasoning:
        "Liam tested the ratio in every row and explained why the graph must pass through the origin.",
    },
    evidence: [
      {
        quote:
          "Six over four is one point five too, but nine over seven isn't.",
        time: "1:48",
      },
      {
        quote: "If you double the flour you have to double the sugar.",
        time: "4:05",
      },
    ],
    academicTerms: [
      { term: "ratio" },
      { term: "proportional" },
      { term: "origin" },
    ],
    actionPrompt: "Have Liam write the equation y = 2/3x and explain the 2/3.",
  },
  {
    id: "rosa",
    name: "Rosa",
    primaryLanguage: "Spanish",
    words: 131,
    widaLevel: { score: 4.1 },
    standard: {
      verdict: "partial",
      reasoning:
        "Rosa found the constant of proportionality but didn't say what it means for the recipe.",
    },
    evidence: [
      {
        quote: "La constante es dos tercios.",
        translation: "The constant is two thirds.",
        language: "Spanish",
        time: "5:30",
      },
    ],
    academicTerms: [{ term: "constante", language: "ES" }],
  },
  {
    id: "noah",
    name: "Noah",
    primaryLanguage: "English",
    words: 9,
    standard: { verdict: null, noVerdictReason: "Said too little to judge" },
  },
]

/** The session's standard for the goals stories. */
export const GOAL = {
  heading: "Grade 7 · Ratios and Proportional Relationships",
  code: "7.RP.2",
  description:
    "Recognize and represent proportional relationships between quantities.",
}

/** A session that works on two standards, with the teacher's objective. */
export const OBJECTIVE =
  "Students decide whether a recipe table is proportional and explain what the constant means."

export const MULTI_GOALS = ["7.RP.1", "7.RP.2a"].map((code) => {
  const standard = STANDARDS.find((s) => s.code === code)!
  return {
    heading: "Grade 7 · Ratios and Proportional Relationships",
    code,
    description: standard.text,
  }
})

const MULTI_RESULTS: Record<
  string,
  NonNullable<StudentInsight["standards"]>
> = {
  mei: [
    {
      code: "7.RP.1",
      verdict: "partial",
      reasoning: "Mei found the cost per cup but only by adding rows.",
      evidence: [
        {
          quote: "一杯是两块钱。",
          translation: "One cup is two dollars.",
          language: "Mandarin",
          time: "2:20",
        },
      ],
    },
    {
      code: "7.RP.2a",
      verdict: "not-yet",
      reasoning:
        "Mei didn't test the rows for a constant ratio or connect the table to the graph.",
      evidence: [
        {
          quote: "每次都加三，所以是对的。",
          translation: "You add three every time, so it's right.",
          language: "Mandarin",
          time: "3:12",
        },
      ],
    },
  ],
  liam: [
    {
      code: "7.RP.1",
      verdict: "met",
      reasoning: "Liam worked out the unit rate for each row out loud.",
      evidence: [
        { quote: "So it's two thirds of a cup per batch.", time: "1:10" },
      ],
    },
    {
      code: "7.RP.2a",
      verdict: "met",
      reasoning:
        "Liam tested every row and explained why the graph passes through the origin.",
      evidence: [
        {
          quote:
            "Six over four is one point five too, but nine over seven isn't.",
          time: "1:48",
        },
        {
          quote: "If you double the flour you have to double the sugar.",
          time: "4:05",
        },
      ],
    },
  ],
  rosa: [
    {
      code: "7.RP.1",
      verdict: "met",
      reasoning: "Rosa named the unit rate in Spanish and English.",
      evidence: [
        {
          quote: "Es la tasa unitaria, the unit rate.",
          translation: "It's the unit rate, the unit rate.",
          language: "Spanish",
          time: "2:45",
        },
      ],
    },
    {
      code: "7.RP.2a",
      verdict: "partial",
      reasoning:
        "Rosa found the constant but didn't say what it means for the recipe.",
      evidence: [
        {
          quote: "La constante es dos tercios.",
          translation: "The constant is two thirds.",
          language: "Spanish",
          time: "5:30",
        },
      ],
    },
  ],
  noah: [
    { code: "7.RP.1", verdict: null, noVerdictReason: "Said too little" },
    { code: "7.RP.2a", verdict: null, noVerdictReason: "Said too little" },
  ],
}

/** Each student's result on `OBJECTIVE`, WIDA level and cultural
 * connections, for the several-standards stories. */
const MULTI_EXTRAS: Record<string, Partial<StudentInsight>> = {
  mei: {
    objective: {
      verdict: "not-yet",
      reasoning:
        "Mei decided the table was proportional because it grows by three, without explaining the constant.",
    },
    widaLevel: {
      score: null,
      notScoredReason: "Too few criteria rated",
      gradeCluster: "6–8",
      reasoning:
        "Mei used short English phrases with key words (table, cup) and explained in Mandarin.",
      criteria: [
        {
          criterion: "Density of language",
          level: 2,
          reasoning: "Short phrases naming the key items.",
          evidence: [{ quote: "Table, three cup.", time: "2:31" }],
        },
        {
          criterion: "Precision of language",
          level: 2,
          reasoning: "Used table and cup, but not the math terms.",
          evidence: [{ quote: "Table, three cup.", time: "2:31" }],
        },
        {
          criterion: "Organization of language",
          level: null,
          notRatedReason: "Not enough English to rate",
        },
      ],
    },
    culturalConnections: [],
  },
  liam: {
    objective: {
      verdict: "met",
      reasoning:
        "Liam decided the table isn't proportional and explained that the constant is the sugar per cup of flour.",
    },
    widaLevel: null,
    culturalConnections: [],
  },
  rosa: {
    objective: {
      verdict: "partial",
      reasoning:
        "Rosa found the table proportional but didn't explain what the constant means.",
    },
    widaLevel: {
      score: 4.2,
      gradeCluster: "6–8",
      reasoning:
        "Rosa switched between Spanish and English and used precise terms like unit rate in both.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 4,
          reasoning: "Gave a claim, then the reason for it.",
          evidence: [
            {
              quote: "It's proportional because every row is times two.",
              time: "5:40",
            },
          ],
        },
        {
          criterion: "Cohesion of language",
          level: 4,
          reasoning: "Linked ideas with because and so.",
          evidence: [
            {
              quote: "It's proportional because every row is times two.",
              time: "5:40",
            },
          ],
        },
        {
          criterion: "Precision of language",
          level: 5,
          reasoning: "Used unit rate and proportional correctly.",
          evidence: [{ quote: "So the unit rate is two.", time: "5:52" }],
        },
        {
          criterion: "Grammatical complexity",
          level: 4,
          reasoning: "Joined clauses with because and so.",
        },
        {
          criterion: "Density of language",
          level: 4,
          reasoning: "Added detail to each claim with the numbers.",
        },
      ],
      functions: ["Explain", "Argue"],
    },
    culturalConnections: [
      {
        description:
          "Rosa compared the recipe to the tamales her grandmother makes for the family: more people means more masa, in the same ratio.",
        quote:
          "Es como cuando mi abuela hace tamales, si somos más pone más masa y más manteca igual.",
        translation:
          "It's like when my grandma makes tamales: if there are more of us she adds more masa and more lard the same way.",
        language: "Spanish",
        time: "6:02",
      },
    ],
  },
  noah: {
    objective: { verdict: null, noVerdictReason: "Said too little" },
    widaLevel: null,
    culturalConnections: [],
  },
}

/** `INSIGHTS` checked against `OBJECTIVE` and `MULTI_GOALS`: a verdict and
 * quotes per standard, the weakest as the overall one, the objective, WIDA
 * and cultural connections. */
export const MULTI_INSIGHTS: StudentInsight[] = INSIGHTS.map((student) => {
  const standards = MULTI_RESULTS[student.id]
  return {
    ...student,
    ...MULTI_EXTRAS[student.id],
    standards,
    evidence: undefined,
    academicTerms: student.academicTerms ?? [],
    standard: {
      ...student.standard,
      reasoning: undefined,
      verdict: overallVerdict(standards.map((r) => r.verdict)),
    },
  }
})

const sessions = (
  base: Array<
    [string, number | null, "met" | "partial" | "not-yet", number, number]
  >
) =>
  base.map(([label, wida, verdict, participation, terms], i) => ({
    sessionId: `s${i + 1}`,
    sessionLabel: label,
    sessionIndex: i + 1,
    widaScore: wida,
    standardVerdict: verdict,
    participationPct: participation,
    academicTermCount: terms,
    transcriptQuote: "Each group has the same number.",
    quoteTranslation: i === 1 ? "Cada grupo tiene el mismo número." : undefined,
    actionPrompt: "Ask for an example using a different number.",
    actionDone: i < 2,
    isMilestone: i === 2,
    milestoneLabel: i === 2 ? "First full sentence" : undefined,
  }))

export const MEI: StudentProgressData = {
  id: "mei",
  name: "Mei",
  primaryLanguage: "Mandarin",
  sessions: sessions([
    [SESSION_LABELS[0], 2.4, "not-yet", 22, 1],
    [SESSION_LABELS[1], 2.8, "not-yet", 25, 2],
    [SESSION_LABELS[2], 3.1, "partial", 30, 3],
    [SESSION_LABELS[4], 3.4, "partial", 28, 5],
  ]).map((s, i) => ({ ...s, sessionIndex: [1, 2, 3, 5][i] })),
}

export const LIAM: StudentProgressData = {
  id: "liam",
  name: "Liam",
  primaryLanguage: "English",
  isNativeEnglish: true,
  sessions: sessions([
    [SESSION_LABELS[0], null, "met", 48, 4],
    [SESSION_LABELS[1], null, "met", 44, 5],
    [SESSION_LABELS[2], null, "met", 50, 6],
  ]),
}

/**
 * Early progress, before any assessment: per session only the group, talk
 * time and the student's first substantive line, with gaps for absences.
 */
export const MEI_EARLY: StudentProgressData = {
  id: "mei",
  name: "Mei",
  primaryLanguage: "Mandarin",
  sessions: [
    {
      sessionId: "s1",
      sessionLabel: "Period 3 — Sep 18",
      sessionIndex: 1,
      dateLabel: "Sep 18",
      groupName: "Team A",
      participationPct: 22,
      talkSeconds: 74,
      transcriptQuote: "我觉得每组都有一样多的。",
      quoteTranslation: "I think every group has the same amount.",
      quoteLanguage: "Chinese",
      href: "#/session/physics/period-3-sep-18/team-a",
    },
    {
      sessionId: "s2",
      sessionLabel: "Period 3 — Sep 25",
      sessionIndex: 2,
      dateLabel: "Sep 25",
      absent: true,
    },
    {
      sessionId: "s3",
      sessionLabel: "Period 3 — Oct 2",
      sessionIndex: 3,
      dateLabel: "Oct 2",
      groupName: "Team C",
    },
    {
      sessionId: "s4",
      sessionLabel: "Period 3 — Oct 9",
      sessionIndex: 4,
      dateLabel: "Oct 9",
      groupName: "Team A",
      participationPct: 31,
      talkSeconds: 128,
      transcriptQuote:
        "The ramp is steeper so the cart goes faster at the end.",
      quoteLanguage: "English",
      href: "#/session/physics/period-3-oct-9/team-a",
    },
  ],
}

/** Students in the 3.10 shape (talk-time shares, one quote, a WIDA verdict
 * or null for native English), still accepted though deprecated. */
export const LEGACY_INSIGHTS: StudentInsight[] = [
  {
    id: "legacy-1",
    name: "Ana Ruiz",
    primaryLanguage: "Spanish",
    talkTimePct: 42,
    wida: { verdict: "partial", score: 3.5 },
    standard: { verdict: "met", reasoning: "Explains the unit rate." },
    culturalContext: "Compared the recipe to one her family cooks.",
    academicTerms: [{ term: "unit rate" }],
    transcriptQuote:
      "It's two cups for every three, so the rate stays the same.",
    note: "Led the group's first answer.",
  },
  {
    id: "legacy-2",
    name: "Ben Ito",
    primaryLanguage: "English",
    talkTimePct: 18,
    wida: null,
    standard: { verdict: "not-yet" },
  },
]

/** The 3.10 shape of `GoalsPanel`'s `goal`. */
export const LEGACY_GOAL = {
  languageObjective: GOAL.heading,
  standardCode: GOAL.code,
  standardDescription: GOAL.description,
}
