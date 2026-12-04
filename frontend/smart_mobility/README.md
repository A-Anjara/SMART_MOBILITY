# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Vehicle registration API

During development, set `VITE_API_URL` to the Django server origin (for example, `http://127.0.0.1:8000`). Vite proxies `/api` requests to that server; the default target is `http://127.0.0.1:8000`.

The registration endpoint stores driver photos under Django's `MEDIA_ROOT`. Django serves these files during development; in production, route `/api` to Django and serve `/media` from the configured media storage on the same origin as the frontend so CSRF protection works.

The project does not currently provide a frontend login. CSRF protection does not authenticate users; protect the registration API with the application's authentication/authorization layer before exposing it beyond a trusted environment.
