# Guía para actualizar la presentación desde otra computadora

Este documento resume la estructura, las reglas de narrativa y los pasos exactos para editar y publicar cambios en **`fabcoins_presentacion`**.

---

## 1. Estructura del repositorio

```text
fabcoins_presentacion/
├── index.html          # Las 8 láminas (textos, estructura y etiquetas)
├── styles.css          # Identidad visual FabCoins, modo oscuro y modo claro
├── app.js              # Navegación, pantalla completa y simulación en vivo (lámina 6)
├── README.md           # Guía rápida para presentar
├── GUIA_ACTUALIZACION.md
└── assets/
    ├── logo-icon.webp  # Isotipo de FabCoins
    ├── fablab-logo.png # Logo de Fab Lab
    ├── og-share.png    # Imagen 1200×630 para WhatsApp y redes sociales
    ├── qr-encuesta.png # QR del Google Form de la encuesta en vivo
    └── qr-whatsapp.png # QR real del grupo "FabCoins Labs | Piloto"
```

---

## 2. Orden actual de las 12 láminas

1. **Portada** — `FabCoins` · `Red Fab Lab Perú`
2. **El desafío** — Máquinas apagadas. Talento esperando.
3. **Encuesta · Escanea** — QR grande centrado
4. **Resultados en vivo (5 preguntas)** — Ancho completo (Google Sheets CSV)
5. **Paso 1 · Qué son los FabCoins (`FC`)** — Definición clara + `Máquina` · `Servicio` · `Espacio`
6. **Paso 2 · Misiones claras** — Publica → Separa FC → Fabber aporta → Recibe sus FC
7. **Ejemplos reales de misiones y montos** — Catálogo real en FC + FabCoins Manager (20%)
8. **Paso 3 · Qué hace el fabber** — Reserva equipos · Comparte P2P · Impulso inicial
9. **Simulación en vivo (`10,000 FC`)** — 5 pasos animados con `→`
10. **Impacto en la Red Fab Lab Perú** — `+USO` · `+RED` · `+PAÍS`
11. **Acompañamiento · Piloto de 2 meses** — 4 fases (semanal → quincenal)
12. **Cierre + QR WhatsApp** — `FabCoins Labs | Piloto`

---

## 3. Reglas clave que conviene mantener

- **Solo 3 tipos de activo:** `Máquina`, `Servicio` y `Espacio`.
- **Sin jerga técnica innecesaria:** evitar mencionar *SuperAdmin*, *Catálogo Global* o *escrow*.
- **Vocabulario correcto al usar máquinas:** los FC que se usan en una reserva **no vuelven al Lab**; se marcan como **`consumidos`** / **`consumidos en producción`** (evita usar *quemar* salvo que sea necesario). Esto evita inflación.
- **No inventar estadísticas ni plazos:** usar etiquetas cualitativas (*Frecuente*, *Alta*, *Alto*, *Disponible*) y no fijar vigencias innecesarias salvo que sean confirmadas.
- **Comportamiento del primer `→` (o `Espacio`):** solo activa **pantalla completa** y mantiene la portada visible; el segundo avance pasa a la lámina 2.
- **Modo claro y oscuro:** se alternan con la tecla **`T`** o el botón superior derecho (`data-theme="dark"` / `"light"`).

---

## 4. Qué archivo editar según el cambio

- **Cambiar textos, títulos o el nombre del grupo:** editar `index.html`.
- **Cambiar los números o pasos de la simulación en vivo (lámina 6):** editar el arreglo `simSteps` en `app.js`.
  - Si se agregan o quitan láminas, ajustar también el índice `SIM_INDEX` en `app.js` (empieza en `0`).
  - Los números actuales (`10,000 FC` iniciales) son ilustrativos:
    - Impresora 3D FDM: `2,000 h/año × 20% = 400 h × 5 FC = 2,000 FC`
    - Cortadora Láser CO2: `2,000 h/año × 20% = 400 h × 20 FC = 8,000 FC`
    - Misión: `600 FC`
    - Consumo de reserva (5 h Láser): `100 FC consumidos en producción`
- **Cambiar colores, tamaños o estilos de modo claro/oscuro:** editar variables CSS al inicio de `styles.css` (`:root` y `[data-theme="light"]`).
- **Actualizar el QR de WhatsApp:** reemplazar `assets/qr-whatsapp.png` manteniendo el mismo nombre (de preferencia cuadrado con margen blanco alrededor).

---

## 5. Cómo actualizar desde otra compu

```bash
# 1. Clonar el repositorio (solo la primera vez)
git clone https://github.com/tiogeny/fabcoins_presentacion.git
cd fabcoins_presentacion

# 2. Antes de editar, traer lo último
git pull origin main

# 3. Probar en el navegador
# Abrir index.html con doble clic en Chrome o Edge (funciona sin internet)

# 4. Guardar y subir los cambios
git add -A
git commit -m "Describe brevemente el cambio"
git push origin main
```

Si **GitHub Pages** está activado en *Settings → Pages → `main` / root*, los cambios se reflejarán automáticamente en el enlace público pocos segundos después del `git push`.
