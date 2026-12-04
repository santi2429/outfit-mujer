// Datos fijos (versión mujer): estilos, prendas, colores, test y palabras clave del calendario.

const STYLES = {
  oldmoney: { name: 'Old money', desc: 'Clásica, elegante y discreta. Neutros, buenas telas y cortes impecables.',
    colors: ['blanco', 'crema', 'beige', 'camel', 'cafe', 'azulmarino', 'gris', 'celeste', 'negro', 'dorado'],
    fits: ['slim', 'regular'], formal: 2,
    keys: ['Blusa de seda', 'Pantalón de tela beige', 'Suéter de punto', 'Baletas o mocasines', 'Blazer azul marino', 'Bolso de cuero'],
    aff: { camiseta: .5, crop: .1, blusa: 1, camisa: 1, sueter: 1, body: .5, hoodie: .05, jean: .6, tela: 1, falda: .4, faldamidi: .9, short: .3, cargo: .05, leggings: .05,
      vestidocasual: .8, vestidoelegante: 1, enterizo: .6, vestidobanio: .9, bikini: .5, tenis: .5, tenischunky: .05, sandalias: .6, tacones: .8, bailarinas: 1, botas: .5, botines: .8,
      blazer: 1, chaqueta: .5, cardigan: .9, abrigo: 1, kimono: .7, bolso: 1, joyeria: .9, gafas: .8, sombrero: .6, cinturon: .9 } },
  minimal: { name: 'Minimalista', desc: 'Pocas prendas, colores sobrios y líneas limpias. Nada sobra.',
    colors: ['blanco', 'negro', 'gris', 'grisoscuro', 'beige', 'crema', 'azulmarino', 'denim'],
    fits: ['regular', 'relaxed', 'slim'], formal: 1,
    keys: ['Camiseta blanca lisa', 'Jean recto', 'Pantalón negro', 'Vestido negro simple', 'Tenis blancos', 'Abrigo largo'],
    aff: { camiseta: 1, crop: .4, blusa: .8, camisa: .9, sueter: .9, body: .8, hoodie: .3, jean: .9, tela: .9, falda: .5, faldamidi: .7, short: .5, cargo: .3, leggings: .3,
      vestidocasual: .8, vestidoelegante: .7, enterizo: .8, vestidobanio: .9, bikini: .6, tenis: 1, tenischunky: .3, sandalias: .7, tacones: .6, bailarinas: .8, botas: .7, botines: .9,
      blazer: .8, chaqueta: .6, cardigan: .7, abrigo: 1, kimono: .5, bolso: .8, joyeria: .5, gafas: .7, sombrero: .4, cinturon: .6 } },
  street: { name: 'Streetwear', desc: 'Urbana, cómoda y con actitud. Siluetas amplias y tenis protagonistas.',
    colors: ['negro', 'blanco', 'gris', 'grisoscuro', 'denim', 'rojo', 'verde', 'morado', 'fucsia', 'beige'],
    fits: ['oversize', 'boxy', 'relaxed'], formal: 0,
    keys: ['Hoodie oversize', 'Crop top', 'Cargo', 'Jean ancho', 'Tenis chunky', 'Gorra o gafas'],
    aff: { camiseta: 1, crop: 1, blusa: .2, camisa: .4, sueter: .5, body: .6, hoodie: 1, jean: .9, tela: .1, falda: .5, faldamidi: .2, short: .7, cargo: 1, leggings: .7,
      vestidocasual: .4, vestidoelegante: .1, enterizo: .5, vestidobanio: .5, bikini: .8, tenis: .8, tenischunky: 1, sandalias: .5, tacones: .1, bailarinas: .1, botas: .7, botines: .4,
      blazer: .3, chaqueta: 1, cardigan: .2, abrigo: .4, kimono: .4, bolso: .6, joyeria: .6, gafas: .8, sombrero: .3, cinturon: .4 } },
  romantico: { name: 'Romántico', desc: 'Femenino y delicado. Tonos suaves, flores, encajes y faldas con movimiento.',
    colors: ['rosado', 'crema', 'blanco', 'lila', 'celeste', 'beige', 'rojo', 'vinotinto'],
    fits: ['regular', 'slim', 'relaxed'], formal: 1,
    keys: ['Vestido floral', 'Blusa con detalles', 'Falda midi', 'Cardigan', 'Baletas', 'Aretes delicados'],
    aff: { camiseta: .4, crop: .4, blusa: 1, camisa: .6, sueter: .7, body: .7, hoodie: .1, jean: .6, tela: .6, falda: .9, faldamidi: 1, short: .5, cargo: .05, leggings: .1,
      vestidocasual: 1, vestidoelegante: .9, enterizo: .6, vestidobanio: .8, bikini: .7, tenis: .5, tenischunky: .1, sandalias: .8, tacones: .7, bailarinas: 1, botas: .3, botines: .6,
      blazer: .4, chaqueta: .4, cardigan: 1, abrigo: .6, kimono: .8, bolso: .9, joyeria: 1, gafas: .6, sombrero: .7, cinturon: .5 } },
  boho: { name: 'Boho', desc: 'Libre y relajada. Tonos tierra, telas que fluyen, flecos y sandalias.',
    colors: ['cafe', 'camel', 'crema', 'mostaza', 'verdeoliva', 'vinotinto', 'denim', 'beige', 'naranja', 'blanco'],
    fits: ['relaxed', 'regular', 'oversize'], formal: 0,
    keys: ['Falda larga', 'Blusa campesina', 'Kimono', 'Sandalias de cuero', 'Sombrero', 'Botas café'],
    aff: { camiseta: .6, crop: .6, blusa: 1, camisa: .7, sueter: .7, body: .5, hoodie: .2, jean: .9, tela: .4, falda: .6, faldamidi: 1, short: .7, cargo: .3, leggings: .1,
      vestidocasual: 1, vestidoelegante: .5, enterizo: .8, vestidobanio: .7, bikini: .9, tenis: .4, tenischunky: .1, sandalias: 1, tacones: .2, bailarinas: .5, botas: 1, botines: .8,
      blazer: .2, chaqueta: .8, cardigan: .8, abrigo: .5, kimono: 1, bolso: .9, joyeria: .9, gafas: .8, sombrero: 1, cinturon: .8 } },
  chic: { name: 'Chic', desc: 'Sofisticada y con presencia. Negro, satín, tacones y piezas que se notan.',
    colors: ['negro', 'blanco', 'rojo', 'dorado', 'vinotinto', 'beige', 'grisoscuro', 'fucsia'],
    fits: ['slim', 'regular'], formal: 2,
    keys: ['Vestido negro', 'Blazer', 'Pantalón de tela', 'Tacones', 'Body', 'Bolso pequeño'],
    aff: { camiseta: .4, crop: .5, blusa: .9, camisa: .8, sueter: .5, body: 1, hoodie: .05, jean: .7, tela: 1, falda: .8, faldamidi: .7, short: .3, cargo: .1, leggings: .2,
      vestidocasual: .6, vestidoelegante: 1, enterizo: .9, vestidobanio: .9, bikini: .7, tenis: .4, tenischunky: .2, sandalias: .6, tacones: 1, bailarinas: .6, botas: .7, botines: 1,
      blazer: 1, chaqueta: .6, cardigan: .4, abrigo: .9, kimono: .5, bolso: 1, joyeria: 1, gafas: .9, sombrero: .5, cinturon: .8 } }
};

