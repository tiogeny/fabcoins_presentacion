# FabCoins — Presentación Interactiva (Red Fab Lab Perú)

Presentación web estática de **11 láminas** tipo *keynote* para explicar visualmente el flujo completo de **FabCoins** ante nuevos Fab Labs.

## Cómo presentar

1. Abre `index.html` directamente en Chrome/Edge (funciona incluso sin internet).
2. Presiona **`→`** (o **`Espacio`**) en la portada para activar **pantalla completa** sin avanzar.
3. Vuelve a presionar **`→`** para iniciar el recorrido.

## Estructura (11 láminas)

1. Portada — FabCoins · Red Fab Lab Perú
2. El desafío — Máquinas apagadas. Talento esperando.
3. **Encuesta en vivo (estilo Mentimeter · 5 preguntas)** — Modo Demo con datos de ejemplo o conectada a Google Sheets CSV
4. Paso 1 — Qué tokeniza el Lab (*Máquina · Servicio · Espacio*)
5. Paso 2 — Misiones claras y pago asegurado
6. **Ejemplos reales de misiones y montos en FC** — CM, OpenFab/OpenTalk, Mantenimiento, Proyectos, Módulo expositivo y FabCoins Manager (20%)
7. Paso 3 — Qué hace el fabber con sus FC
8. **Simulación en vivo (`10,000 FC`)** — 5 pasos animados con `→` (incluye `100 FC consumidos en producción`)
9. **Acompañamiento · Piloto de 2 meses** — 4 fases (semanal → quincenal + WhatsApp)
10. Impacto en la Red Fab Lab Perú (`+USO` · `+RED` · `+PAÍS`)
11. Cierre + QR WhatsApp (`FabCoins Labs | Piloto`)

## Conectar la encuesta en vivo (Google Sheets)

1. Crea un Google Form con las 5 preguntas (sin exigir inicio de sesión) y vincula sus respuestas a un Google Sheet.
2. En Google Sheets ve a **Archivo → Compartir → Publicar en la web → CSV**.
3. Pega ese enlace en `SHEET_CSV_URL` al inicio de `app.js` (y actualiza `POLL_QR_IMAGE` con el QR del Form si quieres).
4. Si `SHEET_CSV_URL` está vacío, la presentación funciona automáticamente en **Modo Demo** con botón `+1 respuesta demo`.

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `→` / `Espacio` | Primer avance activa pantalla completa; siguientes avanzan escena, pregunta o paso |
| `←` | Anterior |
| `F` | Activar / salir de pantalla completa |
| `T` | Cambiar entre modo oscuro y modo claro |
| `R` | Volver a la portada |
