import type { ProductKey } from '@/content/products';
import { PLANS, RATES, SEASON_DISCOUNT } from '@/lib/pricingCalc';

/**
 * La narrativa comercial de Solnow, en el orden en que el operador la tiene que
 * oír (Kazanjy): problema → quién → coste → cómo se resuelve hoy → qué cambió →
 * cómo funciona → prueba → precio. La lee el tour de `/es/narrativa`.
 *
 * Fuente: la nota «Narrativa (orden Kazanjy)» del vault de Obsidian (versión
 * vigente desde el 10-dic-2026). Se copia fiel; si una cifra cambia, cambia
 * primero allí. Las de precio no se escriben: la cuota sale de `PLANS` y los
 * porcentajes por canal de `RATES`, para que el deck no se desfase de la web.
 *
 * Es un deck, y un deck nunca está terminado: cada capítulo es una lista de
 * diapositivas hechas con tres plantillas (título, resumen, feature). Añadir
 * una diapositiva es añadir un objeto aquí; no hace falta tocar componentes.
 *
 * Marcado inline: `**negrita**` en cualquier texto se pinta como énfasis.
 */

export interface SlideImage {
  src: string;
  alt: string;
  w: number;
  h: number;
}

export interface SlideTitle {
  kind: 'title';
  /** Titular. `em` es el tramo que va en cursiva de marca. */
  title: string;
  em?: string;
  lede?: string;
  /** Foto a la derecha del titular; sin ella, el titular ocupa el ancho. */
  image?: SlideImage;
  /** Tarjetas de cliente bajo el titular (la prueba: «hay otros como tú»). */
  clients?: { name: string; profile: string; logo: SlideImage }[];
}

export interface OverviewItem {
  /** Cifra grande o rótulo corto (en `stats`, `chain`, `timeline`, `split`). */
  k?: string;
  h: string;
  p?: string;
  /** Solo en `matrix`: qué columnas cubre, en el orden de `columns`. */
  covers?: boolean[];
  /** Solo en `split`: la columna que se destaca en tinta. */
  accent?: boolean;
}

export interface SlideOverview {
  kind: 'overview';
  title: string;
  sub?: string;
  /** Párrafo antes de la lista. */
  intro?: string;
  layout: 'list' | 'grid' | 'stats' | 'chain' | 'matrix' | 'timeline' | 'split';
  /** Solo en `matrix`: cabeceras de columna. */
  columns?: string[];
  items: OverviewItem[];
  /** Cierre de la diapositiva, después de la lista. */
  note?: string;
}

export interface SlideFeature {
  kind: 'feature';
  /** Número de escalón, cuando la diapositiva es uno de una serie. */
  n?: number;
  of?: number;
  title: string;
  sub?: string;
  bullets: string[];
  media:
    | { type: 'mock'; area: ProductKey; secondary?: boolean }
    | { type: 'flow' }
    | { type: 'image'; image: SlideImage }
    | { type: 'illustration'; name: 'channels' | 'hours' | 'lost' | 'unknown' };
  /** Frase que se destaca bajo los bullets. */
  callout?: string;
  mediaFirst?: boolean;
}

export interface ChainNode {
  /** La cifra. */
  k: string;
  h: string;
  p?: string;
  /** Sin cifra conocida: se pinta apagado, con «?». */
  unknown?: boolean;
}

/** Filas de cifras encadenadas por causa → efecto. */
export interface SlideChains {
  kind: 'chains';
  title: string;
  sub?: string;
  rows: { label: string; nodes: ChainNode[] }[];
  note?: string;
  /** Botón que abre la calculadora «cuánto te cuesta hoy» (nivel de detalle del prospecto). */
  calculator?: string;
}

/** Una cifra dibujada. Cada figura lleva su título corto. */
export type Figure =
  | { type: 'bars'; title: string; items: { label: string; value: number; display: string }[]; max: number; xLabel?: string }
  | { type: 'compare'; title: string; a: { k: string; h: string; value: number }; b: { k: string; h: string; value: number } }
  | {
      type: 'pairs';
      title: string;
      beforeLabel: string;
      afterLabel: string;
      groups: { label: string; before: number; after: number }[];
    }
  | { type: 'trend'; title: string; items: { label: string; value: number; display: string }[]; max: number };

/** Un cliente con nombre: logo, perfil, foto y sus cifras concretas. */
export interface SlideCase {
  kind: 'case';
  name: string;
  profile: string;
  logo: SlideImage;
  photo?: SlideImage;
  lede: string;
  /** Sus cifras, encadenadas: las de la izquierda producen la de la derecha. */
  rows: { label: string; nodes: ChainNode[] }[];
}

/** Una o dos figuras, con tiles de apoyo opcionales al lado. */
export interface SlideFigure {
  kind: 'figure';
  title: string;
  sub?: string;
  figures: Figure[];
  aside?: OverviewItem[];
  /** Los tiles van antes que las figuras: el dato de contexto se lee primero. */
  asideFirst?: boolean;
  note?: string;
}

