/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen,
  Target,
  Layers,
  Info,
  Smile, 
  HandHeart, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  FileText, 
  Trophy, 
  Clock, 
  User, 
  GraduationCap,
  AlertTriangle,
  Award,
  Puzzle,
  PartyPopper,
  Volume2,
  Type,
  Contrast,
  Settings,
  Blocks,
  Star,
  Baby,
  Heart,
  Cloud
} from 'lucide-react';
import { jsPDF } from 'jspdf';

// --- Types ---
interface Question {
  id: number;
  title: string;
  scenario: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  category: string;
}

interface UserData {
  name: string;
  course: string;
  startTime: number;
  endTime?: number;
  score: number;
  answers: {
    questionId: number;
    selectedOptionId: string;
    isCorrect: boolean;
    section: 'CT' | 'SR';
  }[];
  selectedCTQuestionIds: number[];
  selectedSRQuestionIds: number[];
}

// --- Data ---
const CT_QUESTIONS: Question[] = [
  {
    id: 1,
    title: "El Peso de la Costumbre",
    category: "Apelación a la Tradición",
    scenario: "Una educadora veterana dice que no es necesario supervisar tan de cerca el patio porque 'en 20 años nunca ha pasado nada'.",
    options: [
      { id: "a", text: "La experiencia valida el riesgo.", isCorrect: false, feedback: "Error. Los accidentes ocurren en segundos, sin importar los años de experiencia." },
      { id: "b", text: "Falacia de tradición.", isCorrect: true, feedback: "¡Correcto! La seguridad de los niños es una norma técnica y ética, no histórica." },
      { id: "c", text: "Sesgo de confirmación.", isCorrect: false, feedback: "No es el punto central aquí." }
    ]
  },
  {
    id: 2,
    title: "Costo Hundido",
    category: "Costo Hundido",
    scenario: "Compraste material didáctico caro pero te das cuenta que tiene piezas muy pequeñas para la edad. Tu colega dice: 'Ya lo pagamos, úsalo igual'.",
    options: [
      { id: "a", text: "Optimización de recursos.", isCorrect: false, feedback: "Peligroso. El costo del material no vale el riesgo de asfixia de un niño." },
      { id: "b", text: "Falacia de costo hundido.", isCorrect: true, feedback: "¡Correcto! No arriesgues la integridad de los párvulos por dinero ya gastado." }
    ]
  },
  {
    id: 3,
    title: "La Palabra de la Directora",
    category: "Ad Verecundiam (Autoridad)",
    scenario: "La directora ordena ignorar el protocolo de alergias alimentarias para un evento porque 'ella sabe que un poquito no les hará daño'.",
    options: [
      { id: "a", text: "Obediencia jerárquica.", isCorrect: false, feedback: "El protocolo de salud manda sobre cualquier cargo administrativo." },
      { id: "b", text: "Falacia de autoridad.", isCorrect: true, feedback: "¡Correcto! La seguridad médica es independiente del rango de quien dé la orden." }
    ]
  },
  {
    id: 4,
    title: "Visión de Túnel",
    category: "Sesgo de Confirmación",
    scenario: "Asumes que un niño llora solo por 'berrinche' e ignoras que tiene fiebre porque 'crees' que es un niño manipulador.",
    options: [
      { id: "a", text: "Sesgo de confirmación.", isCorrect: true, feedback: "¡Correcto! Ignoras evidencia física por mantener tu prejuicio sobre el niño." },
      { id: "b", text: "Falsa dicotomía.", isCorrect: false, feedback: "No es una elección entre dos opciones únicas." }
    ]
  },
  {
    id: 5,
    title: "Ataque a la Estudiante",
    category: "Ad Hominem",
    scenario: "Rechazas una sugerencia de seguridad de una estudiante en práctica porque 'ella es nueva y no sabe nada de la realidad'.",
    options: [
      { id: "a", text: "Derecho de piso.", isCorrect: false, feedback: "Atacar la inexperiencia de la persona no invalida su observación de seguridad." },
      { id: "b", text: "Falacia Ad Hominem.", isCorrect: true, feedback: "¡Correcto! Una observación válida debe ser considerada sin importar quién la diga." }
    ]
  },
  {
    id: 6,
    title: "O todo o nada",
    category: "Falsa Dicotomía",
    scenario: "Una colega dice: 'O suspendemos el recreo para todos o no lograremos que se porten bien'.",
    options: [
      { id: "a", text: "Falsa dicotomía.", isCorrect: true, feedback: "¡Correcto! Siempre hay estrategias intermedias de mediación de conflictos." },
      { id: "b", text: "Pendiente resbaladiza.", isCorrect: false, feedback: "No se asume una cadena de desastres inevitables." }
    ]
  },
  {
    id: 7,
    title: "Si permitimos esto...",
    category: "Pendiente Resbaladiza",
    scenario: "Si dejamos que un niño no use delantal hoy, pronto nadie respetará ninguna norma y el jardín será un caos total.",
    options: [
      { id: "a", text: "Análisis preventivo.", isCorrect: false, feedback: "Es una exageración sin base lógica sobre una falta menor." },
      { id: "b", text: "Pendiente resbaladiza.", isCorrect: true, feedback: "¡Correcto! Asumes consecuencias extremas y catastróficas sin pruebas." }
    ]
  },
  {
    id: 8,
    title: "El Experto Ignorante",
    category: "Efecto Dunning-Kruger",
    scenario: "Alguien que leyó un blog de psicología cree que puede diagnosticar un trastorno del espectro autista sin ser especialista.",
    options: [
      { id: "a", text: "Efecto Dunning-Kruger.", isCorrect: true, feedback: "¡Correcto! Sobreestima su capacidad diagnóstica por falta de conocimiento profundo." },
      { id: "b", text: "Sesgo de anclaje.", isCorrect: false, feedback: "No se está basando en el primer dato recibido." }
    ]
  },
  {
    id: 9,
    title: "Generalización Apurada",
    category: "Generalización Apurada",
    scenario: "Dos niños de una misma nacionalidad se portaron mal, por lo tanto, todos los niños de ese país son problemáticos.",
    options: [
      { id: "a", text: "Observación cultural.", isCorrect: false, feedback: "Muestra insuficiente y prejuiciosa para juzgar a todo un grupo." },
      { id: "b", text: "Generalización apurada.", isCorrect: true, feedback: "¡Correcto! Concluyes una característica general con muy poca evidencia." }
    ]
  },
  {
    id: 10,
    title: "Falsa Causalidad",
    category: "Post Hoc Ergo Propter Hoc",
    scenario: "Le di un dulce a un niño y justo se calmó. ¡El dulce fue lo que lo tranquilizó! (Ignorando que ya tenía sueño).",
    options: [
      { id: "a", text: "Falsa causalidad.", isCorrect: true, feedback: "¡Correcto! Una coincidencia temporal no implica necesariamente una relación de causa." },
      { id: "b", text: "Ad Ignorantiam.", isCorrect: false, feedback: "No se basa en la falta de prueba contraria." }
    ]
  },
  {
    id: 11,
    title: "Razonamiento Circular",
    category: "Petición de Principio",
    scenario: "Esta planificación es excelente porque soy una educadora profesional, y las profesionales planificamos excelente.",
    options: [
      { id: "a", text: "Autoestima profesional.", isCorrect: false, feedback: "Es un círculo vicioso que no aporta pruebas de la calidad del trabajo." },
      { id: "b", text: "Razonamiento circular.", isCorrect: true, feedback: "¡Correcto! La conclusión que quieres probar ya está asumida en tu premisa." }
    ]
  },
  {
    id: 12,
    title: "Hombre de Paja",
    category: "Hombre de Paja",
    scenario: "Sugieres revisar la temperatura de la sala. Tu colega responde: '¿O sea que crees que quiero que los niños se enfermen?'.",
    options: [
      { id: "a", text: "Hombre de paja.", isCorrect: true, feedback: "¡Correcto! Deforma tu sugerencia técnica para convertirla en un ataque personal." },
      { id: "b", text: "Ad Hominem.", isCorrect: false, feedback: "Es una distorsión del argumento, no un ataque directo a tu persona." }
    ]
  },
  {
    id: 13,
    title: "Prueba de Ignorancia",
    category: "Ad Ignorantiam",
    scenario: "Nadie ha probado científicamente que este juguete de plástico barato sea tóxico, así que es totalmente seguro.",
    options: [
      { id: "a", text: "Principio de precaución.", isCorrect: false, feedback: "La falta de estudios no es prueba de que algo sea inofensivo." },
      { id: "b", text: "Apelación a la ignorancia.", isCorrect: true, feedback: "¡Correcto! Asumir que algo es seguro solo porque no se ha probado lo contrario." }
    ]
  },
  {
    id: 14,
    title: "Efecto Arrastre",
    category: "Ad Populum",
    scenario: "Todas las tías del jardín dicen que este método de castigo funciona, así que deberías aplicarlo tú también.",
    options: [
      { id: "a", text: "Efecto arrastre.", isCorrect: true, feedback: "¡Correcto! Que la mayoría haga algo no significa que sea pedagógicamente correcto." },
      { id: "b", text: "Falacia de autoridad.", isCorrect: false, feedback: "Se refiere a la presión del grupo, no a una figura de poder específica." }
    ]
  },
  {
    id: 15,
    title: "Pista Falsa",
    category: "Red Herring",
    scenario: "Te preguntan por qué no se lavaron las manos antes de comer. Respondes: '¿Sabías que hoy es el día mundial del agua?'.",
    options: [
      { id: "a", text: "Pista falsa.", isCorrect: true, feedback: "¡Correcto! Desvías la atención de tu negligencia con un dato irrelevante." },
      { id: "b", text: "Falsa dicotomía.", isCorrect: false, feedback: "No estás ofreciendo dos opciones cerradas." }
    ]
  },
  {
    id: 16,
    title: "Evidencia Anecdótica",
    category: "Evidencia Anecdótica",
    scenario: "Mi hijo nunca usó silla de auto y está perfecto. Las normas de seguridad en el transporte escolar son exageradas.",
    options: [
      { id: "a", text: "Evidencia anecdótica.", isCorrect: true, feedback: "¡Correcto! Un caso individual de 'suerte' no anula las estadísticas de riesgo real." },
      { id: "b", text: "Tradición.", isCorrect: false, feedback: "Se basa en un relato personal aislado, no en una costumbre social." }
    ]
  },
  {
    id: 17,
    title: "Efecto Halo",
    category: "Efecto Halo",
    scenario: "Como esa editorial hace muy buenos libros de cuentos, sus guías de ejercicios matemáticos deben ser las mejores.",
    options: [
      { id: "a", text: "Efecto Halo.", isCorrect: true, feedback: "¡Correcto! Extiendes el prestigio de un área a otra totalmente distinta." },
      { id: "b", text: "Confirmación.", isCorrect: false, feedback: "Es una generalización basada en una impresión positiva previa." }
    ]
  },
  {
    id: 18,
    title: "Sesgo de Disponibilidad",
    category: "Disponibilidad",
    scenario: "No quieres llevar a los niños al parque porque viste una noticia de un perro suelto, aunque el parque es cerrado y seguro.",
    options: [
      { id: "a", text: "Sesgo de disponibilidad.", isCorrect: true, feedback: "¡Correcto! Juzgas el peligro por el impacto emocional de una noticia reciente." },
      { id: "b", text: "Pendiente resbaladiza.", isCorrect: false, feedback: "Es un miedo basado en un recuerdo impactante, no en una cadena de eventos." }
    ]
  },
  {
    id: 19,
    title: "Anclaje",
    category: "Anclaje",
    scenario: "El primer diagnóstico que escuchaste de un niño fue muy severo. Ahora cualquier otro diagnóstico te parece 'leve' por comparación.",
    options: [
      { id: "a", text: "Sesgo de anclaje.", isCorrect: true, feedback: "¡Correcto! Tu juicio quedó atrapado en la primera información recibida." },
      { id: "b", text: "Costo hundido.", isCorrect: false, feedback: "No hay una inversión de recursos que se intente justificar." }
    ]
  },
  {
    id: 20,
    title: "Sesgo de Auto-conveniencia",
    category: "Auto-conveniencia",
    scenario: "Si el niño aprende rápido, es por mi excelente enseñanza. Si no aprende, es porque los padres no lo apoyan en nada.",
    options: [
      { id: "a", text: "Sesgo de auto-conveniencia.", isCorrect: true, feedback: "¡Correcto! Te atribuyes los éxitos y culpas a factores externos por los fracasos." },
      { id: "b", text: "Ad Hominem.", isCorrect: false, feedback: "No estás atacando la integridad de una persona para invalidar su idea." }
    ]
  }
];

