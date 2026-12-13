# TNCGROUP · Todo App

A small, complete front-end project built for the **TNCGROUP Web Development
programme**: a task manager written with **Angular** and styled with **Tailwind
CSS**, with every task persisted in the browser through **localStorage**.

The app covers the full CRUD cycle required by the brief — **add**, **list**,
**update** and **delete** — plus filtering, search, priority and progress.

![Desktop screenshot](docs/screenshots/desktop.png)

---

## 1. Tech stack

| Concern   | Choice                                            |
| --------- | ------------------------------------------------- |
| Framework | Angular (standalone components, no NgModules)     |
| State     | Angular signals + `computed` + `effect`           |
| Styling   | Tailwind CSS v4 (PostCSS pipeline)                |
| Storage   | `localStorage` (versioned key `tncgroup-todo:v1`) |
| Hosting   | Netlify (static build + SPA redirect)             |

## 2. The four required operations

| Operation  | Where in the UI                                                                | Where in the code                           |
| ---------- | ------------------------------------------------------------------------------ | ------------------------------------------- |
| **Add**    | "Add task" form at the top                                                     | `TodoService.add()`                         |
| **List**   | Task list + filter tabs + search box                                           | `TodoService.visibleTodos` (computed)       |
| **Update** | Click a task to rename it · checkbox to complete it · badge to change priority | `TodoService.update()` / `toggle()`         |
| **Delete** | Bin icon on a row · "Clear done" button                                        | `TodoService.remove()` / `clearCompleted()` |

Editing a task: click its title, type, then **Enter** to save or **Esc** to cancel.

## 3. Folder structure

The structure follows the brief (`components`, `pages`, `interfaces`), plus a
`services` folder for the state layer:

```
src/
├─ index.html
├─ main.ts
├─ styles.css                  # Tailwind entry + design tokens + backdrop
└─ app/
   ├─ app.ts / app.html / app.css     # shell: header, router outlet, footer
   ├─ app.config.ts
   ├─ app.routes.ts             # lazy-loaded page route
   ├─ interfaces/
   │  └─ todo.interface.ts      # Todo, NewTodo, TodoPatch, TodoFilter
   ├─ services/
   │  └─ todo.service.ts        # signals, CRUD, localStorage persistence
   ├─ components/
   │  ├─ todo-form/             # add a task
   │  ├─ todo-item/             # one row: toggle / rename / delete
   │  └─ todo-filters/          # filter tabs, search, clear completed
   └─ pages/
      └─ todo-page/             # the screen that composes everything
```

## 4. Run it locally

```bash
npm install
npm start          # http://localhost:4200
```

Production build:

```bash
npm run build      # output: dist/tnc-todo/browser
```

## 5. Publish on GitHub + Netlify

### 5.1 GitHub (public repo, as the brief asks)

```bash
git init
git add .
git commit -m "TNCGROUP Todo App - Angular + Tailwind CSS"
git branch -M main
git remote add origin https://github.com/<your-username>/tnc-todo.git
git push -u origin main
```

Then open **Settings → General → Danger zone → Change visibility → Public**.

### 5.2 Netlify

The repository already contains everything Netlify needs:

- `netlify.toml` — build command `npm run build`, publish dir
  `dist/tnc-todo/browser`, Node version, SPA redirect and cache headers.
- `public/_redirects` — `/* /index.html 200` so deep links keep working.

**Option A — connect the repo (recommended, continuous deploys)**

1. <https://app.netlify.com> → **Add new site → Import an existing project**.
2. Pick **GitHub**, authorise, choose the `tnc-todo` repository.
3. Netlify reads `netlify.toml` automatically; leave the fields as they are.
4. **Deploy site** → your URL appears as `https://<name>.netlify.app`.
5. Site settings → **Change site name** to get something like
   `https://tnc-todo.netlify.app`.

**Option B — manual deploy from the CLI**

```bash
npm i -g netlify-cli
netlify login
netlify deploy --prod --dir=dist/tnc-todo/browser
```

(or simply `npm run deploy`, which builds first.)

**Option C — drag & drop:** run `npm run build`, then drop the
`dist/tnc-todo/browser` folder onto <https://app.netlify.com/drop>.

### 5.3 Delivery form

Paste both links into the form:

- GitHub: `https://github.com/<your-username>/tnc-todo`
- Live: `https://<your-site>.netlify.app`

The screenshots in `docs/screenshots/` can be attached as the "project screen
image" required by the brief.

## 6. Features beyond the minimum

- Filter tabs with live counters (All / Active / Completed) and a search box.
- Priority per task (Low / Normal / High) with one-click cycling; the list sorts
  by completion state, then priority, then recency.
- Progress bar and counters derived from signals — no manual bookkeeping.
- Inline rename with keyboard support (Enter / Esc) and click-to-edit.
- Corrupted or missing storage payloads are handled defensively; first visit
  seeds a few example tasks.
- Responsive layout and accessible controls (labels, `aria-pressed`, focus rings).

## 7. Türkçe özet

- **Yapılan işlemler:** görev ekleme, listeleme, güncelleme (yeniden
  adlandırma / tamamlama / öncelik) ve silme — hepsi Angular servisinde.
- **Veri:** tarayıcıda `localStorage` içinde (`tncgroup-todo:v1`) saklanır,
  sayfa yenilense de kaybolmaz.
- **Kurulum:** `npm install` → `npm start`.
- **Yayına alma:** klasörü GitHub'da public bir repoya yükleyin, Netlify'da
  "Import an existing project" ile bağlayın. `netlify.toml` hazır olduğu için
  ek ayar gerekmez; publish dizini `dist/tnc-todo/browser`.
