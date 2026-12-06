# ♞ Aperturas de Ajedrez

App Android (Capacitor) para aprender aperturas de ajedrez y sus variantes.

- **18 aperturas, 40 variantes** (Italiana, Ruy López, Siciliana, Francesa, Caro-Kann, Gambito de Dama, India de Rey, Nimzo-India, Grünfeld, Londres, Inglesa…)
- **Modo Estudiar:** avanza jugada a jugada con explicaciones, y ve **qué puede hacer tu rival (158 desviaciones) y cómo contrarrestarlo**.
- **Modo Practicar:** reproduce la línea de memoria; la app juega el otro bando y, con "rival variable", se desvía para que practiques las respuestas.
- **Repaso aleatorio** y progreso guardado en el dispositivo.

## Descargar el APK

Cada push a `main` compila el APK con GitHub Actions. Descárgalo desde la pestaña **Releases**
(o desde **Actions → último run → Artifacts**).

## Desarrollo local

```bash
npm install
npm run dev        # navegador
npm run validate   # comprueba que todas las líneas son legales
npm run android    # abre en Android Studio
```
