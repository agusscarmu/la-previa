// Mazo del sitio. Una carta por línea: nombre | palabra prohibida.
import { normalizar } from './propias.js';

export const CATEGORIAS = [
  { id: 'famosos', nombre: 'Famosos' },
  { id: 'personajes', nombre: 'Personajes' },
  { id: 'pantalla', nombre: 'Pelis, series y música' },
  { id: 'lugares', nombre: 'Lugares' },
  { id: 'argento', nombre: 'Bien argento' },
];

const MAZO = {
  famosos: `
    Lionel Messi | fútbol
    Diego Maradona | mano
    Dibu Martínez | arquero
    Manu Ginóbili | básquet
    Juan Martín del Potro | tenis
    Susana Giménez | teléfono
    Mirtha Legrand | almuerzo
    Marcelo Tinelli | Showmatch
    Moria Casán | vedette
    Ricardo Darín | actor
    Guillermo Francella | bigote
    Charly García | bigote
    Gustavo Cerati | Soda
    Luis Alberto Spinetta | Flaco
    Fito Páez | Rosario
    Mercedes Sosa | folklore
    Carlos Gardel | tango
    Lali Espósito | cantante
    Tini Stoessel | Violetta
    Duki | trap
    Bizarrap | sesión
    Wos | freestyle
    Papa Francisco | Vaticano
    Jorge Luis Borges | escritor
    Julio Cortázar | Rayuela
    René Favaloro | corazón
    Shakira | caderas
    Taylor Swift | cantante
    Lady Gaga | carne
    Bad Bunny | reguetón
    Michael Jackson | Thriller
    Freddie Mercury | Queen
    Elvis Presley | rock
    Marilyn Monroe | rubia
    Leonardo DiCaprio | Titanic
    Albert Einstein | física
    Frida Kahlo | cejas
    Cleopatra | Egipto
    Napoleón Bonaparte | Francia
    Leonardo da Vinci | Gioconda
  `,
  personajes: `
    Homero Simpson | amarillo
    Harry Potter | mago
    Voldemort | Harry
    Gandalf | mago
    Gollum | anillo
    Jack Sparrow | pirata
    Darth Vader | padre
    Yoda | verde
    Chewbacca | peludo
    Batman | Robin
    El Guasón | Batman
    Superman | capa
    El Hombre Araña | tela
    Hulk | verde
    Iron Man | armadura
    La Mujer Maravilla | superheroína
    Mario Bros | plomero
    Pikachu | Pokémon
    Goku | esferas
    Vegeta | Goku
    Sailor Moon | animé
    Shrek | ogro
    Elsa de Frozen | hielo
    El Gato con Botas | Shrek
    Nemo | pez
    Wally | buscar
    Barney | dinosaurio
    Bob Esponja | Patricio
    La Pantera Rosa | felino
    Pinocho | nariz
    Cenicienta | zapato
    Blancanieves | enanitos
    Peter Pan | Garfio
    Drácula | vampiro
    Frankenstein | monstruo
    Sherlock Holmes | detective
    El Zorro | espada
    El Chavo del 8 | barril
    El Chapulín Colorado | antenas
    Mafalda | sopa
  `,
  pantalla: `
    Titanic | barco
    Relatos salvajes | historias
    El secreto de sus ojos | Darín
    Nueve reinas | estafa
    Esperando la carroza | empanadas
    Volver al futuro | tiempo
    Matrix | pastilla
    Jurassic Park | dinosaurios
    Tiburón | mar
    Rocky | boxeo
    El Padrino | mafia
    Forrest Gump | correr
    Toy Story | Woody
    El Rey León | Simba
    Mi pobre angelito | Navidad
    Avatar | azul
    Gladiador | Roma
    Barbie | muñeca
    El exorcista | demonio
    Rápido y furioso | autos
    Game of Thrones | dragones
    Friends | Rachel
    Stranger Things | Once
    La casa de papel | robo
    Los simuladores | Santos
    Casados con hijos | Argento
    El Eternauta | nieve
    Okupas | casa
    Rebelde Way | colegio
    Chiquititas | orfanato
    Breaking Bad | droga
    The Office | papel
    El juego del calamar | Corea
    South Park | Kenny
    De música ligera | Soda
    Muchachos | Mundial
    Bohemian Rhapsody | Queen
    La Macarena | baile
    Gangnam Style | caballo
    Despacito | Fonsi
  `,
  lugares: `
    La Bombonera | Boca
    El Monumental | River
    Cataratas del Iguazú | agua
    Glaciar Perito Moreno | hielo
    Bariloche | egresados
    Mar del Plata | playa
    Ushuaia | mundo
    Aconcagua | montaña
    Quebrada de Humahuaca | Jujuy
    Salinas Grandes | blanco
    Caminito | colores
    Casa Rosada | presidente
    Teatro Colón | ópera
    Avenida Corrientes | obelisco
    El Tigre | delta
    Luján | virgen
    Villa Carlos Paz | cucú
    Villa Gesell | playa
    Punta del Este | Uruguay
    Florianópolis | Brasil
    Cancún | México
    Machu Picchu | Perú
    Torre Eiffel | París
    Coliseo romano | gladiador
    Torre de Pisa | inclinada
    Estatua de la Libertad | antorcha
    Las Vegas | casino
    Disney | Mickey
    Hollywood | cine
    Pirámides de Egipto | faraón
    Muralla China | larga
    Cristo Redentor | Brasil
    El Amazonas | selva
    Polo Norte | frío
    La Luna | noche
    Triángulo de las Bermudas | desaparecer
    Aeropuerto de Ezeiza | avión
    El kiosco de la esquina | golosinas
    La sala de espera | médico
    El baño químico | recital
  `,
  argento: `
    Fernet con coca | Córdoba
    Mate | yerba
    Asado | carne
    Choripán | parrilla
    Dulce de leche | untar
    Alfajor | Havanna
    Milanesa napolitana | jamón
    Empanadas | repulgue
    Medialunas | factura
    Locro | guiso
    Fainá | pizza
    Chimichurri | salsa
    Truco | cartas
    Hacer dedo | ruta
    Hacer la vaquita | plata
    Quiniela | números
    Sobremesa | comida
    Siesta | dormir
    Feriado puente | lunes
    Aguinaldo | sueldo
    Dólar blue | cueva
    Colectivo | bondi
    Tarjeta SUBE | colectivo
    Corte de luz | velas
    Piquete | cortar
    Guardapolvo blanco | escuela
    Viaje de egresados | Bariloche
    Fiesta de quince | vals
    La previa | boliche
    El bajón | hambre
    Tercer tiempo | rugby
    Fútbol 5 | cancha
    Superclásico | Boca
    Mundial de Qatar | Messi
    Gauchito Gil | rojo
    Difunta Correa | agua
    Martín Fierro | gaucho
    Carpincho | Nordelta
    Bidet | baño
    Termo bajo el brazo | uruguayo
  `,
};

// El id sale del nombre, no de la posición: agregar o reordenar cartas
// no altera cuáles ya se usaron en cada celular.
const idDe = (categoria, nombre) => `${categoria}-${normalizar(nombre).replace(/[^a-z0-9]+/g, '-')}`;

export const CARTAS = CATEGORIAS.flatMap(({ id: categoria }) => (
  MAZO[categoria].trim().split('\n').map((linea) => {
    const [nombre, prohibida] = linea.trim().split(' | ');
    return { id: idDe(categoria, nombre), nombre, categoria, prohibida };
  })
));
