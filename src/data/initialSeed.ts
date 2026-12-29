import type {
  BrandValue,
  Course,
  KnowledgeEntry,
  Lesson,
  Product,
  SiteContent,
  Testimonial,
} from '../types/domain';

export const ASSET_IMAGES = {
  heroFounders: '/src/assets/images/hero_founders_editorial_1798506165986.jpg',
  storyMentoring: '/src/assets/images/story_couple_mentoring_1798506166714.jpg',
  productDobleX: '/src/assets/images/product_doble_x_1798506166921.jpg',
  productArticulaciones: '/src/assets/images/product_articulaciones_1798506167959.jpg',
  productInmunologico: '/src/assets/images/product_inmunologico_1798506167598.jpg',
  academyWorkspace: '/src/assets/images/academy_leadership_workspace_1798506168430.jpg',
} as const;

export const DEFAULT_SITE_CONTENT: Record<string, SiteContent> = {
  hero: {
    id: 'hero',
    title: 'Nutrición responsable, formación continua y liderazgo con valores.',
    subtitle:
      'Bienvenido a Félix Vélez Nutrición y Bienestar. Un espacio donde el bienestar, la educación, el crecimiento personal y las oportunidades de desarrollo se unen para construir un futuro mejor.',
    body:
      'Este ecosistema digital permite conocer nuestra filosofía, explorar nuestros tres productos principales, aprender paso a paso en la Academia Digital y duplicar un modelo de trabajo transparente con el respaldo de Félix Vélez y Maritza.',
    mediaUrl: ASSET_IMAGES.heroFounders,
    videoUrl: '',
  },
  story: {
    id: 'story',
    title: 'Nuestra historia: una comunidad guiada por personas reales',
    subtitle: 'Félix Vélez y Maritza',
    body:
      'Nuestro camino comenzó buscando una forma más consciente de cuidar el bienestar de nuestra familia y, al mismo tiempo, construir una oportunidad de desarrollo personal sostenible y basada en principios sólidos. Con el tiempo descubrimos que compartir información honesta, acompañar a cada persona con paciencia y educar antes de recomendar es lo que genera relaciones de confianza duraderas.',
    secondaryBody:
      'Hoy ponemos esta oficina digital a disposición de prospectos, clientes y socios para que cualquier persona —sin importar su experiencia tecnológica previa— pueda aprender los fundamentos con claridad, sin depender de explicaciones repetitivas.',
    mediaUrl: ASSET_IMAGES.storyMentoring,
  },
  vision: {
    id: 'vision',
    title: 'Nuestra visión',
    subtitle: 'Formar personas, fortalecer equipos y construir una comunidad con propósito',
    body:
      'Visualizamos una comunidad internacional donde el bienestar diario se aborda con responsabilidad educativa y donde cada socio dispone de herramientas claras para crecer a su propio ritmo. Nuestro enfoque prioriza el liderazgo de servicio, el trabajo en equipo, la formación constante y la duplicación ordenada de buenas prácticas.',
    secondaryBody:
      'Nota: El crecimiento personal y comercial depende del esfuerzo, la constancia y la ética de cada persona. Esta plataforma no promete resultados económicos automáticos ni ingresos garantizados.',
    mediaUrl: ASSET_IMAGES.academyWorkspace,
  },
};

