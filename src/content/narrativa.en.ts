import type { ProductKey } from '@/content/products';
import { PLANS, RATES, SEASON_DISCOUNT } from '@/lib/pricingCalc';
import type { Chapter, NarrativaUI, ZoomAreaCard } from '@/content/narrativa';

/**
 * The Solnow sales narrative in English. Same structure, ids and levels as the
 * Spanish original in `narrativa.ts`: a slide id (`chapter-index`) means the
 * same slide in both languages, so a presenter selection carries over when the
 * language is switched. Figures are the same; only the words change.
 */

const eur = (n: number) => `€${n.toLocaleString('en-US')}`;
const pct = (p: number) => `${Math.round(p * 100)}%`;

export const STORY_LOOP_EN = {
  loopLabel: 'Recovery loop',
  loopPosition: 'above' as const,
  loop: { id: 'persigue', label: 'Follow-up', sub: 'recovers what goes cold', area: 'persigue' as ProductKey },
  extraChannels: [
    { id: 'kiosko', label: 'Kiosk', sub: 'self-service · base and hotels', area: 'tpv' as ProductKey },
    { id: 'ota', label: 'OTAs', sub: 'GetYourGuide, Viator and others', area: 'colaboradores' as ProductKey },
    { id: 'ia', label: 'AI assistants', sub: 'ChatGPT, Claude and others', area: 'motor' as ProductKey },
  ],
  channelOrder: ['wa', 'web', 'ia', 'kiosko', 'most', 'colab', 'ota'],
  nodeCards: {
    kiosko: {
      eyebrow: 'Kiosk',
      title: 'A point of sale of yours, with nobody posted there',
      lede: 'The customer chooses, pays and signs on the screen, and your team hands over the jet ski.',
      bullets: [
        '**At the base it takes away the queue.**',
        '**At a hotel you have an agreement with,** it is a point of sale of yours with nobody posted there.',
        'It sells from the same calendar as every other channel, and the booking ends the same way: QR, boarding with one scan and the logbook.',
      ],
      photos: [
        { src: '/assets/kiosko-base.jpg', alt: 'A self-service kiosk next to the door of a jet-ski rental base', w: 1344, h: 768 },
        { src: '/assets/kiosko-hotel.jpg', alt: 'A water-activity self-service kiosk in a busy walkway, away from the base', w: 768, h: 1365 },
      ],
      noMock: true,
    },
    ia: {
      eyebrow: 'AI assistants',
      title: 'If an assistant finds your website, it can book by itself',
      lede: 'ChatGPT, Claude and whatever comes next: someone asking an assistant about an activity can end up with the booking made, through the same process as on the website.',
      bullets: ['Nobody on your team has to reply.', 'It sells from the same calendar and with the same contract as every other channel.'],
    },
  } as Record<string, ZoomAreaCard>,
  toChain: ['mon'],
  asData: { id: 'rep', sub: 'you see everything without being there: channels, payments, fleet and till' },
  dataLabel: 'The data',
  loopTo: ['wa', 'web'],
};

