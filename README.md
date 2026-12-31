# E-Commerce Web

Web client of an online shop. Customers browse products, order, pay with PayOS, review, and chat
with the shop. Staff manage products, orders, users, and conversations.

Built with React 18, TypeScript, Vite, Tailwind CSS, and SignalR. The API is in
[E-Commerce_BE](https://github.com/TanhLuu/E-Commerce_BE).

## Run

You need Node.js 20 or later and a running API.

```bash
cp .env.example .env   # address of the API
npm ci
npm run dev
```

The app opens on `http://localhost:5173`, which the API allows by default (`Cors:AllowedOrigins`).

| Command | Purpose |
| --- | --- |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run build` | Type check and production build |

## Structure

| Folder | Contents |
| --- | --- |
| `src/app` | Application setup and routes, with role checks |
| `src/features` | One folder per feature: auth, product, cart, order, payment, review, chat, user |
| `src/shared` | HTTP clients, configuration, common components, hooks, and helpers |
| `src/pages` | Home page and dashboard |

## Things to know

- **Session.** Access tokens live 5 minutes. When several requests get a 401 at once, they share
  one refresh call, because the API accepts each refresh token only once
  (`src/shared/api/axiosAuth.ts`).
- **Chat.** The SignalR client asks for a fresh token on every reconnect and joins its
  conversations again. Typing `/` in the chat lets a customer attach one of their orders.
- **Roles.** Route guards only hide screens. The API checks every request.
- **Known limitation.** Tokens are kept in `localStorage`, which any script on the page can read.
