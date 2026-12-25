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
  wheelLines: string[];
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
  coverPhoto: Photo;
  endingPhoto: Photo;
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
  capsule: { opensAt: string; message: string; unlocked: boolean };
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
  relationshipStart: "2025-01-04",
  timezone: "local",
  coverPhoto: {
    src: asset("/images/foto-navidad-1.webp"),
    alt: "Ella con un ramo de flores junto a un árbol de Navidad.",
    caption: "Tu sonrisa es mi regalo favorito.",
    objectPosition: "center 18%",
  },
  endingPhoto: {
    src: asset("/images/foto-navidad-2.webp"),
    alt: "La pareja abrazada y sonriente con gorros de Santa Claus.",
    caption: "Donde sea, si estamos juntos.",
    objectPosition: "66% 32%",
  },
  photos: [
    { src: asset("/images/album-1.webp"), alt: "Foto de nuestro álbum 1.", caption: "", objectPosition: "50% 42%" },
    { src: asset("/images/album-2.webp"), alt: "Foto de nuestro álbum 2.", caption: "", objectPosition: "62% 45%" },
    { src: asset("/images/album-3.webp"), alt: "Foto de nuestro álbum 3.", caption: "", objectPosition: "52% 35%" },
    { src: asset("/images/album-4.webp"), alt: "Foto de nuestro álbum 4.", caption: "", objectPosition: "46% 45%" },
    { src: asset("/images/album-5.webp"), alt: "Foto de nuestro álbum 5.", caption: "", objectPosition: "50% 22%" },
    { src: asset("/images/album-6.webp"), alt: "Foto de nuestro álbum 6.", caption: "", objectPosition: "66% 38%" },
    { src: asset("/images/album-7.webp"), alt: "Foto de nuestro álbum 7.", caption: "", objectPosition: "50% 50%" },
    { src: asset("/images/album-8.webp"), alt: "Foto de nuestro álbum 8.", caption: "", objectPosition: "45% 40%" },
  ],
  videos: [],
  memories: [
    {
      title: "Un recuerdo entre flores",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-1.webp"),
      alt: "Ella con un ramo de flores junto a un árbol de Navidad.",
      caption: "Me encanta cómo te ves con el azul, hace que parezcas un ángel. Pronto tendrás más flores amarillas y todas las que hay, porque tú te las mereces todas.",
      objectPosition: "center 18%",
    },
    {
      title: "Nuestro abrazo navideño",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-2.webp"),
      alt: "La pareja abrazada y sonriente con gorros de Santa Claus.",
      caption: "Amor, esta foto es de mis favoritas que tenemos; si no recuerdas, es en mi cumpleaños, solo que la edité con IA djshjdsa.",
      objectPosition: "66% 32%",
    },
    {
      title: "Feliz Navidad, amor",
      date: null,
      audioSrc: null,
      src: asset("/images/foto-navidad-3.webp"),
      alt: "Ella con un gorro de Santa Claus, sonriendo y sosteniendo un plato que dice Feliz Navidad.",
      caption: "¿Sabes cómo amo esta foto, amor? ajhda Te ves tan tierna como una niñita, mua, te amo bella.",
      objectPosition: "center 28%",
    },
  ],
  reasons: [
    { id: "carinosa", title: "Por cariñosa", message: "Eres súper cariñosa y siempre me haces sentir amado con cada abrazo y cada besito.", icon: "♡" },
    { id: "loquita", title: "Por loquita", message: "Eres loquita sjahdjas, te amo. Nunca me aburro contigo y siempre me sacas mil risas.", icon: "✦" },
    { id: "otaku", title: "Por otaku", message: "Por otaku, porque amo tus gustos, tu emoción cuando hablas de lo que te gusta y compartir ese mundo contigo.", icon: "★" },
    { id: "detallista", title: "Por detallista", message: "Por detallista, porque siempre piensas en las pequeñas cosas que me hacen feliz.", icon: "✿" },
    { id: "smile", title: "Tu sonrisa", message: "Amo la forma en que sonríes; con solo verte feliz ya me arreglas el día entero.", icon: "✧" },
    { id: "ternura", title: "Tu ternura", message: "Tienes una ternura única que me derrite el corazón todos los días, mua.", icon: "♥" },
    { id: "planes", title: "Nuestros planes", message: "Hasta jugar cartas, ver una peli o simplemente descansar juntos se vuelve mi plan favorito.", icon: "♪" },
    { id: "abrazos", title: "Tus abrazos", message: "En tus abrazos siento una paz increíble, como si el mundo se detuviera un ratito.", icon: "∞" },
    { id: "emociones", title: "Cómo iluminas mi vida", message: "Desde que llegaste, mi vida ha sido la mejor montaña rusa de emociones de la que nunca quiero bajar.", icon: "☼" },
    { id: "autentica", title: "Tu forma de ser", message: "Amo lo auténtica que eres, tus caras graciosas y lo real que es todo contigo.", icon: "❄" },
    { id: "our-future", title: "Nuestro futuro", message: "Me encanta imaginar todos los viajes, citas y Navidades que todavía nos faltan por vivir.", icon: "☆" },
    { id: "love", title: "Simplemente tú", message: "Entre todas las cosas bonitas de la vida, encontrarte a ti siempre será mi favorita. Te amo bella.", icon: "❋" },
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
      id: "jacuzzi",
      code: "REG-01",
      wheelLines: ["Jacuzzi con", "final feliz"],
      icon: "♥",
      title: "Jacuzzi con final feliz",
      description: "Un momento especial para los dos en jacuzzi, con final feliz incluido.",
      color: "#7c1f33",
    },
    {
      id: "restaurante",
      code: "REG-02",
      wheelLines: ["Cita en el", "restaurante", "que quieras"],
      icon: "✦",
      title: "Cita en el restaurante que quieras",
      description: "Tú eliges el restaurante que más te provoque; yo me encargo del resto.",
      color: "#184637",
    },
    {
      id: "cine",
      code: "REG-03",
      wheelLines: ["Noche de cine,", "la película", "que quieras"],
      icon: "★",
      title: "Noche de cine: la película que quieras",
      description: "Tú eliges la película que quieras ver y yo llevo las palomitas y los abrazos.",
      color: "#996f34",
    },
  ],
  datePlans: [
    "Un momento especial para los dos en jacuzzi, con final feliz incluido.",
    "Tú eliges el restaurante que más te provoque; yo me encargo del resto.",
    "Tú eliges la película que quieras ver y yo llevo las palomitas y los abrazos.",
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
    unlocked: false,
  },
  music: {
    source: asset("/audio/jingle-bells-swing.mp3"),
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
