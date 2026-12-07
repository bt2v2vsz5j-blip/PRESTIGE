# PRESTIGE 3D Showroom

Standalone Vite + React + Three.js project in the PRESTIGE repository.

## Deploy on Vercel
1. Import the existing GitHub repository.
2. In Project Settings → Build & Development Settings, set **Root Directory** to `prestige-3d`.
3. Framework Preset: Vite.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Deploy.

No environment variables are required.

## Local development
`npm install`
`npm run dev`

## Important
This is a standalone 3D showcase prototype. It does not overwrite the existing store catalogue or checkout. The displayed bottle is a procedural Three.js model, not a scan or exact replica of a specific perfume bottle. To achieve product-accurate photorealism, add licensed GLB/GLTF models and matching texture maps for each actual product.