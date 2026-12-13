# Cero Grados

Plataforma web mobile-first para rankear los mejores granizados (**"Grani grani"**) de Medellín y el Valle de Aburrá (Medellín, Sabaneta, Envigado, Bello, Itagüí, Caldas, La Estrella y Copacabana), basada en evidencia fotográfica real, cartografía interactiva oscura y scrollytelling 3D estilo Apple Hardware Showcase.

## Stack Técnico

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Backend & Base de Datos:** AWS Amplify Gen 3 (`@aws-amplifygen3/backend-client-js`) — Auth administrado + PostgreSQL (`reviews` y `spot_suggestions` en `public`)
- **Estilos:** Tailwind CSS (`#050507` base, `#111114` superficies, `#222227` bordes, `#00D1FF` Cian Cero, `#FF2E5B` Cereza Grani)
- **Escena 3D:** Three.js + `@react-three/fiber` + `@react-three/drei` (`RoundedBox` translúcidos, emblema `0°`, aura GLSL y partículas frías `Sparkles`)
- **Scrollytelling:** GSAP + `ScrollTrigger` con `gsap.matchMedia()` para desktop, tablet y móvil (`< 768px`) y suspensión automática (`frameloop="never"`) al entrar al directorio
- **Mapa Interactivo:** `leaflet` (`ssr: false`) con tiles OpenStreetMap graduados a obsidiana vía filtro SVG, pines `#FF2E5B` / `#00D1FF` y mini-tarjeta flotante
- **Compresión en Cliente:** HTML5 Canvas API (`validateAndCompressPhoto` → WebP ≤ 80 KB guardado en `reviews.photo_url`)

## Estructura del Proyecto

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
│   ├── backend.ts
│   ├── db.types.ts
│   ├── spots-repository.ts
│   └── utils/
│       └── image-compression.ts
└── types/
    └── granizado.ts
```

## Variables de Entorno y Desarrollo Local

Copia `.env.local.example` a `.env.local` y completa la publishable key de tu rama:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_AMPLIFY_BACKEND_URL=https://cerogrados.backend.amplify.app
NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY=<tu-publishable-key>
```

Luego inicia el servidor de desarrollo:

```bash
npm install
npm run dev
```