/** Ficha propia de un nodo del grafo (misma forma que `ZoomArea` en `ZoomOverlay`). */
export interface ZoomAreaCard {
  eyebrow: string;
  title: string;
  lede: string;
  bullets: string[];
  photos?: SlideImage[];
  noMock?: boolean;
}

/** Un paso del relato sobre el grafo: qué nodos enciende y por qué lado entra. */
export interface StoryStep {
  title: string;
  bullets: string[];
  callout?: string;
  /** Ids de nodos del grafo (`product.graph` en `messages/es.json`). */
  nodes: string[];
}

/**
 * El bucle de recuperación del grafo, solo en el tour: cuelga bajo la cadena y
 * vuelve a WhatsApp. Es el primer dividendo del dato (el sistema vende solo),
 * y sin él ese paso se contaba con palabras. El hub de producto no lo pinta
 * todavía; cuando se decida, va a `product.graph.loop` en `messages/*.json`.
 */
export const STORY_LOOP = {
  loopLabel: 'Bucle de recuperación',
  loopPosition: 'above' as const,
  loop: { id: 'persigue', label: 'Persigue', sub: 'recupera lo que se enfría', area: 'persigue' as ProductKey },
  /**
   * Canales que el tour añade a los del hub: el kiosco (en la base y en
   * hoteles), las OTAs y los asistentes de IA, que reservan por la web. Los dos
   * últimos se pintan con los logos de sus marcas (`flowIcons.tsx`).
   */
  extraChannels: [
    { id: 'kiosko', label: 'Kiosco', sub: 'autoservicio · base y hoteles', area: 'tpv' as ProductKey },
    { id: 'ota', label: 'OTAs', sub: 'GetYourGuide, Viator y otras', area: 'colaboradores' as ProductKey },
    { id: 'ia', label: 'Asistentes IA', sub: 'ChatGPT, Claude y otros', area: 'motor' as ProductKey },
  ],
  /** Orden de los canales en la fila: los que no pide nadie de tu equipo, primero. */
  channelOrder: ['wa', 'web', 'ia', 'kiosko', 'most', 'colab', 'ota'],
  /**
   * Fichas propias de un nodo, para el zoom: mandan sobre la de su área. El
   * kiosco no es el mostrador, y un asistente de IA no es el motor web aunque
   * reserve por él.
   */
  nodeCards: {
    kiosko: {
      eyebrow: 'Kiosco',
      title: 'Un punto de venta tuyo, sin poner a nadie allí',
      lede: 'El cliente elige, paga y firma en la pantalla, y tu equipo entrega la moto.',
      bullets: [
        '**En la base quita cola.**',
        '**En un hotel con el que tú tengas acuerdo,** es un punto de venta tuyo sin poner a nadie allí.',
        'Vende del mismo calendario que el resto de canales, y la reserva termina igual: QR, embarque con un escaneo y libro de registro.',
      ],
      photos: [
        { src: '/assets/kiosko-base.jpg', alt: 'Un kiosco de autoservicio junto a la puerta de una base de alquiler de motos de agua', w: 1344, h: 768 },
        { src: '/assets/kiosko-hotel.jpg', alt: 'Un kiosco de autoservicio de actividades acuáticas en una zona de paso, lejos de la base', w: 768, h: 1365 },
      ],
      noMock: true,
    },
    ia: {
      eyebrow: 'Asistentes de IA',
      title: 'Si un asistente encuentra tu web, puede reservar él mismo',
      lede: 'ChatGPT, Claude y los que vengan: quien pregunta a un asistente por una actividad puede acabar con la reserva hecha, por el mismo proceso que en la web.',
      bullets: ['Nadie de tu equipo tiene que contestar.', 'Vende del mismo calendario y con el mismo contrato que el resto de canales.'],
    },
  } as Record<string, ZoomAreaCard>,
  /**
   * El tour reordena las salidas del hub: la monitorización entra en la
   * cadena operativa y el reporting pasa a ser el dato que lo recoge todo,
   * del que sale Persigue.
   */
  toChain: ['mon'],
  asData: { id: 'rep', sub: 'lo ves todo sin estar: canales, cobros, flota y caja' },
  dataLabel: 'El dato',
  /** Persigue vuelve a WhatsApp y a la web (los checkouts abandonados). */
  loopTo: ['wa', 'web'],
};

/** El grafo del producto fijo en pantalla y los pasos leyéndolo por partes. */
export interface SlideStory {
  kind: 'story';
  /** Primera parada: el grafo entero, con un titular encima. */
  intro: { title: string; sub?: string };
  steps: StoryStep[];
}

export interface SlideLogos {
  kind: 'logos';
  title: string;
}

