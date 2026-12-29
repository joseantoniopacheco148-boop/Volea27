# VOLEA 27 0.4 (gráficos altos, faltas, tarjetas y penales en gfx.js)

## Probar rápido en una computadora
Abre `app/src/main/assets/index.html` en Chrome. Teclas: WASD mover, J pase/cambiar, K tiro/entrada, L regate, Shift sprint.

## Instalar en Android con Android Studio
1. Descomprime el ZIP.
2. Android Studio > Open > elige la carpeta `FutbolArena`.
3. Espera el "Gradle Sync" (necesita internet la primera vez). Usa JDK 17.
4. En el teléfono activa Opciones de desarrollador > Depuración USB y conéctalo.
5. Pulsa Run. Para sacar el APK: Build > Build APK(s).

## Sin computadora potente: APK en la nube (GitHub)
1. Crea un repositorio y sube el CONTENIDO de `FutbolArena`, incluida la carpeta oculta `.github`.
2. Pestaña Actions > APK > Run workflow.
3. Descarga el artefacto `FutbolArena-apk`, descomprímelo e instala el `.apk` (permite "orígenes desconocidos").

## Controles
Palanca: mover. Pase (sin balón: cambiar jugador). Tiro: mantén para más potencia (sin balón: entrada). Regate. Sprint: mantener.

## Dónde mejorar
- `data.js`: equipos, colores, niveles y ligas.
- `game.js`: estadio, modelos, física, IA y cámara.
- `menu.js`: menús y torneos. `style.css`: aspecto.

## Límites de esta versión
Gráficos sencillos (jugadores hechos con bloques), sin fuera de juego; saques simplificados; copas desde cuartos; empates de copa por sorteo; nombres de clubes ficticios.

Próximos pasos: modelos 3D animados (GLTF), sonido, reglas, plantillas con nombres.

Usa Three.js (licencia MIT, ver assets/LICENSE).

## 0.5
Jugadores humanos animados (gráficos altos): `human.js`. Modelo y animaciones Xbot de los ejemplos de three.js (origen: Mixamo, Adobe).