// cat: arriba | abajo | completo | zapatos | capa | accesorio. f = formalidad 0 (casual) a 3 (formal). w = abrigo que da.
// swim: ropa de playa, solo sale en Vacaciones.
const TYPES = {
  camiseta: { n: 'Camiseta', cat: 'arriba', f: 0 }, crop: { n: 'Top / crop top', cat: 'arriba', f: 0 },
  blusa: { n: 'Blusa', cat: 'arriba', f: 2 }, camisa: { n: 'Camisa', cat: 'arriba', f: 2 },
  sueter: { n: 'Suéter', cat: 'arriba', f: 1, w: 1 }, body: { n: 'Body', cat: 'arriba', f: 1 },
  hoodie: { n: 'Hoodie', cat: 'arriba', f: 0, w: 1 },
  jean: { n: 'Jean', cat: 'abajo', f: 1 }, tela: { n: 'Pantalón de tela', cat: 'abajo', f: 2 },
  falda: { n: 'Falda corta', cat: 'abajo', f: 1 }, faldamidi: { n: 'Falda midi / larga', cat: 'abajo', f: 2 },
  short: { n: 'Short', cat: 'abajo', f: 0 }, cargo: { n: 'Cargo', cat: 'abajo', f: 0 }, leggings: { n: 'Leggings', cat: 'abajo', f: 0 },
  vestidocasual: { n: 'Vestido casual', cat: 'completo', f: 1 }, vestidoelegante: { n: 'Vestido elegante', cat: 'completo', f: 3 },
  enterizo: { n: 'Enterizo', cat: 'completo', f: 2 },
  vestidobanio: { n: 'Vestido de baño entero', cat: 'completo', f: 0, swim: 1 }, bikini: { n: 'Bikini', cat: 'completo', f: 0, swim: 1 },
  tenis: { n: 'Tenis', cat: 'zapatos', f: 1 }, tenischunky: { n: 'Tenis chunky', cat: 'zapatos', f: 0 },
  sandalias: { n: 'Sandalias', cat: 'zapatos', f: 0 }, tacones: { n: 'Tacones', cat: 'zapatos', f: 3 },
  bailarinas: { n: 'Baletas / mocasines', cat: 'zapatos', f: 2 }, botas: { n: 'Botas', cat: 'zapatos', f: 1 },
  botines: { n: 'Botines', cat: 'zapatos', f: 2 },
  blazer: { n: 'Blazer', cat: 'capa', f: 3, w: 1 }, chaqueta: { n: 'Chaqueta', cat: 'capa', f: 1, w: 2 },
  cardigan: { n: 'Cardigan', cat: 'capa', f: 2, w: 1 }, abrigo: { n: 'Abrigo', cat: 'capa', f: 2, w: 3 },
  kimono: { n: 'Salida de baño / kimono', cat: 'capa', f: 0, swim: 1 },
  bolso: { n: 'Bolso', cat: 'accesorio', f: 2 }, joyeria: { n: 'Aretes / collar', cat: 'accesorio', f: 2 },
  gafas: { n: 'Gafas de sol', cat: 'accesorio', f: 1 }, sombrero: { n: 'Sombrero', cat: 'accesorio', f: 0 },
  cinturon: { n: 'Cinturón', cat: 'accesorio', f: 2 }
};

