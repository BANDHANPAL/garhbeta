# Project Setup Guide

## Prerequisites

This project requires **Node.js 18.x or higher** and npm 8.x or higher.

### Current System
- **Node.js requirement**: v18.17.0 or higher
- **npm requirement**: v8.0.0 or higher

## Setup Steps

### 1. Upgrade Node.js (IMPORTANT)

The project uses Vite 5.4+ and other modern dependencies that require Node.js 18+. Your current Node.js version is **v16.17.0**, which is too old.

**Option A: Using nvm (Recommended for macOS/Linux/WSL)**
```bash
# Install nvm if not already installed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Install and use Node.js 18
nvm install 18
nvm use 18
```

**Option B: Using nvm-windows (For Windows)**
```powershell
# Download from: https://github.com/coreybutler/nvm-windows/releases
# Install nvm-windows
nvm install 18.17.0
nvm use 18.17.0
```

**Option C: Direct Download**
- Visit https://nodejs.org/
- Download Node.js 18 LTS or higher
- Install and restart your terminal

### 2. Verify Node.js and npm

```bash
node --version   # Should be v18.17.0 or higher
npm --version    # Should be v8.0.0 or higher
```

### 3. Install Dependencies

After upgrading Node.js:

```bash
# Clear npm cache
npm cache clean --force

# Install dependencies
npm install
```

### 4. Development Server

```bash
npm run dev
# Server will start at http://localhost:8080
```

### 5. Build for Production

```bash
npm run build
npm run preview  # Preview production build locally
```

## Troubleshooting

### Issue: `crypto.getRandomValues is not a function`
**Solution**: Upgrade Node.js to v18+

### Issue: `Cannot find module '@tanstack/react-query'`
**Solution**: Run `npm install --legacy-peer-deps`

### Issue: ESLint warnings about engine compatibility
**Solution**: These are warnings only; they won't prevent the app from running after Node.js is upgraded.

## Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start development server (port 8080) |
| `npm run build` | Create production build |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |

## Technology Stack

- **Vite 5.4+** - Build tool
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **React Router** - Client-side routing
- **React Query** - Data fetching
- **Vitest** - Testing

## Next Steps

After setup is complete, see `.github/copilot-instructions.md` for detailed development patterns and conventions.
