// Mazo del sitio. Una carta por línea: nombre | tres palabras prohibidas.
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
    Lionel Messi | Rosario, Barcelona, diez
    Diego Maradona | Nápoles, diez, mano
    Dibu Martínez | arquero, penal, guantes
    Manu Ginóbili | básquet, San Antonio, triple
    Juan Martín del Potro | tenis, Tandil, torre
    Susana Giménez | teléfono, diva, rubia
    Mirtha Legrand | almuerzo, mesa, diva
    Marcelo Tinelli | Showmatch, baile, Bolívar
    Moria Casán | teatro, vedette, jurado
    Ricardo Darín | actor, cine, Nueve reinas
    Guillermo Francella | bigote, actor, El encargado
    Charly García | piano, bigote, rock
    Gustavo Cerati | Soda, guitarra, rock
    Luis Alberto Spinetta | Flaco, Almendra, guitarra
    Fito Páez | Rosario, piano, rulos
    Mercedes Sosa | folklore, Tucumán, bombo
    Carlos Gardel | tango, sombrero, cantor
    Lali Espósito | cantante, actriz, pop
    Tini Stoessel | Violetta, cantante, pop
    Duki | trap, tatuajes, cantante
    Bizarrap | sesión, gorra, lentes
    Wos | rap, batalla, freestyle
    Papa Francisco | Vaticano, iglesia, San Lorenzo
    Jorge Luis Borges | escritor, laberinto, cuentos
    Julio Cortázar | Rayuela, escritor, París
    René Favaloro | corazón, bypass, médico
    Shakira | caderas, Colombia, loba
    Taylor Swift | cantante, gira, rubia
    Lady Gaga | cantante, Poker Face, vestido
    Bad Bunny | Puerto Rico, reguetón, conejo
    Michael Jackson | Thriller, guante, pop
    Freddie Mercury | Queen, bigote, cantante
    Elvis Presley | rock, jopo, rey
    Marilyn Monroe | actriz, rubia, vestido
    Leonardo DiCaprio | Titanic, actor, Oscar
    Albert Einstein | física, relatividad, genio
    Frida Kahlo | México, pintora, cejas
    Cleopatra | Egipto, reina, serpiente
    Napoleón Bonaparte | Francia, emperador, Waterloo
    Leonardo da Vinci | Mona Lisa, pintor, inventor
  `,
  personajes: `
    Homero Simpson | dona, cerveza, amarillo
    Harry Potter | mago, varita, lentes
    Voldemort | mago, nariz, serpiente
    Gandalf | mago, barba, anillo
    Gollum | anillo, tesoro, hobbit
    Jack Sparrow | pirata, barco, ron
    Darth Vader | padre, casco, sable
    Yoda | verde, maestro, orejas
    Chewbacca | peludo, Han Solo, nave
    Batman | murciélago, Robin, capa
    El Guasón | payaso, Batman, risa
    Superman | capa, kriptonita, volar
    El Hombre Araña | Peter, Marvel, paredes
    Hulk | verde, enojo, fuerza
    Iron Man | armadura, Tony Stark, Marvel
    La Mujer Maravilla | lazo, amazona, escudo
    Mario Bros | plomero, hongo, Nintendo
    Pikachu | Pokémon, amarillo, rayo
    Goku | Kamehameha, saiyajin, esferas
    Vegeta | príncipe, saiyajin, Goku
    Sailor Moon | guerrera, colitas, animé
    Shrek | ogro, pantano, burro
    Elsa de Frozen | hielo, nieve, hermana
    El Gato con Botas | espada, sombrero, Shrek
    Nemo | pez, payaso, mar
    Wally | rayas, buscar, anteojos
    Barney | dinosaurio, violeta, canción
    Bob Esponja | Patricio, mar, hamburguesa
    La Pantera Rosa | detective, felino, música
    Pinocho | nariz, mentira, madera
    Cenicienta | zapato, calabaza, madrastra
    Blancanieves | enanitos, manzana, espejo
    Peter Pan | Garfio, volar, Nunca Jamás
    Drácula | vampiro, sangre, colmillos
    Frankenstein | monstruo, tornillos, doctor
    Sherlock Holmes | detective, Watson, pipa
    El Zorro | espada, máscara, caballo
    El Chavo del 8 | barril, vecindad, Quico
    El Chapulín Colorado | antenas, héroe, chipote
    Mafalda | sopa, Quino, moño
  `,
  pantalla: `
    Titanic | barco, iceberg, DiCaprio
    Relatos salvajes | avión, Szifron, casamiento
    El secreto de sus ojos | Darín, Campanella, cancha
    Nueve reinas | Darín, estampillas, estafa
    Esperando la carroza | empanadas, velorio, abuela
    Volver al futuro | DeLorean, tiempo, Marty
    Matrix | pastilla, Neo, código
    Jurassic Park | dinosaurios, isla, ADN
    Tiburón | mar, aleta, Spielberg
    Rocky | boxeo, escalera, Stallone
    El Padrino | mafia, Corleone, oferta
    Forrest Gump | correr, bombones, banco
    Toy Story | Woody, vaquero, Andy
    El Rey León | Simba, sabana, Disney
    Mi pobre angelito | Navidad, ladrones, Kevin
    Avatar | azul, Pandora, Cameron
    Gladiador | Roma, espada, coliseo
    Barbie | rosa, muñeca, Ken
    El exorcista | demonio, cura, nena
    Rápido y furioso | autos, familia, Toretto
    Game of Thrones | dragones, trono, invierno
    Friends | sillón, café, Rachel
    Stranger Things | Once, luces, monstruo
    La casa de papel | robo, máscara, Berlín
    Los simuladores | Santos, estafa, Ravenna
    Casados con hijos | Argento, Coqui, sillón
    El Eternauta | nieve, máscara, Darín
    Okupas | casa, Ricardo, amigos
    Rebelde Way | colegio, uniforme, corbata
    Chiquititas | orfanato, Cris Morena, nenas
    Breaking Bad | profesor, Heisenberg, química
    The Office | papel, Michael, jefe
    El juego del calamar | Corea, luz roja, muñeca
    South Park | Kenny, nieve, Cartman
    De música ligera | Soda Stereo, Cerati, estadio
    Muchachos | Mundial, hinchada, Qatar
    Bohemian Rhapsody | Queen, ópera, mamá
    La Macarena | baile, brazos, verano
    Gangnam Style | Corea, caballo, baile
    Despacito | Fonsi, verano, Daddy Yankee
  `,
  lugares: `
    La Bombonera | Boca, cancha, estadio
    El Monumental | River, cancha, estadio
    Cataratas del Iguazú | agua, Misiones, garganta
    Glaciar Perito Moreno | hielo, Calafate, Patagonia
    Bariloche | chocolate, egresados, nieve
    Mar del Plata | playa, rambla, alfajores
    Ushuaia | fin del mundo, faro, frío
    Aconcagua | montaña, Mendoza, alto
    Quebrada de Humahuaca | Jujuy, norte, cerro
    Salinas Grandes | blanco, Jujuy, foto
    Caminito | La Boca, colores, tango
    Casa Rosada | presidente, balcón, Plaza de Mayo
    Teatro Colón | ópera, ballet, orquesta
    Avenida Corrientes | pizza, teatro, obelisco
    El Tigre | delta, lancha, río
    Luján | virgen, caminar, basílica
    Villa Carlos Paz | Córdoba, teatro, cucú
    Villa Gesell | playa, bosque, médanos
    Punta del Este | Uruguay, dedos, playa
    Florianópolis | Brasil, playa, caipirinha
    Cancún | México, playa, todo incluido
    Machu Picchu | Perú, incas, ruinas
    Torre Eiffel | París, hierro, Francia
    Coliseo romano | gladiador, Italia, leones
    Torre de Pisa | inclinada, Italia, foto
    Estatua de la Libertad | Nueva York, antorcha, corona
    Las Vegas | casino, desierto, casamiento
    Disney | Mickey, castillo, Orlando
    Hollywood | cine, letras, estrellas
    Pirámides de Egipto | faraón, momia, desierto
    Muralla China | larga, soldados, Asia
    Cristo Redentor | Río, Brasil, brazos
    El Amazonas | selva, río, anaconda
    Polo Norte | Papá Noel, frío, oso
    La Luna | Armstrong, noche, cohete
    Triángulo de las Bermudas | desaparecer, barco, avión
    Aeropuerto de Ezeiza | avión, valija, vuelo
    El kiosco de la esquina | golosinas, cigarrillos, alfajor
    La sala de espera | médico, revista, turno
    El baño químico | recital, olor, fila
  `,
  argento: `
    Fernet con coca | Branca, Córdoba, trago
    Mate | yerba, bombilla, agua
    Asado | parrilla, carne, domingo
    Choripán | cancha, chimichurri, parrilla
    Dulce de leche | untar, marrón, alfajor
    Alfajor | tapitas, chocolate, Havanna
    Milanesa napolitana | jamón, queso, pan rallado
    Empanadas | repulgue, horno, relleno
    Medialunas | café, factura, desayuno
    Locro | 25 de mayo, guiso, maíz
    Fainá | pizza, garbanzo, porción
    Chimichurri | salsa, ajo, choripán
    Truco | cartas, mentir, envido
    Hacer dedo | ruta, auto, viajar
    Hacer la vaquita | plata, juntar, amigos
    Quiniela | números, sueño, agencia
    Sobremesa | charlar, comida, domingo
    Siesta | dormir, tarde, provincia
    Feriado puente | trabajar, lunes, viaje
    Aguinaldo | plata, junio, sueldo
    Dólar blue | cueva, billete, cotización
    Colectivo | SUBE, parada, chofer
    Tarjeta SUBE | colectivo, cargar, subte
    Corte de luz | oscuridad, velas, verano
    Piquete | calle, cortar, gomas
    Guardapolvo blanco | escuela, maestra, botones
    Viaje de egresados | Bariloche, campera, micro
    Fiesta de quince | vals, vestido, cumpleaños
    La previa | boliche, alcohol, amigos
    El bajón | hambre, boliche, pancho
    Tercer tiempo | rugby, cerveza, comida
    Fútbol 5 | cancha, pelota, amigos
    Superclásico | Boca, River, partido
    Mundial de Qatar | Messi, copa, 2022
    Gauchito Gil | rojo, ruta, promesa
    Difunta Correa | botella, agua, San Juan
    Martín Fierro | gaucho, Hernández, premio
    Carpincho | Nordelta, roedor, pasto
    Bidet | baño, agua, inodoro
    Termo bajo el brazo | mate, uruguayo, agua caliente
  `,
};

// El id sale del nombre, no de la posición: agregar o reordenar cartas
// no altera cuáles ya se usaron en cada celular.
const idDe = (categoria, nombre) => `${categoria}-${normalizar(nombre).replace(/[^a-z0-9]+/g, '-')}`;

export const CARTAS = CATEGORIAS.flatMap(({ id: categoria }) => (
  MAZO[categoria].trim().split('\n').map((linea) => {
    const [nombre, prohibidas] = linea.trim().split(' | ');
    return { id: idDe(categoria, nombre), nombre, categoria, prohibidas: prohibidas.split(', ') };
  })
));
