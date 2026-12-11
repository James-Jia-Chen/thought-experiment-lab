// The eight cases, in the order the visitor works through them.
// Survey numbers are "accept or lean toward" percentages for target faculty
// from the 2020 PhilPapers Survey (https://survey2020.philpeople.org/survey/results/all).
// "match" links a survey answer to one of our options so we can compare.

const SURVEY_URL = 'https://survey2020.philpeople.org/survey/results/all'

const CASES = [
  {
    id: 'trolley',
    title: 'The trolley',
    source: 'Philippa Foot, 1967',
    wiki: 'Trolley_problem',
    story: [
      'A runaway trolley is heading down the track toward five people who can’t get out of the way.',
      'You’re standing next to a lever. If you pull it, the trolley switches to a side track, where it will hit one person instead.'
    ],
    question: 'What do you do?',
    options: [
      { id: 'switch', label: 'Pull the lever' },
      { id: 'stay', label: 'Leave it alone' }
    ],
    survey: {
      question: 'Trolley problem: switch or don’t switch?',
      n: 1736,
      rows: [
        { label: 'Switch', pct: 63.42, match: 'switch' },
        { label: 'Don’t switch', pct: 13.31, match: 'stay' }
      ]
    },
    afterword: 'Most people pull the lever. The harder question is why, and the next case puts that answer under pressure.'
  },
  {
    id: 'footbridge',
    title: 'The footbridge',
    source: 'Judith Jarvis Thomson, 1976',
    wiki: 'Trolley_problem',
    story: [
      'Same trolley, same five people. This time there’s no lever.',
      'You’re on a footbridge over the track, next to a very large stranger. If you push him off, his body will stop the trolley. He will die, and the five will live.'
    ],
    question: 'Do you push him?',
    options: [
      { id: 'push', label: 'Push him' },
      { id: 'dont', label: 'Don’t push' }
    ],
    survey: {
      question: 'Footbridge: push or don’t push?',
      n: 1740,
      rows: [
        { label: 'Push', pct: 21.95, match: 'push' },
        { label: 'Don’t push', pct: 56.03, match: 'dont' }
      ]
    },
    afterword: 'The arithmetic is the same as the first case: one dies, five live. Yet many people who pull the lever won’t push. Explaining that difference is the real puzzle.'
  },
  {
    id: 'machine',
    title: 'The experience machine',
    source: 'Robert Nozick, 1974',
    wiki: 'Experience_machine',
    story: [
      'Neuroscientists can plug you into a machine that gives you any experiences you want for the rest of your life: writing a great novel, falling in love, climbing Everest.',
      'It all feels exactly like the real thing. Once you’re in, you won’t remember that it’s a machine.'
    ],
    question: 'Do you plug in?',
    options: [
      { id: 'in', label: 'Plug in' },
      { id: 'out', label: 'Stay out' }
    ],
    survey: {
      question: 'Experience machine (would you enter?): yes or no?',
      n: 1642,
      rows: [
        { label: 'Yes', pct: 13.34, match: 'in' },
        { label: 'No', pct: 76.86, match: 'out' }
      ]
    },
    afterword: 'Nozick used this case against hedonism. If pleasant experience were all that mattered, plugging in would be an easy choice.'
  },
  {
    id: 'mary',
    title: 'Mary’s room',
    source: 'Frank Jackson, 1982',
    wiki: 'Knowledge_argument',
    story: [
      'Mary is a brilliant scientist who has spent her whole life in a black-and-white room. Through books and a black-and-white monitor, she has learned every physical fact about color vision: wavelengths, retinas, brain states.',
      'One day she walks out the door and sees a red apple for the first time.'
    ],
    question: 'Does Mary learn something new?',
    options: [
      { id: 'yes', label: 'Yes, she learns what red looks like' },
      { id: 'no', label: 'No, she already knew everything there was to know' }
    ],
    survey: {
      question: 'Mind: physicalism or non-physicalism?',
      n: 1733,
      related: 'The survey didn’t ask about Mary directly, so this is the closest question. Jackson argued that if Mary learns something, the mind can’t be purely physical. He later changed his mind and became a physicalist.',
      rows: [
        { label: 'Physicalism', pct: 51.93 },
        { label: 'Non-physicalism', pct: 32.08 }
      ]
    },
    afterword: 'Physicalists have answers either way. Some say Mary gains a new ability, such as recognizing red, rather than a new fact.'
  },
  {
    id: 'teleporter',
    title: 'The teletransporter',
    source: 'Derek Parfit, 1984',
    wiki: 'Teletransportation_paradox',
    story: [
      'To get to Mars, you step into a scanner. It records the exact state of every cell in your body, then destroys it.',
      'The information is beamed to Mars, where a replicator builds a body exactly like yours out of new matter. The person who steps out has your memories, your personality, and your plans for the afternoon.'
    ],
    question: 'Did you survive the trip?',
    options: [
      { id: 'survive', label: 'Yes, that’s me on Mars' },
      { id: 'die', label: 'No, I died and a copy woke up' }
    ],
    survey: {
      question: 'Teletransporter (new matter): death or survival?',
      n: 1575,
      rows: [
        { label: 'Survival', pct: 35.24, match: 'survive' },
        { label: 'Death', pct: 40.06, match: 'die' }
      ]
    },
    afterword: 'Parfit suspected the question has no deep answer, and that what matters is psychological continuity rather than identity.'
  },
  {
    id: 'veil',
    title: 'The veil of ignorance',
    source: 'John Rawls, 1971',
    wiki: 'Original_position',
    story: [
      'You’re choosing the basic rules for a new society, but you don’t know who you’ll be in it. You could be rich or poor, healthy or sick, talented or not.',
      'You’ll find out only after the rules are set.'
    ],
    question: 'Which rule do you choose?',
    options: [
      { id: 'worst', label: 'Make the worst-off position as good as possible' },
      { id: 'average', label: 'Make the average life as good as possible' },
      { id: 'earn', label: 'Let people keep what they earn, with no redistribution' }
    ],
    survey: {
      question: 'Political philosophy: communitarianism, egalitarianism, or libertarianism?',
      n: 1537,
      related: 'The survey didn’t ask about the veil itself, so this is the closest question. Rawls argued that people behind the veil would pick the first rule, which he called the difference principle.',
      rows: [
        { label: 'Egalitarianism', pct: 44.05 },
        { label: 'Communitarianism', pct: 27.26 },
        { label: 'Libertarianism', pct: 13.40 }
      ]
    },
    afterword: 'Critics say Rawls assumes people behind the veil are unusually afraid of risk. A gambler might take the second rule instead.'
  },
  {
    id: 'room',
    title: 'The Chinese room',
    source: 'John Searle, 1980',
    wiki: 'Chinese_room',
    story: [
      'Searle sits alone in a room with a huge rulebook. People slide questions written in Chinese under the door.',
      'He doesn’t read Chinese, but the rulebook tells him exactly which symbols to send back. His answers are so good that the people outside are sure someone in the room understands Chinese.'
    ],
    question: 'Does anything in the room understand Chinese?',
    options: [
      { id: 'yes', label: 'Yes, the system as a whole does' },
      { id: 'no', label: 'No, it’s only following rules' }
    ],
    survey: {
      question: 'Chinese room: understands or doesn’t understand?',
      n: 1031,
      rows: [
        { label: 'Understands', pct: 17.85, match: 'yes' },
        { label: 'Doesn’t understand', pct: 67.12, match: 'no' }
      ]
    },
    afterword: 'Searle aimed this at the idea that running the right program is enough for a mind. The case has had new attention since chatbots got good.'
  },
  {
    id: 'vat',
    title: 'The brain in a vat',
    source: 'Hilary Putnam, 1981',
    wiki: 'Brain_in_a_vat',
    story: [
      'Imagine a scientist has removed your brain, kept it alive in a vat, and wired it to a computer that feeds it perfectly realistic signals.',
      'Everything would seem exactly as it does now, including this page.'
    ],
    question: 'Can you know that you’re not a brain in a vat?',
    options: [
      { id: 'yes', label: 'Yes, I know I have hands' },
      { id: 'no', label: 'No, I can’t rule it out' }
    ],
    survey: {
      question: 'External world: skepticism, non-skeptical realism, or idealism?',
      n: 1764,
      related: 'The survey asked about the external world in general, the closest match to this case.',
      rows: [
        { label: 'Non-skeptical realism', pct: 79.54, match: 'yes' },
        { label: 'Idealism', pct: 6.63 },
        { label: 'Skepticism', pct: 5.44, match: 'no' }
      ]
    },
    afterword: 'Putnam argued the scenario undermines itself: a brain in a vat couldn’t even think the thought “I am a brain in a vat,” because its words would never have been about real brains or vats.'
  }
]
