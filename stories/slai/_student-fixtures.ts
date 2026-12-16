import type {
  StudentEvidence,
  StudentInsight,
} from "@/components/slai/student-insight-card"
import { overallVerdict } from "@/components/slai/lib/verdict"
import { STANDARDS } from "./_standard-fixtures"
import type { StudentProgressData } from "@/components/slai/lib/student-progress"

/** Sample classroom (grade 4, English and Spanish) shared by the
 * student-progress and goals stories. */
export const SESSION_LABELS = [
  "Factor pairs",
  "Times as many",
  "Remainders",
  "Equal fractions",
  "Comparing fractions",
]

// Quotes from the sample session (`GROUP_1_LINES`), timed from the start of
// the recording.
const MATEO_ONE_MORE: StudentEvidence = {
  quote: "Es un segundo más.",
  translation: "It's one second more.",
  language: "Spanish",
  languageCode: "ES",
  time: "11:00",
}
const MATEO_FIFTEEN: StudentEvidence = {
  quote: "Fifteen degree, two second.",
  language: "English",
  languageCode: "EN",
  time: "8:00",
}
const LIAM_TWICE: StudentEvidence = {
  quote: "Thirty degrees took one second, so fifteen took two times as long.",
  language: "English",
  languageCode: "EN",
  time: "9:00",
}
const LIAM_PROTRACTOR: StudentEvidence = {
  quote:
    "I lined up the protractor with the table, and it says forty-five degrees.",
  language: "English",
  languageCode: "EN",
  time: "14:00",
}
const ROSA_DOUBLE: StudentEvidence = {
  quote: "Es el doble, porque uno por dos es dos.",
  translation: "It's double, because one times two is two.",
  language: "Spanish",
  languageCode: "ES",
  time: "10:00",
}
const ROSA_PROTRACTOR: StudentEvidence = {
  quote: "Pon el transportador aquí. Son quince grados.",
  translation: "Put the protractor here. It's fifteen degrees.",
  language: "Spanish",
  languageCode: "ES",
  time: "6:00",
}
const ROSA_BECAUSE: StudentEvidence = {
  quote:
    "The small angle takes two times as long because the ramp is not steep, so the ball goes slower.",
  language: "English",
  languageCode: "EN",
  time: "12:00",
}

export const INSIGHTS: StudentInsight[] = [
  {
    id: "mateo",
    name: "Mateo",
    primaryLanguage: "Spanish",
    words: 84,
    standard: {
      verdict: "not-yet",
      reasoning:
        'Mateo compared the times by adding ("one second more"), not by how many times as long.',
    },
    evidence: [MATEO_ONE_MORE],
    academicTerms: [{ term: "ángulo", language: "ES" }, { term: "degree" }],
    actionPrompt:
      "Ask Mateo how many one-second runs fit in the two-second run. Spanish is fine.",
  },
  {
    id: "liam",
    name: "Liam",
    primaryLanguage: "English",
    words: 212,
    standard: {
      verdict: "met",
      reasoning:
        'Liam compared the two runs by multiplying and said "two times as long".',
    },
    evidence: [LIAM_TWICE],
    academicTerms: [
      { term: "gravity" },
      { term: "times as long" },
      { term: "protractor" },
    ],
    actionPrompt:
      "Have Liam write the comparison as a multiplication equation: 2 = 2 × 1.",
  },
  {
    id: "rosa",
    name: "Rosa",
    primaryLanguage: "Spanish",
    words: 231,
    widaLevel: {
      score: 4.2,
      gradeCluster: "4–5",
      reasoning:
        "Rosa worked out the comparison in Spanish, then explained it in a full English sentence.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 4,
          reasoning: "Gave a claim, then the reason for it.",
          evidence: [ROSA_BECAUSE],
        },
        {
          criterion: "Precision of language",
          level: 4,
          reasoning: "Used steep and two times as long correctly.",
          evidence: [ROSA_BECAUSE],
        },
        {
          criterion: "Cohesion of language",
          level: 4,
          reasoning: "Linked ideas with because and so.",
          evidence: [ROSA_BECAUSE],
        },
      ],
      functions: ["Explain"],
    },
    standard: {
      verdict: "met",
      reasoning:
        "Rosa said the time is double and gave the multiplication behind it.",
    },
    evidence: [ROSA_DOUBLE],
    academicTerms: [
      { term: "transportador", language: "ES" },
      { term: "el doble", language: "ES" },
      { term: "steep" },
    ],
    actionPrompt: "Ask Rosa to show where the protractor lines up, and why.",
  },
  {
    id: "noah",
    name: "Noah",
    primaryLanguage: "English",
    words: 5,
    standard: { verdict: null, noVerdictReason: "Said too little to judge" },
  },
]