export interface SlidePrice {
  kind: 'price';
  /** Opcional: sin él, la tabla de condiciones se explica sola. */
  title?: string;
  /** El fijo, en temporada (lo que se factura a casi todos) y, en pequeño, al mes. */
  fixed: { first: string; extra: string; monthly: string };
  rows: { k: string; h: string; p: string }[];
  /**
   * El agente, en una franja aparte debajo de las dos tarjetas. Como tercera
   * fila del variable se leía como una comisión más sumada a la online; es un
   * vendedor que ya viene incluido y solo cobra lo que él mismo cobra.
   */
  note: string;
  /** Despegue, en una línea discreta: casi nadie va ahí, pero existe. */
  alt: string;
  /** Botón que abre la calculadora de precio en un modal; sin él, no se pinta. */
  calculator?: string;
}

/**
 * Nivel de detalle (Kazanjy, «zoom in, zoom out»): 0 la idea del capítulo,
 * 1 la narrativa entera, 2 el apoyo que solo sale si preguntan. Sin `level`,
 * una portada es 0 y el resto 1. El modo presentador elige hasta dónde bajar.
 */
export type Level = 0 | 1 | 2;

export type Slide = (
  | SlideTitle
  | SlideOverview
  | SlideFeature
  | SlideChains
  | SlideFigure
  | SlideCase
  | SlideStory
  | SlideLogos
  | SlidePrice
) & { level?: Level };

export interface Chapter {
  id: string;
  /** Rótulo corto del índice lateral. */
  label: string;
  slides: Slide[];
}

/**
 * Textos de interfaz del tour (portada, índice, panel del presentador,
 * modales, calculadoras e ilustraciones). Van por idioma junto al contenido,
 * no en `messages/*.json`: son de una página privada y no tienen que viajar
 * en el HTML del resto del sitio.
 */
export interface NarrativaUI {
  meta: { title: string; description: string };
  cover: { title: string; em: string; lede: string };
  rail: { chapters: string; appendix: string };
  logos: { inProduction: string };
  price: { eyebrow: string; variable: string; allIncluded: string };
  zoom: { close: string; hint: string; nodeAria: string };
  presenter: {
    title: string;
    hint: string;
    levels: { label: string; hint: string }[];
    appendixPrefix: string;
    byLevel: string;
    showAll: string;
    copyLink: string;
    pdf: string;
    pdfHint: string;
    language: string;
    labels: { cover: string; logos: string };
  };
  calc: {
    eyebrow: string;
    title: string;
    intro: string;
    bookings: string;
    chats: string;
    months: string;
    monthsUnit: string;
    hours: string;
    conversations: string;
    hoursPerDay: string;
    hoursPerDayH: string;
    hoursPerSeason: string;
    hires: string;
    hiresOne: string;
    hiresH: string;
    hiresP: string;
    slowH: string;
    slowP: string;
    perDay: string;
    perMonth: string;
    coolH: string;
    coolP: string;
    lostH: string;
    lostP: string;
    totalP: string;
    hint: string;
  };
  pricing: {
    eyebrow: string;
    billing: string;
    roiEyebrow: string;
    roiIntro: string;
    roiHires: string;
    roiLost: string;
    roiTotal: string;
    roiPay: string;
    roiBig: string;
    hint: string;
  };
  ill: {
    channels: string[];
    steps: string[];
    chainCaption: string;
    day: { messages: string; quote: string; data: string; contract: string; charge: string; board: string };
    legendPaper: string;
    legendMessages: string;
    chats: { who: string; t: string; when: string; state: string }[];
    inbox: string;
    inboxOpen: string;
    unknown: string[];
    unknownCaption: string;
  };
  fmt: { locale: string };
}

