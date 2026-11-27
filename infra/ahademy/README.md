# Ahademy Infrastructure (Alchemy IaC)

This folder deploys Ahademy to Cloudflare and PlanetScale from TypeScript using [Alchemy v2](https://alchemy.run).

## What is Infrastructure as Code (IaC) here?

Instead of clicking through Cloudflare and PlanetScale dashboards to create a server, a database, a storage bucket, and connection strings by hand, you run one command. Alchemy reads [`alchemy.run.ts`](./alchemy.run.ts) and creates or updates all of these resources for you automatically:

1. **One Cloudflare Worker (`AhademyWorker`)** that serves BOTH:
   - Your React frontend (`apps/web/dist`) directly from Cloudflare's edge CDN (fast static files + Single Page App routing).
   - Your backend API (`/api/auth/*`, `/rpc`, `/health`) from the same URL, so cookies and login work out of the box with zero CORS headaches.
2. **One PlanetScale Postgres database** (`AhademyPostgresDatabase`) + automatic Drizzle schema migrations from [`packages/database/migrations`](../../packages/database/migrations).
3. **One Cloudflare Hyperdrive connection** (`AhademyHyperdrive`) that pools database connections from the Worker to PlanetScale Postgres so queries stay fast.
4. **One Cloudflare R2 bucket** (`ContentPacksBucket`) for published lesson and exam packs.
5. **One auto-generated `BETTER_AUTH_SECRET`** (unless you supply your own in `.env`), saved encrypted in Alchemy's Cloudflare state store.

## File Map

- [`alchemy.run.ts`](./alchemy.run.ts): Top-level Alchemy stack that ties the database, Hyperdrive, R2 bucket, and Worker together.
- [`src/deployment-config.ts`](./src/deployment-config.ts): Stage naming (`prod` vs personal dev stages) and optional env parsing.
- [`src/db.ts`](./src/db.ts): PlanetScale Postgres database, per-stage branches, runtime role, Drizzle migrations, and Cloudflare Hyperdrive.
- [`src/storage.ts`](./src/storage.ts): Cloudflare R2 bucket for content packs.
- [`src/worker.ts`](./src/worker.ts): Cloudflare Worker runtime that bundles static web assets with the Effect RPC + Better Auth server.
- [`.env.example`](./.env.example): Template for your local deploy credentials.

## First-Time Setup (5 Minutes)

### Step 1: Create a Cloudflare API Token

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com).
2. Copy your **Account ID** (found in **Workers & Pages -> Overview** on the right sidebar).
3. Go to **My Profile -> API Tokens -> Create Token -> Create Custom Token** and grant these **Account** permissions:
   - **Workers Scripts**: Edit (also covers Durable Objects used by Alchemy's Cloudflare state store)
   - **Workers R2 Storage**: Edit
   - **Hyperdrive**: Edit
   - **Account Settings**: Read
   - **Secrets Store**: Edit (used by `Cloudflare.state()` to store Alchemy deployment state encrypted in your Cloudflare account)
   - If you also want a custom domain (`AHADEMY_DOMAIN`), add **Zone -> DNS: Edit** and **Zone -> Workers Routes: Edit** for that zone.

### Step 2: Create a PlanetScale Service Token

1. Open [PlanetScale](https://app.planetscale.com) and note your **Organization slug** from the URL (`app.planetscale.com/<your-org>`).
2. Go to **Organization Settings -> Service tokens -> New service token**.
3. Grant Postgres database permissions:
   - `create_databases`, `delete_databases`
   - `create_branch`, `delete_branch`, `read_branch`, `connect_branch`
   - `create_passwords`, `delete_passwords`
4. Copy both the **Token ID** (`PLANETSCALE_API_TOKEN_ID`) and **Token Secret** (`PLANETSCALE_API_TOKEN`).

### Step 3: Fill in `infra/ahademy/.env`

```bash
cp infra/ahademy/.env.example infra/ahademy/.env
```

Open `infra/ahademy/.env` and fill in the 5 required values:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`
- `PLANETSCALE_ORGANIZATION`
- `PLANETSCALE_API_TOKEN_ID`
- `PLANETSCALE_API_TOKEN`

Everything else is optional! You can leave `AHADEMY_DOMAIN` blank to get a free `https://ahademy.<your-subdomain>.workers.dev` URL right away, and leave `BETTER_AUTH_SECRET` blank so Alchemy generates a strong 64-character secret automatically.

## Deploying

### 1. Deploy `prod` first (creates the shared Postgres database)

Run from the repository root:

```bash
pnpm deploy:prod
```

This command builds `apps/web`, applies any pending Drizzle SQL migrations in `packages/database/migrations`, creates the PlanetScale database, Hyperdrive, R2 bucket, and Cloudflare Worker, and prints your live `url` at the end.

> **Why deploy `prod` first?**
> In this setup, the `prod` stage owns the main PlanetScale database. Every personal dev stage branches off that database so you do not pay for extra full databases while testing.

### 2. Deploy a personal dev stage (isolated sandbox)

Once `prod` exists, you can deploy a personal sandbox anytime:

```bash
pnpm deploy:dev
```

By default, Alchemy names your personal stage after your OS username (or you can pick any name with `pnpm --filter @ahademy/infra deploy -- --stage my-test`). Each personal stage gets:

- Its own Cloudflare Worker URL (`ahademy-<stage>`)
- Its own PlanetScale Postgres branch (copied from `main`, completely isolated from production users)
- Its own R2 bucket (`ahademy-packs-<stage>`)

### 3. Tear down a dev stage safely

When you finish testing a personal stage, remove its cloud resources with:

```bash
pnpm deploy:destroy
```

**Safety guardrails built in (`RemovalPolicy.retain`):**
- On `prod`, both the PlanetScale Postgres database and the `ahademy-packs` R2 bucket are marked **retain**. Even if someone accidentally runs destroy on `prod`, Alchemy will NOT delete your production database or content pack files.
- On personal dev stages, the dev Worker, Hyperdrive config, Postgres branch, and dev R2 bucket are deleted cleanly to keep your account tidy.

## Everyday Workflows

### Adding a database table or column

1. Edit [`packages/database/src/schema.ts`](../../packages/database/src/schema.ts).
2. Generate the Drizzle migration:
   ```bash
   pnpm --filter @ahademy/database db:generate
   ```
3. Run `pnpm deploy:dev` (or `pnpm deploy:prod`). Alchemy detects the new migration files and applies them to Postgres automatically before updating the Worker.

### Adding Google Login or Custom Domain later

1. Add `AHADEMY_DOMAIN=ahademy.vn` (applied only on `prod`, which disables the default `workers.dev` hostname so all traffic uses your custom domain; personal dev stages always stay on `*.workers.dev`) or `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` to `infra/ahademy/.env`.
2. Re-run `pnpm deploy:prod`.
3. If using Google OAuth, add `https://<your-worker-url>/api/auth/callback/google` as an Authorized Redirect URI in Google Cloud Console.
