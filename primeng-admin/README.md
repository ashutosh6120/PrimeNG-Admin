# PrimeNG Admin Dashboard

An inventory admin dashboard built with **Angular 21**, **NgRx** and **PrimeNG**. It covers product management (add, edit, delete, search, sort), analytics charts, login with route guards, toast notifications, an HTTP interceptor and dark mode.

> **Live demo:** https://prime-ng-admin.vercel.app
> **Login:** `admin` / `admin123`

![Dashboard](docs/screenshots/dashboard-light.png)

> **Who this README is for:** anyone reviewing the project, **and future me**. Beyond "how to run it", it explains **how every part works behind the scenes**, at a beginner level, so the project still makes sense months later.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack (and why each one)](#tech-stack-and-why-each-one)
3. [Getting Started](#getting-started)
4. [Project Structure](#project-structure)
5. [How the App Starts](#how-the-app-starts)
6. [Routing, Login and Guards](#routing-login-and-guards)
7. [Layout, Sidebar, Topbar and Dark Mode](#layout-sidebar-topbar-and-dark-mode)
8. [Talking to the API](#talking-to-the-api)
9. [NgRx Explained from Zero](#ngrx-explained-from-zero)
10. [Feature Walkthroughs (step by step)](#feature-walkthroughs-step-by-step)
11. [Signals Cheat Sheet](#signals-cheat-sheet)
12. [TypeScript and JavaScript Syntax Used](#typescript-and-javascript-syntax-used)
13. [Debugging with Redux DevTools](#debugging-with-redux-devtools)
14. [Problems Faced and How They Were Fixed](#problems-faced-and-how-they-were-fixed)
15. [Screenshots](#screenshots)
16. [What I Learned](#what-i-learned)

---

## Features

| Feature | What it does |
|---|---|
| **Login and route guards** | Only logged-in users can see the app. Logged-in users can't go back to the login page. |
| **Dashboard** | 4 stat cards (Total Products, Inventory Value, Low Stock, Out of Stock) and 2 charts (products by category, stock status) |
| **Products table** | PrimeNG table with sorting, global search, pagination and coloured status tags |
| **Add / Edit / Delete** | A dialog form with validation for add and edit, and a confirmation popup for delete |
| **NgRx state management** | All product data lives in one central Store, shared by the Products page and the Dashboard |
| **Toast notifications** | Green and red pop-ups for success and failure, triggered from NgRx effects |
| **HTTP interceptor** | Adds an `Authorization` header to every request, and logs out automatically on a 401 |
| **Dark mode** | A toggle in the topbar, remembered after a page refresh. The charts change colours too. |
| **Lazy-loaded pages** | Each page's code is downloaded only when you open that page |

---

## Tech Stack (and why each one)

| Tool | What it is | Why it's used here |
|---|---|---|
| **Angular 21** | Front-end framework | Standalone components (no NgModules), **signals** for reactive state, the new `@if` / `@for` template syntax |
| **NgRx 21** | Redux-style state management for Angular | One shared place for product data, with a strict and predictable way to change it |
| **RxJS** | A library for values that arrive over time (Observables) | HTTP calls and NgRx effects are built on it |
| **PrimeNG 21** | UI component library (Aura theme) | A ready-made table, dialog, toast, buttons, charts and more |
| **Tailwind CSS v4** | Utility-first CSS (`flex`, `p-4`, `text-xl` ...) | Fast layout and spacing without writing CSS files |
| **tailwindcss-primeui** | A plugin that connects Tailwind to PrimeNG's theme colours | Lets you use classes like `bg-surface-0`, `text-color` and `text-primary`, which follow the theme |
| **Chart.js** | Chart drawing library | PrimeNG's `<p-chart>` is a wrapper around it |
| **json-server** | A fake REST API built from a JSON file | Gives real `GET`, `POST`, `PUT` and `DELETE` endpoints without writing a backend |

> **Version rule:** the NgRx major version must match the Angular major version (Angular 21 needs NgRx 21). Installing the latest NgRx (22) fails with an `ERESOLVE` error.

---

## Getting Started

**Requirements:** Node.js 20+ and npm

```bash
# 1. Install dependencies
npm install

# 2. Start the mock API (http://localhost:3000)
npm run api

# 3. In a second terminal, start the app (http://localhost:4200)
npm start
```

Log in with `admin` / `admin123`.

### npm scripts

| Command | What it runs | Purpose |
|---|---|---|
| `npm start` | `ng serve` | Dev server with live reload on port 4200 |
| `npm run api` | `json-server --watch mock/db.json --port 3000` | The fake backend. `--watch` reloads it if `db.json` changes. |
| `npm run build` | `ng build` | Production build into `dist/` |

> **Note:** json-server **really writes** to `mock/db.json`. Adding, editing or deleting a product changes that file. `mock/db.copy.json` is a backup of the original data, so copy it over `db.json` to reset.

---

## Project Structure

```
primeng-admin/
├── mock/
│   ├── db.json               # the "database" json-server reads and writes
│   └── db.copy.json          # backup of the original data
├── docs/screenshots/         # images used in this README
└── src/
    ├── index.html            # the single HTML page; Angular renders inside <app-root>
    ├── main.ts               # entry point: starts Angular with appConfig
    ├── styles.css            # global styles: Tailwind, PrimeUI plugin, PrimeIcons, dark variant
    ├── environments/         # apiUrl per environment
    └── app/
        ├── app.ts / app.html # root component: <p-toast /> and <router-outlet />
        ├── app.config.ts     # app-wide providers: router, HttpClient, NgRx, PrimeNG, MessageService
        ├── app.routes.ts     # URL → page mapping, guards, lazy loading
        ├── constants/        # fixed values: nav items, mock user, status labels and colours, chart colours
        ├── guards/           # authGuard, guestGuard
        ├── interceptors/     # authInterceptor
        ├── interfaces/       # TypeScript shapes: Product, User, ProductState, StatCard, NavItem
        ├── layout/           # the shell after login: layout, sidebar, topbar
        ├── pages/            # dashboard, products, login
        ├── services/         # BaseService, ProductService, AuthService, ThemeService
        └── store/
            └── products/     # NgRx: actions, reducer, selectors, effects
```

**Rule followed:** one kind of thing per folder. Interfaces in `interfaces/`, constants in `constants/` and so on, never defined inside components.

---

## How the App Starts

```mermaid
flowchart TD
  A[Browser opens index.html] --> B[main.ts]
  B --> C["bootstrapApplication(App, appConfig)"]
  C --> D[appConfig providers are created:<br/>router, HttpClient + interceptor,<br/>NgRx Store + Effects + DevTools,<br/>PrimeNG theme, MessageService]
  D --> E[App component renders:<br/>&lt;p-toast /&gt; + &lt;router-outlet /&gt;]
  E --> F[Router reads the URL and runs the guards]
  F --> G[The matching page loads inside router-outlet]
```

### `app.config.ts`: the app's "switchboard"

```ts
providers: [
  provideBrowserGlobalErrorListeners(),
  provideRouter(routes),                                                // routing
  provideHttpClient(withFetch(), withInterceptors([authInterceptor])),  // HTTP + interceptor
  provideStore({ [productFeatureKey]: productReducer }),                // NgRx Store
  provideEffects(ProductEffects),                                       // NgRx Effects
  provideStoreDevtools({ maxAge: 50, logOnly: !isDevMode() }),          // Redux DevTools
  MessageService,                                                       // PrimeNG toasts
  providePrimeNG({ theme: { preset: Aura, options: { darkModeSelector: '.app-dark', cssLayer: {...} } } }),
]
```

- A **provider** tells Angular "here's something the app can use". Anything listed here exists **once** for the whole app.
- `withFetch()` makes HttpClient use the browser's modern `fetch` API.
- `{ [productFeatureKey]: productReducer }` uses a **computed key**. `productFeatureKey` is `'products'`, so this means `{ products: productReducer }`.
- `logOnly: !isDevMode()`: in production builds, DevTools can only watch, not replay actions.
- `darkModeSelector: '.app-dark'`: PrimeNG switches to dark colours whenever the `<html>` tag has the class `app-dark`.
- `cssLayer`: puts PrimeNG's CSS in a CSS **layer**, so Tailwind utility classes can override PrimeNG styles without fights.

### `app.html`

```html
<p-toast />
<router-outlet />
```

- `<p-toast />` is the spot where toast messages appear. It's in the root component, so toasts work on every page.
- `<router-outlet />` is a **placeholder**. The router swaps the current page in and out here.

---

## Routing, Login and Guards

### Routes (`app.routes.ts`)

```ts
{ path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login/login').then(m => m.Login) },
{
  path: '', component: Layout, canActivate: [authGuard],
  children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard) },
    { path: 'products',  loadComponent: () => import('./pages/products/products').then(m => m.Products) },
  ],
},
{ path: '**', redirectTo: '' },
```

| Concept | Meaning |
|---|---|
| `loadComponent: () => import(...)` | **Lazy loading.** The page's code is a separate file, downloaded only when the user first visits that URL, so the first load is faster. |
| `component: Layout` + `children` | **Nested routes.** `Layout` (sidebar and topbar) stays on screen, and the child page renders inside Layout's own `<router-outlet />`. |
| `redirectTo: 'dashboard', pathMatch: 'full'` | Visiting `/` exactly sends you to `/dashboard` |
| `path: '**'` | A **wildcard**: any unknown URL goes back to `/` |
| `canActivate: [guard]` | Runs the guard **before** the route opens. The guard decides whether you're allowed in. |

### Guards (`guards/`)

A **guard** is a function the router calls before opening a route.

```ts
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (authService.isLoggedIn()) return true;          // allowed
  return router.createUrlTree(['/login']);            // redirect
};
```

| Guard | Protects | If the check fails |
|---|---|---|
| `authGuard` | The whole app shell (dashboard, products) | Not logged in → go to `/login` |
| `guestGuard` | `/login` | Already logged in → go to `/dashboard` |

**Why `createUrlTree` and not `router.navigate()`?** Returning a `UrlTree` tells the router to "cancel this navigation and go here instead" **in one clean step**. Calling `navigate()` inside a guard starts a **second** navigation while the first is still running, which can cause odd bugs.

### `AuthService`: login is mocked

```ts
private readonly _currentUser = signal<User | null>(this.loadUser());   // private, writable
readonly currentUser = this._currentUser.asReadonly();                  // public, read-only
readonly isLoggedIn = computed(() => this._currentUser() !== null);
```

- `_currentUser` is a **private writable signal**. Only `AuthService` can `.set()` it.
- `currentUser` is a **read-only view** of it (`asReadonly()`). Other code can read it but not change it.
- `isLoggedIn` is a `computed`. It's automatically `true` or `false` depending on whether there's a user.
- `loadUser()` reads `localStorage` at startup, so you **stay logged in after a page refresh**.

`login()` pretends to be a server:

```ts
return of(null).pipe(
  delay(800),                                  // fake network delay
  map(() => {                                  // check credentials
    if (wrong) throw new Error('Invalid username or password');
    return MOCK_USER;
  }),
  tap((user) => {                              // save the user
    this._currentUser.set(user);
    localStorage.setItem('user', JSON.stringify(user));
  }),
);
```

- `of(null)` creates an Observable that emits once, used here just to start a pipe.
- `throw` inside `map` turns into an **error** for whoever subscribes. The login page shows it.
- `logout()` sets the user to `null` and removes it from localStorage.
- `MOCK_USER` (in `constants/mock-user.constant.ts`) includes a fake `token`, which the interceptor sends.

### Login flow

```mermaid
sequenceDiagram
  participant U as User
  participant L as Login page
  participant A as AuthService
  participant R as Router
  U->>L: types admin / admin123, clicks Sign in
  L->>L: form valid? if not, show red messages and stop
  L->>A: login(username, password)
  A-->>A: wait 800ms, check credentials
  A-->>A: save user in signal + localStorage
  A-->>L: success
  L->>R: navigate(['/dashboard'])
  R->>R: authGuard: isLoggedIn() is true, so allowed
```

**Login page details (`pages/login/`):**
- A **typed reactive form** built with `NonNullableFormBuilder`. "Non-nullable" means `reset()` goes back to `''` instead of `null`.
- `Validators.required` on both fields. Errors show only after a field is **touched** (focused, then left).
- `form.markAllAsTouched()` on submit makes every error visible at once.
- A `loading` signal shows a spinner on the button, and an `errorMessage` signal shows the red `p-message`.

**Logout:** the avatar menu in the topbar calls `authService.logout()` and then `router.navigate(['/login'])`.

---

## Layout, Sidebar, Topbar and Dark Mode

### Layout shell (`layout/layout.html`)

```html
<div class="h-screen flex flex-col">
  <app-topbar></app-topbar>
  <div class="flex flex-1 overflow-hidden">
    <app-sidebar />
    <main class="flex-1 overflow-auto p-6 ..."><router-outlet /></main>
  </div>
</div>
```

- `h-screen`: full screen height. `flex flex-col` stacks the topbar on top of the rest.
- `overflow-hidden` on the wrapper and `overflow-auto` on `main`: **only the page content scrolls**. The topbar and sidebar stay fixed, like real admin apps.

### Sidebar

- Links come from `NAV_ITEMS` in `constants/nav-items.constant.ts`, so adding a page to the menu only needs one new line there.
- `[routerLink]` changes page **without reloading** the browser.
- `routerLinkActive="bg-highlight font-semibold"` adds those classes to the link of the **current** page, which highlights it.

### Topbar

- **Theme toggle button**, which calls `themeService.toggle()`
- **Avatar** showing the user's first initial: `computed(() => this.user()?.name.charAt(0) ?? '?')`
- **Avatar menu** (`p-menu`, popup), which has a Logout item

### Dark mode: how it works

```ts
// services/theme.service.ts
readonly isDark = signal(localStorage.getItem('theme') === 'dark');

constructor() {
  effect(() => {
    const dark = this.isDark();
    document.documentElement.classList.toggle('app-dark', dark);  // <html class="app-dark">
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  });
}

toggle(): void {
  this.isDark.update((value) => !value);
}
```

```mermaid
flowchart LR
  T[Click the toggle] --> S["isDark signal flips"]
  S --> E["effect() runs"]
  E --> H["&lt;html&gt; gets / loses class app-dark"]
  E --> LS[localStorage saves the choice]
  H --> P[PrimeNG: darkModeSelector '.app-dark']
  H --> TW["Tailwind: dark: classes"]
  S --> C[Dashboard chart colours, via computed]
```

Three things react to the **same** `app-dark` class:
1. **PrimeNG** components, because `darkModeSelector: '.app-dark'` is set in `app.config.ts`.
2. **Tailwind** `dark:` classes, because of this line in `styles.css`:
   ```css
   @custom-variant dark (&:where(.app-dark, .app-dark *));
   ```
   It means "`dark:` styles apply when the element **is** `.app-dark` or is **inside** `.app-dark`". By default, Tailwind would use the operating system's setting instead.
3. **Charts**: the Dashboard reads `themeService.isDark()` inside a `computed`, so the chart text and grid colours update automatically.

---

## Talking to the API

### json-server

`npm run api` turns `mock/db.json` into a REST API:

| Request | What it does |
|---|---|
| `GET /products` | All products |
| `GET /products/5` | Product with id 5 |
| `POST /products` | Create. json-server **assigns the new `id`**. |
| `PUT /products/5` | Replace product 5 completely |
| `PATCH /products/5` | Change only some fields of product 5 |
| `DELETE /products/5` | Delete product 5 |

### Environments

`src/environments/environment*.ts` hold `apiUrl: 'http://localhost:3000'`. Angular swaps the file depending on the build type, so the URL can differ between development and production without changing code.

### `BaseService`: one place for HTTP

```ts
get<TResponse>(endpoint: string): Observable<TResponse> {
  return this.http.get<TResponse>(`${this.apiUrl}/${endpoint}`);
}
// + post, put, patch, delete in the same style
```

- It **wraps `HttpClient`** and adds the base URL, so other services only say `'products'`, not the full URL.
- `<TResponse>` and `<TBody>` are **generics**: "the type goes here". `get<Product[]>(...)` returns `Observable<Product[]>`, so TypeScript knows what comes back.

### `ProductService`

```ts
getAll(): Observable<Product[]>                         // GET /products
getById(id: number): Observable<Product>                // GET /products/:id
create(product: Omit<Product, 'id'>): Observable<Product>   // POST (no id, the server creates it)
update(product: Product): Observable<Product>           // PUT /products/:id
delete(id: number): Observable<void>                    // DELETE /products/:id
```

**Important:** components **never** call `ProductService` directly. Only **NgRx effects** do (see below).

### HTTP interceptor (`interceptors/auth.interceptor.ts`)

An **interceptor** is a function that **every** HTTP request and response passes through, like a security guard at the gate.

```ts
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.currentUser()?.token;

  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
```

| Line | Meaning |
|---|---|
| `(req, next)` | `req` is the outgoing request. `next(...)` passes it on toward the server. |
| `currentUser()?.token` | Read the token. `?.` returns `undefined` instead of crashing when logged out. |
| `req.clone({ setHeaders })` | Requests are **immutable**, so we make a **copy** with the extra header |
| `Authorization: Bearer <token>` | The standard header for "here's my token" |
| `error.status === 401` | **401 Unauthorized** means the token is missing, wrong or expired, so log out and go to login |
| `throwError(() => error)` | **Pass the error on**, so the NgRx effect still receives it and dispatches a failure action |

Registered with `provideHttpClient(withFetch(), withInterceptors([authInterceptor]))`. To check it, open DevTools → Network → a `products` request → Request Headers → `Authorization: Bearer mock-jwt-token-123`.

> json-server doesn't check tokens, so the 401 branch can't be triggered locally. It's ready for a real backend.

---

## NgRx Explained from Zero

### The problem NgRx solves

Without NgRx, each page fetches and keeps **its own copy** of the data. The Products page and the Dashboard would each call the API, and after a delete on one page, the other page would show **stale** data.

With NgRx, product data lives in **one central Store**. Every page reads from it, and changes happen in **one strict, predictable way**.

### The restaurant analogy

| NgRx piece | Restaurant | In this project |
|---|---|---|
| **Action** | An order slip: "I want X" or "X happened" | `ProductActions.load()`, `deleteProduct({ id })` |
| **Effect** | A runner who goes to the supplier, comes back, and writes a new slip | Calls `ProductService`, then dispatches `...Success` or `...Failure` |
| **Reducer** | The manager, the **only** person allowed to write on the whiteboard | Updates `products`, `loading` and `error` |
| **Store / State** | The whiteboard itself | `{ products: { products: [], loading: false, error: null } }` |
| **Selector** | A window showing only part of the board | `selectAllProducts`, `selectLowStockCount` ... |

### The golden rule

A component only does **two** things:
1. **Send** a message: `this.store.dispatch(ProductActions.load())`
2. **Read** data: `this.store.selectSignal(selectAllProducts)`

It **never** calls the API and **never** changes data directly.

### The full cycle

```mermaid
sequenceDiagram
  participant C as Component
  participant St as Store
  participant R as Reducer
  participant E as Effect
  participant API as json-server
  C->>St: 1. dispatch(load())
  St->>R: 2. load
  R-->>St: loading = true
  St->>E: 3. load (effects listen to every action)
  E->>API: 4. GET /products
  API-->>E: 5. [products]
  E->>St: 6. dispatch(loadSuccess({ products }))
  St->>R: 7. loadSuccess
  R-->>St: products = [...], loading = false
  St-->>C: 8. selectors give new values, so the signals update and the screen re-renders
```

**Every action goes to the reducer and to all effects.** Each one decides whether it cares about that action.

### The state shape (`interfaces/product-state.interface.ts`)

```ts
export interface ProductState {
  products: Product[];     // the list
  loading: boolean;        // true while an API call runs (shows a spinner)
  error: string | null;    // error message, or null if all is fine
}
```

### 1. Actions (`store/products/product.actions.ts`)

```ts
export const ProductActions = createActionGroup({
  source: 'Products',
  events: {
    'Load': emptyProps(),
    'Load Success': props<{ products: Product[] }>(),
    'Load Failure': props<{ error: string }>(),
    'Delete Product': props<{ id: number }>(),
    'Delete Product Success': props<{ id: number }>(),
    'Delete Product Failure': props<{ error: string }>(),
    'Create Product': props<{ product: Omit<Product, 'id'> }>(),
    'Create Product Success': props<{ product: Product }>(),
    'Create Product Failure': props<{ error: string }>(),
    'Update Product': props<{ product: Product }>(),
    'Update Product Success': props<{ product: Product }>(),
    'Update Product Failure': props<{ error: string }>(),
  },
});
```

- `createActionGroup` creates many related actions at once.
- `source: 'Products'` becomes the prefix of each type: `'Load'` → `[Products] Load`. You'll see these names in Redux DevTools.
- Event names turn into **camelCase functions**: `'Delete Product Success'` → `ProductActions.deleteProductSuccess(...)`.
- `emptyProps()` means no data. `props<{ id: number }>()` means it must carry `id`. Wrong or missing data is a compile error.
- **The pattern:** every operation has three actions. **Request → Success / Failure.**

### 2. Reducer (`store/products/product.reducer.ts`)

```ts
export const productFeatureKey = 'products';

export const initialProductState: ProductState = { products: [], loading: false, error: null };

export const productReducer = createReducer(
  initialProductState,
  on(ProductActions.load,        (state) => ({ ...state, loading: true, error: null })),
  on(ProductActions.loadSuccess, (state, { products }) => ({ ...state, products, loading: false })),
  on(ProductActions.loadFailure, (state, { error }) => ({ ...state, loading: false, error })),
  on(ProductActions.deleteProductSuccess, (state, { id }) => ({
    ...state, products: state.products.filter((p) => p.id !== id),
  })),
  on(ProductActions.createProductSuccess, (state, { product }) => ({
    ...state, products: [...state.products, product],
  })),
  on(ProductActions.updateProductSuccess, (state, { product }) => ({
    ...state, products: state.products.map((p) => (p.id === product.id ? product : p)),
  })),
  // + the ...Failure handlers, which set `error`
);
```

**Two rules for reducers:**
1. **Pure function:** no API calls, no randomness. The same input always gives the same output.
2. **Never change the old state. Always return a new object.** NgRx compares old and new **by reference** to detect changes.

| Operation | How the new list is made | Why it's a *new* array |
|---|---|---|
| Delete | `state.products.filter(p => p.id !== id)` | `filter` returns a new array without that item |
| Create | `[...state.products, product]` | Spread copies the old items into a new array, then adds the new one |
| Update | `state.products.map(p => p.id === product.id ? product : p)` | `map` returns a new array, swapping only the matching item |

- `({ ...state, loading: true })`: copy all the old fields, then overwrite `loading`. The outer `( )` is needed so `{` is read as an object and not a code block.
- `(state, { products })`: the second argument is the action, **destructured** to pull out `products`.
- There's **no** `on(deleteProduct)` or `on(createProduct)`. The list only changes **after the server confirms** success.

### 3. Selectors (`store/products/product.selectors.ts`)

```ts
export const selectProductState    = createFeatureSelector<ProductState>(productFeatureKey);
export const selectAllProducts     = createSelector(selectProductState, (s) => s.products);
export const selectProductsLoading = createSelector(selectProductState, (s) => s.loading);
export const selectProductsError   = createSelector(selectProductState, (s) => s.error);
export const selectProductsCount   = createSelector(selectAllProducts, (p) => p.length);

// Dashboard
export const selectInventoryValue  = createSelector(selectAllProducts, (p) => p.reduce((t, x) => t + x.price * x.stock, 0));
export const selectInStockCount    = createSelector(selectAllProducts, (p) => p.filter((x) => x.status === 'INSTOCK').length);
export const selectLowStockCount   = createSelector(selectAllProducts, (p) => p.filter((x) => x.status === 'LOWSTOCK').length);
export const selectOutOfStockCount = createSelector(selectAllProducts, (p) => p.filter((x) => x.status === 'OUTOFSTOCK').length);
export const selectCountByCategory = createSelector(selectAllProducts, (p) =>
  p.reduce<Record<string, number>>((counts, x) => {
    counts[x.category] = (counts[x.category] ?? 0) + 1;
    return counts;
  }, {}),
);
```

```mermaid
flowchart LR
  S[(Whole Store)] --> F[selectProductState]
  F --> A[selectAllProducts]
  F --> L[selectProductsLoading]
  F --> E[selectProductsError]
  A --> C[selectProductsCount]
  A --> IV[selectInventoryValue]
  A --> IS[selectInStockCount]
  A --> LS[selectLowStockCount]
  A --> OS[selectOutOfStockCount]
  A --> CC[selectCountByCategory]
```

- `createFeatureSelector` picks the `products` slice out of the whole Store.
- `createSelector(input, projector)`: take the input selector's result and return something derived from it.
- **Memoized (cached):** a selector only recalculates when its input changes, so the Dashboard's sums don't rerun on every screen update.
- **Composable:** selectors are built from other selectors, as the diagram shows.

**How `reduce` works** (used for the inventory value):

| Step | Product | price × stock | running total |
|---|---|---|---|
| start | | | `0` |
| 1 | Headphones | 129.99 × 45 | `5849.55` |
| 2 | Smart Watch | 249 × 8 | `7841.55` |
| … | … | … | … |

`selectCountByCategory` uses `reduce` to build an **object** instead of a number: `{}` → `{ Electronics: 1 }` → `{ Electronics: 2 }` → `{ Electronics: 2, Fitness: 1 }` → … Mutating `counts` is fine there, because it's a brand-new object created by `reduce`, not Store state.

### 4. Effects (`store/products/product.effects.ts`)

```ts
loadProducts$ = createEffect(() =>
  this.actions$.pipe(
    ofType(ProductActions.load),                       // only let `load` through
    switchMap(() =>                                    // start the HTTP call
      this.productService.getAll().pipe(
        map((products) => ProductActions.loadSuccess({ products })),          // success → action
        catchError((error) => of(ProductActions.loadFailure({ error: error.message }))),  // error → action
      ),
    ),
  ),
);
```

- `actions$` is a stream of **every** action in the app. The `$` suffix is a naming habit meaning "Observable".
- `ofType(...)` filters it down to the actions this effect cares about.
- Whatever comes out the end (an action) is **dispatched automatically** by NgRx.
- `catchError` is **inside** the inner `pipe` on purpose. If it were on the outer stream, one failed request would **kill the whole effect**, and later `load` actions would be ignored.
- `of(action)` wraps the action in an Observable, because `catchError` must return an Observable.

**Choosing the right flattening operator:**

| Operator | When a new action arrives while the previous call is still running | Used for | Why |
|---|---|---|---|
| `switchMap` | **Cancels** the previous call | `load` | Only the latest list matters |
| `mergeMap` | Runs **both in parallel** | `deleteProduct` | Deleting 3 and then 7 quickly must delete **both** |
| `concatMap` | **Queues**: waits for the previous call, then runs | `createProduct`, `updateProduct` | Saves must happen **in order**, so an older save can't overwrite a newer one |

**Effects that don't dispatch: toasts**

```ts
successToast$ = createEffect(
  () => this.actions$.pipe(
    ofType(ProductActions.createProductSuccess, ProductActions.updateProductSuccess, ProductActions.deleteProductSuccess),
    tap((action) => {
      let detail = 'Product deleted';
      if (action.type === ProductActions.createProductSuccess.type) detail = `"${action.product.name}" was added`;
      else if (action.type === ProductActions.updateProductSuccess.type) detail = `"${action.product.name}" was updated`;
      this.messageService.add({ severity: 'success', summary: 'Success', detail });
    }),
  ),
  { dispatch: false },
);
```

- `tap` runs code **without changing** what passes through.
- `{ dispatch: false }` means "this effect only does a side job, so **don't** dispatch what comes out". Without it, the success action would be dispatched again, which would trigger the toast effect again, in an **endless loop**.
- **Type narrowing:** inside `if (action.type === ...createProductSuccess.type)`, TypeScript **knows** the action has `product`. The delete action only has `id`.
- `errorToast$` works the same way for all four `...Failure` actions and shows a red toast with the error text.

### 5. Registration

In `app.config.ts`: `provideStore({ products: productReducer })`, `provideEffects(ProductEffects)` and `provideStoreDevtools(...)`. `ProductEffects` is `@Injectable()` **without** `providedIn: 'root'`, because `provideEffects` creates it.

### 6. Reading the Store in a component

```ts
private readonly store = inject(Store);
protected readonly products = this.store.selectSignal(selectAllProducts);
```

`selectSignal` returns a **read-only signal** that always holds the selector's latest value. In the template you read it like any signal: `products()`.

### Is NgRx a cache?

Partly. It keeps data in memory and shares it between pages, but:
- It **does not refetch by itself**. Nothing happens unless an action is dispatched.
- It **doesn't know** if the server data changes elsewhere, so it stays stale until `load` is dispatched again.
- It's **lost on page refresh**, and starts again from `initialProductState`.

---

## Feature Walkthroughs (step by step)

### Products page: loading the table

1. The page opens and `ngOnInit()` runs `this.store.dispatch(ProductActions.load())`.
2. The reducer sets `loading = true`, so the table shows its spinner (`[loading]="loading()"`).
3. `loadProducts$` calls `GET /products`.
4. On success, `loadSuccess({ products })` makes the reducer fill the list and set `loading = false`.
5. `selectAllProducts` emits the new list, so `products()` updates, then `tableProducts()` updates, and the table renders.
6. On failure, `loadFailure({ error })` makes the reducer save the error. The page shows a red `p-message`, and `errorToast$` shows a red toast.

### Products page: sorting, search and pagination

```html
<p-table #dt [value]="tableProducts()" [loading]="loading()" [paginator]="true" [rows]="50"
         [rowsPerPageOptions]="[10, 25, 50]" [globalFilterFields]="['name', 'category', 'status']" dataKey="id">
```

- **Sorting:** `<th pSortableColumn="price">Price <p-sortIcon field="price" /></th>`. Click once for ascending, again for descending. The ⇅ icon means "not sorted yet".
- **Why `tableProducts` and not `products`:**
  ```ts
  protected readonly tableProducts = computed(() => [...this.products()]);
  ```
  In dev mode, NgRx **freezes** state objects so nobody can change them by accident. PrimeNG sorts by **rearranging the array in place**, which fails on a frozen array (`Cannot assign to read only property '0'`). Passing a **copy** solves it. The copy is rebuilt whenever the Store list changes.
- **Search:** `(input)="onSearch(dt, $event)"` runs on every keystroke:
  ```ts
  protected onSearch(table: Table, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    table.filterGlobal(value, 'contains');
  }
  ```
  `#dt` is a **template reference variable** that names the table, so it can be passed to the method. `filterGlobal` keeps only the rows where any of the `globalFilterFields` contains the text.
- **Templates:** `<ng-template #caption>` (the bar above the table), `#header` (column titles), `#body let-product` (one row, repeated, where `product` is the current row), `#emptymessage` (no rows).
- **Status tags:**
  ```html
  <p-tag [value]="statusLabel[product.status]" [severity]="statusSeverity[product.status]" />
  ```
  `PRODUCT_STATUS_LABEL` maps `INSTOCK` → "In Stock", and `PRODUCT_STATUS_SEVERITY` maps it to `success` (green), `warn` (orange) or `danger` (red).

### Delete a product

```mermaid
sequenceDiagram
  participant U as User
  participant C as Products page
  participant St as Store
  participant E as Effects
  participant API as json-server
  U->>C: clicks 🗑
  C->>U: confirm dialog "Delete X?"
  U->>C: Delete
  C->>St: dispatch(deleteProduct({ id }))
  St->>E: deleteProduct$ (mergeMap)
  E->>API: DELETE /products/:id
  API-->>E: OK
  E->>St: deleteProductSuccess({ id })
  St-->>St: reducer: filter out that id
  St-->>C: table and count update (no reload)
  St->>E: successToast$: "Product deleted"
```

- `ConfirmationService` is provided **in the component** (`providers: [ConfirmationService]`) because only this page uses it. `<p-confirmdialog />` is the popup itself.
- `accept: () => this.store.dispatch(...)` runs **only** if the user clicks Delete.

### Add and Edit a product (one dialog for both)

**How the dialog knows which mode it's in:**

```ts
protected readonly dialogVisible = signal(false);
protected readonly editingProduct = signal<Product | null>(null);   // null = Add, product = Edit
protected readonly dialogTitle = computed(() => (this.editingProduct() ? 'Edit Product' : 'New Product'));
```

| Action | What happens |
|---|---|
| **New Product** button → `openNew()` | `editingProduct.set(null)`, `form.reset()`, open the dialog |
| ✏️ button → `openEdit(product)` | `editingProduct.set(product)`, `form.setValue({...product fields})`, open the dialog |
| **Save** → `saveProduct()` | Validate, work out the status, dispatch `createProduct` or `updateProduct`, close the dialog |

```ts
protected saveProduct(): void {
  if (this.form.invalid) { this.form.markAllAsTouched(); return; }
  const value = this.form.getRawValue();          // { name, category, price, stock, rating }
  const status = this.getStatus(value.stock);
  const editing = this.editingProduct();

  if (editing) {
    this.store.dispatch(ProductActions.updateProduct({ product: { ...editing, ...value, status } }));
  } else {
    this.store.dispatch(ProductActions.createProduct({
      product: { ...value, status, createdAt: new Date().toISOString().slice(0, 10) },
    }));
  }
  this.dialogVisible.set(false);
}
```

- `{ ...editing, ...value, status }` **merges** from left to right, and later values win: keep `id` and `createdAt` from the original, overwrite with the form values, overwrite `status`.
- Create has **no `id`**, which matches `Omit<Product, 'id'>`. json-server assigns it, and the success action carries the saved product **with** its id.
- `new Date().toISOString().slice(0, 10)`: `"2026-12-29T10:15:00.000Z"` becomes `"2026-12-29"`.

**Status is calculated, not typed by the user:**

```ts
private getStatus(stock: number): ProductStatus {
  if (stock === 0) return 'OUTOFSTOCK';
  if (stock < LOW_STOCK_THRESHOLD) return 'LOWSTOCK';   // LOW_STOCK_THRESHOLD = 15
  return 'INSTOCK';
}
```

**Dialog template highlights:**
- `[(visible)]="dialogVisible"` is **two-way binding** ("banana in a box"). The dialog opens when the signal is `true`, and closing it with X or Esc sets it back to `false`. The signal is passed **without `()`** so PrimeNG can write to it.
- `<p-inputnumber mode="currency" currency="INR" locale="en-IN">` displays `₹1,299.00` but stores the number `1299`.
- `Validators.min(0)` and `max(5)` limit price, stock and rating.

### Dashboard: stat cards

```ts
protected readonly statCards = computed<StatCard[]>(() => [
  { label: 'Total Products',  value: this.totalProducts(),  icon: 'pi pi-box', iconClass: '...' },
  { label: 'Inventory Value', value: this.inventoryValue(), icon: 'pi pi-indian-rupee', iconClass: '...', isCurrency: true },
  { label: 'Low Stock',       value: this.lowStockCount(),  icon: 'pi pi-exclamation-triangle', iconClass: '...' },
  { label: 'Out of Stock',    value: this.outOfStockCount(), icon: 'pi pi-times-circle', iconClass: '...' },
]);
```

- Each value is a `selectSignal(...)` of a Dashboard selector.
- The cards are **data**, and the HTML loops over them once with `@for`, so there's no copy-pasted markup.
- `isCurrency` cards use `currency: 'INR' : 'symbol' : '1.0-0'`. That means ₹, at least 1 whole digit, and 0 to 0 decimals.
- `ngOnInit` also dispatches `load()`, so the Dashboard works even if it's the first page opened after login.
- **Shared data in action:** delete a product on the Products page, open the Dashboard, and the numbers are already updated. Both pages read the same Store.

### Dashboard: charts

`<p-chart type="doughnut" [data]="categoryChartData()" [options]="doughnutOptions()" height="320px" />`

**Chart.js data shape:**
```ts
{
  labels: ['Electronics', 'Fitness', ...],          // one per slice or bar
  datasets: [{ data: [20, 15, ...], backgroundColor: [...] }],   // same order as labels
}
```

- **Doughnut:** `Object.keys(counts)` gives the labels and `Object.values(counts)` gives the numbers, both from `selectCountByCategory`.
- **Bar:** the labels come from `PRODUCT_STATUS_LABEL`, and the data is `[inStock, lowStock, outOfStock]`.
- **Theme-aware colours:**
  ```ts
  private readonly textColor = computed(() => (this.themeService.isDark() ? '#e5e7eb' : '#374151'));
  ```
  The options are `computed` from `textColor` and `gridColor`, so toggling dark mode makes the options update and the chart redraw.
- `maintainAspectRatio: false` lets the `height` attribute control the chart's height.
- Clicking a legend item hides that slice. The crossed-out label is Chart.js's default behaviour.

### Toast notifications

- `MessageService` is provided **app-wide** in `app.config.ts`, because effects (which are app-level) use it.
- `<p-toast />` lives in `app.html`.
- `successToast$` and `errorToast$` (shown above) call `messageService.add({ severity, summary, detail })`.
- The component code knows nothing about toasts. They're driven entirely by actions.

---

## Signals Cheat Sheet

| API | What it is | Writable? | Example in this project |
|---|---|---|---|
| `signal(value)` | A box holding a value. The UI updates when it changes. | ✅ `.set()` / `.update()` | `dialogVisible`, `isDark`, `loading` (login) |
| `computed(() => ...)` | Derived from other signals, and recalculates automatically | ❌ | `isLoggedIn`, `dialogTitle`, `statCards`, `tableProducts` |
| `effect(() => ...)` | Runs a side job whenever the signals it reads change | — | `ThemeService` applies the CSS class and saves to localStorage |
| `.asReadonly()` | A read-only view of a writable signal | ❌ | `AuthService.currentUser` |
| `store.selectSignal(selector)` | A read-only signal from the NgRx Store | ❌ | `products`, `loading`, `error`, dashboard values |
| `toSignal(observable)` | Turns an Observable into a signal | ❌ | Used before NgRx (kept as a comment in `products.ts`) |

- **Read** a signal by **calling** it: `products()`.
- `.set(x)` replaces the value. `.update(fn)` calculates the new value from the old one, as in `isDark.update(v => !v)`.
- Angular's `effect()` (for signals) is **not** the same as an NgRx effect (for actions, usually API calls).

---

## TypeScript and JavaScript Syntax Used

| Syntax | Meaning | Example |
|---|---|---|
| `...obj` / `...arr` | **Spread**: copy all properties or items | `{ ...state, loading: true }`, `[...list, item]` |
| `{ a } = obj` | **Destructuring**: pull a property out | `(state, { products }) => ...` |
| `{ status }` | Shorthand for `{ status: status }` | `{ ...state, products }` |
| `a ? b : c` | **Ternary**: a one-line if/else | `token ? clonedReq : req` |
| `a?.b` | **Optional chaining**: stop if `a` is null/undefined | `currentUser()?.token` |
| `a ?? b` | **Nullish coalescing**: use `b` if `a` is null/undefined | `counts[x] ?? 0` |
| `` `Hi ${name}` `` | **Template string** | `` `"${product.name}" was added` `` |
| `{ [key]: value }` | **Computed key** | `{ [productFeatureKey]: productReducer }` |
| `'A' \| 'B'` | **Union type**: one of these values | `ProductStatus`, `string \| null` |
| `Record<K, V>` | An object with keys `K` and values `V` | `Record<ProductStatus, string>` |
| `Omit<T, 'id'>` | Type `T` without `id` | New product before saving |
| `Partial<T>` | Type `T` with every field optional | For PATCH bodies |
| `<T>` | **Generic**: "the type goes here" | `get<Product[]>(...)`, `signal<User \| null>(null)` |
| `x as Type` | **Type assertion**: "trust me, it's this type" | `event.target as HTMLInputElement` |
| `arr.filter / map / reduce` | Create a new array or value from an array | Reducer and selectors |

---

## Debugging with Redux DevTools

Install the **Redux DevTools** browser extension, then open DevTools → **Redux** tab.

| Area | What to look at |
|---|---|
| **Left panel** | Every dispatched action in order: `@ngrx/store/init`, `[Products] Load`, `[Products] Load Success` … |
| **Diff** tab | **What changed** because of the selected action (the most useful tab) |
| **State** tab | The full Store after the selected action |
| **Action** tab | The action's payload (for example, the `id` being deleted) |

What to expect:
- Opening Products: `Load` (Diff: `loading false → true`), then `Load Success` (Diff: the products array filled, `loading true → false`).
- Deleting: `Delete Product`, then `Delete Product Success` (Diff: one product removed).
- Toasts add **no** actions, because they use `{ dispatch: false }`.

You can ignore the play/slider bar at the bottom (time-travel replay), and the Reset, Revert, Sweep and Commit buttons.

---

## Problems Faced and How They Were Fixed

| Problem | Cause | Fix |
|---|---|---|
| `npm install @ngrx/store` → `ERESOLVE` error | The latest NgRx (22) requires Angular 22 | `npm install @ngrx/store@21 @ngrx/effects@21 @ngrx/store-devtools@21` |
| Table sorting did nothing, and the console showed `Cannot assign to read only property` | NgRx freezes state, and PrimeNG sorts the array in place | Give the table a copy: `computed(() => [...this.products()])` |
| `TS7053: Element implicitly has an 'any' type` on `statusSeverity[product.status]` | `let-product` is typed `any`, and strict templates refuse `any` as a key into a strict `Record` | Type the component fields as `Record<string, ...>` and keep the constants strict |
| No `Authorization` header after adding the interceptor | The user saved in localStorage was from before the `token` field existed | Log out and log in again |
| Products "disappear" between runs | json-server writes changes into `mock/db.json` | Restore from `mock/db.copy.json` |

## Screenshots

| | Light | Dark |
|---|---|---|
| **Login** | ![Login light](docs/screenshots/login-light.png) | ![Login dark](docs/screenshots/login-dark.png) |
| **Dashboard** | ![Dashboard light](docs/screenshots/dashboard-light.png) | ![Dashboard dark](docs/screenshots/dashboard-dark.png) |
| **Products** | ![Products light](docs/screenshots/products-light.png) | ![Products dark](docs/screenshots/products-dark.png) |

**Add / Edit product**

![Add product](docs/screenshots/add-new-product-light.png)

## What I Learned

- **NgRx architecture:** splitting a feature into actions, reducer, selectors and effects, and why components should only dispatch and select
- **RxJS flattening operators:** when to use `switchMap` (cancel), `mergeMap` (parallel) or `concatMap` (queue), and why `catchError` belongs inside the inner pipe
- **Immutability:** why reducers must return new objects, and how NgRx's frozen state clashes with libraries that mutate arrays (the PrimeNG table sort bug)
- **Signals and NgRx together:** `selectSignal` plus `computed` to derive UI data
- **Memoized selectors:** building dashboard analytics (sums, counts, group-by with `reduce`) from a single source of truth
- **Modern Angular:** standalone components, functional guards and interceptors, lazy-loaded routes, `@if` / `@for`, typed reactive forms
- **Theming:** one `app-dark` class driving PrimeNG, Tailwind `dark:` variants and Chart.js colours at the same time