export const UI_ES: NarrativaUI = {
  meta: { title: 'La narrativa de Solnow', description: 'La narrativa comercial de Solnow, en el orden en que el operador la tiene que oír.' },
  cover: {
    title: 'De interesado a reserva lista para embarcar, con el mínimo trabajo humano.',
    em: 'reserva lista para embarcar',
    lede: 'Ayudamos a las empresas de actividades acuáticas con alto volumen a convertir interesados en reservas, en todos sus canales.',
  },
  rail: { chapters: 'Capítulos', appendix: 'Apéndice' },
  logos: { inProduction: 'En producción' },
  price: { eyebrow: 'Cuota por base · Escalar', variable: 'Un porcentaje solo sobre lo que vende Solnow', allIncluded: 'Sin mínimos.' },
  zoom: { close: 'Cerrar', hint: 'Esc para volver al grafo', nodeAria: 'ver en detalle' },
  presenter: {
    title: 'Modo presentador',
    hint: 'Abre y cierra con P P (dos veces), ⌥⇧P o ⌘⇧P; en el móvil, tres toques en el logo. Lo que marques se guarda en este navegador y en el enlace.',
    levels: [
      { label: 'Resumen', hint: 'Solo la portada y la idea de cada capítulo. Diez minutos.' },
      { label: 'Presentación', hint: 'La narrativa entera, sin el detalle que solo sale si preguntan.' },
      { label: 'Detalle completo', hint: 'Todo, incluidas las diapositivas de apoyo.' },
    ],
    appendixPrefix: 'Apéndice · ',
    byLevel: 'Oculta por el nivel de detalle',
    showAll: 'Mostrar todo',
    copyLink: 'Copiar enlace con esta selección',
    pdf: 'Descargar PDF',
    pdfHint: 'Una página por diapositiva, apaisada, con esta selección. En el diálogo elige «Guardar como PDF» y sin márgenes.',
    language: 'Idioma',
    labels: { cover: 'Portada', logos: 'Logos' },
  },
  calc: {
    eyebrow: 'Qué cuesta · tu negocio',
    title: 'Cuánto te cuesta hoy',
    intro: 'Tres datos de tu temporada. Las unidades son las medidas en nuestros clientes antes de automatizar.',
    bookings: 'Reservas al día en temporada',
    chats: 'Conversaciones de WhatsApp al día',
    months: 'Meses de temporada',
    monthsUnit: 'meses',
    hours: 'Horas',
    conversations: 'Conversaciones',
    hoursPerDay: 'h al día',
    hoursPerDayH: 'de trabajo a mano',
    hoursPerSeason: 'h en la temporada, a {min} min por reserva.',
    hires: 'jornadas',
    hiresOne: 'jornada',
    hiresH: 'de tu equipo, cada día',
    hiresP: 'Tiempo que no se dedica al cliente.',
    slowH: 'esperan más de una hora',
    slowP: 'Y de noche nadie contesta. El que responde primero se lleva la reserva.',
    perDay: 'al día',
    perMonth: 'al mes',
    coolH: 'se quedan a medias',
    coolP: 'Perseguirlas recuperaría {range}.',
    lostH: 'al mes que nadie persigue',
    lostP: '{range} en la temporada.',
    totalP: 'de trabajo a mano en la temporada, y {range} en reservas que nadie persigue.',
    hint: 'Estimación con las unidades de la narrativa · Esc para volver',
  },
  pricing: {
    eyebrow: 'Y cuesta · tu negocio',
    billing: 'Modalidad de pago',
    roiEyebrow: 'Tu retorno estimado',
    roiIntro: 'Tres datos más. Lo que te cuesta hoy no resolverlo, con las unidades del capítulo «Qué cuesta», frente a lo que pagarías.',
    roiHires: 'Gente que no hay que contratar',
    roiLost: 'Reservas que hoy se enfrían y el persigue recupera',
    roiTotal: 'Lo que recuperas por temporada',
    roiPay: 'Lo que cobra Solnow al año, tu parte y la de tu cliente',
    roiBig: 'de retorno estimado sobre lo que pagas. Sin contar lo que no se mide: caja, noche, idiomas.',
    hint: 'Las mismas fórmulas que la web · Estimación con las unidades de la narrativa · Esc para volver',
  },
  ill: {
    channels: ['Mostrador', 'WhatsApp', 'Web', 'Agencia', 'OTA'],
    steps: ['Contestar', 'Cotizar', 'Tomar datos', 'Contrato', 'Cobrar', 'Embarcar'],
    chainCaption: 'Minutos de una persona · cada reserva · cada día',
    day: { messages: 'Mensajes', quote: 'Cotizar', data: 'Datos', contract: 'Contrato', charge: 'Cobrar', board: 'Embarcar' },
    legendPaper: 'Papeleo y cobro',
    legendMessages: 'Contestar mensajes',
    chats: [
      { who: 'Laura', t: 'Hola! ¿Tenéis 2 motos mañana a las 12?', when: 'hace 3 min', state: 'Sin contestar' },
      { who: 'Marco', t: 'Do you have availability Saturday?', when: 'hace 40 min', state: 'Sin contestar' },
      { who: 'Chloé', t: 'Vale, ¿y cuánto sería una hora?', when: 'hace 2 h', state: 'Se enfrió' },
      { who: 'Iván', t: '¿Me pasas el enlace para pagar?', when: 'ayer', state: 'Se enfrió' },
      { who: 'Sophie', t: 'Nous sommes 6, c’est possible ?', when: 'ayer 02:14', state: 'De noche, nadie' },
    ],
    inbox: 'WhatsApp · Reservas',
    inboxOpen: '5 sin cerrar',
    unknown: ['¿Cuántos escribieron hoy?', '¿Cuántos pagaron?', '¿Qué hay en caja?', '¿Qué pasa en la otra base?'],
    unknownCaption: 'Se reconstruye a mano · tarde · o no se sabe',
  },
  fmt: { locale: 'es-ES' },
};

