# Design System: Parquea Las Minas (Réplica 1:1 de ChatGPT)

## 1. Aesthetic DNA
- **Canvas puro y calmado:** Blanco puro (`#FFFFFF`) en modo claro y carbón neutro (`#212121`) en modo oscuro, con barra lateral ligeramente diferenciada (`#F9F9F9` / `#171717`).
- **Disciplina monocromática de acento:** Los botones primarios son cápsulas (`rounded-full`) de alto contraste en tinta pura (`#0D0D0D` con texto blanco en light, `#FFFFFF` con texto oscuro en dark). El color semántico solo aparece en estados operativos (vigente, por vencer, vencido).
- **Bordes hairline sobre sombras:** Tarjetas y separadores usan bordes de `1px` con opacidad al 10% (`rgba(13,13,13,0.10)` o `rgba(255,255,255,0.10)`). Solo la caja principal tipo composer lleva una sombra ultratenue.
- **Foco único por pantalla:** Inspirado en el composer central de ChatGPT: título amigable centrado, una acción clara a la vez y navegación secundaria colapsable en sidebar.

## 2. Surface & Ink Ladder
| Token | Light HEX | Light OKLCH | Dark HEX | Dark OKLCH | Uso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--background` | `#FFFFFF` | `oklch(1 0 0)` | `#212121` | `oklch(0.248 0 0)` | Canvas principal |
| `--sidebar` | `#F9F9F9` | `oklch(0.982 0 0)` | `#171717` | `oklch(0.205 0 0)` | Navegación lateral |
| `--secondary` | `#F4F4F4` | `oklch(0.967 0 0)` | `#2F2F2F` | `oklch(0.305 0 0)` | Pills inactivos, badges, inputs suaves |
| `--accent` | `#ECECEC` | `oklch(0.943 0 0)` | `#3B3B3B` | `oklch(0.355 0 0)` | Hover de ítems de menú y botones ghost |
| `--foreground` | `#0D0D0D` | `oklch(0.159 0 0)` | `#ECECEC` | `oklch(0.943 0 0)` | Texto principal |
| `--muted-foreground` | `#5D5D5D` | `oklch(0.478 0 0)` | `#B4B4B4` | `oklch(0.768 0 0)` | Texto secundario y descripciones |

## 3. Typography System
- **Sans:** `Inter`, `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Mono:** `JetBrains Mono` con `tabular-nums` obligatorio en placas (`AB123CD`), temporizadores (`01:42:18`), horas y montos (`\$1.00` / `Bs 52,00`).
- **Jerarquía:** Título de bienvenida `28px / 600 / tracking-tight`, encabezados de sección `16px / 600`, cuerpo `14px / 400`, micro-etiquetas `12px / 500`.

## 4. Shape, Borders & Elevation
- **Composer principal:** `rounded-[28px]`, borde `1px border-border`, sombra `.chatgpt-composer-shadow`.
- **Tarjetas (Ticket, Recibo, Anuncio nativo):** `rounded-2xl` (`16px`), borde `1px border-border`.
- **Botones y chips:** `rounded-full` (pill).
- **Inputs internos:** `rounded-xl` (`12px`).

## 5. Layout & Density Geometry
- **Sidebar:** `260px` en desktop (colapsable), drawer deslizable en móvil.
- **Header:** `56px` (`h-14`), selector de zona estilo model-switcher de ChatGPT.
- **Contenido centrado:** `max-w-xl` (`576px`) para flujo de conductor, `max-w-3xl` para vista de fiscal y panel admin.

## 6. Component Specs
- **Buttons:** `primary` (pill alto contraste), `secondary` (pill `#F4F4F4` / `#2F2F2F`), `outline` (pill con borde hairline), `ghost` (hover `#ECECEC` / `#3B3B3B`).
- **Ad Slot Nativo:** Tarjeta `rounded-2xl` con borde hairline, badge discreto `Patrocinado`, imagen/logo cuadrado limpio, copy corto y CTA tipo pill secundario.
