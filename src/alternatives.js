// Desviaciones del rival y cómo contrarrestarlas.
// Clave: 'apertura/variante'. Cada entrada:
//   [at, jugadaRival, nombre, respuesta, idea]
//   at:        índice de media-jugada de la línea principal donde el rival se desvía
//   respuesta: jugadas recomendadas a continuación (empieza con TU jugada)
//   idea:      cómo y por qué contrarrestarla

const RAW = {
  'italiana/giuoco-pianissimo': [
    [3, 'd6', 'Defensa Philidor', 'd4 Nf6 Nc3', 'Es pasiva. Ocupa el centro con d4 y desarrolla rápido: tendrás más espacio.'],
    [3, 'Nf6', 'Defensa Petrov', 'Nxe5 d6 Nf3 Nxe4 d4', 'Toma en e5; tras ...d6 retira el caballo y juega d4 con un desarrollo cómodo.'],
    [5, 'Nf6', 'Dos Caballos', 'd3 Be7 O-O O-O Re1', 'Con d3 proteges e4 y evitas la teoría aguda de Ng5. Juego tranquilo y seguro.'],
    [5, 'Be7', 'Defensa Húngara', 'd4 d6 d5', 'Es muy pasiva: gana espacio con d4 y d5 expulsando al caballo.'],
    [7, 'd6', 'Demora de …Nf6', 'd4 exd4 cxd4 Bb4+ Nc3', 'Si no ataca e4, aprovecha para jugar d4 enseguida y montar el centro ideal.'],
    [7, 'Qe7', 'Dama a e7', 'd4 Bb6 O-O d6 h3', 'La dama defiende e5: juega d4 igualmente y enroca; tu centro es más fuerte.'],
  ],
  'italiana/dos-caballos': [
    [6, 'd3', 'Italiana tranquila (4.d3)', 'Be7 O-O O-O Re1 d6', 'Desarrolla con calma: Be7, enroque y ...d6. Más adelante busca ...d5.'],
    [6, 'd4', 'Ataque central (4.d4)', 'exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5', 'Toma en d4 y en e4. Devuelve material con ...d5 y coloca la dama segura en a5.'],
    [10, 'd3', 'Variante Morphy (6.d3)', 'h6 Nf3 e4 Qe2 Nxc4 dxc4 Be7', 'Expulsa el caballo con ...h6 y ...e4, y cambia el alfil de c4: gran actividad.'],
    [14, 'Qf3', 'Variante Bogoljubov (8.Qf3)', 'Rb8 Bd3 h6 Ne4 Nd5', '¡No tomes el alfil! (…cxb5?? Qxa8). Juega ...Rb8 y tendrás ataque por el peón.'],
  ],
  'italiana/evans': [
    [7, 'Bb6', 'Evans Rehusado', 'a4 a6 Nc3', 'Gana espacio con a4 amenazando a5 para atrapar al alfil.'],
    [7, 'Nxb4', 'Toma con el caballo', 'c3 Nc6 d4', 'El caballo pierde tiempos: c3 y d4 te dan un centro poderoso.'],
    [9, 'Be7', 'Retirada a e7', 'd4 Na5 Be2 exd4 Qxd4', 'El alfil es más seguro pero pasivo: abre el centro con d4 y centraliza la dama.'],
    [11, 'd6', 'Defensa con …d6', 'Qb3 Qd7 dxe5', 'Qb3 ataca f7 y obliga a la dama negra a una casilla incómoda.'],
  ],
  'ruy-lopez/cerrada': [
    [5, 'Nf6', 'Defensa Berlinesa', 'O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8', 'Puedes entrar en el final berlinés (ventaja de estructura) o evitarlo con d3.'],
    [5, 'Bc5', 'Defensa Clásica', 'c3 Nf6 d4 Bb6', 'c3 y d4 ganan tiempos atacando al alfil y te dan el centro.'],
    [5, 'f5', 'Gambito Schliemann', 'Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5 Qe2', 'Nc3 es lo más fuerte: devuelve presión sobre e4 y el rey negro queda expuesto.'],
    [7, 'd6', 'Steinitz Diferida', 'c3 Bd7 d4', 'Posición sólida pero pasiva: monta el centro con c3 y d4.'],
    [9, 'Nxe4', 'Ruy López Abierta', 'd4 b5 Bb3 d5 dxe5 Be6', 'Recupera con d4 y dxe5: tendrás un peón en e5 que da espacio.'],
    [13, 'O-O', 'Amenaza del Marshall', 'h3 Bb7 d3', 'Las negras preparan ...d5 (Marshall). Evítalo con h3 y d3 (Anti-Marshall).'],
  ],
  'ruy-lopez/berlinesa': [
    [6, 'd3', 'Anti-Berlinesa (4.d3)', 'Bc5 c3 O-O O-O d6', 'Evita el final: desarrolla el alfil a c5, enroca y juega ...d6. Sólido.'],
    [8, 'Re1', '5.Re1', 'Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O', 'Retira el caballo a d6 y desarrolla: igualdad cómoda.'],
    [8, 'Qe2', '5.Qe2', 'Nd6 Bxc6 bxc6 Qxe5+ Qe7', 'Ofrece cambiar damas: el final es seguro para las negras.'],
    [6, 'Nc3', 'Cuatro Caballos', 'Bb4 O-O O-O d3 d6', 'Copia el desarrollo con ...Bb4: posición simétrica y equilibrada.'],
  ],
  'ruy-lopez/cambio': [
    [7, 'bxc6', 'Toma con el peón b', 'd4 exd4 Qxd4', 'Abre el centro con d4: la estructura negra es peor y tu dama domina.'],
    [9, 'Bg4', 'Clavada …Bg4', 'h3 h5 d3 Qf6 Nbd2', 'No tomes el alfil con hxg4: se abriría la columna h contra tu rey.'],
    [9, 'Bd6', 'Alfil a d6', 'd4 exd4 Qxd4 f6 Be3', 'Abre el centro y centraliza la dama; desarrolla rápido.'],
    [9, 'Qf6', 'Dama a f6', 'd4 exd4 Bg5 Qg6 Qxd4', 'Bg5 expulsa a la dama con tiempo y recuperas el peón.'],
  ],
  'ruy-lopez/marshall': [
    [14, 'h3', 'Anti-Marshall (8.h3)', 'Bb7 d3 d6', 'Las blancas evitan el gambito: juega sólido con ...Bb7 y ...d6.'],
    [14, 'a4', 'Anti-Marshall (8.a4)', 'b4 d3 d6 a5', 'Cierra el flanco de dama con ...b4 y sigue desarrollándote.'],
    [16, 'd4', 'Rechazo con 9.d4', 'exd4 e5 Ne4 cxd4 Bb7', 'Toma en d4, centraliza el caballo en e4 y desarrolla el alfil a b7.'],
  ],
  'escocesa/mieses': [
    [7, 'Bc5', 'Variante Clásica', 'Be3 Qf6 c3 Nge7 Bc4', 'Protege el caballo con Be3 y c3; luego desarrolla con Bc4.'],
    [7, 'Qh4', 'Variante Steinitz', 'Nb5 Bb4+ Bd2 Qxe4+ Be2 Kd8 O-O', 'Nb5 amenaza c7. Aunque pierdas e4, tu desarrollo y el rey negro en d8 compensan.'],
    [5, 'Nxd4', 'Cambio de caballos', 'Nxd4 exd4 Qxd4', 'Tu dama queda centralizada y fuerte en d4.'],
    [11, 'Nd5', 'Caballo a d5 (sin …Qe7)', 'c4 Nb6 Nc3', 'Expulsa el caballo con c4 ganando espacio.'],
  ],
  'petrov/clasica': [
    [4, 'Nc3', 'Cuatro Caballos', 'Nc6 d4 exd4 Nxd4 Bb4', 'Transpone a los Cuatro Caballos: desarrolla y clava con ...Bb4.'],
    [4, 'd4', 'Ataque Steinitz (3.d4)', 'Nxe4 Bd3 d5 Nxe5 Nd7', 'Toma en e4 y apoya tu caballo con ...d5: juego activo.'],
    [6, 'Nxf7', 'Gambito Cochrane', 'Kxf7 d4 c5', 'Acepta la pieza. Tu rey estará bien; juega ...c5 y ...Nc6 con calma.'],
    [8, 'Qe2', '5.Qe2', 'Qe7 d3 Nf6 Bg5 Qxe2+ Bxe2 Be7', 'Copia con ...Qe7 y cambia damas: igualdad total.'],
    [8, 'Nc3', '5.Nc3', 'Nxc3 dxc3 Be7', 'Cambia caballos; las blancas enrocarán largo, tú corto y sólido.'],
  ],
  'gambito-rey/aceptado': [
    [3, 'd5', 'Contragambito Falkbeer', 'exd5 exf4 Nf3 Nf6', 'Toma en d5 y desarrolla: el peón f4 negro será objetivo más tarde.'],
    [5, 'd6', 'Defensa Fischer', 'd4 g5 h4 g4 Ng1', 'Monta el centro con d4 y ataca la cadena con h4.'],
    [5, 'Nf6', 'Defensa Schallopp', 'e5 Nh5 d4', 'Expulsa el caballo con e5: queda mal colocado en h5.'],
  ],
  'gambito-rey/rehusado': [
    [4, 'fxe5', '3.fxe5?? (error)', 'Qh4+ g3 Qxe4+', '¡Castígalo! Qh4+ y Qxe4+ ganan la torre de h1.'],
    [4, 'Nc3', '3.Nc3', 'd6 Nf3 Nf6 Bc4 Nc6 d3', 'Desarrollo normal; tu alfil de c5 sigue impidiendo el enroque blanco.'],
    [6, 'Bc4', '4.Bc4', 'Nf6 d3 Nc6 Nc3 Bg4', 'Clava el caballo de f3 con ...Bg4 y presiona.'],
    [6, 'fxe5', '4.fxe5', 'dxe5', 'Recaptura: tu alfil de c5 sigue controlando g1 y las blancas no pueden enrocar.'],
  ],
  'siciliana/najdorf': [
    [2, 'c3', 'Alapin (2.c3)', 'Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6', 'Ataca e4 con ...Nf6; si avanza, el caballo va a d5 y presionas el centro.'],
    [4, 'Bb5+', 'Variante Moscú', 'Bd7 Bxd7+ Qxd7 O-O Nc6', 'Interpón el alfil y cambia: posición sólida sin complicaciones.'],
    [10, 'Bg5', 'Ataque principal (6.Bg5)', 'e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7', 'Juega ...e6 y ...Be7 para romper la clavada; enroque opuesto y contraataque.'],
    [10, 'Be2', 'Clásica (6.Be2)', 'e5 Nb3 Be7 O-O O-O', 'Juega ...e5 con tiempo y desarrollo sencillo.'],
    [10, 'Bc4', 'Ataque Fischer-Sozin', 'e6 Bb3 b5 O-O Be7', 'Cierra la diagonal con ...e6 y gana espacio con ...b5.'],
  ],
  'siciliana/dragon': [
    [10, 'Be2', 'Clásica (6.Be2)', 'Bg7 Be3 Nc6 O-O O-O Nb3 Be6', 'Desarrollo armonioso; presiona el flanco de dama con ...Rc8 y ...a5.'],
    [10, 'f4', 'Ataque Levenfish', 'Nbd7 Nf3 Qc7', '¡Cuidado con e5! Juega ...Nbd7 para controlar e5.'],
    [16, 'O-O-O', 'Yugoslavo con 9.O-O-O', 'd5', '¡Golpea con ...d5 al instante! Abre el centro antes del ataque blanco.'],
  ],
  'siciliana/sveshnikov': [
    [4, 'Bb5', 'Rossolimo (3.Bb5)', 'g6 O-O Bg7 Re1 Nf6', 'Fianchetto: el alfil de g7 presiona el centro. No temas los peones doblados.'],
    [4, 'Nc3', 'Siciliana cerrada', 'e5 Bc4 Be7 d3 d6', 'Controla d4 con ...e5 y desarrolla con calma.'],
    [10, 'Nf5', '6.Nf5', 'd5 exd5 Bxf5', '¡...d5! refuta el salto del caballo: el centro es tuyo.'],
    [10, 'Nb3', 'Retirada 6.Nb3', 'Bb4 Bd3 d5', 'Retirada pasiva: ...Bb4 y ...d5 liberan tu juego.'],
    [12, 'Nd5', '8.Nd5', 'Nxd5 exd5 Nb8 c4 Be7', 'Cambia en d5; tu caballo se reorganiza vía b8-d7.'],
  ],
  'siciliana/acelerado': [
    [9, 'Nf6', 'Sin …Bg7', 'Nc3 d6 Be2 Nxd4 Qxd4 Bg7', 'Mantén el Bind de Maroczy con Nc3 y Be2; centraliza la dama tras el cambio.'],
    [11, 'd6', 'Plan …d6', 'Nc3 Nf6 Be2 O-O O-O', 'Desarrollo normal: tu control de d5 y b5 limita sus rupturas.'],
    [13, 'Ng4', 'Trampa …Ng4', 'Qxg4 Nxd4 Qd1 Ne6', '¡Atento! ...Ng4 ataca tu alfil: toma con la dama y retrocede a d1.'],
  ],
  'siciliana/alapin': [
    [3, 'd5', 'Línea 2…d5', 'exd5 Qxd5 d4 Nf6 Nf3 e6', 'La dama negra sale pronto: desarrolla y ataca con Nc3 o Be3 más tarde.'],
    [3, 'e6', 'Línea 2…e6', 'd4 d5 e5', 'Transpone a una Francesa del Avance favorable.'],
    [9, 'e6', 'Sistema …e6', 'cxd4 d6 Bc4', 'Recupera en d4 y ataca el caballo de d5 con Bc4.'],
  ],
  'francesa/winawer': [
    [4, 'e5', 'Variante del Avance', 'c5 c3 Nc6 Nf3 Qb6', 'Ataca d4 inmediatamente con ...c5, ...Nc6 y ...Qb6.'],
    [4, 'exd5', 'Variante del Cambio', 'exd5 Nf3 Nf6 Bd3 Bd6', 'Estructura simétrica: desarrolla con naturalidad, ya igualaste.'],
    [4, 'Nd2', 'Tarrasch (3.Nd2)', 'c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6', 'Golpea con ...c5; tras exd5 recaptura con la dama y desarrolla.'],
    [6, 'a3', '4.a3', 'Bxc3+ bxc3 dxe4 Qg4 Nf6', 'Cambia y captura en e4: ganas un peón aunque el ataque blanco exige cuidado.'],
    [12, 'Nf3', '7.Nf3 posicional', 'Nbc6 a4 Qa5 Bd2 Bd7', 'Presiona c3 y desarrolla; ...Qa5 apunta a los peones débiles.'],
  ],
  'francesa/avance': [
    [5, 'b6', 'Plan …b6', 'c3 Qd7 Nf3 Ba6 Bxa6 Nxa6', 'Quiere cambiar su alfil malo: cámbialo tú y conserva el espacio.'],
    [9, 'Bd7', 'Línea …Bd7', 'Be2 Nge7 Na3 cxd4 cxd4 Nf5 Nc2', 'Refuerza d4 con Na3-c2: tu centro aguanta.'],
    [7, 'c4', 'Cierre prematuro …c4', 'b3 cxb3 axb3', 'Al cerrar con ...c4 deja de presionar d4: ataca la cadena con b3 y abre la columna a para tu torre.'],
    [9, 'Nh6', 'Caballo a h6', 'Bd3 cxd4 cxd4 Nf5 Bxf5 exf5', 'El caballo quiere ir a f5: cámbialo con el alfil y los peones negros quedan doblados.'],
  ],
  'francesa/tarrasch': [
    [5, 'c5', 'Tarrasch Abierta', 'exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3', 'Gana tiempos atacando la dama y recupera el peón d4.'],
    [5, 'dxe4', 'Rubinstein', 'Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6', 'Las negras ceden el centro: tendrás más espacio y desarrollo fácil.'],
    [5, 'Be7', 'Línea 3…Be7', 'Ngf3 Nf6 e5 Nfd7 Bd3 c5 c3', 'Gana espacio con e5 y forma la cadena c3-d4-e5.'],
  ],
  'francesa/clasica': [
    [6, 'e5', 'Steinitz (4.e5)', 'Nfd7 f4 c5 Nf3 Nc6 Be3', 'Ataca la cadena con ...c5 y ...Nc6: presión sobre d4.'],
    [6, 'Bd3', '4.Bd3', 'dxe4 Nxe4 Nxe4 Bxe4 Nd7', 'Cambia en e4 y desarrolla: igualdad cómoda.'],
    [8, 'Bxf6', 'Cambio en f6', 'Bxf6 Nf3 O-O', 'Recibes la pareja de alfiles y una posición sólida.'],
    [12, 'Qd2', '7.Qd2', 'O-O f4 c5', 'Enroca y golpea el centro con ...c5.'],
  ],
  'caro-kann/clasica': [
    [4, 'e5', 'Variante del Avance', 'Bf5 Nf3 e6 Be2 c5', 'Saca el alfil antes de ...e6 y rompe con ...c5.'],
    [4, 'exd5', 'Variante del Cambio', 'cxd5 Bd3 Nc6 c3 Nf6', 'Desarrolla con naturalidad; estructura simétrica y sólida.'],
    [2, 'Nc3', 'Dos Caballos', 'd5 Nf3 Bg4', 'Clava el caballo con ...Bg4: juego cómodo.'],
    [10, 'Nf3', '7.Nf3 sin h4', 'Nd7 h4 h6 h5 Bh7', 'Mismo plan: prepara la casilla h7 para el alfil.'],
  ],
  'caro-kann/avance': [
    [5, 'c5', 'Línea 3…c5', 'dxc5 Nc6 Bb5 e6 Be3', 'Toma el peón y protégelo con Be3: las negras deben demostrar compensación.'],
    [7, 'c5', 'Ruptura temprana …c5', 'dxc5 e6 Be3', 'Captura y defiende con Be3; tu desarrollo es más rápido.'],
    [9, 'Nd7', 'Línea …Nd7', 'O-O Ne7 Nbd2 h6', 'Desarrollo flexible; prepara c4 o Nb3.'],
  ],
  'caro-kann/panov': [
    [9, 'Nc6', 'Línea 5…Nc6', 'Nf3 Bg4 cxd5 Nxd5 Qb3', 'Qb3 ataca b7 y d5 al mismo tiempo.'],
    [9, 'g6', 'Fianchetto 5…g6', 'Qb3 Bg7 cxd5 O-O', 'Toma en d5 y defiende el peón extra con la dama.'],
    [9, 'dxc4', 'Toma en c4', 'Bxc4 e6 Nf3', 'Recupera con el alfil: tendrás desarrollo rápido y peón aislado activo.'],
  ],
  'escandinava/qa5': [
    [2, 'e5', 'Avance 2.e5', 'Bf5 d4 e6', 'Estructura de Caro-Kann del Avance con el alfil fuera: cómodo.'],
    [2, 'Nc3', '2.Nc3', 'd4 Nce2 e5', 'Gana espacio con ...d4 y ...e5.'],
    [4, 'Nf3', '3.Nf3', 'Bg4 Be2 Nc6 d4 O-O-O', 'Desarrollo rápido y enroque largo: presión sobre d4.'],
    [8, 'Bc4', '5.Bc4', 'c6 Nf3 Bf5', 'Saca el alfil a f5 antes de ...e6: misma estructura sólida.'],
  ],
  'escandinava/moderna': [
    [4, 'c4', 'Defender con 3.c4', 'c6 dxc6 Nxc6', 'Gambito: a cambio del peón logras un desarrollo excelente.'],
    [4, 'Bb5+', '3.Bb5+', 'Bd7 Bc4 Bg4', 'Gana tiempos sobre el alfil y prepara recuperar d5.'],
    [8, 'Be2', '5.Be2', 'Bg7 O-O O-O c4 Nb6', 'Fianchetto y enroque: presiona d4 con ...Nc6 y ...Bg4.'],
  ],
  'pirc/austriaco': [
    [5, 'e5', 'Línea 3…e5', 'dxe5 dxe5 Qxd8+ Kxd8', 'Cambia damas: el rey negro pierde el enroque y tienes un final cómodo.'],
    [5, 'c6', 'Plan …c6', 'Nf3 Bg4 h3', 'Pregunta al alfil con h3 y quédate con el centro.'],
    [9, 'c5', 'Ruptura …c5', 'dxc5 Qa5 Bd3 Qxc5 Qe2', 'Toma en c5 y desarrolla: prepara e5 con fuerza.'],
  ],
  'gambito-dama/ortodoxa': [
    [3, 'dxc4', 'Gambito Aceptado', 'e4 e5 Nf3 exd4 Bxc4', 'Ocupa el centro con e4 y recupera el peón con el alfil.'],
    [3, 'c6', 'Defensa Eslava', 'Nf3 Nf6 Nc3 dxc4 a4', 'Si toma en c4, a4 impide ...b5 y recuperarás el peón.'],
    [3, 'Nc6', 'Defensa Chigorin', 'Nf3 Bg4 cxd5 Bxf3 gxf3 Qxd5 e3', 'Tendrás la pareja de alfiles y centro fuerte.'],
    [3, 'e5', 'Contragambito Albin', 'dxe5 d4 Nf3 Nc6 g3', 'Toma el peón, desarrolla y fianchetta: el peón d4 caerá.'],
    [7, 'Nbd7', 'Trampa del Elefante', 'e3 Be7 Nf3', '¡No juegues cxd5 exd5 Nxd5?? ...Nxd5 Bxd8 Bb4+ y pierdes material! Desarrolla con calma.'],
    [9, 'h6', 'Tartakower', 'Bh4 O-O Nf3 b6', 'Mantén la clavada con Bh4; las negras fianchettan el alfil de dama.'],
  ],
  'gambito-dama/aceptado': [
    [5, 'b5', 'Mantener el peón', 'e3 a6 a4 c6 axb5 cxb5 b3', 'Mantener el peón falla: a4 y b3 recuperan el material.'],
    [5, 'a6', 'Línea 3…a6', 'e3 Bg4 Bxc4 e6', 'Recupera el peón y desarrolla con naturalidad.'],
    [7, 'Bg4', 'Clavada …Bg4', 'Bxc4 e6 Qb3', 'Qb3 ataca b7: castiga la salida temprana del alfil.'],
  ],
  'gambito-dama/cambio': [
    [5, 'c5', 'Defensa Tarrasch', 'cxd5 exd5 Nf3 Nc6 g3', 'Las negras tendrán peón aislado: el fianchetto g3-Bg2 lo presiona.'],
    [5, 'Be7', 'Línea 3…Be7', 'cxd5 exd5 Bf4', 'Sin poder clavar, desarrolla el alfil a f4.'],
    [9, 'Nbd7', 'Trampa del Elefante', 'e3 c6 Bd3', '¡No tomes en d5 con el caballo! Hay trampa. Sigue desarrollándote.'],
  ],
  'eslava/principal': [
    [4, 'cxd5', 'Variante del Cambio', 'cxd5 Nc3 Nf6 Bf4 Nc6', 'Simetría: desarrolla de forma activa y no tendrás problemas.'],
    [4, 'Nc3', '3.Nc3', 'Nf6 e3 a6', 'Línea Chebanenko: ...a6 prepara ...b5 con juego flexible.'],
    [6, 'e3', '4.e3', 'Bf5 Nc3 e6 Nh4 Bg6', 'Saca el alfil antes de ...e6; si lo persiguen, retíralo a g6.'],
    [8, 'e3', '5.e3', 'b5 a4 b4 Na2 e6', 'Defiende el peón con ...b5 y gana espacio.'],
  ],
  'india-rey/clasica': [
    [8, 'f3', 'Sämisch', 'O-O Be3 e5 d5 Nh5', 'Enroca y rompe con ...e5; el caballo prepara ...f5.'],
    [8, 'f4', 'Cuatro Peones', 'O-O Nf3 c5 d5 e6', 'Ataca el centro sobreextendido con ...c5 y ...e6.'],
    [12, 'dxe5', 'Cambio en e5', 'dxe5 Qxd8 Rxd8 Bg5 Re8', 'Final equilibrado: la casilla d4 será tuya.'],
    [12, 'd5', 'Petrosian (7.d5)', 'a5 Bg5 h6 Bh4 Na6', 'Frena b4 con ...a5 y lleva el caballo a c5.'],
    [14, 'Be3', 'Gligoric (8.Be3)', 'Ng4 Bg5 f6 Bh4 Nh6', 'Persigue al alfil con ...Ng4 y ...f6.'],
  ],
  'india-rey/samisch': [
    [11, 'c5', 'Línea …c5', 'dxc5 dxc5 Qxd8 Rxd8 Bxc5', 'Gana el peón c5 en el final.'],
    [11, 'Nc6', 'Línea …Nc6', 'Nge2 a6 Qd2 Rb8', 'Refuerza d4 con Nge2 y prepara enroque largo.'],
    [5, 'd5', 'Grünfeld', 'cxd5 Nxd5 e4 Nxc3 bxc3 Bg7', 'Monta el gran centro con e4: f3 lo refuerza.'],
  ],
  'nimzo/clasica': [
    [4, 'Nf3', 'Evitar la Nimzo (3.Nf3)', 'b6 g3 Ba6', 'India de Dama: ...Ba6 presiona c4.'],
    [4, 'g3', 'Catalana (3.g3)', 'd5 Bg2 Be7 Nf3 O-O', 'Juego sólido con ...d5 y ...Be7.'],
    [6, 'e3', 'Rubinstein (4.e3)', 'O-O Bd3 d5 Nf3 c5', 'Enroca y lucha por el centro con ...d5 y ...c5.'],
    [6, 'a3', 'Sämisch (4.a3)', 'Bxc3+ bxc3 c5 e3 Nc6', 'Dobla los peones y presiona c4.'],
    [6, 'Bg5', 'Leningrado (4.Bg5)', 'h6 Bh4 c5 d5 d6', 'Expulsa el alfil y ataca el centro con ...c5.'],
  ],
  'nimzo/rubinstein': [
    [8, 'Ne2', 'Sistema 5.Ne2', 'd5 a3 Be7 cxd5 exd5', 'Retira el alfil a e7 y conserva la estructura sólida.'],
    [10, 'a3', '6.a3', 'Bxc3+ bxc3 c5', 'Cambia y presiona c4 con ...c5, ...Nc6 y ...b6.'],
    [10, 'cxd5', '6.cxd5', 'exd5 Ne2 Re8', 'Recaptura con peón y activa la torre en e8.'],
    [6, 'Qc2', 'Clásica (4.Qc2)', 'O-O a3 Bxc3+ Qxc3 d5', 'Enroca y golpea con ...d5.'],
  ],
  'grunfeld/cambio': [
    [6, 'Bf4', 'Línea 4.Bf4', 'Bg7 e3 c5 dxc5 Qa5', 'Golpea con ...c5 y ...Qa5 presionando c3.'],
    [6, 'Nf3', 'Variante Rusa', 'Bg7 Qb3 dxc4 Qxc4 O-O', 'Cede el centro momentáneamente para atacarlo con ...Bg4 y ...Nc6.'],
    [12, 'Bc4', '7.Bc4', 'c5 Ne2 Nc6 Be3 O-O O-O', 'Presión máxima sobre d4 con ...c5 y ...Nc6.'],
    [4, 'f3', 'Anti-Grünfeld (3.f3)', 'd5 cxd5 Nxd5 e4 Nb6', 'Retira el caballo a b6 y presiona el centro.'],
  ],
  'london/principal': [
    [1, 'Nf6', '1…Nf6 (India)', 'Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3', 'Mismo sistema: Bf4, e3, Nf3, Be2 y h3 para guardar el alfil.'],
    [5, 'c5', 'Golpe temprano …c5', 'c3 Nc6 Nd2 Qb6 Qb3', 'Cubre b2 con Qb3: si cambia damas, abres la columna a.'],
    [9, 'Qb6', 'Ataque a b2', 'Qb3 c4 Qc2', 'Defiende con Qb3; si ...c4, retrocede a c2 apuntando a h7.'],
    [11, 'cxd4', 'Cambio en d4', 'exd4 Bd6 Bxd6 Qxd6', 'Recaptura con el peón e: abres la columna e y tu estructura sigue sólida.'],
  ],
  'holandesa/leningrado': [
    [2, 'Bg5', '2.Bg5', 'h6 Bh4 g5 Bg3 f4', 'Expulsa el alfil ganando espacio en el flanco de rey.'],
    [2, 'e4', 'Gambito Staunton', 'fxe4 Nc3 Nf6 Bg5 Nc6', 'Acepta el peón y desarrolla: no intentes conservarlo a toda costa.'],
    [2, 'Nc3', '2.Nc3', 'Nf6 Bg5 d5', 'Ocupa el centro con ...d5.'],
    [2, 'c4', '2.c4', 'Nf6 g3 g6 Bg2 Bg7', 'Mismo esquema Leningrado.'],
  ],
  'holandesa/stonewall': [
    [2, 'e4', 'Transposición a la Francesa', 'd5 Nc3 Nf6', 'Si no quieres arriesgar, juega una Francesa con ...d5.'],
    [6, 'Nc3', '3.Nc3', 'Bb4 Bg2 O-O', 'Clava el caballo y controla e4.'],
    [10, 'Bf4', 'Cambio del alfil (5.Bf4)', 'Bd6 Bxd6 Qxd6 O-O O-O', 'Ofrece el cambio de tu alfil "malo": te beneficia.'],
    [8, 'Nh3', 'Caballo a h3', 'c6 O-O Bd6 Qc2 O-O', 'Completa el muro y enroca: el caballo blanco irá a f4.'],
  ],
  'inglesa/siciliana-invertida': [
    [1, 'c5', 'Inglesa Simétrica', 'Nc3 Nc6 g3 g6 Bg2 Bg7', 'Fianchetto y control de d5: juego posicional.'],
    [1, 'Nf6', '1…Nf6', 'Nc3 e6 e4 d5 e5', 'Ataque Mikenas: gana espacio con e4 y e5.'],
    [1, 'e6', '1…e6', 'Nc3 d5 d4', 'Transpone a un Gambito de Dama.'],
    [7, 'Bb4', 'Clavada …Bb4', 'Bg2 O-O O-O e4 Ng5', 'Enroca rápido; si ...e4, el caballo salta a g5.'],
  ],
  'inglesa/simetrica': [
    [3, 'Nf6', 'Línea 2…Nf6', 'g3 d5 cxd5 Nxd5 Bg2 Nc7', 'El fianchetto presiona d5 y la diagonal larga.'],
    [9, 'Nf6', 'Línea 5…Nf6', 'O-O O-O d4 cxd4 Nxd4', 'Abre el centro con d4: tu desarrollo es superior.'],
    [9, 'e5', 'Formación Botvinnik', 'O-O Nge7 d3 O-O a3', 'Juega en el flanco de dama con a3, Rb1 y b4.'],
  ],
};

export const ALTERNATIVES = Object.fromEntries(
  Object.entries(RAW).map(([k, list]) => [
    k,
    list.map(([at, move, name, reply, idea]) => ({ at, move, name, reply: reply.split(' '), idea })),
  ])
);

export function altLine(mainLine, alt) {
  return [...mainLine.slice(0, alt.at), alt.move, ...alt.reply];
}