/** A standard from the picker's list, as the goals show it. */
const goalFor = (code: string) => {
  const standard = STANDARDS.find((s) => s.code === code)!
  return {
    heading: `Grade ${standard.grade} · ${standard.domain}`,
    code,
    description: standard.text,
  }
}

/** The session's standard for the goals stories. */
export const GOAL = goalFor("4.OA.2")

/** A session that works on two standards, with the teacher's objective. */
export const OBJECTIVE =
  "Students measure the ramp's angle and explain, with their times, how the angle changes the ball's speed."

export const MULTI_GOALS = ["4.OA.2", "4.MD.6"].map(goalFor)

const MULTI_RESULTS: Record<
  string,
  NonNullable<StudentInsight["standards"]>
> = {
  mateo: [
    {
      code: "4.OA.2",
      verdict: "not-yet",
      reasoning: INSIGHTS[0].standard.reasoning,
      evidence: [MATEO_ONE_MORE],
    },
    {
      code: "4.MD.6",
      verdict: "partial",
      reasoning:
        "Mateo measured the first angle in degrees but didn't say how to read the protractor.",
      evidence: [MATEO_FIFTEEN],
    },
  ],
  liam: [
    {
      code: "4.OA.2",
      verdict: "met",
      reasoning: INSIGHTS[1].standard.reasoning,
      evidence: [LIAM_TWICE],
    },
    {
      code: "4.MD.6",
      verdict: "met",
      reasoning:
        "Liam lined up the protractor with the table and read the angle in degrees.",
      evidence: [LIAM_PROTRACTOR],
    },
  ],
  rosa: [
    {
      code: "4.OA.2",
      verdict: "met",
      reasoning: INSIGHTS[2].standard.reasoning,
      evidence: [ROSA_DOUBLE],
    },
    {
      code: "4.MD.6",
      verdict: "partial",
      reasoning:
        "Rosa read fifteen degrees but didn't explain where the protractor lines up.",
      evidence: [ROSA_PROTRACTOR],
    },
  ],
  noah: [
    { code: "4.OA.2", verdict: null, noVerdictReason: "Said too little" },
    { code: "4.MD.6", verdict: null, noVerdictReason: "Said too little" },
  ],
}

/** Each student's result on `OBJECTIVE`, WIDA level and cultural
 * connections, for the several-standards stories. */
