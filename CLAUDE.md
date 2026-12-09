Project context (for AI coding tools)

Full-stack Event Management & Registration Platform (hiring assignment, 3-day deadline). Organizations sign up, create events, build a public landing page per event, build a dynamic registration form, set free ticket categories with capacity, publish at /event/<slug>, and manage participants (search, filter, CSV export).

Stack
/client: Next.js (App Router, JavaScript), Tailwind CSS
/server: Node.js, Express, Mongoose (MongoDB Atlas), zod, bcryptjs, JWT in httpOnly cookie
Cloudinary (images), Nodemailer (email), deployed on Vercel as two projects
Client calls /api/*; next.config.js rewrites it to the Express server (same-origin cookies)
How to work
Build ONE step at a time (backend + UI), then stop and tell me how to test it.
Keep code simple. I must explain every line in an interview. No unused libraries.
Suggest a commit message after each step.
Every page needs loading, empty and error states. Must be responsive.
Build order
Auth (org signup with logo, login, logout, /me) 2. Image upload 3. Events CRUD + create wizard 4. Dashboard
Ticket categories + registration dates 6. Landing page builder (sections, theme, preview) 7. Form builder
Publish/unpublish/close + public page 9. Public registration (validation, seats, email, confirmation)
Participants (stats, search, filter, detail, CSV) 11. Polish, seed, deploy, README Bonus only after all this works: QR ticket, chart, 2nd template, admin panel, drag-and-drop.
Rules
Org isolation: every owner query filters by org: Event.findOne({ _id, orgId: req.user.id }); null -> 404.
Validate on server with zod for every write. Never trust the client.
Public registration builds the zod schema from the event's saved formFields and validates answers against it.
Seat limits use atomic conditional updates, never read-then-write (see below).
Registration open = status === "published" AND regStart <= now <= regEnd AND seats left. Check at request time. No cron/setInterval.
server/src/index.js does export default app; listen() only in dev.js. Cache the Mongo connection.
No local disk for files. Images -> Cloudinary, store URL only (max ~4 MB, jpeg/png/webp).
Await email sending before responding (serverless). If email fails, log it and still succeed.
Never commit .env. Keep .env.example updated.
Responses: { success: true, data } or { success: false, message, errors? }. Errors via HttpError + central handler.
Never return passwordHash. Hash with bcrypt (10+ rounds). Rate-limit auth and public register routes.
CSV export: escape cells starting with = + - @.
Data model (MongoDB)
Organization: name, email (unique, lowercase), phone, passwordHash (select:false), logoUrl, description, role (org|admin), isActive
Event: orgId, name, slug (unique; on collision add random suffix), description, category, date, startTime, endTime, mode (online|offline), venue, organizer{name,email,phone}, contact{email,phone,website}, bannerUrl, logoUrl, status (draft|published|closed|cancelled), regStart, regEnd, maxRegistrations, registeredCount, theme{template, primaryColor, fontFamily, heroHeading, heroSubheading}, sections[{id, type (about|schedule|speakers|sponsors|venue|faqs|contact), title, content, order, visible}], formFields[{id, label, type (text|textarea|email|phone|number|dropdown|radio|checkbox|date), required, options[], placeholder, validation{minLength,maxLength,min,max}, order}]
TicketCategory (own collection): eventId, name, description, quantity, registeredCount
Registration: eventId, ticketCategoryId, registrationCode (unique), name, email, phone, answers{[fieldId]: value}, answerSnapshot[{fieldId,label,value}], status, createdAt. Unique index on {eventId, email}.

Section content shapes: about {heading, body, highlights[]}, schedule {items:[{time,title,description}]}, speakers {items:[{name,role,bio,photoUrl}]}, sponsors {items:[{name,logoUrl,link}]}, venue {address,mapLink,notes}, faqs {items:[{question,answer}]}, contact {email,phone,website}.

The builder preview and the public page MUST use the same SectionRenderer / RegistrationForm components.

Atomic seat claiming (public register)
js
// 1. claim in ticket category
const cat = await TicketCategory.findOneAndUpdate(
  { _id: ticketId, eventId, $expr: { $lt: ["$registeredCount", "$quantity"] } },
  { $inc: { registeredCount: 1 } });
if (!cat) throw new HttpError(409, "This ticket category is sold out");
// 2. claim in event (also checks status + dates + total limit)
const now = new Date();
const ev = await Event.findOneAndUpdate(
  { _id: eventId, status: "published", regStart: { $lte: now }, regEnd: { $gte: now },
    $expr: { $lt: ["$registeredCount", "$maxRegistrations"] } },
  { $inc: { registeredCount: 1 } });
if (!ev) { /* rollback category -1 */ throw new HttpError(409, "Registration closed or event full"); }
// 3. create Registration; on failure rollback both counters
Main endpoints (all under /api)
Auth: POST /auth/register, /auth/login, /auth/logout, GET /auth/me
GET /dashboard
Events (auth, org-scoped): POST/GET /events, GET/PATCH/DELETE /events/:id, PATCH /events/:id/status
PUT /events/:id/page (theme+sections), PUT /events/:id/form (formFields), CRUD /events/:id/tickets, PATCH /events/:id/registration-settings
POST /uploads (image -> Cloudinary url)
GET /events/:id/stats, GET /events/:id/registrations (search, ticketCategoryId, from, to, page), GET /events/:id/registrations/:regId, GET /events/:id/registrations/export
Public: GET /public/events/:slug, POST /public/events/:slug/register, GET /public/registrations/:code
Publish requires: name, date, >= 1 ticket category, regStart/regEnd set.
Conventions
JavaScript ESM. Files camelCase.js, components PascalCase.jsx.
Commits: feat:, fix:, docs:, chore:.