export const DEFAULT_VALUES: BrandValue[] = [
  { id: 'val-honestidad', title: 'Honestidad', description: 'Comunicamos siempre información clara y verificada, sin exageraciones ni promesas irreales.', order: 1, active: true },
  { id: 'val-integridad', title: 'Integridad', description: 'Hacemos lo correcto tanto en la relación con los clientes como en la formación del equipo.', order: 2, active: true },
  { id: 'val-responsabilidad', title: 'Responsabilidad', description: 'Promovemos el uso adecuado de la información nutricional y el acompañamiento continuo.', order: 3, active: true },
  { id: 'val-disciplina', title: 'Disciplina', description: 'La constancia diaria en la educación y en los hábitos sostiene cualquier proyecto a largo plazo.', order: 4, active: true },
  { id: 'val-compromiso', title: 'Compromiso', description: 'Respaldamos a quienes deciden aprender y recorrer cada etapa de la academia con seriedad.', order: 5, active: true },
  { id: 'val-servicio', title: 'Servicio', description: 'Escuchamos primero las necesidades reales de cada persona antes de proponer una alternativa.', order: 6, active: true },
  { id: 'val-respeto', title: 'Respeto', description: 'Valoramos el tiempo, el criterio y el ritmo individual de cada prospecto, cliente y socio.', order: 7, active: true },
  { id: 'val-perseverancia', title: 'Perseverancia', description: 'Construimos relaciones y habilidades paso a paso, con visión de largo plazo.', order: 8, active: true },
  { id: 'val-equipo', title: 'Trabajo en equipo', description: 'Compartimos un mismo sistema educativo para que todos puedan apoyarse mutuamente.', order: 9, active: true },
  { id: 'val-liderazgo', title: 'Liderazgo', description: 'Formamos personas capaces de guiar con el ejemplo y enseñar el sistema a otros con claridad.', order: 10, active: true },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'doble-x',
    name: 'Doble X',
    shortName: 'Doble X',
    category: 'Nutrición diaria integral',
    description:
      'Uno de los tres productos principales con los que Félix Vélez tiene mayor identificación y experiencia. Presentación orientada al acompañamiento nutricional diario responsable.',
    nutritionalInfo:
      'Información nutricional oficial pendiente de carga por el administrador. Consulta siempre la etiqueta oficial vigente del fabricante antes de su consumo.',
    ingredients:
      'Listado oficial de ingredientes pendiente de actualización desde el panel administrativo para evitar imprecisiones.',
    usageInstructions:
      'Seguir estrictamente las indicaciones impresas en el empaque oficial del producto según el país de distribución.',
    officialPrice: 'Pendiente de confirmación oficial',
    commercialNotice:
      'Distinción importante: Este complemento nutricional no es un medicamento, no diagnostica, no trata ni cura enfermedades, y los resultados individuales varían.',
    imageUrl: ASSET_IMAGES.productDobleX,
    order: 1,
    active: true,
    isDemo: false,
    faqs: [
      {
        question: '¿Dónde puedo consultar los ingredientes y tabla nutricional oficial?',
        answer: 'Un representante autorizado te compartirá la ficha técnica oficial vigente correspondiente a tu país al solicitar información.',
      },
      {
        question: '¿Este producto reemplaza una alimentación balanceada?',
        answer: 'No. Los complementos alimenticios acompañan hábitos de alimentación saludable y no sustituyen una dieta variada ni recomendaciones profesionales.',
      },
    ],
  },
  {
    id: 'bienestar-articulaciones',
    name: 'Producto para el Bienestar de las Articulaciones',
    shortName: 'Bienestar Articular',
    category: 'Cuidado y movilidad diaria',
    description:
      'Referencia clave dentro de nuestra experiencia en bienestar cotidiano, enfocada en acompañar a personas interesadas en el cuidado responsable de su movilidad.',
    nutritionalInfo:
      'Información nutricional oficial pendiente de carga por el administrador. No se incluyen afirmaciones médicas ni propiedades no verificadas.',
    ingredients:
      'Listado oficial de ingredientes pendiente de actualización desde el panel administrativo conforme al etiquetado oficial vigente.',
    usageInstructions:
      'Seguir estrictamente las indicaciones de la etiqueta oficial y consultar con un profesional de la salud ante cualquier condición médica o duda personal.',
    officialPrice: 'Pendiente de confirmación oficial',
    commercialNotice:
      'Distinción importante: Las experiencias personales son testimonios individuales y no representan promesa médica ni garantía de resultado.',
    imageUrl: ASSET_IMAGES.productArticulaciones,
    order: 2,
    active: true,
    isDemo: false,
    faqs: [
      {
        question: '¿Puedo recibir asesoría para saber si este producto se ajusta a mi país?',
        answer: 'Sí. Completa el formulario de solicitud de información y un representante verificará disponibilidad y ficha oficial en tu región.',
      },
      {
        question: '¿Sustituye un tratamiento médico para el dolor articular?',
        answer: 'No. Nunca sustituye evaluación ni tratamiento médico profesional.',
      },
    ],
  },
  {
    id: 'sistema-inmunologico-vitamina-c',
    name: 'Producto para el Sistema Inmunológico y Vitamina C',
    shortName: 'Inmunológico y Vitamina C',
    category: 'Soporte nutricional cotidiano',
    description:
      'Tercer pilar de la selección principal de Félix Vélez, enfocado en complementar la ingesta diaria de vitamina C y el cuidado responsable del bienestar general.',
    nutritionalInfo:
      'Información nutricional oficial pendiente de carga por el administrador según la presentación autorizada en cada país.',
    ingredients:
      'Listado oficial de ingredientes y concentraciones exactas pendiente de carga desde el panel administrativo.',
    usageInstructions:
      'Aplicar exclusivamente la dosis y forma de uso descritas en el empaque oficial autorizado.',
    officialPrice: 'Pendiente de confirmación oficial',
    commercialNotice:
      'Distinción importante: La información de esta sección es estrictamente informativa y no constituye diagnóstico, prevención ni tratamiento médico.',
    imageUrl: ASSET_IMAGES.productInmunologico,
    order: 3,
    active: true,
    isDemo: false,
    faqs: [
      {
        question: '¿Cómo solicito el precio oficial actualizado?',
        answer: 'Los precios oficiales varían por país y vigencia. Solicita información en el botón inferior para recibir el dato oficial por un representante.',
      },
    ],
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'demo-test-1',
    authorName: 'Carlos Méndez',
    role: 'Cliente (Ejemplo DEMO)',
    location: 'Bogotá, Colombia',
    productId: 'doble-x',
    quote:
      'Valoro la claridad con la que Félix y Maritza explican cada producto: nunca me prometieron resultados milagrosos y me entregaron la información oficial para decidir con tranquilidad.',
    authorized: true,
    isDemo: true,
  },
  {
    id: 'demo-test-2',
    authorName: 'Elena Morales',
    role: 'Socia en formación (Ejemplo DEMO)',
    location: 'Miami, Estados Unidos',
    productId: 'sistema-inmunologico-vitamina-c',
    quote:
      'La Academia Digital me ayudó a entender paso a paso cómo presentar los productos con respeto y cómo usar mi enlace personal para compartir la información sin improvisar.',
    authorized: true,
    isDemo: true,
  },
  {
    id: 'demo-test-3',
    authorName: 'Roberto Vargas',
    role: 'Socio activo (Ejemplo DEMO)',
    location: 'Ciudad de México, México',
    productId: 'bienestar-articulaciones',
    quote:
      'Tener un mismo espacio educativo para los cinco niveles facilita acompañar a cada persona nueva de manera ordenada y profesional.',
    authorized: true,
    isDemo: true,
  },
];