const SR_QUESTIONS: Question[] = [
  {
    id: 101,
    title: "Residuos Peligrosos",
    category: "Responsabilidad Ambiental",
    scenario: "Terminas una actividad y sobran pilas de juguetes viejos y envases de productos de limpieza. Te dicen que los tires a la basura común.",
    options: [
      { id: "a", text: "Obedecer para ahorrar tiempo.", isCorrect: false, feedback: "Incorrecto. Las pilas y químicos requieren manejo especial para no contaminar." },
      { id: "b", text: "Gestionar reciclaje especializado.", isCorrect: true, feedback: "¡Correcto! La responsabilidad ambiental es parte de la formación ciudadana." }
    ]
  },
  {
    id: 102,
    title: "Seguridad Comunitaria",
    category: "Responsabilidad Social",
    scenario: "Ves un juego roto con astillas filosas en una plaza pública cerca del jardín. No es tu lugar de trabajo.",
    options: [
      { id: "a", text: "Seguir de largo, no es mi problema.", isCorrect: false, feedback: "Incorrecto. Como educadora, tienes el deber ético de prevenir riesgos para la infancia." },
      { id: "b", text: "Reportar a la municipalidad.", isCorrect: true, feedback: "¡Correcto! La seguridad de los niños en la comunidad es responsabilidad de todos." }
    ]
  },
  {
    id: 103,
    title: "Honestidad en el Cobro",
    category: "Ética Profesional",
    scenario: "Un apoderado no sabe cuánto cuestan los materiales para un taller extra. Podrías pedirle dinero de más para beneficio personal.",
    options: [
      { id: "a", text: "Pedir de más para ganar algo extra.", isCorrect: false, feedback: "Incorrecto. La honestidad con las familias es la base de la confianza educativa." },
      { id: "b", text: "Pedir solo lo justo con boleta.", isCorrect: true, feedback: "¡Correcto! La integridad define tu calidad como profesional de la educación." }
    ]
  },
  {
    id: 104,
    title: "Mentoria a la Asistente",
    category: "Responsabilidad Individual",
    scenario: "Una asistente nueva comete un error menor en la rutina. Tienes la opción de reprenderla frente a los niños o enseñarle en privado.",
    options: [
      { id: "a", text: "Reprenderla frente a todos.", isCorrect: false, feedback: "Incorrecto. El maltrato daña el clima laboral y el modelo que damos a los niños." },
      { id: "b", text: "Enseñarle de forma constructiva.", isCorrect: true, feedback: "¡Correcto! Formar al equipo de apoyo es una responsabilidad ética fundamental." }
    ]
  },
  {
    id: 105,
    title: "Uso de Materiales",
    category: "Responsabilidad Social",
    scenario: "Te ofrecen juguetes de 'segunda mano' muy baratos pero sin sellos de seguridad ni procedencia clara.",
    options: [
      { id: "a", text: "Aceptar para ahorrar presupuesto.", isCorrect: false, feedback: "Incorrecto. Los materiales sin certificación pueden ser tóxicos o peligrosos." },
      { id: "b", text: "Rechazar y comprar material certificado.", isCorrect: true, feedback: "¡Correcto! La seguridad de los párvulos está por encima de cualquier ahorro." }
    ]
  },
  {
    id: 106,
    title: "Uso Responsable de Recursos",
    category: "Responsabilidad Ambiental",
    scenario: "Ves que se desperdicia mucho papel y agua en las actividades diarias. Podrías ignorarlo o proponer un plan de ahorro.",
    options: [
      { id: "a", text: "Seguir igual, el jardín paga.", isCorrect: false, feedback: "Incorrecto. Enseñar con el ejemplo sobre el cuidado del planeta es vital." },
      { id: "b", text: "Promover el reciclaje y ahorro.", isCorrect: true, feedback: "¡Correcto! La conciencia ecológica es un contenido transversal en educación." }
    ]
  },
  {
    id: 107,
    title: "Denuncia de Riesgos",
    category: "Responsabilidad Individual",
    scenario: "Ves a una colega dejando la puerta principal del jardín abierta mientras recibe un pedido. Si le dices algo, se molestará.",
    options: [
      { id: "a", text: "Callar para no pelear.", isCorrect: false, feedback: "Incorrecto. Una puerta abierta es un riesgo crítico de seguridad para los niños." },
      { id: "b", text: "Cerrar la puerta y explicar el riesgo.", isCorrect: true, feedback: "¡Correcto! Cuidar la integridad de los niños es la prioridad absoluta." }
    ]
  },
  {
    id: 108,
    title: "Informes de Evaluación",
    category: "Ética Profesional",
    scenario: "Te piden completar el informe de evaluación de un niño que estuvo ausente y al que no pudiste observar bien.",
    options: [
      { id: "a", text: "Inventar datos para cumplir.", isCorrect: false, feedback: "Incorrecto. Un informe falso perjudica el seguimiento real del desarrollo del niño." },
      { id: "b", text: "Indicar que no hay observación suficiente.", isCorrect: true, feedback: "¡Correcto! La veracidad técnica es un pilar de la ética pedagógica." }
    ]
  },
  {
    id: 109,
    title: "Impacto en la Comunidad",
    category: "Responsabilidad Social",
    scenario: "Al salir del jardín, dejas los coches de los niños obstruyendo la vereda, dificultando el paso de peatones.",
    options: [
      { id: "a", text: "Dejarlos ahí, es solo un momento.", isCorrect: false, feedback: "Incorrecto. El respeto al espacio público y al vecino es parte de la ciudadanía." },
      { id: "b", text: "Ordenarlos para despejar el paso.", isCorrect: true, feedback: "¡Correcto! El respeto al entorno social es responsabilidad del centro educativo." }
    ]
  },
  {
    id: 110,
    title: "Ahorro de Suministros",
    category: "Responsabilidad Ambiental",
    scenario: "En el baño de los niños, quedan llaves goteando porque 'es difícil cerrarlas bien'.",
    options: [
      { id: "a", text: "No es mi casa, no importa.", isCorrect: false, feedback: "Incorrecto. El agua es un recurso escaso que debemos cuidar y enseñar a valorar." },
      { id: "b", text: "Asegurar el cierre y reportar falla.", isCorrect: true, feedback: "¡Correcto! La mantención preventiva es también responsabilidad ambiental." }
    ]
  },
  {
    id: 111,
    title: "Trato Igualitario",
    category: "Responsabilidad Social",
    scenario: "Una familia llega tarde siempre y te molesta su actitud. Tienes la tentación de ignorar al niño durante la mañana.",
    options: [
      { id: "a", text: "Ignorar al niño como castigo a los padres.", isCorrect: false, feedback: "Incorrecto. El niño no es responsable de los actos de sus padres." },
      { id: "b", text: "Recibir al niño con afecto.", isCorrect: true, feedback: "¡Correcto! El bienestar emocional del párvulo es independiente de su contexto familiar." }
    ]
  },
  {
    id: 112,
    title: "Cuidado del Material Común",
    category: "Responsabilidad Individual",
    scenario: "Usas material didáctico delicado para una tarea de limpieza rápida, sabiendo que podrías dañarlo.",
    options: [
      { id: "a", text: "Es solo un juguete.", isCorrect: false, feedback: "Incorrecto. Cuidar el material es respetar el recurso de todos los niños." },
      { id: "b", text: "Buscar el implemento adecuado.", isCorrect: true, feedback: "¡Correcto! La responsabilidad incluye el buen uso de los activos pedagógicos." }
    ]
  },
  {
    id: 113,
    title: "Comunicación con la Familia",
    category: "Responsabilidad Social",
    scenario: "Un apoderado no entiende el informe de desarrollo. Estás cansada y quieres irte rápido.",
    options: [
      { id: "a", text: "Decirle que lo lea en casa.", isCorrect: false, feedback: "Incorrecto. La orientación a la familia es parte esencial de tu rol educador." },
      { id: "b", text: "Explicar los puntos con calma.", isCorrect: true, feedback: "¡Correcto! Empoderar a la familia en la crianza es responsabilidad social." }
    ]
  },
  {
    id: 114,
    title: "Consumo de Sustancias",
    category: "Responsabilidad Individual",
    scenario: "Una compañera llega al aula con signos evidentes de haber consumido alcohol o sustancias.",
    options: [
      { id: "a", text: "Cubrirla para que no pierda el empleo.", isCorrect: false, feedback: "Incorrecto. Estás poniendo en riesgo vital a todos los niños a su cargo." },
      { id: "b", text: "Informar a la dirección de inmediato.", isCorrect: true, feedback: "¡Correcto! La protección de la infancia no admite complicidad ante negligencias." }
    ]
  },
  {
    id: 115,
    title: "Confidencialidad",
    category: "Ética Profesional",
    scenario: "En la ficha de un niño ves información muy sensible sobre su situación familiar. ¿Qué haces?",
    options: [
      { id: "a", text: "Comentarlo con otras tías por curiosidad.", isCorrect: false, feedback: "Incorrecto. La privacidad de la familia es un derecho sagrado." },
      { id: "b", text: "Guardar estricta reserva profesional.", isCorrect: true, feedback: "¡Correcto! El manejo ético de la información es fundamental en educación." }
    ]
  },
  {
    id: 116,
    title: "Cuidado del Mobiliario",
    category: "Responsabilidad Social",
    scenario: "Los niños están rayando las mesas nuevas. Podrías pensar que 'son niños' o enseñarles a cuidar.",
    options: [
      { id: "a", text: "Dejarlos, total son pequeños.", isCorrect: false, feedback: "Incorrecto. Enseñar el respeto por lo ajeno y lo común empieza desde ahora." },
      { id: "b", text: "Enseñar el valor de cuidar su sala.", isCorrect: true, feedback: "¡Correcto! El civismo se aprende en las pequeñas acciones cotidianas." }
    ]
  },
  {
    id: 117,
    title: "Reporte de Accidentes",
    category: "Responsabilidad Individual",
    scenario: "Un niño se golpeó levemente por un descuido tuyo. No lloró mucho, pero tiene un pequeño moretón.",
    options: [
      { id: "a", text: "No decir nada para evitar el reto.", isCorrect: false, feedback: "Incorrecto. Ocultar incidentes rompe la confianza con la familia." },
      { id: "b", text: "Informar honestamente a los padres.", isCorrect: true, feedback: "¡Correcto! La transparencia es la base de la ética profesional." }
    ]
  },
  {
    id: 118,
    title: "Solidaridad entre Colegas",
    category: "Responsabilidad Social",
    scenario: "Ves a una colega de otra sala superada por una rabieta de un niño y no sabe cómo reaccionar.",
    options: [
      { id: "a", text: "Criticar su falta de manejo.", isCorrect: false, feedback: "Incorrecto. La soberbia no construye comunidad educativa." },
      { id: "b", text: "Ofrecer apoyo y estrategias.", isCorrect: true, feedback: "¡Correcto! La colaboración fortalece la calidad de todo el jardín." }
    ]
  },
  {
    id: 119,
    title: "Uso de Implementos de Higiene",
    category: "Responsabilidad Individual",
    scenario: "Hace mucho calor y te molesta usar guantes para mudar a los niños. Estás sola en el mudador.",
    options: [
      { id: "a", text: "No usarlos por esta vez.", isCorrect: false, feedback: "Incorrecto. La higiene es una barrera sanitaria crítica para todos." },
      { id: "b", text: "Usar siempre los guantes.", isCorrect: true, feedback: "¡Correcto! La responsabilidad individual es ética incluso cuando nadie mira." }
    ]
  },
  {
    id: 120,
    title: "Veracidad de Títulos",
    category: "Ética Profesional",
    scenario: "Te sugieren presentarte como 'Psicopedagoga' ante los padres para dar más estatus, aunque eres asistente.",
    options: [
      { id: "a", text: "Aceptar para dar más confianza.", isCorrect: false, feedback: "Incorrecto. Mentir sobre tu formación es una falta grave a la ética." },
      { id: "b", text: "Presentarte con tu título real.", isCorrect: true, feedback: "¡Correcto! La honestidad profesional es lo que realmente genera confianza." }
    ]
  }
];

