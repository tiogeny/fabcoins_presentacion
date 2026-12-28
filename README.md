# FabCoins — Presentación Interactiva (Red Fab Lab Perú)

Presentación web estática de **11 láminas** tipo *keynote* para explicar visualmente el flujo completo de **FabCoins** ante nuevos Fab Labs.

## Cómo presentar

1. Abre `index.html` directamente en Chrome/Edge (funciona incluso sin internet).
2. Presiona **`→`** (o **`Espacio`**) en la portada para activar **pantalla completa** sin avanzar.
3. Vuelve a presionar **`→`** para iniciar el recorrido.

## Estructura (12 láminas)

1. Portada — FabCoins · Red Fab Lab Perú
2. El desafío — Máquinas apagadas. Talento esperando.
3. **Encuesta · Escanea** — QR grande centrado para responder antes de ver los resultados
4. **Resultados en vivo (estilo Mentimeter · 5 preguntas)** — Ancho completo conectado a Google Sheets CSV
5. Paso 1 — Qué son los **FabCoins (`FC`)** + 3 activos (*Máquina · Servicio · Espacio*)
6. Paso 2 — Misiones claras y pago asegurado
7. **Ejemplos reales de misiones y montos en FC** — CM, Talleres/Charlas (OpenFab/OpenTalk), Mantenimiento, Proyectos, Módulo expositivo y FabCoins Manager (20%)
8. Paso 3 — Qué hace el fabber con sus FC
9. **Simulación en vivo (`10,000 FC`)** — 5 pasos animados con `→` (incluye `100 FC consumidos en producción`)
10. Impacto en la Red Fab Lab Perú (`+USO` · `+RED` · `+PAÍS`)
11. **Acompañamiento · Piloto de 2 meses** — 4 fases (semanal → quincenal + WhatsApp)
12. Cierre + QR WhatsApp (`FabCoins Labs | Piloto`)

## Encuesta en vivo conectada

- **Google Form (compartir en el chat):** https://docs.google.com/forms/d/e/1FAIpQLSettyLgaFnJBv1uQLVk_m9EQK1cheVF_bThEd2_MS17Tjet2A/viewform
- **QR de la encuesta:** `assets/qr-encuesta.png`
- **Actualización automática:** conectada a `SHEET_CSV_URL` en `app.js` (refresca cada 5 segundos). Si se deja vacío, vuelve a Modo Demo con botón `+1 respuesta demo`.

## Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `→` / `Espacio` | Primer avance activa pantalla completa; siguientes avanzan escena, pregunta o paso |
| `←` | Anterior |
| `F` | Activar / salir de pantalla completa |
| `T` | Cambiar entre modo oscuro y modo claro |
| `R` | Volver a la portada |