const MULTI_EXTRAS: Record<string, Partial<StudentInsight>> = {
  mateo: {
    objective: {
      verdict: "partial",
      reasoning:
        "Mateo predicted that a higher ramp makes the ball faster but didn't use the times to show it.",
      evidence: [
        {
          quote: "Si subimos la rampa, la pelota va más rápido.",
          translation: "If we raise the ramp, the ball goes faster.",
          language: "Spanish",
          languageCode: "ES",
          time: "2:00",
        },
      ],
    },
    widaLevel: {
      score: 2.3,
      gradeCluster: "4–5",
      reasoning:
        "Mateo used short English phrases with numbers and units and explained ideas in Spanish.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 2,
          reasoning: "Gave a measurement but didn't connect it to a claim.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Density of language",
          level: 2,
          reasoning: "Short phrases of a number and a unit.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Precision of language",
          level: 3,
          reasoning: "Named the right units for angle and time.",
          evidence: [MATEO_FIFTEEN],
        },
        {
          criterion: "Cohesion of language",
          level: null,
          notRatedReason: "Not enough English to rate",
        },
      ],
      functions: ["Inform"],
    },
    culturalConnections: [],
  },
  liam: {
    objective: {
      verdict: "met",
      reasoning:
        "Liam used both times to show that the ball is faster on the steeper ramp.",
      evidence: [LIAM_TWICE],
    },
    widaLevel: null,
    culturalConnections: [],
  },
  rosa: {
    objective: {
      verdict: "met",
      reasoning:
        "Rosa compared the times and explained that a ramp that isn't steep makes the ball slower.",
      evidence: [ROSA_BECAUSE],
    },
    widaLevel: {
      score: 4.2,
      gradeCluster: "4–5",
      reasoning:
        "Rosa moved between Spanish and English and gave a full explanation in English.",
      criteria: [
        {
          criterion: "Organization of language",
          level: 4,
          reasoning: "Gave a claim, then the reason for it.",
          evidence: [ROSA_BECAUSE],
        },
        {
          criterion: "Cohesion of language",
          level: 4,
          reasoning: "Linked ideas with because and so.",
          evidence: [ROSA_BECAUSE],
        },
        {
          criterion: "Precision of language",
          level: 5,
          reasoning: "Used angle, steep and two times as long correctly.",
          evidence: [ROSA_BECAUSE],
        },
        {
          criterion: "Grammatical complexity",
          level: 4,
          reasoning: "Joined clauses with because and so.",
        },
        {
          criterion: "Density of language",
          level: 4,
          reasoning: "Added detail to the claim.",
        },
      ],
      functions: ["Explain", "Argue"],
    },
    culturalConnections: [
      {
        description:
          "Rosa compared the ramp to the board her grandmother uses to slide fruit boxes down at her stand: the steeper it is, the faster they go.",
        quote:
          "Es como en el puesto de mi abuela: baja las cajas de fruta por una tabla, y si está muy inclinada bajan muy rápido.",
        translation:
          "It's like at my grandma's fruit stand: she slides the boxes down a board, and if it's too steep they come down really fast.",
        language: "Spanish",
        languageCode: "ES",
        time: "13:00",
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

/** `INSIGHTS` with the objective, WIDA and cultural connections: what the
 * Session page shows, where a session works on one standard (`GOAL`). */
export const SESSION_INSIGHTS: StudentInsight[] = INSIGHTS.map((student) => ({
  ...student,
  ...MULTI_EXTRAS[student.id],
}))

const sessions = (
  base: Array<
    [string, number | null, "met" | "partial" | "not-yet", number, number]
  >,
  quotes: Array<{ quote: string; translation?: string }>
) =>
  base.map(([label, wida, verdict, participation, terms], i) => ({
    sessionId: `s${i + 1}`,
    sessionLabel: label,
    sessionIndex: i + 1,
    widaScore: wida,
    standardVerdict: verdict,
    participationPct: participation,
    academicTermCount: terms,
    transcriptQuote: quotes[i].quote,
    quoteTranslation: quotes[i].translation,
    actionPrompt: "Ask for an example using a different number.",
    actionDone: i < 2,
    isMilestone: i === 2,
    milestoneLabel: i === 2 ? "First full sentence" : undefined,
  }))

export const ROSA: StudentProgressData = {
  id: "rosa",
  name: "Rosa",
  primaryLanguage: "Spanish",
  sessions: sessions(
    [
      [SESSION_LABELS[0], 3.1, "not-yet", 22, 1],
      [SESSION_LABELS[1], 3.4, "not-yet", 25, 2],
      [SESSION_LABELS[2], 3.8, "partial", 30, 3],
      [SESSION_LABELS[4], 4.2, "partial", 28, 5],
    ],
    [
      {
        quote: "Tres por cuatro son doce.",
        translation: "Three times four is twelve.",
      },
      {
        quote: "Hay dos veces más manzanas.",
        translation: "There are two times as many apples.",
      },
      { quote: "Two are left over because I can't make another group." },
      {
        quote:
          "One half is greater than one fourth because the pieces are bigger.",
      },
    ]
  ).map((s, i) => ({ ...s, sessionIndex: [1, 2, 3, 5][i] })),
}

export const LIAM: StudentProgressData = {
  id: "liam",
  name: "Liam",
  primaryLanguage: "English",
  isNativeEnglish: true,
  sessions: sessions(
    [
      [SESSION_LABELS[0], null, "met", 48, 4],
      [SESSION_LABELS[1], null, "met", 44, 5],
      [SESSION_LABELS[2], null, "met", 50, 6],
    ],
    [
      { quote: "Two and six is a factor pair of twelve." },
      { quote: "Twenty is five times as many as four." },
      { quote: "The remainder is the one kid without a seat." },
    ]
  ),
}

/**
 * Progress as the app shows it today: talk time, the session's standard with
 * the quote behind the verdict, and absences.
 */
export const ROSA_PROGRESS: StudentProgressData = {
  id: "rosa",
  name: "Rosa",
  primaryLanguage: "Spanish",
  isNativeEnglish: false,
  sessions: [
    {
      sessionId: "s1",
      sessionLabel: "Period 3 — Aug 21 · 4.OA.2",
      sessionIndex: 1,
      dateLabel: "Aug 21",
      groupName: "Group 1",
      standardVerdict: "met",
      participationPct: 36,
      talkSeconds: 520,
      transcriptQuote: ROSA_DOUBLE.quote,
      quoteTranslation: ROSA_DOUBLE.translation,
      quoteLabel: "Evidence for 4.OA.2",
      quoteLanguage: "Spanish",
      href: "#/session/grade-4-science/period-3-aug-21/group-1",
    },
    {
      sessionId: "s2",
      sessionLabel: "Period 3 — Aug 28",
      sessionIndex: 2,
      dateLabel: "Aug 28",
      absent: true,
    },
    {
      sessionId: "s3",
      sessionLabel: "Period 3 — Sep 4 · 4.MD.6",
      sessionIndex: 3,
      dateLabel: "Sep 4",
      groupName: "Group 2",
      standardVerdict: "partial",
      participationPct: 28,
      talkSeconds: 402,
      transcriptQuote: "Este ángulo es más grande que el otro.",
      quoteTranslation: "This angle is bigger than the other one.",
      quoteLabel: "Evidence for 4.MD.6",
      quoteLanguage: "Spanish",
      href: "#/session/grade-4-science/period-3-sep-4/group-2",
    },
    {
      sessionId: "s4",
      sessionLabel: "Period 3 — Sep 11 · 4.MD.6",
      sessionIndex: 4,
      dateLabel: "Sep 11",
      groupName: "Group 1",
      standardVerdict: "met",
      participationPct: 33,
      talkSeconds: 475,
      transcriptQuote:
        "The protractor goes on the corner, and it says sixty degrees.",
      quoteLabel: "Evidence for 4.MD.6",
      quoteLanguage: "English",
      href: "#/session/grade-4-science/period-3-sep-11/group-1",
    },
  ],
}

/**
 * Early progress, before any assessment: per session only the group, talk
 * time and the student's first substantive line, with gaps for absences.
 */
export const ROSA_EARLY: StudentProgressData = {
  id: "rosa",
  name: "Rosa",
  primaryLanguage: "Spanish",
  sessions: [
    {
      sessionId: "s1",
      sessionLabel: "Period 3 — Sep 18",
      sessionIndex: 1,
      dateLabel: "Sep 18",
      groupName: "Team A",
      participationPct: 22,
      talkSeconds: 74,
      transcriptQuote: "Creo que cada grupo tiene la misma cantidad.",
      quoteTranslation: "I think every group has the same amount.",
      quoteLanguage: "Spanish",
      href: "#/session/grade-4-science/period-3-sep-18/team-a",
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
      transcriptQuote: "The ramp is steeper so the car goes faster at the end.",
      quoteLanguage: "English",
      href: "#/session/grade-4-science/period-3-oct-9/team-a",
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
    standard: {
      verdict: "met",
      reasoning: "Compares the times by multiplying.",
    },
    culturalContext: "Compared the ramp to the slide at the family's park.",
    academicTerms: [{ term: "times as long" }],
    transcriptQuote: "It took two times as long on the low ramp.",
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