export const DEFAULT_COURSES: Course[] = [
  {
    id: 'nivel-1',
    level: 1,
    title: 'Nivel 1: Conoce el Negocio',
    description: 'Comprende la identidad, historia, visión, valores, productos principales y funcionamiento transparente del modelo.',
    access: 'free',
    active: true,
    order: 1,
  },
  {
    id: 'nivel-2',
    level: 2,
    title: 'Nivel 2: Aprende a Prospectar',
    description: 'Aprende a iniciar conversaciones genuinas, identificar intereses, compartir tu enlace de invitación y dar seguimiento respetuoso.',
    access: 'members',
    active: true,
    order: 2,
  },
  {
    id: 'nivel-3',
    level: 3,
    title: 'Nivel 3: Aprende a Vender',
    description: 'Presentación responsable de los tres productos principales, escucha activa, uso ético de testimonios y atención al cliente.',
    access: 'members',
    active: true,
    order: 3,
  },
  {
    id: 'nivel-4',
    level: 4,
    title: 'Nivel 4: Aprende a Promover',
    description: 'Uso práctico de redes sociales, creación de contenido educativo, marca personal y comunicación profesional por WhatsApp.',
    access: 'members',
    active: true,
    order: 4,
  },
  {
    id: 'nivel-5',
    level: 5,
    title: 'Nivel 5: Aprende a Duplicar',
    description: 'Cómo compartir esta misma academia con otras personas, acompañar nuevos socios, desarrollar líderes y construir comunidad.',
    access: 'members',
    active: true,
    order: 5,
  },
];