const CATS = { arriba: 'Arriba', abajo: 'Abajo', completo: 'Vestidos y enterizos', zapatos: 'Zapatos', capa: 'Capas', accesorio: 'Accesorios' };

const FITS = {
  oversize: { n: 'Oversize', d: 'Holgada y caída en hombros.' },
  regular: { n: 'Regular', d: 'Corte clásico, ni suelto ni ajustado.' },
  slim: { n: 'Ajustado', d: 'Pegado al cuerpo.' },
  boxy: { n: 'Corto / boxy', d: 'Ancho y corto, cuadrado.' },
  relaxed: { n: 'Holgado', d: 'Un poco suelto y fluido, sin llegar a oversize.' }
};
// Prendas donde el fit no aplica (se guarda "unico").
const NO_FIT = ['zapatos', 'accesorio'];

// neutral: combina con todo.
const COLORS = {
  blanco: { n: 'Blanco', hex: '#F4F2EC', neutral: 1 }, crema: { n: 'Crema', hex: '#E9DFC8', neutral: 1 },
  beige: { n: 'Beige', hex: '#CDB892', neutral: 1 }, camel: { n: 'Camel', hex: '#A57C52', neutral: 1 },
  cafe: { n: 'Café', hex: '#5A3A22', neutral: 1 }, gris: { n: 'Gris', hex: '#8D8D8D', neutral: 1 },
  grisoscuro: { n: 'Gris oscuro', hex: '#4A4A4A', neutral: 1 }, negro: { n: 'Negro', hex: '#161616', neutral: 1 },
  azulmarino: { n: 'Azul marino', hex: '#1F2B44', neutral: 1 }, denim: { n: 'Denim', hex: '#3B4F6B', neutral: 1 },
  verdeoliva: { n: 'Verde oliva', hex: '#5C6148', neutral: 1 }, dorado: { n: 'Dorado', hex: '#C8A64B', neutral: 1 },
  celeste: { n: 'Celeste', hex: '#BFD0E6' }, azul: { n: 'Azul', hex: '#3B5B9A' }, verde: { n: 'Verde', hex: '#2F6B3F' },
  rojo: { n: 'Rojo', hex: '#B0302A' }, vinotinto: { n: 'Vinotinto', hex: '#5E1F28' }, mostaza: { n: 'Mostaza', hex: '#C9A227' },
  naranja: { n: 'Naranja', hex: '#D9792B' }, amarillo: { n: 'Amarillo', hex: '#E8C63A' }, rosado: { n: 'Rosado', hex: '#E3A6B4' },
  fucsia: { n: 'Fucsia', hex: '#C2306A' }, lila: { n: 'Lila', hex: '#B9A3D6' }, morado: { n: 'Morado', hex: '#6B4C8A' }
};

