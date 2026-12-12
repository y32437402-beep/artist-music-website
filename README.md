# Artist Music Website

A React + Vite foundation for the artist's official music website.

## Security boundaries

- This public repository contains frontend source code only.
- Do not commit real `.env` files, passwords, access tokens, Supabase service-role keys, private admin credentials, or user data.
- `.env.example` contains empty placeholders only.
- Keep private credentials in local environment files and deployment environment-variable settings.
- Supabase database records and media files belong in Supabase, not in Git.

## Local development

1. Install Node.js (LTS).
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in only the public Supabase URL and anon/publishable key when the backend is ready.
4. Run `npm run dev`.

## Current status

This is the technical foundation only. The final homepage layout will be implemented after the approved Fluxora reference archive and artist portrait are supplied.
