export type Photo = {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
};

export type Memory = Photo & {
  title: string;
  date: string | null;
  audioSrc: string | null;
};

export type RoulettePrize = {
  id: string;
  code: string;
  wheelLines: [string, string?];
  icon: string;
  title: string;
  description: string;
  color: string;
};

export type LoveStoryConfig = {
  title: string;
  partnerName: string;
  senderName: string;
  initials: string;
  relationshipStart: string | null;
  timezone: "local";
  photos: Photo[];
  videos: { src: string; title: string; poster?: string }[];
  memories: Memory[];
  reasons: {
    id: string;
    title: string;
    message: string;
    icon: string;
    image?: string;
    audioSrc?: string;
  }[];
  dreams: { id: string; title: string; message: string; x: number; y: number }[];
  vouchers: { code: string; title: string; description: string }[];
  roulettePrizes: RoulettePrize[];
  datePlans: string[];
  reflections: string[];
  letter: { paragraphs: string[]; signoff: string };
  capsule: { opensAt: string; message: string };
  music: { source: string | null; initialVolume: number; notes: number[]; soundEffects: boolean };
  voiceAudio: string | null;
  secretPhoto: Photo | null;
  heartMessages?: string[];
  visual: { accent: string; snow: boolean };
};

const basePath = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");
const asset = (path: string) => `${basePath}${path.startsWith("/") ? path : `/${path}`}`;