const QUESTIONS_PER_SESSION = 7;

// --- Components ---

const DynamicBackground = memo(({ step, section }: { step: string, section: string }) => {
  // Dynamic colors based on section - More vibrant for Párvulos
  const primaryColor = 'rgba(16, 185, 129, 0.6)'; // Emerald
  const secondaryColor = 'rgba(59, 130, 246, 0.4)'; // Blue
  const accentColor = step === 'results' ? 'rgba(234, 179, 8, 0.6)' : 'rgba(236, 72, 153, 0.3)'; // Yellow or Pink

  // Icons for the background
  const backgroundIcons = [Blocks, Baby, Smile, Star, Heart, Cloud, Puzzle];

  // Memoize particles to prevent re-calculation on every render
  const floatingShapes = useMemo(() => [...Array(12)], []);
  const celebrationParticles = useMemo(() => [...Array(25)], []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#01241b]">
      {/* Intense Moving Gradients - Increased Opacity for Visibility */}
      <div className="absolute inset-0 opacity-50">
        <motion.div 
          animate={{ 
            scale: [1, 1.4, 1],
            x: ['-20%', '20%', '-20%'],
            y: ['-20%', '20%', '-20%']
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-full h-full rounded-full blur-[100px] will-change-transform"
          style={{ background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)` }}
        />
        <motion.div 
          animate={{ 
            scale: [1.4, 1, 1.4],
            x: ['20%', '-20%', '20%'],
            y: ['20%', '-20%', '20%']
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 right-0 w-full h-full rounded-full blur-[100px] will-change-transform"
          style={{ background: `radial-gradient(circle, ${secondaryColor} 0%, transparent 70%)` }}
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            x: ['-10%', '10%', '-10%'],
            y: ['10%', '-10%', '10%']
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full rounded-full blur-[100px] will-change-transform"
          style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 60%)` }}
        />
      </div>

      {/* Playful Pattern Overlay - More visible dots */}
      <div className="absolute inset-0 opacity-[0.15]" 
           style={{ 
             backgroundImage: `radial-gradient(#10b981 3px, transparent 3px)`,
             backgroundSize: '50px 50px',
             maskImage: 'radial-gradient(circle at center, black, transparent 95%)'
           }} />

      {/* Floating Thematic Icons */}
      <div className="absolute inset-0">
        {floatingShapes.map((_, i) => {
          const Icon = backgroundIcons[i % backgroundIcons.length];
          return (
            <motion.div
              key={i}
              animate={{
                y: [0, -60, 0],
                x: [0, 30, 0],
                rotate: [0, 15, -15, 0],
                opacity: [0.05, 0.2, 0.05],
                scale: [0.8, 1.2, 0.8]
              }}
              transition={{
                duration: 8 + i * 3,
                repeat: Infinity,
                delay: i * 1.5,
                ease: "easeInOut"
              }}
              className="absolute text-emerald-400/30"
              style={{ 
                top: `${5 + (i * 8)}%`,
                left: `${(i * 13) % 90}%`
              }}
            >
              <Icon size={40 + (i * 10)} strokeWidth={1} />
            </motion.div>
          );
        })}
      </div>

      {/* Results Celebration - Optimized particle count */}
      {step === 'results' && (
        <div className="absolute inset-0 overflow-hidden">
          {celebrationParticles.map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -100, x: `${(i * 4) % 100}%` }}
              animate={{ 
                y: ['0vh', '110vh'],
                opacity: [0, 1, 0]
              }}
              transition={{ 
                duration: 1.5 + (i % 3) * 0.5, 
                repeat: Infinity, 
                delay: (i % 10) * 0.2,
                ease: "linear"
              }}
              className="absolute w-[3px] h-20 bg-gradient-to-b from-yellow-200 to-transparent blur-[1px] will-change-transform"
              style={{ boxShadow: '0 0 15px rgba(234,179,8,0.5)' }}
            />
          ))}
        </div>
      )}

      {/* Constant Scanning Beam - Simplified */}
      <motion.div 
        animate={{ y: ['-100%', '200%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 right-0 h-[40vh] bg-gradient-to-b from-transparent via-white/5 to-transparent pointer-events-none blur-lg will-change-transform"
      />

      {/* Dark Vignette for Focus */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,44,34,0.9)_100%)]" />
    </div>
  );
});
DynamicBackground.displayName = 'DynamicBackground';

