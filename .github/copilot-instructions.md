# Copilot Instructions for garhbeta-explorer

## Project Overview
**Garhbeta Explorer** is a Lovable-based React landing page showcasing a Bengal town district. It's a client-side rendering SPA with section-based components and a consistent design system.

**Tech Stack**: Vite + React 18 + TypeScript + shadcn/ui + Tailwind CSS

---

## Architecture & Component Structure

### Main Application Flow
- **App.tsx**: Root component with providers (`QueryClientProvider`, `TooltipProvider`, `Toaster`, `Sonner`)
- **React Router** routes defined in App.tsx; all custom routes must go above the catch-all `*` route
- **Index.tsx** (pages/): Main landing page that composes section components vertically

### Component Organization
```
src/components/
├── Header.tsx           # Navigation header with mobile menu
├── HeroSection.tsx      # Main hero banner with background imagery
├── FoodStallsSection.tsx    # Local restaurant listings
├── ShopsSection.tsx     # Shop directory
├── HotelsSection.tsx    # Accommodation listings
├── FoodDeliverySection.tsx  # Delivery service info
├── EnquirySection.tsx   # Contact form section
├── Footer.tsx           # Footer content
└── ui/                  # shadcn/ui & Radix UI components (~50 component files)
    └── button.tsx       # Custom button with semantic variants
```

### UI Component Pattern (shadcn/ui + CVA)
Components use `class-variance-authority` (CVA) for variant management. Example from `button.tsx`:
- **Standard variants**: `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`
- **Domain-specific variants**: `hero`, `heroOutline`, `booking` (forest color), `delivery` (saffron color)
- **Utilities**: Use `cn()` from `@/lib/utils` to merge Tailwind classes

---

## Styling & Theme System

### Tailwind Custom Configuration
- **Fonts**: `font-sans` (Poppins), `font-serif` (Playfair Display)
- **Custom CSS variables**: Colors defined as HSL variables (--primary, --border, etc.)
- **Custom classes** in src/index.css:
  - `section-container`: Max-width padding container
  - `hero-gradient`: Dark overlay for hero images
  - `shadow-soft`, `shadow-medium`, `shadow-glow`: Elevation levels
  - `animate-fade-up`: Entrance animation
- **Custom colors**: `forest` (booking buttons), `saffron` (delivery buttons)

### Import Path Alias
All imports use `@` mapped to `src/`:
```tsx
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-garbeta.jpg";
```

---

## Data & State Management

### Query Client Setup
```tsx
const queryClient = new QueryClient();
// Wrapped in App.tsx for TanStack React Query support
```
**Pattern**: Use React Query hooks for API calls when needed (currently static demo data).

### Static Data Pattern
Section components currently use hardcoded arrays (e.g., `foodStalls` array in FoodStallsSection.tsx). Replace with TanStack React Query when integrating APIs.

### Notification System
- **Sonner**: For toast notifications (`import { toast } from "sonner"`)
- **Radix Toast**: Alternative toast system (managed by `use-toast.ts` hook)

---

## Development Workflow

### Commands
```bash
npm run dev          # Start Vite dev server (port 8080 with HMR)
npm run build        # Production build
npm run build:dev    # Development mode build
npm run test         # Run Vitest (single run)
npm run test:watch   # Watch mode testing
npm run lint         # ESLint check
npm run preview      # Preview production build locally
```

### Testing Setup
- **Vitest**: Configured in vitest.config.ts
- **Test files**: Located in `src/test/` directory
- **Setup file**: `src/test/setup.ts` for test configuration

### Hot Module Replacement (HMR)
- HMR overlay disabled in Vite config (controlled UI preferred)
- Dev server runs on port 8080

---

## Conventions & Developer Patterns

### Component Naming
- `PascalCase.tsx` for components
- `camelCase` for utilities and hooks

### TypeScript Configuration
- `"noImplicitAny": false` - Allow implicit any types
- `"noUnusedVariables": false` - Linters warn but don't block
- `"strictNullChecks": false` - Flexible null handling
- Path alias: `"@/*": ["./src/*"]`

### ESLint Rules
- React Hooks rules enforced
- React Refresh warning for non-component exports
- Unused variables: warnings off

### Routing Pattern
Routes defined in `App.tsx`. Add new routes ABOVE the catch-all:
```tsx
<Route path="/" element={<Index />} />
<Route path="/custom" element={<CustomPage />} />
{/* ADD ABOVE THIS LINE */}
<Route path="*" element={<NotFound />} />
```

---

## Key Dependencies & Integration Points

### Critical Dependencies
- `@tanstack/react-query`: Data fetching (configured but static data used currently)
- `@radix-ui/*`: Headless UI primitives (40+ packages)
- `react-router-dom`: Client-side routing
- `lucide-react`: Icon library
- `tailwindcss`: Styling
- `class-variance-authority`: Component variant system
- `@hookform/resolvers`: Form validation (included but not yet used)

### Asset Handling
- Images imported as modules: `import heroImage from "@/assets/hero-garbeta.jpg"`
- CSS global styles in `src/index.css` (Tailwind directives + custom classes)

---

## Common AI Coding Patterns for This Project

### Adding a New Section
1. Create `src/components/MySection.tsx` (copy pattern from FoodStallsSection.tsx)
2. Use semantic button variants (`booking`, `delivery`, `hero`, etc. as appropriate)
3. Apply `section-container` class for consistent padding
4. Import into `src/pages/Index.tsx` and place in render order
5. Add anchor link to Header navigation

### Adding a New Route
1. Create page file in `src/pages/MyPage.tsx`
2. Add route in `App.tsx` BEFORE catch-all route
3. Link from Header or other components using `<a href="/mypage">` or React Router Link

### Updating UI Component from shadcn/ui Library
- shadcn/ui components are already installed via @radix-ui packages
- Custom variants are in component files—extend buttonVariants, etc. using CVA patterns
- Always merge Tailwind classes with `cn()` utility

### Testing Components
- Use Vitest with `src/test/setup.ts` configuration
- Tests go in `src/test/*.test.ts` files
- Run with `npm run test:watch` during development

---

## Project-Specific Context

**Purpose**: Tourist/visitor information site for Garhbeta, West Bengal
- Local business directory (food, shops, hotels)
- Food delivery service integrations
- Contact/enquiry form
- Responsive design (mobile-first, Tailwind breakpoints)

**Brand Elements**:
- Hero imagery with gradient overlays
- County-specific colors: forest green, saffron orange (Indian flag theme implied)
- Serif typography (Playfair Display) for editorial sections
- Light, airy design with smooth animations

---

## Troubleshooting & Quick Reference

- **Missing `@` imports?** Check tsconfig.json baseUrl and paths configuration
- **Component variants not working?** Review CVA definitions in component files and ensure Tailwind config includes custom colors
- **Styling doesn't apply?** Tailwind content paths in tailwind.config.ts must include all template files
- **ESLint warnings on unused vars?** This project allows unused variables intentionally
- **Lovable generator notices?** This is a Lovable-created project; component-tagger plugin active in dev mode
