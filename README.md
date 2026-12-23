# GURU

GURU manages the menu of a coffee shop. It has two parts:

- **An API** to create, list, read, change and delete menu items.
- **A page** in the browser that does the same.

It is a small example of an app on two frameworks: [KYCKR](https://github.com/d31ma/KYCKR) runs the server (TypeScript) and [KWYCKR](https://github.com/d31ma/KWYCKR) builds the page. The page uses [DuVay](https://github.com/d31ma/DUVAY) components. The data is in one SQLite file.

The first version of this project ran on AWS Lambda with DynamoDB. It is in the git history, up to commit `ffd8992`.

## State

GURU is an example app. It is not ready for a public network.

- It runs on your own computer and it has no sign-in.
- It needs tools that you build from the `develop` branch of KWYCKR, KYCKR and YCKR.
- The tests run on your computer. The workflow on GitHub only checks the DuVay files.
- It is tested on macOS. It is not tested on Linux or Windows.

## Install

You need:

- [Bun](https://bun.sh/) 1.4 or newer, and Node.js
- Three programs, built from the `develop` branch of their projects, because there is no release with these features yet:
  - `yckr`, the launcher, from [YCKR](https://github.com/d31ma/YCKR): `cargo build --release --locked -p yckr --bin yckr`
  - `kwyckr` from [KWYCKR](https://github.com/d31ma/KWYCKR): `cargo build --release --locked -p kwyckr-cli`
  - `kyckr` from [KYCKR](https://github.com/d31ma/KYCKR): `cargo build --release --locked -p kyckr-cli --bin kyckr --features shipped`

Put `yckr` on your `PATH`. Tell the scripts of this project where the other two files are:

```bash
export KWYCKR_PATH=/path/to/kwyckr KYCKR_PATH=/path/to/kyckr
```

```bash
bun install
```

## Run

```bash
bun run start
```

Open <http://127.0.0.1:8080>. The first start makes the file `data/menu.db`. Your menu stays there after a restart.

> **There is no sign-in.** Everyone who can reach the server can change the menu. The server listens only on your own computer (`127.0.0.1`). Add a sign-in before you open it to a network.
>
> A page of another website cannot change the menu in your browser. KYCKR and KWYCKR refuse such a request with `403`.

## Use the API

| Route | What it does | Answer |
| --- | --- | --- |
| `POST /menu-items` | creates an item | `201` and `{"menuItem": {...}}` |
| `GET /menu-items` | lists all items, the oldest first | `200` and `{"menuItems": [...], "count": 2}` |
| `GET /menu-items/{id}` | reads one item | `200` and `{"menuItem": {...}}` |
| `PUT /menu-items/{id}` | changes the fields that you send | `200` and `{"menuItem": {...}}` |
| `DELETE /menu-items/{id}` | deletes one item | `204` |

```bash
curl -H 'content-type: application/json' -d '{"productName":"Latte","price":3.99,"category":"Coffee"}' http://127.0.0.1:8080/menu-items
```

### A menu item

| Field | Type | Rule |
| --- | --- | --- |
| `id` | text | the server makes it |
| `productName` | text | needed, 1 to 120 characters |
| `description` | text | up to 1000 characters, empty if you do not send it |
| `price` | number | needed, from 0.01 to 100000 |
| `category` | text | needed, 1 to 60 characters |
| `isAvailable` | true or false | `true` if you do not send it |
| `createdAt`, `updatedAt` | text (ISO date) | the server makes them |

### Errors

An error answer has a `code` and a `message`.

| Status | When |
| --- | --- |
| `400` | a value is missing or wrong, a field is not known, or the body is not JSON |
| `403` | the request comes from another website, or uses another host name |
| `404` | there is no item with this id |
| `413` | the body is larger than 64 KiB |
| `500` | the server failed, for example because the database file is damaged |

## Test

```bash
bun run test
```

This runs the unit tests of the page and the server. Then it starts the app with an empty SQLite file and calls every route.

The browser test needs Chromium once:

```bash
bunx playwright install chromium
```

```bash
bun run test:browser
```

## Project layout

| Path | Content |
| --- | --- |
| `server/` | controllers, services, models, errors and tests of the API |
| `client/` | the page, its components and its service |
| `database/schema.sql` | the table for the menu items |
| `tests/` | tests that use the running app |
| `vendor/duvay/`, `ui/` | the DuVay source and the copied `w-alert` component |
| `scripts/yckr.ts` | makes the SQLite file and calls `yckr` with your local builds |
| `scripts/duvay.mjs` | builds the DuVay files in `client/shared/assets/duvay` (`bun run duvay`) |

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE). DuVay has its own MIT licence in `vendor/duvay/LICENSE`.