const eur = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: true })} €`;
const pct = (p: number) => `${Math.round(p * 100)}\u00a0%`;

export const CHAPTERS: Chapter[] = [
  {
    id: 'problema',
    label: 'El problema',
    slides: [
      {
        kind: 'title',
        title: 'Cada reserva pide demasiado trabajo humano.',
        em: 'demasiado trabajo humano',
        image: {
          src: '/assets/mostrador-papel.jpg',
          alt: 'Un empleado rellena un contrato en papel en la caseta mientras la cola espera al sol',
          w: 1680,
          h: 916,
        },
      },
      {
        kind: 'feature',
        title: 'Entre por donde entre, los mismos trámites',
        bullets: ['Hay que contestar, cotizar, tomar los datos, firmar el contrato y cobrar. **Son minutos de una persona por reserva.**'],
        media: { type: 'illustration', name: 'channels' },
        mediaFirst: true,
      },
      {
        kind: 'feature',
        n: 1,
        of: 2,
        title: 'A decenas de reservas al día, eso se come al equipo',
        bullets: [
          'Pasa la jornada en trámites en vez de en lo que solo puede hacer una persona: **recibir al cliente, explicarle la moto y sacar barcos al agua.**',
        ],
        media: { type: 'illustration', name: 'hours' },
      },
      {
        kind: 'feature',
        n: 2,
        of: 2,
        title: 'Y el equipo se convierte en el cuello de botella',
        bullets: [
          '**Los interesados que no llega a atender no reservan.**',
          'Hay cola en el mostrador y el WhatsApp se queda sin contestar de noche.',
          'Un punto de venta fuera de la base te pediría otra persona.',
        ],
        media: { type: 'illustration', name: 'lost' },
        mediaFirst: true,
      },
    ],
  },
  // «Quién lo tiene» no va: en una presentación de ventas ya está implícito, el
  // prospecto es quien lo tiene. El bloque sigue en la nota de Obsidian.
  {
    id: 'coste',
    label: 'Qué cuesta',
    slides: [
      {
        kind: 'title',
        title: 'Qué cuesta no resolverlo.',
        em: 'no resolverlo',
        lede: 'Medido en nuestros clientes antes de automatizar.',
      },
      {
        kind: 'chains',
        title: 'En unidades que escalan a tu negocio',
        rows: [
          {
            label: 'Horas',
            nodes: [
              { k: '8 h', h: 'cada 100 reservas', p: 'De trabajo a mano: 5 minutos por reserva.' },
              {
                k: '½-1 jornada',
                h: 'de tu equipo, cada día',
                p: 'A decenas de reservas al día, tiempo que no se dedica al cliente.',
              },
            ],
          },
          {
            label: 'Interesados que no reservan',
            nodes: [
              { k: '1 de cada 10', h: 'espera más de una hora', p: 'Y de noche nadie contesta. Aquí el que responde primero se lleva la reserva.' },
              { k: '53 de cada 100', h: 'conversaciones de WhatsApp se quedan a medias', p: 'Y nadie las persigue.' },
              { k: '600-1.600 €', h: 'cada 100 conversaciones', p: 'Perseguirlas recuperaría 4-7 reservas. Proyección sobre agosto en Banana.' },
            ],
          },
          {
            label: 'Fuera de la base',
            nodes: [
              { k: '1 persona', h: 'todo el día, en cada punto de venta fuera de la base', p: 'Por eso casi nadie los abre.' },
            ],
          },
        ],
        note: 'Medido en nuestros clientes antes de automatizar.',
        calculator: 'Calcula lo que te cuesta a ti',
      },
    ],
  },
  {
    id: 'hoy',
    label: 'Cómo se resuelve hoy',
    slides: [
      {
        kind: 'title',
        title: 'Todo lo que hay pone más gente, o resuelve la web y nada más.',
        em: 'la web y nada más',
      },
      {
        kind: 'overview',
        title: 'Cinco maneras de resolverlo hoy, y por qué no alcanzan',
        sub: 'Dónde le quita trabajo a tu equipo cada una.',
        layout: 'matrix',
        columns: ['Web', 'Caseta', 'WhatsApp'],
        items: [
          {
            h: 'A mano',
            p: 'Calendario, pizarra, Excel, papel y el móvil del dueño. Es como funciona la mayoría. Aguanta hasta unas 30 reservas al día.',
            covers: [false, false, false],
          },
          {
            h: 'Más gente',
            p: 'Absorbe el pico, pero hay que formarla cada año y sigue sin cubrir la noche ni el fin de semana.',
            covers: [false, false, false],
          },
          {
            h: 'Un motor de reservas',
            p: 'TuriTop, FareHarbor, Bookeo, WooCommerce hacen bien la web y conectan las OTAs. Pero están hechos para tours y museos: no saben qué es una moto, un contrato con menores ni un libro de registro, así que en la caseta no le quitan trabajo a nadie. Y la web es la puerta pequeña: en Banana, el motor vio el **11 %** de lo facturado en agosto. Además, si un asistente como ChatGPT encuentra tu web, no puede reservar.',
            covers: [true, false, false],
          },
          {
            h: 'Un bot de WhatsApp',
            p: 'Contesta pero no cierra: manda a la web, no sabe qué hay libre y no registra al que quiere pagar en la base.',
            covers: [false, false, false],
          },
          {
            h: 'Hacerlo uno mismo',
            p: 'Vale para una pieza. Llevar un canal entero hasta el final son años de desarrollo.',
            covers: [false, false, false],
          },
        ],
        note: 'Ninguna reduce el trabajo que pide cada reserva **en la caseta ni en el WhatsApp**.',
      },
    ],
  },
  {
    id: 'cambio',
    label: 'Qué ha cambiado',
    slides: [
      {
        kind: 'title',
        title: 'Han cambiado dos cosas, y las dos son recientes.',
        em: 'las dos son recientes',
        lede: 'Hasta hace poco, lo único que el software resolvía era la reserva por la web.',
      },
      {
        kind: 'overview',
        title: 'Lo que hoy se puede y hasta hace poco no',
        layout: 'timeline',
        items: [
          {
            k: 'Cambio 1',
            h: 'El cliente ya hace el trámite él solo',
            p: 'Firmar, pagar e identificarse en el móvil o en una pantalla es normal para todo el mundo: lo hace en el banco, en el aeropuerto y en la hamburguesería. Por eso el contrato, el libro de registro y el cobro pueden salir de la cola del mostrador, y por eso **un kiosco puede vender sin un vendedor al lado**.',
          },
          {
            k: 'Cambio 2',
            h: 'Una IA ya vende de verdad',
            p: 'No sigue un árbol de flujos: mantiene una conversación, cotiza, mira disponibilidad y deja al cliente pagando. Por primera vez se puede atender el WhatsApp **a las 3 de la mañana**.',
          },
        ],
        note: 'Con esas dos piezas, la caseta y el WhatsApp pueden funcionar **como hasta ahora solo funcionaba la web**.',
      },
    ],
  },
  {
    id: 'como',
    label: 'Cómo funciona',
    slides: [
      {
        kind: 'title',
        title: 'El mismo proceso en todos los canales: elegir, dar los datos, pagar y firmar.',
        em: 'El mismo proceso',
        lede: 'Solnow lleva a cada interesado hasta una reserva lista para embarcar. El proceso es el mismo en todos los canales; lo que cambia es quién lo hace.',
      },
      {
        kind: 'story',
        level: 0,
        intro: {
          title: 'Un mismo proceso, en todos los canales',
          sub: 'Elegir, dar los datos, pagar y firmar. Lo que cambia es quién lo hace.',
        },
        steps: [
          {
            title: 'En cada canal lo hace quien toca',
            bullets: [
              '**En WhatsApp lo lleva un vendedor de IA.** Contesta en segundos a cualquier hora, cotiza, confirma la disponibilidad en el chat y manda un enlace para pagar y firmar. Tu equipo entra solo cuando hace falta.',
              '**En la web lo hace el cliente,** de día y de noche.',
              '**Si un asistente como ChatGPT o Claude encuentra tu web, puede reservar él mismo.** Nadie de tu equipo tiene que contestar.',
              '**En el kiosco lo hace el cliente.** En la base quita cola. En un hotel con el que tú tengas acuerdo, es un punto de venta tuyo sin poner a nadie allí.',
              '**En el mostrador lo hace tu empleado, en segundos.** Carga la venta y el cliente mete sus datos y firma en su móvil.',
              '**Hoteles y agencias** ven qué hay libre y cargan la reserva ellos mismos. Las de **las OTAs** (GetYourGuide, Viator) entran con el mismo contrato que las demás.',
            ],
            nodes: ['wa', 'web', 'ia', 'kiosko', 'most', 'colab', 'ota'],
          },
          {
            title: 'Todas terminan igual',
            bullets: [
              'El cliente llega con su QR, **embarca con un escaneo** y el libro de registro se rellena solo.',
              'En este sector reservar nunca fue corto: hay contrato legal, datos obligatorios, menores y libro de registro. **Solnow lleva todo eso dentro del proceso**, y todos los canales venden del mismo calendario.',
              'Por eso queda muy poco que terminar a mano después, y ningún canal pisa a otro.',
            ],
            nodes: ['cobro', 'contrato', 'qr'],
          },
          {
            title: 'Y lo ves todo sin estar',
            bullets: [
              'Como todo pasa por el mismo sistema: **cuántos escribieron, cuántos pagaron, qué hay en caja en cada base y qué está en el agua.**',
              'Y el vendedor de IA **persigue las conversaciones que se enfrían**.',
            ],
            nodes: ['rep', 'mon', 'persigue'],
          },
        ],
      },
      {
        kind: 'overview',
        title: 'Y lo instalamos nosotros',
        level: 2,
        layout: 'grid',
        intro: 'Flota, configuración y formación del equipo en dos semanas.',
        items: [
          { k: '01', h: 'Flota' },
          { k: '02', h: 'Configuración' },
          { k: '03', h: 'Formación del equipo' },
        ],
      },
      { kind: 'title', title: 'Demo', em: 'Demo' },
    ],
  },
  {
    id: 'prueba',
    label: 'Cómo sabemos que es mejor',
    slides: [
      // Primero el sistema, en cuatro datos: respuesta, cierre según los turnos
      // de la IA, reservas que se pagan solas y el persigue. Después, los dos
      // clientes con nombre y foto.
      {
        kind: 'title',
        title: 'Está en producción. Cifras de agosto de 2026, el mes más fuerte del año.',
        em: 'en producción',
        lede: 'Primero lo que hace el sistema; después, dos clientes con nombre.',
      },
      {
        kind: 'figure',
        title: 'La IA responde en segundos y cierra sola',
        sub: 'Cuanto más se la deja sola, más cierra.',
        figures: [
          {
            type: 'compare',
            title: 'Tiempo de respuesta',
            a: { k: '9 s', h: 'la IA, de día y de noche', value: 9 },
            b: { k: '1 h 50', h: 'una persona del equipo, de media', value: 6600 },
          },
          {
            type: 'bars',
            title: 'Conversaciones que cierran, según los turnos que la IA lleva sola antes de que entre una persona',
            items: [
              { label: '0', value: 27, display: '27 %' },
              { label: '1', value: 41, display: '41 %' },
              { label: '2', value: 45, display: '45 %' },
              { label: '3', value: 41, display: '41 %' },
              { label: '4', value: 46, display: '46 %' },
              { label: '5+', value: 54, display: '54 %' },
            ],
            max: 60,
            xLabel: 'turnos que la IA llevó sola',
          },
        ],
        aside: [
          { k: '9 de cada 10', h: 'reservas del agente en Moraira', p: 'Se pagan sin que nadie del equipo escriba una palabra.' },
        ],
      },
      {
        kind: 'figure',
        title: 'Perseguir funciona',
        sub: 'El cliente que calló con el enlace de pago en la mano.',
        figures: [
          {
            type: 'pairs',
            title: 'Qué hace el cliente, según se le escriba o no',
            beforeLabel: 'Si no se le escribe',
            afterLabel: 'Si se le escribe',
            groups: [
              { label: 'Vuelve', before: 40, after: 75 },
              { label: 'Reserva', before: 33, after: 56 },
            ],
          },
        ],
        aside: [{ k: '53 de cada 100', h: 'conversaciones de WhatsApp se quedan a medias', p: 'Sin seguimiento, nadie las persigue.' }],
        asideFirst: true,
      },

      // ── Dos clientes con nombre ──
      {
        kind: 'case',
        name: 'Banana Summer · Grupo Marinajets',
        profile: '8 bases · mucho mostrador · agosto 2026',
        logo: { src: '/casos/marinajets-logo.webp', alt: 'Grupo Marinajets', w: 202, h: 168 },
        photo: { src: '/casos/marinajets-flota.webp', alt: 'La flota de motos de agua de Grupo Marinajets en el pantalán', w: 386, h: 560 },
        lede: '≈ 476 horas de trámites que el equipo no hizo en agosto.',
        rows: [
          {
            label: 'Horas ahorradas',
            nodes: [
              { k: '114 h', h: 'de WhatsApp', p: 'Las contesta la IA.' },
              { k: '232 h', h: 'de contratos', p: 'El 36 % llega firmado desde casa.' },
              { k: '130 h', h: 'de embarque', p: 'Un escaneo y el libro de registro se rellena solo.' },
              { k: '≈ 476 h', h: 'en un mes', p: 'Estimadas por minutos de tarea.' },
            ],
          },
          {
            label: 'El persigue',
            nodes: [
              { k: '75 %', h: 'vuelve si se le escribe', p: 'Frente al 40 % que vuelve solo.' },
              { k: '≈ 54', h: 'reservas recuperadas en agosto', p: 'Que sin seguimiento no habrían cerrado.' },
              { k: '≈ 11.900 €', h: 'recuperados en un mes', p: 'Con el seguimiento hecho a mano; el automático está activo desde septiembre.' },
            ],
          },
        ],
      },
      {
        kind: 'case',
        name: 'Moraira Boats Adventures',
        profile: '1 base · web y agente · agosto 2026',
        logo: { src: '/logos/morairaboatsadventures.webp', alt: 'Moraira Boats Adventures', w: 338, h: 192 },
        photo: { src: '/casos/moraira-cueva.webp', alt: 'Una excursión de Moraira Boats entrando en una cueva', w: 510, h: 560 },
        lede: 'Un equipo pequeño que vende sin estar.',
        rows: [
          {
            label: 'Reservas que entran solas',
            nodes: [
              { k: '9 de cada 10', h: 'reservas del agente se pagan solas', p: 'Sin que nadie del equipo escriba una palabra.' },
              { k: '80 %', h: 'de los turnos de WhatsApp los atiende la IA', p: 'Responde en 14 segundos.' },
            ],
          },
          {
            label: 'Mismo equipo',
            nodes: [{ k: '×2,7', h: 'conversaciones de venta de junio a agosto', p: 'Sin ampliar el equipo.' }],
          },
        ],
      },
      { kind: 'logos', title: 'Operadores que ya trabajan con Solnow', level: 2 },
    ],
  },
  {
    id: 'precio',
    label: 'Y cuesta',
    slides: [
      {
        kind: 'title',
        title: `Una cuota por base y un porcentaje solo sobre lo que vende Solnow: ${pct(RATES.web)} + ${pct(RATES.agent)}.`,
        em: `${pct(RATES.web)} + ${pct(RATES.agent)}`,
      },
      {
        kind: 'price',
        level: 0,
        fixed: {
          first: `${eur(PLANS.escalar.season.first)} al año la primera base`,
          extra: `${eur(PLANS.escalar.season.extra)} cada base adicional`,
          monthly: `O al mes: ${eur(PLANS.escalar.monthly.first)} la primera y ${eur(PLANS.escalar.monthly.extra)} cada adicional. En anual sale un ${pct(SEASON_DISCOUNT)} más barata.`,
        },
        rows: [
          {
            k: pct(RATES.web),
            h: 'Web y kiosco en hoteles o colaboradores',
            p: 'Lo paga tu cliente como gastos de gestión, igual que hace FareHarbor con su 6 %.',
          },
          {
            k: pct(RATES.agent),
            h: 'Agente de IA, kiosco en tu base y OTAs',
            p: 'Donde Solnow participa en tu venta.',
          },
          {
            k: '0 %',
            h: 'Todo lo que registras tú',
            p: 'Mostrador, teléfono, enlaces que envía tu equipo, colaboradores a mano.',
          },
        ],
        note: 'En invierno la factura baja sola.',
        calculator: 'Calcula tu cuota',
        alt: `Los dos planes llevan el mismo núcleo y los mismos porcentajes. Despegue: ${eur(PLANS.despegue.season.first)} al año (${eur(PLANS.despegue.monthly.first)} al mes), una base. Escalar abre todos los canales: kiosco, TPV, colaboradores y OTAs.`,
      },
    ],
  },
];

/**
 * La frase. No se pinta como cierre del tour (el usuario la quitó el
 * 2026-09-27); queda aquí por si vuelve a hacer falta en la versión enviable.
 */
export const CLOSING = {
  id: 'frase',
  label: 'La frase',
  quote:
    'Cada reserva pide demasiado trabajo humano, y a decenas al día eso convierte a tu equipo en el cuello de botella. Solnow lleva a cada interesado hasta una reserva lista para embarcar por el mismo proceso (elegir, dar los datos, pagar y firmar) en el WhatsApp, el mostrador, un kiosco o la web, con el mínimo trabajo de tu equipo. Tu gente deja los trámites y se dedica al cliente. En Banana, en agosto, fueron 476 horas.',
};

/**
 * Apéndice: lo que se pregunta dos veces (comparativas con un motor concreto,
 * objeciones). Fuera del índice lateral.
 */
export const APPENDIX: Chapter[] = [
  {
    id: 'preguntas',
    label: 'Lo que siempre preguntan',
    slides: [
      {
        kind: 'overview',
        title: 'Tres preguntas que siempre salen',
        layout: 'grid',
        items: [
          {
            k: '«Mi equipo ya contesta rápido»',
            h: 'De media tarda 1 h 50',
            p: 'Porque 1 de cada 10 clientes espera más de una hora y de noche nadie contesta. La IA responde en 9 segundos de mediana, de día y de noche.',
          },
          {
            k: '«¿Vende peor que una persona?»',
            h: 'Los datos dicen lo contrario',
            p: 'Cuanto más se la deja sola, más cierra: 27 % si una persona entra al primer mensaje, 54 % a partir del quinto turno.',
          },
          {
            k: '«¿Y en invierno?»',
            h: `La cuota es ${eur(PLANS.escalar.monthly.first)} al mes por la primera base`,
            p: 'El resto es un porcentaje solo sobre lo que vende Solnow. Sin mínimos: en invierno la factura baja sola.',
          },
        ],
      },
    ],
  },
];

/** El tour en un idioma: capítulos, apéndice, bucle del grafo y textos de interfaz. */
export interface Narrativa {
  chapters: Chapter[];
  appendix: Chapter[];
  storyLoop: typeof STORY_LOOP;
  ui: NarrativaUI;
}

export async function getNarrativa(locale: 'es' | 'en'): Promise<Narrativa> {
  if (locale === 'en') {
    const en = await import('@/content/narrativa.en');
    return { chapters: en.CHAPTERS_EN, appendix: en.APPENDIX_EN, storyLoop: en.STORY_LOOP_EN, ui: en.UI_EN };
  }
  return { chapters: CHAPTERS, appendix: APPENDIX, storyLoop: STORY_LOOP, ui: UI_ES };
}
