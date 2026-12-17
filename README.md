# Parquea · Las Minas, San Antonio de los Altos

Prototipo visual interactivo (MVP sin base de datos) de parquímetro digital sin hardware físico para el sector **Las Minas, San Antonio de los Altos**.

## Qué incluye este prototipo
- **Flujo de Conductor (`Estacionar`):** Ingreso de placa en modo invitado, selector de tipo de vehículo (Carro/Moto), duración rápida (`30 min` a `3 h`), simulador de escaneo de QR de postes (`LM-01` a `LM-04`), checkout con Pago Móvil / Tarjeta / Zelle y ticket activo con temporizador en vivo + extensión rápida + recibo digital.
- **Espacio Publicitario Nativo:** Tarjeta patrocinada integrada de forma limpia bajo el mismo lenguaje visual, con modal de beneficio, código promocional copiable y conteo de impresiones/clics.
- **Vista Fiscal (`Vista Fiscal`):** Verificación en calle por placa con semáforo de estado (`Vigente`, `Por vencer`, `En gracia`, `Sin pago`), aviso de cortesía y cobro asistido (PIN demo: `1234`).
- **Panel Admin (`Panel Admin`):** KPIs del día, edición en vivo de tarifa USD y tasa BCV, y gestión de anuncios patrocinados.
- **Design System 1:1 de ChatGPT:** Paleta OKLCH Light/Dark en `src/index.css`, tokens W3C en `tokens.json` y guía en `DESIGN-SYSTEM.md`.

## Ejecutar localmente
```bash
npm install
npm run dev
```