const Logo = ({ className = "" }: { className?: string }) => (
  <div className={`flex flex-col leading-none ${className}`}>
    {/* Texto Principal */}
    <span className="font-sans font-black text-lg tracking-tighter text-white italic">
      PACE-UDA
    </span>
    {/* Subtítulo Regional */}
    <span className="text-[8px] font-black tracking-[0.2em] text-emerald-400 uppercase">
      ATACAMA
    </span>
  </div>
);

export default function App() {
  const [step, setStep] = useState<'onboarding' | 'pedagogical-info' | 'selection' | 'quiz' | 'results' | 'review'>('onboarding');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentSection, setCurrentSection] = useState<'CT' | 'SR'>('CT');
  const [completedSections, setCompletedSections] = useState<('CT' | 'SR')[]>([]);
  
  // Accessibility States
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-CL';
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };
  const [userData, setUserData] = useState<UserData>(() => {
    const saved = localStorage.getItem('parvulogica_user');
    return saved ? JSON.parse(saved) : {
      name: '',
      course: '',
      startTime: 0,
      score: 0,
      answers: [],
      selectedCTQuestionIds: [],
      selectedSRQuestionIds: []
    };
  });

  useEffect(() => {
    const ctIds = userData.selectedCTQuestionIds || [];
    const srIds = userData.selectedSRQuestionIds || [];
    
    if (currentSection === 'CT' && ctIds.length > 0) {
      setActiveQuestions(CT_QUESTIONS.filter(q => ctIds.includes(q.id)));
    } else if (currentSection === 'SR' && srIds.length > 0) {
      setActiveQuestions(SR_QUESTIONS.filter(q => srIds.includes(q.id)));
    }
  }, [userData.selectedCTQuestionIds, userData.selectedSRQuestionIds, currentSection]);

  useEffect(() => {
    localStorage.setItem('parvulogica_user', JSON.stringify(userData));
  }, [userData]);

  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const startQuiz = (e: FormEvent) => {
    e.preventDefault();
    if (!userData.name || !userData.course) return;
    
    // Select random questions for both sections
    const shuffledCT = [...CT_QUESTIONS].sort(() => 0.5 - Math.random());
    const selectedCT = shuffledCT.slice(0, QUESTIONS_PER_SESSION);
    
    const shuffledSR = [...SR_QUESTIONS].sort(() => 0.5 - Math.random());
    const selectedSR = shuffledSR.slice(0, QUESTIONS_PER_SESSION);
    
    setUserData(prev => ({
      ...prev,
      selectedCTQuestionIds: selectedCT.map(q => q.id),
      selectedSRQuestionIds: selectedSR.map(q => q.id),
      answers: [],
      score: 0,
      startTime: 0,
      endTime: undefined
    }));
    
    setCurrentSection('CT');
    setCompletedSections([]);
    setActiveQuestions(selectedCT);
    setCurrentQuestionIdx(0);
    setSelectedOptionId(null);
    setShowFeedback(false);
    
    setStep('pedagogical-info');
  };

  const beginEvaluation = () => {
    setUserData(prev => ({ ...prev, startTime: Date.now() }));
    setStep('selection');
  };

  const selectSection = (section: 'CT' | 'SR') => {
    setCurrentSection(section);
    setCurrentQuestionIdx(0);
    setSelectedOptionId(null);
    setShowFeedback(false);
    setStep('quiz');
  };

  const handleAnswer = (optionId: string, isCorrect: boolean) => {
    if (selectedOptionId) return;
    
    setSelectedOptionId(optionId);
    setShowFeedback(true);
    
    const pointsPerQuestion = 100 / (QUESTIONS_PER_SESSION * 2);
    
    setUserData(prev => ({
      ...prev,
      score: isCorrect ? Math.round(prev.score + pointsPerQuestion) : prev.score,
      answers: [...prev.answers, {
        questionId: activeQuestions[currentQuestionIdx].id,
        selectedOptionId: optionId,
        isCorrect,
        section: currentSection
      }]
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < activeQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOptionId(null);
      setShowFeedback(false);
    } else {
      const newCompleted = [...completedSections, currentSection];
      setCompletedSections(newCompleted);
      
      if (newCompleted.length < 2) {
        // Return to selection screen to choose the next section
        setStep('selection');
      } else {
        setUserData(prev => ({ ...prev, endTime: Date.now(), score: Math.min(prev.score, 100) }));
        setStep('results');
      }
    }
  };

  const calculateTime = () => {
    if (!userData.endTime) return '0s';
    const diff = Math.floor((userData.endTime - userData.startTime) / 1000);
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  const getRank = () => {
    if (userData.score >= 95) return "Maestro/a en Lógica y Ética";
    if (userData.score >= 70) return "Educador/a Especialista";
    if (userData.score >= 40) return "Educador/a en Formación";
    return "Asistente / Aprendiz";
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();
    const duration = calculateTime();

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`Liceo El Palomar - Copiapó | Programa de Integración Escolar (PIE)`, 105, 25, { align: 'center' });
    
    doc.setFontSize(22);
    doc.text("REPORTE: PARVULOGICA", 20, 25);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text(`Estudiante: ${userData.name}`, 20, 50);
    doc.text(`Curso: ${userData.course}`, 20, 58);
    doc.text(`Fecha: ${timestamp}`, 20, 66);
    doc.text(`Tiempo: ${duration}`, 20, 74);
    doc.text(`Puntaje: ${userData.score}/100`, 20, 82);
    doc.text(`Rango: ${getRank()}`, 20, 90);

    doc.line(20, 95, 190, 95);
    doc.setFontSize(14);
    doc.text("Desglose de Actividades:", 20, 105);
    
    let yPos = 115;
    
    const sections = [
      { id: 'CT', label: 'SECCIÓN 1: PENSAMIENTO CRÍTICO' },
      { id: 'SR', label: 'SECCIÓN 2: RESPONSABILIDAD SOCIAL E INDIVIDUAL' }
    ];

    sections.forEach(sec => {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 100, 200);
      doc.text(sec.label, 20, yPos);
      yPos += 10;
      doc.setTextColor(0, 0, 0);

      const sectionAnswers = userData.answers.filter(a => a.section === sec.id);
      sectionAnswers.forEach((ans, idx) => {
        const bank = sec.id === 'CT' ? CT_QUESTIONS : SR_QUESTIONS;
        const q = bank.find(q => q.id === ans.questionId)!;
        const opt = q.options.find(o => o.id === ans.selectedOptionId)!;
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`${idx + 1}. ${q.title} (${q.category})`, 20, yPos);
        yPos += 6;
        
        doc.setFont("helvetica", "normal");
        const splitScenario = doc.splitTextToSize(q.scenario, 170);
        doc.text(splitScenario, 20, yPos);
        yPos += (splitScenario.length * 5) + 2;
        
        doc.setTextColor(ans.isCorrect ? 0 : 200, ans.isCorrect ? 150 : 0, 0);
        doc.text(`Resultado: ${ans.isCorrect ? 'CORRECTO' : 'INCORRECTO'}`, 20, yPos);
        doc.setTextColor(0, 0, 0);
        yPos += 5;
        
        const splitFeedback = doc.splitTextToSize(`Feedback: ${opt.feedback}`, 170);
        doc.text(splitFeedback, 20, yPos);
        yPos += (splitFeedback.length * 5) + 10;

        if (yPos > 270) { doc.addPage(); yPos = 20; }
      });
      yPos += 5;
    });

    doc.save(`Reporte_ParvuLogica_${userData.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-emerald-500/30 transition-colors duration-300 relative bg-transparent ${
      highContrast ? 'bg-black text-white' : 'text-emerald-50'
    } ${fontSize === 'large' ? 'text-lg' : 'text-base'}`}>
      {/* Dynamic Background - Ensuring it's behind everything but visible */}
      {!highContrast && (
        <DynamicBackground step={step} section={currentSection} />
      )}

      {/* Main Content Wrapper */}
      <div className="relative z-10">
        {/* Accessibility Toolbar */}
        <div className="fixed top-4 right-4 z-50 flex gap-2">
        <div className="hidden sm:block mr-4 p-2 bg-black rounded-xl border border-emerald-900/50 shadow-xl">
          <Logo className="scale-90" />
        </div>
        <button
          onClick={() => setHighContrast(!highContrast)}
          className={`p-3 rounded-full shadow-lg transition-all ${
            highContrast ? 'bg-yellow-400 text-black' : 'bg-emerald-900 text-white hover:bg-emerald-800'
          }`}
          title="Modo Alto Contraste"
        >
          <Contrast className="w-5 h-5" />
        </button>
        <button
          onClick={() => setFontSize(fontSize === 'normal' ? 'large' : 'normal')}
          className={`p-3 rounded-full shadow-lg transition-all border-2 ${
            fontSize === 'large' ? 'bg-emerald-500 text-white border-emerald-400 scale-110' : 'bg-emerald-900/40 text-white border-emerald-800 hover:bg-emerald-800'
          }`}
          title="Aumentar Tamaño de Letra"
        >
          <Type className="w-5 h-5" />
        </button>
        {isSpeaking && (
          <button
            onClick={stopSpeaking}
            className="p-3 rounded-full bg-red-500 text-white shadow-lg animate-pulse"
            title="Detener Lectura"
          >
            <XCircle className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Background Decoration */}
      {!highContrast && (
        <DynamicBackground step={step} section={currentSection} />
      )}

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* Mobile Logo */}
        <div className="sm:hidden flex justify-center mb-6">
          <div className="p-2 bg-black rounded-xl border border-emerald-900/50 shadow-xl">
            <Logo />
          </div>
        </div>
        <AnimatePresence mode="wait">
          {step === 'onboarding' && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`bg-emerald-950/50 backdrop-blur-xl border border-emerald-900/50 rounded-3xl p-8 md:p-12 shadow-2xl ${fontSize === 'large' ? 'space-y-10' : 'space-y-0'}`}
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-600/20 animate-float">
                  <Baby className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className={`font-bold tracking-tight ${fontSize === 'large' ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl'}`}>ParvuLógica</h1>
                  <p className={`text-emerald-400/80 font-medium ${fontSize === 'large' ? 'text-lg' : 'text-base'}`}>Liceo El Palomar - Copiapó</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h2 className={`font-semibold text-emerald-400 ${fontSize === 'large' ? 'text-2xl' : 'text-xl'}`}>Bienvenido, Educador/a</h2>
                    <p className={`text-emerald-100 leading-relaxed ${fontSize === 'large' ? 'text-2xl' : 'text-base'}`}>
                      Bienvenido al portal de aprendizaje inclusivo del Liceo El Palomar. 
                      Esta herramienta está diseñada para que todos los educadores puedan aprender sobre ética y lógica sin barreras.
                    </p>
                  <ul className="space-y-3">
                    {[
                      { icon: HandHeart, text: "4 Escenarios Críticos" },
                      { icon: Puzzle, text: "Análisis de Falacias" },
                      { icon: FileText, text: "Reporte Profesional PDF" }
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-emerald-300/70">
                        <item.icon className={`text-yellow-500 ${fontSize === 'large' ? 'w-7 h-7' : 'w-5 h-5'}`} />
                        <span className={fontSize === 'large' ? 'text-xl' : 'text-base'}>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <form onSubmit={startQuiz} className="space-y-6 bg-emerald-900/20 p-6 rounded-2xl border border-emerald-900/50">
                  <div className="space-y-2">
                    <label className={`font-medium text-emerald-400/80 flex items-center gap-2 ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      <User className="w-4 h-4" /> Nombre Completo
                    </label>
                    <input
                      required
                      type="text"
                      value={userData.name}
                      onChange={e => setUserData(prev => ({ ...prev, name: e.target.value }))}
                      className={`w-full bg-[#022c22] border border-emerald-900/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}
                      placeholder="Ej: Juan Pérez"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={`font-medium text-emerald-400/80 flex items-center gap-2 ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      <GraduationCap className="w-4 h-4" /> Curso / Especialidad
                    </label>
                    <select
                      required
                      value={userData.course}
                      onChange={e => setUserData(prev => ({ ...prev, course: e.target.value }))}
                      className={`w-full bg-[#022c22] border border-emerald-900/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all appearance-none ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}
                    >
                      <option value="" disabled>Selecciona tu curso</option>
                      <option value="3ºB Pàrvulos">3ºB Pàrvulos</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 group active:scale-95 hover:animate-shake"
                  >
                    Iniciar Evaluación
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'pedagogical-info' && (
            <motion.div
              key="pedagogical-info"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-emerald-950/50 backdrop-blur-xl border border-emerald-900/50 rounded-3xl p-8 md:p-12 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-yellow-500 rounded-2xl shadow-lg shadow-yellow-600/20 animate-float">
                  <BookOpen className={`text-emerald-950 ${fontSize === 'large' ? 'w-10 h-10' : 'w-8 h-8'}`} />
                </div>
                <div>
                  <h2 className={`font-bold tracking-tight ${fontSize === 'large' ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'}`}>Contexto Pedagógico</h2>
                  <p className={`text-emerald-400/70 ${fontSize === 'large' ? 'text-lg' : 'text-base'}`}>Programa de Integración Escolar (PIE)</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-10">
                <div className="space-y-6">
                  <div className={`bg-black/50 p-5 rounded-2xl border border-emerald-900/50 ${highContrast ? 'border-yellow-400' : ''}`}>
                    <div className="flex items-center gap-2 text-emerald-400 mb-2">
                      <Star className="w-5 h-5" />
                      <span className={`font-bold uppercase tracking-wider ${fontSize === 'large' ? 'text-base' : 'text-sm'}`}>Objetivo</span>
                    </div>
                    <p className={`text-emerald-100 leading-relaxed ${fontSize === 'large' ? 'text-xl' : 'text-sm'}`}>
                      Identificar errores de razonamiento en el trabajo con párvulos para mejorar la seguridad de todos.
                    </p>
                  </div>

                  <div className="bg-emerald-950/50 p-5 rounded-2xl border border-emerald-900/50">
                    <div className="flex items-center gap-2 text-yellow-500 mb-2">
                      <Blocks className="w-5 h-5" />
                      <span className={`font-bold uppercase tracking-wider ${fontSize === 'large' ? 'text-base' : 'text-sm'}`}>Unidad</span>
                    </div>
                    <p className={`text-emerald-100 leading-relaxed ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      Lógica, Falacias y Sesgos Cognitivos en el Contexto Laboral.
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-emerald-950/50 p-5 rounded-2xl border border-emerald-900/50">
                    <div className="flex items-center gap-2 text-green-400 mb-2">
                      <Info className="w-5 h-5" />
                      <span className={`font-bold uppercase tracking-wider ${fontSize === 'large' ? 'text-base' : 'text-sm'}`}>Temática y Contenido</span>
                    </div>
                    <ul className={`text-emerald-100 space-y-2 ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      <li className="flex gap-2">
                        <span className="text-emerald-500 font-bold">1.</span>
                        Pensamiento Crítico: Falacias y Sesgos.
                      </li>
                      <li className="flex gap-2">
                        <span className="text-emerald-500 font-bold">2.</span>
                        Responsabilidad Social e Individual: Ética y Ciudadanía.
                      </li>
                      <li className="flex gap-2">
                        <span className="text-emerald-500 font-bold">3.</span>
                        Seguridad y Bienestar en Párvulos.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-emerald-950/50 p-5 rounded-2xl border border-emerald-900/50">
                    <div className="flex items-center gap-2 text-purple-400 mb-2">
                      <GraduationCap className="w-5 h-5" />
                      <span className={`font-bold uppercase tracking-wider ${fontSize === 'large' ? 'text-base' : 'text-sm'}`}>Dirigido a</span>
                    </div>
                    <p className={`text-emerald-100 leading-relaxed ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      Estudiantes de 3º Medio - Especialidad: Párvulos. (Asignatura: Filosofía / Educación Ciudadana).
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <button
                  onClick={() => setStep('onboarding')}
                  className="flex-1 bg-emerald-900 hover:bg-emerald-800 text-emerald-200 font-bold py-4 rounded-xl transition-all"
                >
                  Volver al Registro
                </button>
                <button
                  onClick={beginEvaluation}
                  className="flex-[2] bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 group active:scale-95 hover:animate-shake"
                >
                  Entendido, Comenzar Evaluación
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 'selection' && (
            <motion.div
              key="selection"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              <div className="text-center space-y-4">
                <h2 className={`font-bold tracking-tight ${fontSize === 'large' ? 'text-4xl' : 'text-3xl'}`}>Elige tu punto de partida</h2>
                <p className={`text-emerald-400/70 max-w-lg mx-auto ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}>
                  Ambas secciones son obligatorias para completar la evaluación. Selecciona con cuál deseas comenzar.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Card 1: Pensamiento Crítico */}
                <button
                  onClick={() => !completedSections.includes('CT') && selectSection('CT')}
                  disabled={completedSections.includes('CT')}
                  className={`group relative border rounded-3xl p-8 text-left transition-all duration-300 overflow-hidden active:scale-95 ${
                    completedSections.includes('CT')
                    ? 'bg-emerald-500/10 border-emerald-500/50 cursor-default'
                    : 'bg-emerald-950/50 hover:bg-emerald-900/80 border-emerald-900/50 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-500/20'
                  } ${fontSize === 'large' ? 'p-10' : 'p-8'}`}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Puzzle className={fontSize === 'large' ? 'w-32 h-32' : 'w-24 h-24'} />
                  </div>
                  <div className="relative z-10 space-y-4">
                    <div className={`p-3 rounded-2xl w-fit ${completedSections.includes('CT') ? 'bg-emerald-500 text-white' : 'bg-emerald-500/10'}`}>
                      {completedSections.includes('CT') ? <CheckCircle2 className="w-8 h-8" /> : <Puzzle className="w-8 h-8 text-emerald-400" />}
                    </div>
                    <div>
                      <h3 className={`font-bold mb-2 ${fontSize === 'large' ? 'text-2xl' : 'text-xl'}`}>SECCIÓN PENSAMIENTO CRÍTICO</h3>
                      <p className={`text-emerald-300/70 leading-relaxed ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                        Análisis de falacias y sesgos cognitivos aplicados a la seguridad eléctrica.
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 font-bold pt-4 ${completedSections.includes('CT') ? 'text-emerald-400' : 'text-emerald-400'} ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      {completedSections.includes('CT') ? (
                        <span className="flex items-center gap-2">Sección Completada <CheckCircle2 className="w-4 h-4" /></span>
                      ) : (
                        <span className="flex items-center gap-2">Comenzar esta sección <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Card 2: Responsabilidad Social */}
                <button
                  onClick={() => !completedSections.includes('SR') && selectSection('SR')}
                  disabled={completedSections.includes('SR')}
                  className={`group relative border rounded-3xl p-8 text-left transition-all duration-300 overflow-hidden active:scale-95 ${
                    completedSections.includes('SR')
                    ? 'bg-green-500/10 border-green-500/50 cursor-default'
                    : 'bg-emerald-950/50 hover:bg-emerald-900/80 border-emerald-900/50 hover:border-green-500 hover:shadow-2xl hover:shadow-green-500/20'
                  } ${fontSize === 'large' ? 'p-10' : 'p-8'}`}
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <HandHeart className={fontSize === 'large' ? 'w-32 h-32' : 'w-24 h-24'} />
                  </div>
                  <div className="relative z-10 space-y-4">
                    <div className={`p-3 rounded-2xl w-fit ${completedSections.includes('SR') ? 'bg-green-500 text-white' : 'bg-green-500/10'}`}>
                      {completedSections.includes('SR') ? <CheckCircle2 className="w-8 h-8" /> : <HandHeart className="w-8 h-8 text-green-400" />}
                    </div>
                    <div>
                      <h3 className={`font-bold mb-2 ${fontSize === 'large' ? 'text-2xl' : 'text-xl'}`}>SECCIÓN RESPONSABILIDAD SOCIAL E INDIVIDUAL</h3>
                      <p className={`text-emerald-400/70 leading-relaxed ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                        Ética profesional, ciudadanía y compromiso con el medio ambiente.
                      </p>
                    </div>
                    <div className={`flex items-center gap-2 font-bold pt-4 ${completedSections.includes('SR') ? 'text-green-400' : 'text-green-400'} ${fontSize === 'large' ? 'text-lg' : 'text-sm'}`}>
                      {completedSections.includes('SR') ? (
                        <span className="flex items-center gap-2">Sección Completada <CheckCircle2 className="w-4 h-4" /></span>
                      ) : (
                        <span className="flex items-center gap-2">Comenzar esta sección <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
                      )}
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {step === 'review' && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between bg-emerald-950/80 p-6 rounded-2xl border border-emerald-900/50">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BookOpen className="text-green-400" /> Revisión de Conceptos
                </h2>
                <button 
                  onClick={() => setStep('results')}
                  className="text-sm bg-emerald-900 px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors"
                >
                  Volver
                </button>
              </div>

              <div className="space-y-4">
                {['CT', 'SR'].map(secId => (
                  <div key={secId} className="space-y-4">
                    <h3 className="text-green-400 font-bold border-b border-emerald-900/50 pb-2 mt-6">
                      {secId === 'CT' ? 'Sección 1: Pensamiento Crítico' : 'Sección 2: Responsabilidad Social'}
                    </h3>
                    {userData.answers.filter(a => a.section === secId).map((ans, i) => {
                      const bank = secId === 'CT' ? CT_QUESTIONS : SR_QUESTIONS;
                      const q = bank.find(q => q.id === ans.questionId);
                      const selectedOpt = q?.options.find(o => o.id === ans?.selectedOptionId);
                      if (!q) return null;
                      return (
                        <div key={q.id} className="bg-emerald-950/50 border border-emerald-900/50 rounded-2xl p-6">
                          <div className="flex justify-between items-start mb-4">
                            <h3 className="font-bold text-lg">{i + 1}. {q.title}</h3>
                            <span className={`text-xs font-bold px-2 py-1 rounded ${ans?.isCorrect ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                              {ans?.isCorrect ? 'CORRECTO' : 'INCORRECTO'}
                            </span>
                          </div>
                          <p className="text-emerald-400/70 text-sm mb-4 italic">"{q.scenario}"</p>
                          <div className="p-4 bg-black/50 rounded-xl border-l-4 border-green-500">
                            <p className="text-sm text-emerald-300">
                              <span className="font-bold text-green-400">Explicación:</span> {selectedOpt?.feedback}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-6"
            >
              {/* Progress Header */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-mono text-green-400 uppercase tracking-widest">
                  {currentSection === 'CT' ? 'Sección 1: Pensamiento Crítico' : 'Sección 2: Responsabilidad Social'}
                </span>
                <span className="text-sm font-mono text-emerald-600">
                  {currentQuestionIdx + 1} / {activeQuestions.length}
                </span>
              </div>
              <div className="h-2 w-full bg-emerald-900 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-green-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIdx + 1) / activeQuestions.length) * 100}%` }}
                />
              </div>

              {/* Question Card */}
              <div className="bg-emerald-950/80 backdrop-blur-md border border-emerald-900/50 rounded-3xl p-6 md:p-10 shadow-xl">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-yellow-500/10 rounded-lg">
                      <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-yellow-500 uppercase tracking-tighter mb-1 block">
                        {activeQuestions[currentQuestionIdx].category}
                      </span>
                      <h2 className={`font-bold text-white ${fontSize === 'large' ? 'text-3xl' : 'text-2xl'}`}>
                        {activeQuestions[currentQuestionIdx].title}
                      </h2>
                    </div>
                  </div>
                  <button
                    onClick={() => speak(`${activeQuestions[currentQuestionIdx].title}. ${activeQuestions[currentQuestionIdx].scenario}`)}
                    className="flex items-center gap-2 p-3 bg-emerald-600/20 text-emerald-400 rounded-xl hover:bg-emerald-600/40 transition-all"
                    title="Leer en voz alta"
                  >
                    <Volume2 className="w-6 h-6" />
                    <span className="text-xs font-bold uppercase hidden sm:inline">Escuchar</span>
                  </button>
                </div>

                <p className={`text-emerald-200 mb-8 leading-relaxed bg-black/50 p-6 rounded-2xl border-l-4 border-green-500 ${
                  fontSize === 'large' ? 'text-2xl' : 'text-lg'
                }`}>
                  {activeQuestions[currentQuestionIdx].scenario}
                </p>

                <div className="space-y-4">
                  {activeQuestions[currentQuestionIdx].options.map((option) => (
                    <button
                      key={option.id}
                      disabled={!!selectedOptionId}
                      onClick={() => handleAnswer(option.id, option.isCorrect)}
                      className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center justify-between group
                        ${!selectedOptionId 
                          ? highContrast 
                            ? 'border-white bg-black hover:bg-yellow-400 hover:text-black' 
                            : 'border-emerald-900/50 bg-emerald-900/20 hover:border-emerald-500/50 hover:bg-emerald-500/5' 
                          : selectedOptionId === option.id
                            ? option.isCorrect 
                              ? 'border-green-500 bg-green-500/10' 
                              : 'border-red-500 bg-red-500/10'
                            : 'border-emerald-900/50 opacity-50'
                        }
                      `}
                    >
                      <span className={`font-medium ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}>
                        {option.text}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speak(option.text);
                          }}
                          className="p-2 hover:bg-white/10 rounded-lg"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        {selectedOptionId === option.id && (
                          option.isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Feedback Section */}
                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-8 p-6 rounded-2xl border ${
                        activeQuestions[currentQuestionIdx].options.find(o => o.id === selectedOptionId)?.isCorrect
                        ? 'bg-green-500/5 border-green-500/20'
                        : 'bg-red-500/5 border-red-500/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${
                          activeQuestions[currentQuestionIdx].options.find(o => o.id === selectedOptionId)?.isCorrect
                          ? 'bg-green-500/20'
                          : 'bg-red-500/20'
                        }`}>
                          <Award className={`w-5 h-5 ${
                            activeQuestions[currentQuestionIdx].options.find(o => o.id === selectedOptionId)?.isCorrect
                            ? 'text-green-500'
                            : 'text-red-500'
                          }`} />
                        </div>
                        <div>
                          <h4 className={`font-bold mb-1 ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}>Nota del Instructor:</h4>
                          <p className={`text-emerald-200 ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}>
                            {activeQuestions[currentQuestionIdx].options.find(o => o.id === selectedOptionId)?.feedback}
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={nextQuestion}
                        className={`mt-6 w-full bg-emerald-100 text-emerald-950 font-bold py-3 rounded-xl hover:bg-white transition-colors flex items-center justify-center gap-2 ${fontSize === 'large' ? 'text-xl py-4' : 'text-base'}`}
                      >
                        {currentQuestionIdx === activeQuestions.length - 1 
                          ? completedSections.length === 0 
                            ? 'Volver a Selección de Sección' 
                            : 'Finalizar Evaluación' 
                          : 'Siguiente Escenario'}
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-950/50 backdrop-blur-xl border border-emerald-900/50 rounded-3xl p-8 md:p-12 shadow-2xl text-center"
            >
              <div className="inline-flex p-4 bg-yellow-500/20 rounded-full mb-6 relative">
                <Trophy className="w-12 h-12 text-yellow-500 animate-pulse-soft" />
                <PartyPopper className="absolute -top-2 -right-2 w-8 h-8 text-green-500 animate-shake" />
              </div>
              
              <h2 className={`font-bold mb-2 ${fontSize === 'large' ? 'text-4xl' : 'text-3xl'}`}>¡Evaluación Completada!</h2>
              <p className={`text-emerald-300/70 mb-8 ${fontSize === 'large' ? 'text-xl' : 'text-base'}`}>Has finalizado el módulo de Lógica y Ética Educativa.</p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
                <div className="bg-[#022c22]/50 p-6 rounded-2xl border border-emerald-900/50">
                  <span className={`font-mono text-emerald-500/60 uppercase block mb-1 ${fontSize === 'large' ? 'text-sm' : 'text-xs'}`}>Puntaje</span>
                  <span className={`font-bold text-emerald-400 ${fontSize === 'large' ? 'text-4xl' : 'text-3xl'}`}>{userData.score}</span>
                </div>
                <div className="bg-[#022c22]/50 p-6 rounded-2xl border border-emerald-900/50">
                  <span className={`font-mono text-emerald-500/60 uppercase block mb-1 ${fontSize === 'large' ? 'text-sm' : 'text-xs'}`}>Tiempo</span>
                  <span className={`font-bold text-emerald-400 flex items-center justify-center gap-2 ${fontSize === 'large' ? 'text-4xl' : 'text-3xl'}`}>
                    <Clock className={fontSize === 'large' ? 'w-7 h-7' : 'w-5 h-5'} /> {calculateTime()}
                  </span>
                </div>
                <div className="col-span-2 md:col-span-1 bg-[#022c22]/50 p-6 rounded-2xl border border-emerald-900/50">
                  <span className={`font-mono text-emerald-500/60 uppercase block mb-1 ${fontSize === 'large' ? 'text-sm' : 'text-xs'}`}>Rango</span>
                  <span className={`font-bold text-yellow-500 ${fontSize === 'large' ? 'text-2xl' : 'text-lg'}`}>{getRank()}</span>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  onClick={generatePDF}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-3"
                >
                  <FileText className="w-6 h-6" />
                  Descargar Informe PDF
                </button>
                <button
                  onClick={() => setStep('review')}
                  className="w-full bg-emerald-900 hover:bg-emerald-800 text-emerald-200 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-5 h-5" />
                  Revisar Mis Respuestas
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('parvulogica_user');
                    window.location.reload();
                  }}
                  className="w-full bg-emerald-950/50 hover:bg-emerald-950 text-emerald-600 font-bold py-3 rounded-xl transition-all text-sm"
                >
                  Reiniciar Todo
                </button>
              </div>

              <div className="mt-12 pt-8 border-t border-emerald-900/50 text-left">
                <h3 className="font-bold text-emerald-400/80 mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Resumen de Desempeño
                </h3>
                <div className="space-y-3">
                  {['CT', 'SR'].map(secId => (
                    <div key={secId} className="space-y-2">
                      <p className="text-xs font-bold text-emerald-600 uppercase mt-4 mb-2">
                        {secId === 'CT' ? 'Pensamiento Crítico' : 'Responsabilidad Social'}
                      </p>
                      {userData.answers.filter(a => a.section === secId).map((ans, i) => {
                        const bank = secId === 'CT' ? CT_QUESTIONS : SR_QUESTIONS;
                        const q = bank.find(q => q.id === ans.questionId);
                        return (
                          <div key={i} className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-emerald-900/50">
                            <span className="text-sm text-emerald-200">{q?.title}</span>
                            {ans.isCorrect ? (
                              <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">CORRECTO</span>
                            ) : (
                              <span className="text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded">INCORRECTO</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 py-8 text-center text-emerald-600 text-sm">
        <p>Creado por: Christian Nùñez, Asesor Pedagògico, Programa PACE-UDA, 2026</p>
        <p className="mt-2 text-green-500 font-bold">Liceo El Palomar - Copiapó | Inclusión PIE</p>
      </footer>
      </div>
    </div>
  );
}
