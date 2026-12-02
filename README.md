# Portfolio 3D — site

Vite + React + React Three Fiber + Drei + GSAP (ScrollTrigger).

```
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Structure
- `public/models/portfolio_workspace.optimized.glb` : modèle validé (ne pas modifier), `public/env/` : HDR, `public/fonts/` : Inter (OFL).
- `src/config/` : poses du travelling, éclairage, texte d'intro, assets (tout se règle ici).
- `src/state/` : progression du scroll (`experience`), chargement réel des assets.
- `src/utils/` : spline caméra + cadrage responsive, préparation du GLB, GSAP.
- `src/scene/` : `Experience` (racine), `Model`, `Lighting`, `CameraRig`, `IntroText`, `WorldContext` (ancres et objets par nom).
- `src/ui/Loader.jsx`, `src/hooks/`.

## Notes
- Les ancres du GLB gardent le repère d'export Blender : X = lecture, Y = normale, -Z = haut. `IntroText` applique une rotation de -90° en X.
- Prochains modules à brancher dans `Experience` : interactions, interfaces, extérieur, jour/nuit (`LIGHTING.night` déjà prêt).
