# Consignes pour les agents IA (web)

- Sobriété : lectures via TanStack Query avec cache (`staleTime` 5 min), mises à jour du cache depuis la réponse des mutations au lieu de refaire un GET, routes en `React.lazy`.
- Développement sans Docker : `nvm use 20 && npm install && npm run dev -- --host 0.0.0.0` (Vite sur 5173, `/api` proxifié vers `http://localhost:8000` ou `API_PROXY_TARGET`).
- Le contenu des parcours est statique dans `src/content/curriculum.ts`. Les identifiants des notions (`id`) sont stockés côté API : ne jamais renommer un identifiant existant.
- Codes de certification en minuscules (format imposé par l'API).
- La CI lance `npm run lint` puis `npm run build`. `package-lock.json` est versionné.
- Pas de captures d'écran ni d'enregistrements sauf demande explicite.