// Los mensajes afectuosos son borradores editables; las fechas e iniciales desconocidas quedan vacías.
export const loveStory: LoveStoryConfig = {
  title: "Mi mejor regalo eres tú",
  partnerName: "mi amor",
  senderName: "",
  initials: "",
  relationshipStart: null,
  timezone: "local",
  photos: [
    {
      src: asset("/images/foto-navidad-1.webp"),
      alt: "Ella con un ramo de flores junto a un árbol de Navidad.",
      caption: "Tu sonrisa es mi regalo favorito.",
      objectPosition: "center 18%",
    },
    {
      src: asset("/images/foto-navidad-2.webp"),
      alt: "La pareja abrazada y sonriente con gorros de Santa Claus.",
      caption: "Donde sea, si estamos juntos.",
      objectPosition: "66% 32%",
    },
    {
      src: asset("/images/foto-navidad-3.webp"),
      alt: "Ella con un gorro de Santa Claus, sonriendo y sosteniendo un plato que dice Feliz Navidad.",
      caption: "Un momento contigo que siempre voy a guardar.",
      objectPosition: "center 28%",
    },
  ],
  videos: [],
  memories: [
    {
      title: "Un recuerdo entre flores",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-1.webp"),
      alt: "Ella con un ramo de flores junto a un árbol de Navidad.",
      caption: "Tu sonrisa ilumina la foto; las luces navideñas solo le hacen compañía.",
      objectPosition: "center 18%",
    },
    {
      title: "Nuestro abrazo navideño",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-2.webp"),
      alt: "La pareja abrazada y sonriente con gorros de Santa Claus.",
      caption: "No importa el lugar: contigo, cualquier momento se siente como hogar.",
      objectPosition: "66% 32%",
    },
    {
      title: "Feliz Navidad, amor",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-3.webp"),
      alt: "Ella con un gorro de Santa Claus, sonriendo y sosteniendo un plato que dice Feliz Navidad.",
      caption: "Hasta una foto sencilla se convierte en un recuerdo que quiero guardar.",
      objectPosition: "center 28%",
    },
  ],
  reasons: [
    { id: "smile", title: "Tu sonrisa", message: "Amo la forma en que sonríes.", icon: "✧" },
    { id: "beside-me", title: "Estar a mi lado", message: "Gracias por estar a mi lado.", icon: "♡" },
    { id: "small-things", title: "Lo cotidiano", message: "Contigo aprendí que los pequeños momentos también pueden ser extraordinarios.", icon: "✦" },
    { id: "our-future", title: "Lo que viene", message: "Me encanta imaginar nuestro futuro juntos.", icon: "❄" },
    { id: "choose-us", title: "Elegirnos", message: "Mi deseo es que nunca nos falten razones para elegirnos.", icon: "♥" },
    { id: "home", title: "Sentir hogar", message: "Donde sea, si estamos juntos.", icon: "⌂" },
    { id: "memories", title: "Cada recuerdo", message: "Gracias por cada recuerdo y por todos los que todavía nos quedan por vivir.", icon: "☼" },
    { id: "dreams", title: "Tus sueños", message: "Quiero escuchar tus sueños y seguir aprendiendo a amarte.", icon: "☆" },
    { id: "laughter", title: "Nuestras risas", message: "Gracias por hacer especiales hasta los días más sencillos.", icon: "♪" },
    { id: "together", title: "Compartir", message: "De todos los segundos que he vivido, mis favoritos son los que comparto contigo.", icon: "∞" },
    { id: "hope", title: "La ilusión", message: "Me hace ilusión imaginar todo lo que todavía podemos vivir.", icon: "✿" },
    { id: "love", title: "Tú", message: "Entre todas las cosas bonitas que me ha regalado la vida, encontrarte a ti siempre será mi favorita.", icon: "❋" },
  ],
  dreams: [
    { id: "travel", title: "Viajar juntos", message: "Llenar el camino de lugares nuevos y recuerdos compartidos.", x: 18, y: 25 },
    { id: "home", title: "Construir nuestro hogar", message: "Crear un lugar que se sienta nuestro, hecho de calma y cariño.", x: 48, y: 15 },
    { id: "holidays", title: "Celebrar muchas Navidades", message: "Volver a encontrarnos bajo las luces, año tras año.", x: 80, y: 29 },
    { id: "goals", title: "Cumplir nuestras metas", message: "Acompañarnos mientras cada quien persigue sus sueños.", x: 30, y: 58 },
    { id: "new-places", title: "Conocer nuevos lugares", message: "Seguir descubriendo el mundo, una aventura a la vez.", x: 68, y: 55 },
    { id: "together", title: "Envejecer juntos", message: "Mirar atrás algún día y sonreír por todo lo que vivimos.", x: 49, y: 82 },
  ],
  vouchers: [
    { code: "REG-01", title: "Una cita sorpresa", description: "Tú eliges el día; yo preparo un plan bonito para los dos." },
    { code: "REG-02", title: "Una cena romántica", description: "Una cena rica, con tiempo para nosotros." },
    { code: "REG-03", title: "Noche de películas", description: "Tú eliges cualquier película y yo llevo las palomitas." },
    { code: "REG-04", title: "Un desayuno preparado por mí", description: "Desayuno hecho con cariño, servido sin prisas." },
    { code: "REG-05", title: "Un día para consentirte", description: "Un día para que elijas tus planes y te sientas muy querida." },
    { code: "REG-06", title: "Una aventura juntos", description: "Una salida a un lugar nuevo, elegido entre los dos." },
    { code: "REG-07", title: "Un masaje relajante", description: "Un momento tranquilo para descansar y desconectar." },
    { code: "REG-08", title: "Una tarde sin teléfonos", description: "Tiempo presente, conversaciones y nada que nos apure." },
    { code: "REG-09", title: "Un abrazo cuando lo necesites", description: "Canjeable cuando quieras: aquí estoy para ti." },
  ],
  roulettePrizes: [
    {
      id: "cita-sorpresa",
      code: "REG-01",
      wheelLines: ["Cita", "sorpresa"],
      icon: "✦",
      title: "Cita sorpresa",
      description: "Una cita donde tú quieras: eliges el lugar y yo preparo la sorpresa.",
      color: "#7c1f33",
    },
    {
      id: "jacuzzi",
      code: "REG-02",
      wheelLines: ["Jacuzzi", "para dos"],
      icon: "♥",
      title: "Jacuzzi para los dos",
      description: "Jacuzzi para los dos y un final feliz, si a ambos nos apetece.",
      color: "#184637",
    },
    {
      id: "cine",
      code: "REG-03",
      wheelLines: ["Noche", "de cine"],
      icon: "★",
      title: "Noche de películas",
      description: "Cine: puedes elegir cualquier película; yo llevo las palomitas.",
      color: "#996f34",
    },
    {
      id: "manta",
      code: "REG-04",
      wheelLines: ["Manta y", "antojos"],
      icon: "❄",
      title: "Manta y tus antojos",
      description: "Noche de manta, abrazos y tus antojos favoritos.",
      color: "#521d32",
    },
    {
      id: "cena",
      code: "REG-05",
      wheelLines: ["Cena", "romántica"],
      icon: "✧",
      title: "Cena romántica",
      description: "Una cena rica y especial, con todo el tiempo solo para nosotros.",
      color: "#14372c",
    },
    {
      id: "masaje",
      code: "REG-06",
      wheelLines: ["Masaje", "y mimos"],
      icon: "✿",
      title: "Masaje relajante",
      description: "Un masaje relajante y un día entero para consentirte como mereces.",
      color: "#6b2236",
    },
  ],
  datePlans: [
    "Una cita donde tú quieras: eliges el lugar y yo preparo la sorpresa.",
    "Jacuzzi para los dos y un final feliz, si a ambos nos apetece.",
    "Cine: puedes elegir cualquier película; yo llevo las palomitas.",
    "Noche de manta, abrazos y tus antojos favoritos.",
  ],
  reflections: [
    "Quiero que recuerdes lo importante que eres para mí.",
    "Quiero acompañarte en tus días buenos y también en aquellos en los que todo parece difícil.",
    "Quiero celebrar tus logros, escuchar tus sueños y seguir aprendiendo a amarte.",
    "No sé exactamente qué nos depara el futuro, pero me hace ilusión imaginarlo contigo.",
  ],
  letter: {
    paragraphs: [
      "Esta Navidad quería regalarte algo diferente. Algo que llevara un poquito de mí, de nosotros y de todo lo que siento por ti.",
      "Mientras creaba esta página, pensaba en cada momento que hemos compartido, en tus sonrisas, en nuestras conversaciones y en todas esas pequeñas cosas que hacen que estar contigo sea especial.",
      "Puedo programar miles de cosas, crear sistemas y construir tecnología, pero lo más bonito que estoy construyendo es mi historia contigo.",
      "Gracias por formar parte de mi vida. Gracias por cada recuerdo y por todos aquellos que todavía nos quedan por vivir.",
      "Mi deseo para esta Navidad es que sigamos creciendo, aprendiendo, soñando y compartiendo momentos juntos.",
      "Feliz Navidad, mi amor. Te amo.",
    ],
    signoff: "",
  },
  capsule: {
    opensAt: "2027-12-25T00:00:00",
    message: "Quiero que, cuando llegue nuestra próxima Navidad, podamos volver aquí y recordar todo lo que soñábamos hoy.",
  },
  music: {
    source: asset("/audio/noche-de-paz.mp3"),
    initialVolume: 0.45,
    notes: [
      659.25, 783.99, 987.77, 783.99,
      880.0, 659.25, 783.99, 587.33,
      523.25, 659.25, 783.99, 1046.5,
      987.77, 783.99, 659.25, 587.33,
    ],
    soundEffects: false,
  },
  voiceAudio: null,
  secretPhoto: null,
  heartMessages: [
    "Si pudiera repetir un día una y otra vez, elegiría cualquiera en el que te vea sonreír.",
    "Me encanta cómo haces que hasta los planes más sencillos se sientan especiales.",
    "Contigo aprendí que el verdadero regalo de la Navidad es tenerte cerca.",
    "Cada vez que pienso en el futuro, mi parte favorita siempre tiene tu nombre.",
    "Gracias por tu ternura, tu paciencia y por ser exactamente como eres.",
    "Si hoy cae una estrella, ya sabes qué deseo voy a pedir: más vida contigo.",
    "Me haces sentir en casa incluso en los días más largos.",
    "Prometo guardar este año contigo y empezar el próximo aún más enamorado.",
    "No hay pantalla ni carta que alcance para contar todo lo que significas para mí.",
    "Llegaste al último corazón secreto: te amo hoy, mañana y en todas nuestras Navidades. ♥",
  ],
  visual: { accent: "#e4c184", snow: true },
};