export const CHAPTERS_EN: Chapter[] = [
  {
    id: 'problema',
    label: 'The problem',
    slides: [
      {
        kind: 'title',
        title: 'Every booking takes too much human work.',
        em: 'too much human work',
        image: {
          src: '/assets/mostrador-papel.jpg',
          alt: 'A staff member fills in a paper contract at the hut while the queue waits in the sun',
          w: 1680,
          h: 916,
        },
      },
      {
        kind: 'feature',
        title: 'Whichever door it comes through, the same paperwork',
        bullets: ['Someone has to reply, quote, take the details, get the contract signed and take payment. **That is minutes of a person per booking.**'],
        media: { type: 'illustration', name: 'channels' },
        mediaFirst: true,
      },
      {
        kind: 'feature',
        n: 1,
        of: 2,
        title: 'At dozens of bookings a day, it eats up the team',
        bullets: [
          'They spend the day on paperwork instead of on what only a person can do: **welcoming the customer, explaining the jet ski and getting boats on the water.**',
        ],
        media: { type: 'illustration', name: 'hours' },
      },
      {
        kind: 'feature',
        n: 2,
        of: 2,
        title: 'And the team becomes the bottleneck',
        bullets: [
          '**The prospects it cannot get to do not book.**',
          'There is a queue at the front desk, and WhatsApp goes unanswered at night.',
          'A point of sale away from the base would cost you another person.',
        ],
        media: { type: 'illustration', name: 'lost' },
        mediaFirst: true,
      },
    ],
  },
  {
    id: 'coste',
    label: 'What it costs',
    slides: [
      {
        kind: 'title',
        title: 'What it costs to leave it unsolved.',
        em: 'leave it unsolved',
        lede: 'Measured at our customers before automating.',
      },
      {
        kind: 'chains',
        title: 'In units that scale to your business',
        rows: [
          {
            label: 'Hours',
            nodes: [
              { k: '8 h', h: 'per 100 bookings', p: 'Of manual work: 5 minutes per booking.' },
              {
                k: '½-1 shift',
                h: 'of your team, every day',
                p: 'At dozens of bookings a day, time not spent on the customer.',
              },
            ],
          },
          {
            label: 'Prospects who do not book',
            nodes: [
              { k: '1 in 10', h: 'waits more than an hour', p: 'And at night nobody answers. Here, whoever replies first gets the booking.' },
              { k: '53 in 100', h: 'WhatsApp conversations are left half-finished', p: 'And nobody chases them.' },
              { k: '€600-1,600', h: 'per 100 conversations', p: 'Chasing them would recover 4-7 bookings. Projection on August at Banana.' },
            ],
          },
          {
            label: 'Away from the base',
            nodes: [
              { k: '1 person', h: 'all day, at every point of sale away from the base', p: 'Which is why almost nobody opens them.' },
            ],
          },
        ],
        note: 'Measured at our customers before automating.',
        calculator: 'Work out what it costs you',
      },
    ],
  },
  {
    id: 'hoy',
    label: 'How it is solved today',
    slides: [
      {
        kind: 'title',
        title: 'Everything out there adds more people, or solves the website and nothing else.',
        em: 'the website and nothing else',
      },
      {
        kind: 'overview',
        title: 'Five ways to solve it today, and why none is enough',
        sub: 'Where each one takes work off your team.',
        layout: 'matrix',
        columns: ['Website', 'Hut', 'WhatsApp'],
        items: [
          {
            h: 'By hand',
            p: 'Calendar, whiteboard, Excel, paper and the owner’s phone. It is how most operate. It holds up to about 30 bookings a day.',
            covers: [false, false, false],
          },
          {
            h: 'More people',
            p: 'Absorbs the peak, but they have to be trained every year and it still does not cover nights or weekends.',
            covers: [false, false, false],
          },
          {
            h: 'A booking engine',
            p: 'TuriTop, FareHarbor, Bookeo, WooCommerce do the website well and connect the OTAs. But they are built for tours and museums: they do not know what a jet ski is, a contract with minors, or a logbook, so at the hut they take no work off anyone. And the website is the small door: at Banana, the engine saw **11%** of what was billed in August. On top of that, if an assistant like ChatGPT finds your website, it cannot book.',
            covers: [true, false, false],
          },
          {
            h: 'A WhatsApp bot',
            p: 'It replies but does not close: it sends people to the website, does not know what is free and does not register the customer who wants to pay at the base.',
            covers: [false, false, false],
          },
          {
            h: 'Build it yourself',
            p: 'Fine for one piece. Taking a whole channel all the way to the end is years of development.',
            covers: [false, false, false],
          },
        ],
        note: 'None reduces the work each booking takes **at the hut or on WhatsApp**.',
      },
    ],
  },
  {
    id: 'cambio',
    label: 'What has changed',
    slides: [
      {
        kind: 'title',
        title: 'Two things have changed, both of them recently.',
        em: 'both of them recently',
        lede: 'Until recently, the only thing software solved was booking through the website.',
      },
      {
        kind: 'overview',
        title: 'What is possible today and was not until recently',
        layout: 'timeline',
        items: [
          {
            k: 'Change 1',
            h: 'The customer already does the paperwork alone',
            p: 'Signing, paying and identifying yourself on a phone or a screen is normal for everyone: they do it at the bank, at the airport and at the burger place. So the contract, the logbook and the payment can leave the front-desk queue, and so **a kiosk can sell without a salesperson next to it**.',
          },
          {
            k: 'Change 2',
            h: 'An AI now really sells',
            p: 'It does not follow a flow tree: it holds a conversation, quotes, checks availability and leaves the customer paying. For the first time WhatsApp can be answered **at 3 a.m.**',
          },
        ],
        note: 'With those two pieces, the hut and WhatsApp can work **the way only the website worked until now**.',
      },
    ],
  },
  {
    id: 'como',
    label: 'How it works',
    slides: [
      {
        kind: 'title',
        title: 'The same process in every channel: choose, give the details, pay and sign.',
        em: 'The same process',
        lede: 'Solnow takes every prospect to a booking that is ready to board. The process is the same in every channel; what changes is who does it.',
      },
      {
        kind: 'story',
        level: 0,
        intro: {
          title: 'One process, in every channel',
          sub: 'Choose, give the details, pay and sign. What changes is who does it.',
        },
        steps: [
          {
            title: 'In each channel, the right one does it',
            bullets: [
              '**On WhatsApp an AI salesperson runs it.** It replies in seconds at any hour, quotes, confirms availability in the chat and sends a link to pay and sign. Your team steps in only when needed.',
              '**On the website the customer does it,** day and night.',
              '**If an assistant like ChatGPT or Claude finds your website, it can book by itself.** Nobody on your team has to reply.',
              '**At the kiosk the customer does it.** At the base it takes away the queue. At a hotel you have an agreement with, it is a point of sale of yours with nobody posted there.',
              '**At the front desk your employee does it, in seconds.** They enter the sale and the customer fills in their details and signs on their phone.',
              '**Hotels and agencies** see what is free and enter the booking themselves. Bookings from **OTAs** (GetYourGuide, Viator) come in with the same contract as the rest.',
            ],
            nodes: ['wa', 'web', 'ia', 'kiosko', 'most', 'colab', 'ota'],
          },
          {
            title: 'They all end the same way',
            bullets: [
              'The customer arrives with their QR, **boards with one scan**, and the logbook fills itself in.',
              'In this industry booking was never short: there is a legal contract, mandatory details, minors and a logbook. **Solnow carries all of that inside the process**, and every channel sells from the same calendar.',
              'So there is very little left to finish by hand afterwards, and no channel steps on another.',
            ],
            nodes: ['cobro', 'contrato', 'qr'],
          },
          {
            title: 'And you see everything without being there',
            bullets: [
              'Because everything runs through the same system: **how many wrote, how many paid, what is in the till at each base and what is on the water.**',
              'And the AI salesperson **chases the conversations that go cold**.',
            ],
            nodes: ['rep', 'mon', 'persigue'],
          },
        ],
      },
      {
        kind: 'overview',
        title: 'And we set it up for you',
        level: 2,
        layout: 'grid',
        intro: 'Fleet, configuration and team training in two weeks.',
        items: [
          { k: '01', h: 'Fleet' },
          { k: '02', h: 'Configuration' },
          { k: '03', h: 'Team training' },
        ],
      },
      { kind: 'title', title: 'Demo', em: 'Demo' },
    ],
  },
  {
    id: 'prueba',
    label: 'How we know it is better',
    slides: [
      {
        kind: 'title',
        title: 'It is in production. Figures from August 2026, the strongest month of the year.',
        em: 'in production',
        lede: 'First what the system does; then two customers by name.',
      },
      {
        kind: 'figure',
        title: 'The AI replies in seconds and closes on its own',
        sub: 'The more it is left alone, the more it closes.',
        figures: [
          {
            type: 'compare',
            title: 'Response time',
            a: { k: '9 s', h: 'the AI, day and night', value: 9 },
            b: { k: '1 h 50', h: 'a team member, on average', value: 6600 },
          },
          {
            type: 'bars',
            title: 'Conversations that close, by how many turns the AI handled alone before a person stepped in',
            items: [
              { label: '0', value: 27, display: '27%' },
              { label: '1', value: 41, display: '41%' },
              { label: '2', value: 45, display: '45%' },
              { label: '3', value: 41, display: '41%' },
              { label: '4', value: 46, display: '46%' },
              { label: '5+', value: 54, display: '54%' },
            ],
            max: 60,
            xLabel: 'turns the AI handled alone',
          },
        ],
        aside: [
          { k: '9 in 10', h: 'agent bookings at Moraira', p: 'Paid without anyone on the team writing a word.' },
        ],
      },
      {
        kind: 'figure',
        title: 'Chasing works',
        sub: 'The customer who went quiet with the payment link in hand.',
        figures: [
          {
            type: 'pairs',
            title: 'What the customer does, depending on whether someone writes',
            beforeLabel: 'If nobody writes',
            afterLabel: 'If someone writes',
            groups: [
              { label: 'Comes back', before: 40, after: 75 },
              { label: 'Books', before: 33, after: 56 },
            ],
          },
        ],
        aside: [{ k: '53 in 100', h: 'WhatsApp conversations are left half-finished', p: 'With no follow-up, nobody chases them.' }],
        asideFirst: true,
      },
      {
        kind: 'case',
        name: 'Banana Summer · Grupo Marinajets',
        profile: '8 bases · mostly front desk · August 2026',
        logo: { src: '/casos/marinajets-logo.webp', alt: 'Grupo Marinajets', w: 202, h: 168 },
        photo: { src: '/casos/marinajets-flota.webp', alt: 'The Grupo Marinajets jet-ski fleet on the pontoon', w: 386, h: 560 },
        lede: '≈ 476 hours of paperwork the team did not do in August.',
        rows: [
          {
            label: 'Hours saved',
            nodes: [
              { k: '114 h', h: 'of WhatsApp', p: 'The AI answers them.' },
              { k: '232 h', h: 'of contracts', p: '36% arrive signed from home.' },
              { k: '130 h', h: 'of boarding', p: 'One scan and the logbook fills itself in.' },
              { k: '≈ 476 h', h: 'in one month', p: 'Estimated from minutes per task.' },
            ],
          },
          {
            label: 'The follow-up',
            nodes: [
              { k: '75%', h: 'come back if someone writes', p: 'Versus 40% who come back on their own.' },
              { k: '≈ 54', h: 'bookings recovered in August', p: 'That would not have closed without a follow-up.' },
              { k: '≈ €11,900', h: 'recovered in one month', p: 'With the follow-up done by hand; the automatic one has been live since September.' },
            ],
          },
        ],
      },
      {
        kind: 'case',
        name: 'Moraira Boats Adventures',
        profile: '1 base · website and agent · August 2026',
        logo: { src: '/logos/morairaboatsadventures.webp', alt: 'Moraira Boats Adventures', w: 338, h: 192 },
        photo: { src: '/casos/moraira-cueva.webp', alt: 'A Moraira Boats trip entering a sea cave', w: 510, h: 560 },
        lede: 'A small team that sells without being there.',
        rows: [
          {
            label: 'Bookings that come in on their own',
            nodes: [
              { k: '9 in 10', h: 'agent bookings paid with no human input', p: 'Nobody on the team writes a word.' },
              { k: '80%', h: 'of WhatsApp turns handled by the AI', p: 'It replies in 14 seconds.' },
            ],
          },
          {
            label: 'Same team',
            nodes: [{ k: '×2.7', h: 'sales conversations from June to August', p: 'Without growing the team.' }],
          },
        ],
      },
      { kind: 'logos', title: 'Operators already running on Solnow', level: 2 },
    ],
  },
  {
    id: 'precio',
    label: 'And it costs',
    slides: [
      {
        kind: 'title',
        title: `One fee per base and a percentage only on what Solnow sells: ${pct(RATES.web)} + ${pct(RATES.agent)}.`,
        em: `${pct(RATES.web)} + ${pct(RATES.agent)}`,
      },
      {
        kind: 'price',
        level: 0,
        fixed: {
          first: `${eur(PLANS.escalar.season.first)} a year for the first base`,
          extra: `${eur(PLANS.escalar.season.extra)} for each additional base`,
          monthly: `Or monthly: ${eur(PLANS.escalar.monthly.first)} for the first and ${eur(PLANS.escalar.monthly.extra)} for each additional. Paid yearly it is ${pct(SEASON_DISCOUNT)} cheaper.`,
        },
        rows: [
          {
            k: pct(RATES.web),
            h: 'Website and kiosk at hotels or partners',
            p: 'Your customer pays it as a booking fee, just as FareHarbor does with its 6%.',
          },
          {
            k: pct(RATES.agent),
            h: 'AI agent, kiosk at your base and OTAs',
            p: 'Where Solnow takes part in your sale.',
          },
          {
            k: '0%',
            h: 'Everything you register yourself',
            p: 'Front desk, phone, links your team sends, partners entered by hand.',
          },
        ],
        note: 'In winter the invoice goes down on its own.',
        calculator: 'Work out your fee',
        alt: `Both plans carry the same core and the same percentages. Despegue: ${eur(PLANS.despegue.season.first)} a year (${eur(PLANS.despegue.monthly.first)} a month), one base. Escalar opens every channel: kiosk, POS, partners and OTAs.`,
      },
    ],
  },
];