const OCCASIONS = {
  universidad: { n: 'Universidad', min: 0, max: 1 },
  trabajo: { n: 'Trabajo', min: 1, max: 2 },
  salida: { n: 'Salida', min: 0, max: 2 },
  evento: { n: 'Evento', min: 2, max: 3 },
  vacaciones: { n: 'Vacaciones', min: 0, max: 1 }
};
// Si en un día hay varias, manda la más formal.
const OCC_PRIORITY = ['evento', 'trabajo', 'vacaciones', 'salida', 'universidad'];

const DEFAULT_KEYWORDS = {
  evento: ['boda', 'grado', 'graduacion', 'matrimonio', 'cumpleanos', 'evento', 'gala', 'misa', 'bautizo', 'ceremonia', 'entrevista', 'primera comunion', 'quince'],
  trabajo: ['trabajo', 'turno', 'reunion', 'oficina', 'cliente'],
  vacaciones: ['vacaciones', 'viaje', 'vuelo', 'playa', 'piscina', 'paseo', 'finca', 'hotel', 'crucero', 'mar'],
  salida: ['cena', 'plan', 'fiesta', 'salida', 'cine', 'bar', 'rumba', 'almuerzo', 'cita', 'amigas', 'amigos', 'concierto', 'brunch'],
  universidad: ['clase', 'parcial', 'examen', 'universidad', 'u', 'tutoria', 'quiz', 'taller', 'laboratorio', 'exposicion', 'monitoria', 'colegio']
};

