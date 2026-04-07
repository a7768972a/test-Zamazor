# Zamazor — Amazon-Style E-Commerce Store

A full-featured, bilingual (Arabic/English) e-commerce platform built with modern web technologies, featuring an Amazon-inspired design with RTL support, admin dashboard, and product management.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma)

---

## ✨ Features

### 🛍️ Storefront
- **Amazon-style Homepage** — Hero carousel, categories, deals countdown, trending products, best sellers
- **Product Detail Page** — Image gallery with magnifier zoom, SKU-based spec selection, reviews & ratings
- **Bilingual (AR/EN)** — Full Arabic/English support with automatic RTL layout switching
- **Responsive Design** — Mobile-first approach, works on all screen sizes
- **Interactive UI** — Smooth animations, hover effects, countdown timers

### 🔧 Admin Dashboard
- **Authentication** — Secure login with username/password (default: `admin` / `admin123`)
- **Product Management** — Create, read, update, delete products
- **Real-time Sync** — Dashboard changes reflect immediately on the storefront
- **Skip Login** — Quick access option for development

### 🛠️ Technical
- **Next.js 16 App Router** — Latest React features with server/client components
- **Prisma ORM** — SQLite database with type-safe queries
- **Zustand** — Lightweight state management
- **shadcn/ui** — Beautiful, accessible UI components
- **Tailwind CSS 4** — Utility-first styling

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) (recommended) or Node.js 18+
- Git

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/a7768972a/test-Zamazor.git
cd test-Zamazor

# 2. Install dependencies
bun install

# 3. Set up environment variables
cp .env.example .env

# 4. Initialize the database
bun run db:push

# 5. Seed the admin user
bun run prisma/seed.ts

# 6. Seed sample products
bun run prisma/seed-products.ts

# 7. Start the development server
bun run dev
```

The application will be available at **http://localhost:3000**

---

## 📁 Project Structure

```
test-Zamazor/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Admin user seed
│   └── seed-products.ts       # Sample products seed
├── public/
│   ├── homepage-images/       # Homepage banner & category images
│   └── product-images/        # Product gallery images
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   └── products/      # Product CRUD endpoints
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Main entry point (view router)
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── homepage.tsx       # Amazon-style homepage
│   │   ├── admin-login.tsx    # Admin login page
│   │   ├── admin-dashboard.tsx # Admin product management
│   │   ├── product-detail-page.tsx # Product detail view
│   │   ├── product/           # Product page components
│   │   │   ├── image-gallery.tsx
│   │   │   ├── product-info.tsx
│   │   │   ├── buy-box.tsx
│   │   │   ├── product-tabs.tsx
│   │   │   ├── after-sales.tsx
│   │   │   └── footer-section.tsx
│   │   └── ui/                # shadcn/ui components
│   ├── hooks/                 # Custom React hooks
│   └── lib/
│       ├── db.ts              # Prisma database client
│       ├── i18n.ts            # Bilingual translations (200+ keys)
│       ├── product-store.ts   # Zustand state management
│       ├── product-data.ts    # Product mock data
│       └── utils.ts           # Utility functions
├── .env.example               # Environment variables template
└── package.json
```

---

## 🔐 Admin Access

| Credential | Value |
|-----------|-------|
| **Username** | `admin` |
| **Password** | `admin123` |

> 💡 You can also click **"Skip Login"** on the login page for quick development access.

---

## 🌐 Language Switching

The app supports **Arabic** and **English**. Use the language toggle (🌐) in the navigation bar to switch. The layout automatically switches between **RTL** (Arabic) and **LTR** (English).

---

## 📦 Database

The project uses **SQLite** via Prisma ORM. The database file is created automatically in `db/custom.db` when you run `bun run db:push`.

### Database Models:
- **Admin** — Dashboard users with authentication
- **Product** — Product catalog with bilingual fields
- **User** — Customer accounts (ready for extension)

---

## 🛠️ Available Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start development server (port 3000) |
| `bun run build` | Build for production |
| `bun run start` | Start production server |
| `bun run lint` | Run ESLint |
| `bun run db:push` | Push schema to database |
| `bun run db:generate` | Generate Prisma client |
| `bun run db:reset` | Reset database |

---

## 📝 License

This project is for educational and demonstration purposes.
