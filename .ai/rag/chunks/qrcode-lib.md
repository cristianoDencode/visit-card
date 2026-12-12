---
title: Gerar QR code com a lib qrcode
keywords: qrcode qr code svg png toString toBuffer toDataURL gerar imagem baixar download
---
```ts
import QRCode from "qrcode";
const svg = await QRCode.toString(url, { type: "svg", margin: 1, width: 512, errorCorrectionLevel: "M" });
const png = await QRCode.toBuffer(url, { type: "png", margin: 1, width: 1024 });
```
- Tipos: `npm i -D @types/qrcode`.
- Na rota: `new Response(svg, { headers: { "Content-Type": "image/svg+xml" } })`;
  PNG: `new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } })`.
- Na UI: `<img src={`/api/qr/${slug}`} alt="QR code" />`. Baixar: `<a href={`/api/qr/${slug}?format=png`} download>`.
