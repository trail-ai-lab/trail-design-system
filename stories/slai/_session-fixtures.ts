/** One line of the sample session, shared by the Live and Session pages. */
export interface SessionLine {
  id: string
  speaker: string
  /** Clock time; `recordingTime` turns it into the recording's offset */
  time: string
  language: "English" | "Spanish"
  original: string
  translation?: string
}

/**
 * The sample lab (grade 4, English and Spanish): students measure a ramp's
 * angle with a protractor (CCSS 4.MD.6) and compare times as "two times as
 * long" (CCSS 4.OA.2). The quotes in the goals fixtures come from here.
 */
export const GROUP_1_LINES: SessionLine[] = [
  {
    id: "1",
    speaker: "Rosa",
    time: "3:39 PM",
    language: "English",
    original: "Hello, hello. Okay, we're recording now.",
  },
  {
    id: "2",
    speaker: "Liam",
    time: "3:40 PM",
    language: "English",
    original: "Gravity pulls the ball down the ramp, so it speeds up.",
  },
  {
    id: "3",
    speaker: "Mateo",
    time: "3:41 PM",
    language: "Spanish",
    original: "Si subimos la rampa, la pelota va más rápido.",
    translation: "If we raise the ramp, the ball goes faster.",
  },
  {
    id: "4",
    speaker: "Rosa",
    time: "3:43 PM",
    language: "English",
    original: "Let's test it with three different angles and time each run.",
  },
  {
    id: "5",
    speaker: "Mateo",
    time: "3:44 PM",
    language: "Spanish",
    original: "Yo mido el ángulo y tú anotas el tiempo.",
    translation: "I'll measure the angle and you write down the time.",
  },
  {
    id: "6",
    speaker: "Rosa",
    time: "3:45 PM",
    language: "Spanish",
    original: "Pon el transportador aquí. Son quince grados.",
    translation: "Put the protractor here. It's fifteen degrees.",
  },
  {
    id: "7",
    speaker: "Noah",
    time: "3:46 PM",
    language: "English",
    original: "First run took two seconds.",
  },
  {
    id: "8",
    speaker: "Mateo",
    time: "3:47 PM",
    language: "English",
    original: "Fifteen degree, two second.",
  },
  {
    id: "9",
    speaker: "Liam",
    time: "3:48 PM",
    language: "English",
    original:
      "Thirty degrees took one second, so fifteen took two times as long.",
  },
  {
    id: "10",
    speaker: "Rosa",
    time: "3:49 PM",
    language: "Spanish",
    original: "Es el doble, porque uno por dos es dos.",
    translation: "It's double, because one times two is two.",
  },
  {
    id: "11",
    speaker: "Mateo",
    time: "3:50 PM",
    language: "Spanish",
    original: "Es un segundo más.",
    translation: "It's one second more.",
  },
  {
    id: "12",
    speaker: "Rosa",
    time: "3:51 PM",
    language: "English",
    original:
      "The small angle takes two times as long because the ramp is not steep, so the ball goes slower.",
  },
  {
    id: "13",
    speaker: "Rosa",
    time: "3:52 PM",
    language: "Spanish",
    original:
      "Es como en el puesto de mi abuela: baja las cajas de fruta por una tabla, y si está muy inclinada bajan muy rápido.",
    translation:
      "It's like at my grandma's fruit stand: she slides the boxes down a board, and if it's too steep they come down really fast.",
  },
  {
    id: "14",
    speaker: "Liam",
    time: "3:53 PM",
    language: "English",
    original:
      "I lined up the protractor with the table, and it says forty-five degrees.",
  },
]

/** How many of `GROUP_1_LINES` have been said on the Live page. */
export const LIVE_LINE_COUNT = 11

export const GROUP_2_LINES: SessionLine[] = [
  {
    id: "1",
    speaker: "Ms. Lee",
    time: "3:42 PM",
    language: "English",
    original: "Should we start with the steepest ramp or the flattest?",
  },
  {
    id: "2",
    speaker: "Sofía",
    time: "3:45 PM",
    language: "Spanish",
    original: "Primero la más baja, para poder comparar.",
    translation: "The lowest one first, so we can compare.",
  },
  {
    id: "3",
    speaker: "Diego",
    time: "3:48 PM",
    language: "English",
    original: "The low ramp took about three seconds.",
  },
]