export const DEFAULT_LESSONS: Lesson[] = [
  // Nivel 1: Conoce el Negocio
  { id: 'n1-v1', courseId: 'nivel-1', title: 'Bienvenida a Félix Vélez Nutrición y Bienestar', description: 'Presentación inicial de la oficina digital y cómo aprovechar cada sección.', videoUrl: '', videoType: 'pending', duration: '06:00', order: 1, access: 'free', active: true, isDemo: true },
  { id: 'n1-v2', courseId: 'nivel-1', title: 'Nuestra historia', description: 'El origen del proyecto familiar de Félix Vélez y Maritza y lo que los motiva.', videoUrl: '', videoType: 'pending', duration: '08:30', order: 2, access: 'free', active: true, isDemo: true },
  { id: 'n1-v3', courseId: 'nivel-1', title: 'Nuestra visión', description: 'Hacia dónde construimos nuestra comunidad de bienestar y formación.', videoUrl: '', videoType: 'pending', duration: '07:15', order: 3, access: 'free', active: true, isDemo: true },
  { id: 'n1-v4', courseId: 'nivel-1', title: 'Nuestros valores y principios', description: 'Los diez pilares éticos que rigen la atención a clientes y socios.', videoUrl: '', videoType: 'pending', duration: '09:00', order: 4, access: 'free', active: true, isDemo: true },
  { id: 'n1-v5', courseId: 'nivel-1', title: 'Conoce los productos principales', description: 'Recorrido responsable por Doble X, Articulaciones y Sistema Inmunológico / Vitamina C.', videoUrl: '', videoType: 'pending', duration: '11:20', order: 5, access: 'free', active: true, isDemo: true },
  { id: 'n1-v6', courseId: 'nivel-1', title: 'Cómo funciona el modelo de negocio', description: 'Explicación transparente del sistema educativo y la duplicación mediante enlaces.', videoUrl: '', videoType: 'pending', duration: '10:00', order: 6, access: 'free', active: true, isDemo: true },

  // Nivel 2: Aprende a Prospectar
  { id: 'n2-v1', courseId: 'nivel-2', title: 'Qué es prospectar', description: 'Principios básicos de una prospección humana, respetuosa y sin presión.', videoUrl: '', videoType: 'pending', duration: '07:45', order: 1, access: 'members', active: true, isDemo: true },
  { id: 'n2-v2', courseId: 'nivel-2', title: 'Cómo identificar posibles clientes', description: 'Aprender a escuchar señales de interés genuino en bienestar y nutrición.', videoUrl: '', videoType: 'pending', duration: '08:10', order: 2, access: 'members', active: true, isDemo: true },
  { id: 'n2-v3', courseId: 'nivel-2', title: 'Cómo iniciar una conversación', description: 'Ejemplos sencillos y naturales para abrir diálogo sin incomodar.', videoUrl: '', videoType: 'pending', duration: '09:30', order: 3, access: 'members', active: true, isDemo: true },
  { id: 'n2-v4', courseId: 'nivel-2', title: 'Cómo presentar una oportunidad', description: 'Apoyarte en el video y la página pública en lugar de improvisar.', videoUrl: '', videoType: 'pending', duration: '10:15', order: 4, access: 'members', active: true, isDemo: true },
  { id: 'n2-v5', courseId: 'nivel-2', title: 'Cómo compartir el enlace de invitación', description: 'Cómo copiar y enviar tu enlace personal desde Mi Oficina.', videoUrl: '', videoType: 'pending', duration: '05:40', order: 5, access: 'members', active: true, isDemo: true },
  { id: 'n2-v6', courseId: 'nivel-2', title: 'Cómo dar seguimiento', description: 'Organizar el acompañamiento posterior sin saturar al prospecto.', videoUrl: '', videoType: 'pending', duration: '08:50', order: 6, access: 'members', active: true, isDemo: true },

  // Nivel 3: Aprende a Vender
  { id: 'n3-v1', courseId: 'nivel-3', title: 'Cómo presentar los productos', description: 'Estructura clara y fiel a la información oficial de cada producto.', videoUrl: '', videoType: 'pending', duration: '09:40', order: 1, access: 'members', active: true, isDemo: true },
  { id: 'n3-v2', courseId: 'nivel-3', title: 'Cómo identificar las necesidades del cliente', description: 'Preguntas respetuosas para orientar al cliente con responsabilidad.', videoUrl: '', videoType: 'pending', duration: '08:00', order: 2, access: 'members', active: true, isDemo: true },
  { id: 'n3-v3', courseId: 'nivel-3', title: 'Cómo explicar correctamente los productos', description: 'Separar información nutricional de afirmaciones médicas prohibidas.', videoUrl: '', videoType: 'pending', duration: '11:00', order: 3, access: 'members', active: true, isDemo: true },
  { id: 'n3-v4', courseId: 'nivel-3', title: 'Cómo utilizar testimonios de manera responsable', description: 'Compartir solo experiencias reales y autorizadas aclarando que no garantizan resultados.', videoUrl: '', videoType: 'pending', duration: '07:20', order: 4, access: 'members', active: true, isDemo: true },
  { id: 'n3-v5', courseId: 'nivel-3', title: 'Cómo responder preguntas frecuentes', description: 'Uso del Asistente Virtual y la base de conocimiento oficial.', videoUrl: '', videoType: 'pending', duration: '08:45', order: 5, access: 'members', active: true, isDemo: true },
  { id: 'n3-v6', courseId: 'nivel-3', title: 'Cómo dar seguimiento al cliente', description: 'Atención posterior centrada en servicio, confianza y uso adecuado.', videoUrl: '', videoType: 'pending', duration: '07:55', order: 6, access: 'members', active: true, isDemo: true },

  // Nivel 4: Aprende a Promover
  { id: 'n4-v1', courseId: 'nivel-4', title: 'Cómo utilizar las redes sociales', description: 'Elegir canales adecuados y mantener constancia profesional.', videoUrl: '', videoType: 'pending', duration: '09:15', order: 1, access: 'members', active: true, isDemo: true },
  { id: 'n4-v2', courseId: 'nivel-4', title: 'Cómo crear contenido', description: 'Ideas educativas sobre hábitos saludables, valores y liderazgo.', videoUrl: '', videoType: 'pending', duration: '10:30', order: 2, access: 'members', active: true, isDemo: true },
  { id: 'n4-v3', courseId: 'nivel-4', title: 'Cómo compartir videos y publicaciones', description: 'Buenas prácticas para acompañar tus publicaciones con contexto claro.', videoUrl: '', videoType: 'pending', duration: '06:50', order: 3, access: 'members', active: true, isDemo: true },
  { id: 'n4-v4', courseId: 'nivel-4', title: 'Cómo desarrollar una marca personal', description: 'Proyectar cercanía, coherencia y valores propios al comunicar.', videoUrl: '', videoType: 'pending', duration: '09:05', order: 4, access: 'members', active: true, isDemo: true },
  { id: 'n4-v5', courseId: 'nivel-4', title: 'Cómo utilizar WhatsApp para comunicarse con prospectos', description: 'Mensajes claros, respeto por el tiempo y seguimiento ordenado.', videoUrl: '', videoType: 'pending', duration: '08:25', order: 5, access: 'members', active: true, isDemo: true },
  { id: 'n4-v6', courseId: 'nivel-4', title: 'Cómo generar nuevas oportunidades', description: 'Convertir interacciones educativas en conversaciones reales.', videoUrl: '', videoType: 'pending', duration: '08:40', order: 6, access: 'members', active: true, isDemo: true },

  // Nivel 5: Aprende a Duplicar
  { id: 'n5-v1', courseId: 'nivel-5', title: 'Qué significa duplicar el sistema', description: 'Replicar un método simple que cualquier persona nueva pueda seguir.', videoUrl: '', videoType: 'pending', duration: '09:10', order: 1, access: 'members', active: true, isDemo: true },
  { id: 'n5-v2', courseId: 'nivel-5', title: 'Cómo compartir la academia con otra persona', description: 'Guiar el primer ingreso y la finalización del Nivel 1.', videoUrl: '', videoType: 'pending', duration: '07:50', order: 2, access: 'members', active: true, isDemo: true },
  { id: 'n5-v3', courseId: 'nivel-5', title: 'Cómo enseñar a un nuevo socio', description: 'Acompañar las primeras conversaciones y el uso de Mi Oficina.', videoUrl: '', videoType: 'pending', duration: '10:20', order: 3, access: 'members', active: true, isDemo: true },
  { id: 'n5-v4', courseId: 'nivel-5', title: 'Cómo desarrollar líderes', description: 'Fomentar autonomía, responsabilidad y ética dentro del equipo.', videoUrl: '', videoType: 'pending', duration: '11:05', order: 4, access: 'members', active: true, isDemo: true },
  { id: 'n5-v5', courseId: 'nivel-5', title: 'Cómo organizar un equipo', description: 'Reuniones de seguimiento breves, claras y orientadas al aprendizaje.', videoUrl: '', videoType: 'pending', duration: '09:35', order: 5, access: 'members', active: true, isDemo: true },
  { id: 'n5-v6', courseId: 'nivel-5', title: 'Cómo construir una comunidad', description: 'Cultivar un entorno de respeto, servicio y crecimiento continuo.', videoUrl: '', videoType: 'pending', duration: '10:00', order: 6, access: 'members', active: true, isDemo: true },
];