export const APPENDIX_EN: Chapter[] = [
  {
    id: 'preguntas',
    label: 'What they always ask',
    slides: [
      {
        kind: 'overview',
        title: 'Three questions that always come up',
        layout: 'grid',
        items: [
          {
            k: '“My team already replies fast”',
            h: 'On average it takes 1 h 50',
            p: 'Because 1 in 10 customers waits more than an hour and at night nobody answers. The AI replies in a median of 9 seconds, day and night.',
          },
          {
            k: '“Does it sell worse than a person?”',
            h: 'The data says the opposite',
            p: 'The more it is left alone, the more it closes: 27% if a person steps in at the first message, 54% from the fifth turn on.',
          },
          {
            k: '“And in winter?”',
            h: `The fee is ${eur(PLANS.escalar.monthly.first)} a month for the first base`,
            p: 'The rest is a percentage only on what Solnow sells. No minimums: in winter the invoice goes down on its own.',
          },
        ],
      },
    ],
  },
];

export const UI_EN: NarrativaUI = {
  meta: { title: 'The Solnow narrative', description: 'The Solnow sales narrative, in the order the operator needs to hear it.' },
  cover: {
    title: 'From prospect to a booking that is ready to board, with the least human work.',
    em: 'a booking that is ready to board',
    lede: 'We help high-volume water-activity businesses turn prospects into bookings, across all their channels.',
  },
  rail: { chapters: 'Chapters', appendix: 'Appendix' },
  logos: { inProduction: 'In production' },
  price: { eyebrow: 'Fee per base · Escalar', variable: 'A percentage only on what Solnow sells', allIncluded: 'No minimums.' },
  zoom: { close: 'Close', hint: 'Esc to go back to the map', nodeAria: 'see in detail' },
  presenter: {
    title: 'Presenter mode',
    hint: 'Open and close with P P (twice), ⌥⇧P or ⌘⇧P; on a phone, tap the logo three times. What you tick is saved in this browser and in the link.',
    levels: [
      { label: 'Summary', hint: 'Only the cover and the idea of each chapter. Ten minutes.' },
      { label: 'Presentation', hint: 'The whole narrative, without the detail that only comes out if they ask.' },
      { label: 'Full detail', hint: 'Everything, including the supporting slides.' },
    ],
    appendixPrefix: 'Appendix · ',
    byLevel: 'Hidden by the detail level',
    showAll: 'Show everything',
    copyLink: 'Copy link with this selection',
    pdf: 'Download PDF',
    pdfHint: 'One page per slide, landscape, with this selection. In the dialog choose “Save as PDF” and no margins.',
    language: 'Language',
    labels: { cover: 'Cover', logos: 'Logos' },
  },
  calc: {
    eyebrow: 'What it costs · your business',
    title: 'What it costs you today',
    intro: 'Three figures from your season. The units are the ones measured at our customers before automating.',
    bookings: 'Bookings a day in season',
    chats: 'WhatsApp conversations a day',
    months: 'Months of season',
    monthsUnit: 'months',
    hours: 'Hours',
    conversations: 'Conversations',
    hoursPerDay: 'h a day',
    hoursPerDayH: 'of manual work',
    hoursPerSeason: 'h over the season, at {min} min per booking.',
    hires: 'shifts',
    hiresOne: 'shift',
    hiresH: 'of your team, every day',
    hiresP: 'Time not spent on the customer.',
    slowH: 'wait more than an hour',
    slowP: 'And at night nobody answers. Whoever replies first gets the booking.',
    perDay: 'a day',
    perMonth: 'a month',
    coolH: 'are left half-finished',
    coolP: 'Chasing them would recover {range}.',
    lostH: 'a month that nobody chases',
    lostP: '{range} over the season.',
    totalP: 'of manual work over the season, and {range} in bookings nobody chases.',
    hint: 'Estimate using the narrative’s units · Esc to go back',
  },
  pricing: {
    eyebrow: 'And it costs · your business',
    billing: 'Billing',
    roiEyebrow: 'Your estimated return',
    roiIntro: 'Three more figures. What leaving it unsolved costs you today, in the units of the “What it costs” chapter, against what you would pay.',
    roiHires: 'People you do not have to hire',
    roiLost: 'Bookings that go cold today and the follow-up recovers',
    roiTotal: 'What you get back per season',
    roiPay: 'What Solnow charges a year, your share and your customer’s',
    roiBig: 'estimated return on what you pay. Not counting what is never measured: till, nights, languages.',
    hint: 'The same formulas as the website · Estimate using the narrative’s units · Esc to go back',
  },
  ill: {
    channels: ['Front desk', 'WhatsApp', 'Website', 'Agency', 'OTA'],
    steps: ['Reply', 'Quote', 'Take details', 'Contract', 'Charge', 'Board'],
    chainCaption: 'Minutes of a person · every booking · every day',
    day: { messages: 'Messages', quote: 'Quote', data: 'Details', contract: 'Contract', charge: 'Charge', board: 'Board' },
    legendPaper: 'Paperwork and payment',
    legendMessages: 'Answering messages',
    chats: [
      { who: 'Laura', t: 'Hi! Do you have 2 jet skis tomorrow at 12?', when: '3 min ago', state: 'Unanswered' },
      { who: 'Marco', t: 'Do you have availability Saturday?', when: '40 min ago', state: 'Unanswered' },
      { who: 'Chloé', t: 'OK, and how much would an hour be?', when: '2 h ago', state: 'Went cold' },
      { who: 'Iván', t: 'Can you send me the link to pay?', when: 'yesterday', state: 'Went cold' },
      { who: 'Sophie', t: 'Nous sommes 6, c’est possible ?', when: 'yesterday 02:14', state: 'At night, nobody' },
    ],
    inbox: 'WhatsApp · Bookings',
    inboxOpen: '5 open',
    unknown: ['How many wrote today?', 'How many paid?', 'What is in the till?', 'What is happening at the other base?'],
    unknownCaption: 'Rebuilt by hand · late · or never known',
  },
  fmt: { locale: 'en-US' },
};
