# LogPose

A One Piece themed community platform built with Next.js, deployed on Cloudflare Pages.

## Features

- **Authentication & Roles**: User, Pirate, Marine, Dasher, Admin
- **The Index (A-Z Torrents)**: Client-side torrent generation using Web Workers
- **Forum**: Gaming, Cheat, Breach categories with threaded comments
- **User Profiles**: Bio, avatar/banner, reputation system, follow/unfollow
- **Admin Panel**: User management, IP logs, role assignment, post moderation
- **Localization**: English, Italian, German
- **Claymorphism UI**: Soft, tactile, 3D design with One Piece color palette

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS with custom claymorphism theme
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare R2
- **Deployment**: Cloudflare Pages
- **Auth**: JWT with HttpOnly cookies

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Wrangler CLI (`npm install -g wrangler`)
- Cloudflare account

### Installation

```bash
# Clone the repository
git clone https://github.com/remshinigami/LogPose2.git
cd LogPose2

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Create D1 database
wrangler d1 create logpose-db
# Update wrangler.toml with the database_id

# Create R2 bucket
wrangler r2 bucket create logpose-files

# Run database migrations
npm run db:generate

# Start development server
npm run dev
```

### Cloudflare Pages Deployment

1. Connect your GitHub repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set output directory: `.vercel/output/static`
4. Add D1 database binding: `DB` → `logpose-db`
5. Add R2 bucket binding: `R2` → `logpose-files`
6. Add environment variables:
   - `JWT_SECRET`
7. Deploy!

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (for local dev)
│   ├── auth/              # Login/Register pages
│   ├── index/             # Index (A-Z Torrents) pages
│   ├── forum/             # Forum pages
│   ├── profile/           # Profile pages
│   ├── admin/             # Admin panel
│   └── upgrade/           # Upgrade page
├── components/            # React components
│   └── layout/            # Layout components
├── functions/             # Cloudflare Pages Functions (API)
│   ├── api/               # API endpoints
│   └── _middleware.ts     # Middleware
├── lib/                   # Shared utilities
│   ├── auth.ts            # Authentication helpers
│   ├── db.ts              # Database operations
│   ├── i18n.ts            # Internationalization
│   └── utils.ts           # Utility functions
├── public/                # Static assets
│   └── torrent-worker.js  # Web Worker for torrent generation
├── schema.sql             # Database schema
├── wrangler.toml          # Cloudflare configuration
└── package.json
```

## Role Permissions

| Feature | User | Pirate | Marine | Dasher | Admin |
|---------|------|--------|--------|--------|-------|
| Forum Access | ✓ | ✓ | ✓ | ✓ | ✓ |
| Profile Customization | Basic | ✓ | ✓ | ✓ | ✓ |
| GIF Avatar/Banner | ✗ | 5MB | 15MB | 15MB | ✓ |
| Custom Name Color | ✗ | ✗ | ✓ | ✓ | ✓ |
| File Upload Limit | 1MB | 5MB | 15MB | 300GB | 300GB |
| Index Upload | ✗ | ✗ | ✗ | ✓ | ✓ |
| Admin Panel | ✗ | ✗ | ✗ | ✗ | ✓ |

## License

MIT