export const DEFAULT_KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'kb-quienes-son',
    category: 'Marca e Historia',
    audience: 'all',
    question: '¿Quiénes son Félix Vélez y Maritza?',
    answer:
      'Félix Vélez y Maritza lideran Félix Vélez Nutrición y Bienestar, una comunidad enfocada en el bienestar responsable, la educación continua, los valores familiares y la duplicación ordenada de un sistema de trabajo digital.',
    active: true,
  },
  {
    id: 'kb-valores',
    category: 'Valores',
    audience: 'all',
    question: '¿Cuáles son los valores fundamentales del negocio?',
    answer:
      'Los diez valores fundamentales son: Honestidad, Integridad, Responsabilidad, Disciplina, Compromiso, Servicio, Respeto, Perseverancia, Trabajo en equipo y Liderazgo.',
    active: true,
  },
  {
    id: 'kb-productos',
    category: 'Productos',
    audience: 'all',
    question: '¿Cuáles son los tres productos principales?',
    answer:
      'Los tres productos principales con los que Félix tiene mayor identificación y experiencia son: 1) Doble X, 2) Producto para el Bienestar de las Articulaciones y 3) Producto para el Sistema Inmunológico y Vitamina C. La ficha nutricional, ingredientes exactos y precios oficiales se actualizan desde el panel administrativo según cada país.',
    active: true,
  },
  {
    id: 'kb-academia',
    category: 'Academia Digital',
    audience: 'all',
    question: '¿Cómo está organizada la Academia Digital?',
    answer:
      'La Academia tiene 5 niveles con 6 lecciones cada uno (30 en total): Nivel 1 Conoce el Negocio (acceso libre), Nivel 2 Aprende a Prospectar, Nivel 3 Aprende a Vender, Nivel 4 Aprende a Promover y Nivel 5 Aprende a Duplicar.',
    active: true,
  },
  {
    id: 'kb-duplicacion',
    category: 'Duplicación',
    audience: 'partner',
    question: '¿Cómo funciona el enlace personal de invitación?',
    answer:
      'Cada usuario registrado dispone de un código y enlace personal (/invitacion/tu-codigo) visible en Mi Oficina. Cuando un prospecto ingresa por ese enlace, queda registrada automáticamente la referencia para que puedas dar seguimiento desde tu panel privado.',
    active: true,
  },
  {
    id: 'kb-cliente-socio',
    category: 'Cómo empezar',
    audience: 'prospect',
    question: '¿Cómo puedo convertirme en cliente o en socio?',
    answer:
      'Puedes completar el formulario de registro en la página principal indicando tu interés principal (productos o oportunidad de negocio) o iniciar sesión con Google para comenzar el Nivel 1 gratuito de la Academia. Félix, Maritza o tu representante te guiarán con los pasos oficiales.',
    active: true,
  },
];

