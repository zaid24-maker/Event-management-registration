# Event Management & Registration Platform

Organizations sign up, create events, build a public landing page for each event, collect free registrations through a dynamic form, and manage participants from a dashboard.

> Hiring assignment for Addon Shareware Private Limited.

- **Live app:** <add Vercel URL>
- **Demo video:** <add Loom / YouTube link>
- **API:** <add server Vercel URL>

## Tech stack and reasons

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + Tailwind CSS | Dynamic routes for `/event/[slug]`, server rendering for public pages, fast UI building |
| Backend | Node.js + Express | Clear separation of API and UI, familiar REST structure |
| Database | MongoDB Atlas + Mongoose | Event pages, form fields and sections are flexible, nested documents; Mongo stores them naturally |
| Auth | JWT in httpOnly cookie, bcrypt | JavaScript cannot read the cookie (XSS safer); passwords are hashed |
| Validation | zod (server) + same rules on client | Server never trusts the client |
| Images | Cloudinary | Vercel has no persistent disk |
| Email | Nodemailer + Mailtrap/Gmail SMTP (or Resend) | Confirmation email on registration |
| Hosting | Vercel (client and server as two projects) | Free tier, zero-config Express support |

## Features

### Completed
- [ ] Org signup / login / logout (hashed passwords)
- [ ] Org dashboard (stats, upcoming/past events, recent registrations)
- [ ] Event creation (step-by-step)
- [ ] Landing page builder (sections, reorder, theme, preview)
- [ ] Dynamic registration form builder
- [ ] Ticket categories and capacity
- [ ] Publish / unpublish / close, unique slug URL
- [ ] Public registration with confirmation page and email
- [ ] Event management dashboard (search, filters, CSV export)

### Bonus
- [ ] QR ticket
- [ ] Registrations-over-time chart
- [ ] Second template
- [ ] Admin panel
- [ ] Drag-and-drop builder
- [ ] File-upload fields

### Skipped
- <list anything skipped>

### Known issues
- Render/Vercel cold starts can make the first API call slow.
- Image uploads are limited to ~4 MB (Vercel request body limit).
- <add more>

## Project structure

```
/client    Next.js app
/server    Express API
/docs      Architecture, database, API, plan, deployment
```

## Local setup

**Prerequisites:** Node.js 20+, a MongoDB Atlas free cluster (or local MongoDB), a Cloudinary account, a Mailtrap (or SMTP) account.

```bash
git clone <repo-url>
cd <repo>

# Server
cd server
cp .env.example .env      # fill in values
npm install
npm run dev               # http://localhost:5000

# Client (new terminal)
cd client
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

Optional seed data: `cd server && npm run seed`

## Environment variables

See `server/.env.example` and `client/.env.example`. Never commit real `.env` files.

## Database schema

See [docs/DATABASE.md](docs/DATABASE.md).

## API reference

See [docs/API.md](docs/API.md).

## Test credentials

| Role | Email | Password |
|---|---|---|
| Organization | demo@example.com | <password> |
| Admin (if built) | admin@example.com | <password> |

## Assumptions

- A registrant is identified by email; one email can register once per event.
- Registration limit per event defaults to the sum of ticket category quantities if not set.
- Dates and times are stored in UTC and shown in the browser's local timezone.
- Cancelling an event marks it `cancelled`; deleting removes it and its registrations.
- Only published events are visible on public URLs.
- <add more as you decide>