// Test: cada opción suma puntos a estilos.
const TEST = [
  { q: 'Un sábado cualquiera, ¿qué te pones?', o: [
    ['Pantalón de tela y blusa', 'Limpio, clásico, impecable', { oldmoney: 3, chic: 1 }],
    ['Camiseta lisa y jean', 'Básicos que combinan con todo', { minimal: 3 }],
    ['Hoodie oversize y cargo', 'Cómoda, con actitud', { street: 3 }],
    ['Un vestido suelto', 'Fresco y femenino', { romantico: 2, boho: 2 }]] },
  { q: '¿Qué colores usas más?', o: [
    ['Beige, azul marino y blanco', 'Neutros elegantes', { oldmoney: 3 }],
    ['Negro, blanco y gris', 'Paleta corta y sobria', { minimal: 3, chic: 1 }],
    ['Rosados, lilas y pasteles', 'Suaves y delicados', { romantico: 3 }],
    ['Tierra: café, mostaza, oliva', 'Tonos cálidos y naturales', { boho: 3 }]] },
  { q: '¿Cómo te gusta que te quede la ropa?', o: [
    ['Ajustada', 'Que marque la figura', { chic: 3, oldmoney: 1 }],
    ['Regular, ni suelta ni pegada', 'Corte recto y limpio', { minimal: 3, oldmoney: 1 }],
    ['Suelta', 'Oversize, holgada', { street: 3 }],
    ['Fluida', 'Telas que se mueven', { boho: 2, romantico: 2 }]] },
  { q: '¿Qué zapatos te representan?', o: [
    ['Baletas o mocasines', 'Clásicos y cómodos', { oldmoney: 2, romantico: 1 }],
    ['Tenis blancos lisos', 'Simples, sin logos grandes', { minimal: 3 }],
    ['Tenis chunky', 'Grandes y con actitud', { street: 3 }],
    ['Tacones o botines', 'Para verme poderosa', { chic: 3 }]] },
  { q: '¿Con qué prenda te sientes más tú?', o: [
    ['Un suéter de punto', 'Sobre camisa o solo', { oldmoney: 3 }],
    ['Un vestido negro', 'Simple y con presencia', { chic: 2, minimal: 1 }],
    ['Un crop top', 'Con jean ancho o cargo', { street: 3 }],
    ['Una falda larga', 'Con movimiento', { boho: 2, romantico: 1 }]] },
  { q: '¿Estampados?', o: [
    ['Casi nunca', 'Si acaso rayas finas', { oldmoney: 2, minimal: 2 }],
    ['Nada, todo liso', 'Cero ruido', { minimal: 3, chic: 1 }],
    ['Flores y encajes', 'Detalles delicados', { romantico: 3 }],
    ['Étnicos y flecos', 'Con textura y origen', { boho: 3 }]] },
  { q: '¿Qué capa usarías todos los días?', o: [
    ['Blazer o cardigan', 'Siempre bien', { oldmoney: 2, chic: 1 }],
    ['Abrigo largo gris o negro', 'Líneas limpias', { minimal: 3 }],
    ['Chaqueta de jean o bomber', 'Urbana', { street: 3 }],
    ['Kimono o chaqueta de gamuza', 'Relajada y con onda', { boho: 3 }]] },
  { q: 'Un plan perfecto de fin de semana', o: [
    ['Brunch elegante', 'Tranquila y bien vestida', { oldmoney: 2, chic: 1 }],
    ['Café y librería', 'Calma y orden', { minimal: 2, romantico: 1 }],
    ['Concierto o tienda de tenis', 'Movimiento y cultura urbana', { street: 3 }],
    ['Feria artesanal o paseo al aire libre', 'Libre y natural', { boho: 3 }]] },
  { q: '¿Qué accesorio no te falta?', o: [
    ['Perlas o reloj clásico', 'Discreto y fino', { oldmoney: 3 }],
    ['Ninguno', 'Menos es más', { minimal: 3 }],
    ['Aretes delicados o moños', 'Un toque dulce', { romantico: 3 }],
    ['Bolso statement y gafas grandes', 'Que se note', { chic: 3 }]] },
  { q: '¿Qué quieres que transmita tu ropa?', o: [
    ['Elegancia sin esfuerzo', 'Que se note la calidad', { oldmoney: 3 }],
    ['Orden y seguridad', 'Simple y bien pensado', { minimal: 3 }],
    ['Personalidad y tendencia', 'Que se vea mi estilo', { street: 2, chic: 1 }],
    ['Dulzura y libertad', 'Femenina y relajada', { romantico: 2, boho: 2 }]] }
];