export const FUNNEL_STEPS = [
  { step: 1, title: 'Recibir invitación', detail: 'Entras por un enlace personal o directo.' },
  { step: 2, title: 'Entrar a la plataforma', detail: 'Oficina digital disponible las 24 horas.' },
  { step: 3, title: 'Video de bienvenida', detail: 'Presentación oficial de Félix y Maritza.' },
  { step: 4, title: 'Conocer a los líderes', detail: 'Historia real, experiencia y motivación.' },
  { step: 5, title: 'Visión y valores', detail: 'Diez principios éticos de la comunidad.' },
  { step: 6, title: 'Conocer los productos', detail: 'Información responsable y transparente.' },
  { step: 7, title: 'Oportunidad de negocio', detail: 'Modelo basado en educación y servicio.' },
  { step: 8, title: 'Cómo funciona el sistema', detail: 'Academia de 5 niveles y duplicación.' },
  { step: 9, title: 'Registrarse', detail: 'Formulario simple para recibir seguimiento.' },
  { step: 10, title: 'Acceder a tu formación', detail: 'Avanza a tu ritmo y guarda tu progreso.' },
] as const;

export function extractYouTubeEmbedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1]) {
      return `https://www.youtube-nocookie.com/embed/${match[1]}`;
    }
  }
  return null;
}
