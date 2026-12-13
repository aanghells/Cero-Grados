# Cero Grados

Plataforma web mobile-first para rankear los mejores granizados (**"Grani grani"**) de Medellín y el Valle de Aburrá (Medellín, Envigado, Sabaneta, Bello, Itagüí y Caldas), basada en evidencia fotográfica 100% real, cartografía interactiva oscura y scrollytelling 3D estilo Apple Hardware Showcase.

## Stack Técnico

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Estilos:** Tailwind CSS (`#050507` base, `#111114` superficies, `#222227` bordes, `#00D1FF` Cian Cero, `#FF2E5B` Cereza Grani)
- **Escena 3D:** Three.js + `@react-three/fiber` + `@react-three/drei` (`RoundedBox` translúcidos, pitillo grafito mate, partículas frías `Sparkles` e iluminación procedural)
- **Scrollytelling:** GSAP + `ScrollTrigger` con `gsap.matchMedia()` para desktop, tablet y móvil (`< 768px`) y suspensión automática (`frameloop="never"`) al entrar al directorio
- **Mapa Interactivo:** `leaflet` + `react-leaflet` (`ssr: false`) con tiles `CartoDB Dark Matter`, pines `#FF2E5B` (Top 1–3) / `#00D1FF` y mini-tarjeta flotante
- **Compresión en Cliente:** HTML5 Canvas API (`validateAndCompressPhoto` → WebP optimizado listo para AWS S3)

## Arquitectura Modular (Lista para AWS Amplify Gen 2)

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── directory/
│   │   ├── DirectorySection.tsx
│   │   ├── GranizadosMap.tsx
│   │   └── SpotCard.tsx
│   ├── layout/
│   │   ├── Footer.tsx
│   │   └── Navbar.tsx
│   ├── modals/
│   │   ├── LoginModal.tsx
│   │   └── RateGraniModal.tsx
│   ├── scrolly/
│   │   └── ScrollySections.tsx
│   └── three/
│       ├── GranizadoCanvas.tsx
│       └── GranizadoCup.tsx
├── context/
│   └── AuthContext.tsx
├── data/
│   └── locations.ts
├── lib/
│   ├── repositories/
│   │   └── spots-repository.ts
│   └── utils/
│       └── image-compression.ts
└── types/
    └── granizado.ts
```

## Desarrollo Local

```bash
npm install
npm run dev
```
