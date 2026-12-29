// "Equipo,color,nivel,portero|LI|DFC|DFC|LD|MC|MC|MC|EI|DC|ED"  (edita para fichajes)
const T=s=>s.trim().split('\n').map(x=>{const [n,c,r,p]=x.split(',');return{n,c,r:+r,p:p.split('|')}});
const LEAGUES={
'LaLiga 26-27':T(`
Real Madrid,#f4f4f4,90,Courtois|Cucurella|Konaté|Huijsen|Dumfries|Bellingham|Valverde|Bernardo Silva|Vinícius|Mbappé|Arda Güler
FC Barcelona,#a3174a,90,Joan García|Balde|Cubarsí|Eric García|Koundé|Pedri|De Jong|Fermín|Raphinha|Gordon|Lamine Yamal
Atlético de Madrid,#d62828,86,Oblak|Grimaldo|Hancko|Le Normand|Llorente|Koke|Hjulmand|Barrios|Álex Baena|Julián Álvarez|Kang-In Lee
Athletic Club,#c8102e,82,Unai Simón|Yuri|Laporte|Vivian|Areso|Jauregizar|Ruiz de Galarreta|Sancet|Nico Williams|Guruzeta|Iñaki Williams
Villarreal,#ffe135,82,Gulácsi|Cardona|Veiga|Foyth|Mouriño|Comesaña|Pape Gueye|Moleiro|Ilias|Ayoze|Pépé
Betis,#0b8f3a,82,Álvaro Valles|Fran García|Natan|Diego Llorente|Bellerín|Fornals|Bernal|Isco|Abde|Cucho Hernández|Antony
Real Sociedad,#1f5fbf,80,Remiro|Sergio Gómez|Zubeldia|Jon Martín|Aramburu|Turrientes|Beñat|Sučić|Barrenetxea|Oyarzabal|Kubo
Celta de Vigo,#8ac3ee,79,Radu|Javi Galán|Starfelt|Marcos Alonso|Javi Rueda|Moriba|Febas|Fer López|Swedberg|Borja Iglesias|Iago Aspas
Sevilla,#ffd6d6,76,Vlachodimos|Suazo|Marcão|Kike Salas|Carmona|Agoumé|Guridi|Sow|Vargas|Isaac Romero|Alfon
Valencia,#ff8c1a,77,Dimitrievski|Gayà|Tárrega|Diakhaby|Foulquier|Pepelu|Guido Rodríguez|Javi Guerra|Diego López|Hugo Duro|Danjuma
Osasuna,#8b0000,77,Sergio Herrera|Diego Rico|Catena|Boyomo|Rosier|Torró|Moncayola|Aimar Oroz|Rubén García|Budimir|Dubasin
Espanyol,#4aa3ff,77,Dmitrović|Hartman|Cabrera|Unai Núñez|El Hilali|Urko|Pol Lozano|Expósito|Puado|Kike García|Dolan
Getafe,#0a4ea2,76,David Soria|Davinchi|Djené|Abqar|Boselli|Mario Martín|Neyou|Milla|Satriano|Borja Mayoral|Liso
Rayo Vallecano,#ffeeee,76,Batalla|Alfonso Espino|Lejeune|Ciss|Ratiu|Óscar Valentín|Unai López|Isi|Álvaro García|De Frutos|Raúl de Tomás
Alavés,#2454c9,75,Sivera|Parada|Pacheco|Tenaglia|Jonny|Blanco|Ibáñez|Guevara|Aleñá|Toni Martínez|Carlos Vicente
Elche,#1d8c4e,73,Dituro|Valera|Affengruber|Chust|Sangaré|Aguado|Villar|Febas|Buonanotte|André Silva|Josan
Levante,#1b2f7a,73,Ryan|Manu Sánchez|Dela|Mandi|Toljan|Oriol Rey|Olasagasti|Carlos Álvarez|Brugué|Etta Eyong|Iván Romero
Deportivo,#3a7bd5,74,Leo Román|Angeliño|Loureiro|Dani Barcia|Ximo Navarro|Villares|Mario Soriano|Amatucci|Yeremay|Aubameyang|Mella
Málaga,#7fd0ff,72,Herrero|Salinas|Calero|Pastor|Puga|Dotor|Izan Merino|Juan Cruz|Larrubia|Chupe|Dani Lorenzo
Racing,#eaffea,73,Agirrezabala|Mario García|Facu González|Pablo Ramón|Michelin|Aldasoro|Gueye|Canales|Andrés Martín|Villalibre|Íñigo Vicente`),
'Europa':T(`
Manchester City,#6cc4f5,89,Donnarumma|Aït-Nouri|Gvardiol|Rúben Dias|Matheus Nunes|Reijnders|Rodri|Foden|Doku|Haaland|Cherki
Liverpool,#b3001b,88,Alisson|Kerkez|Van Dijk|Araújo|Frimpong|Gravenberch|Mac Allister|Wirtz|Gakpo|Isak|Ekitike
Arsenal,#e10600,89,Raya|Calafiori|Gabriel|Saliba|Timber|Zubimendi|Rice|Ødegaard|Martinelli|Gyökeres|Saka
PSG,#10245c,90,Safonov|Nuno Mendes|Pacho|Marquinhos|Hakimi|Fabián|Vitinha|João Neves|Kvaratskhelia|Dembélé|Doué
Bayern,#dc052d,89,Neuer|Davies|Tah|Upamecano|Laimer|Kimmich|Pavlović|Musiala|Luis Díaz|Kane|Olise
Inter,#0b3da8,85,Martínez|Dimarco|Bastoni|Akanji|Bisseck|Barella|Çalhanoğlu|Zieliński|Sučić|Lautaro|Thuram`)};
const NATIONS=T(`
España,#c8102e,91,Unai Simón|Cucurella|Laporte|Cubarsí|Porro|Pedri|Rodri|Fabián|Nico Williams|Oyarzabal|Lamine Yamal
Argentina,#75c7f0,90,Dibu Martínez|Tagliafico|Lisandro|Romero|Molina|Mac Allister|Paredes|Enzo|Nico González|Julián Álvarez|Messi
Francia,#1b3a8f,90,Maignan|Theo|Saliba|Upamecano|Koundé|Tchouaméni|Rabiot|Olise|Barcola|Mbappé|Dembélé
Brasil,#ffdf00,87,Alisson|Douglas Santos|Marquinhos|Gabriel|Danilo|Casemiro|Bruno G.|Paquetá|Vinícius|Cunha|Raphinha
Inglaterra,#ffffff,88,Pickford|O'Reilly|Guéhi|Stones|James|Rice|Anderson|Bellingham|Gordon|Kane|Saka
Portugal,#8a0f23,87,Diogo Costa|Nuno Mendes|Rúben Dias|Inácio|Cancelo|Vitinha|João Neves|Bruno Fernandes|Rafael Leão|Cristiano Ronaldo|Bernardo Silva
Alemania,#dddddd,85,Neuer|Brown|Tah|Schlotterbeck|Kimmich|Pavlović|Nmecha|Wirtz|Musiala|Havertz|Sané
Marruecos,#0a6b3c,84,Bounou|Mazraoui|Aguerd|Diop|Hakimi|Amrabat|El Aynaoui|Ounahi|Brahim|En-Nesyri|Saibari`);
