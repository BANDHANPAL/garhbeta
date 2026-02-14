# Project Setup Checklist

## ✅ Completed Steps

- [x] Dependencies installed (`npm install --legacy-peer-deps`)
- [x] `.nvmrc` created specifying Node.js 18.17.0  
- [x] `SETUP.md` created with detailed setup instructions
- [x] `README.md` updated with Node.js requirement warning
- [x] `.github/copilot-instructions.md` generated for AI agent guidance

## 🔴 CRITICAL - Required Before Development

### Node.js Upgrade (REQUIRED)

**Current**: Node.js v16.17.0  
**Required**: Node.js v18.17.0 or higher

This is blocking:
- ❌ `npm run build` - Vite 5.4+ requires Node.js 18+
- ❌ `npm run dev` - May work but unsupported
- ❌ ESLint, TypeScript tooling - Many tools require Node.js 18+

**How to Fix**:
1. Install nvm (Node Version Manager)
2. Run `nvm install 18` and `nvm use 18`
3. Verify: `node --version` should show v18.x.x

See [SETUP.md](./SETUP.md) for detailed instructions.

## ✅ After Node.js Upgrade

Once Node.js 18+ is installed, run:

```bash
npm cache clean --force
npm install
npm run dev
```

Then verify:
- [ ] `npm run dev` starts server at http://localhost:8080
- [ ] `npm run build` produces dist/ folder
- [ ] `npm run lint` passes with no errors
- [ ] `npm run test` runs tests successfully
- [ ] No type errors in editor (Ctrl+Shift+M)

## 📋 Project Files Updated

1. **SETUP.md** - Complete setup guide with Node.js upgrade instructions
2. **README.md** - Added prominent Node.js 18+ requirement notice
3. **.nvmrc** - Specifies Node.js 18.17.0 for nvm users
4. **.github/copilot-instructions.md** - AI agent guidance for development

## 🧠 For AI Agents

After Node.js upgrade, AI agents can reference:
- `.github/copilot-instructions.md` - Architecture, patterns, and conventions
- Component examples: `src/components/FoodStallsSection.tsx`, `src/components/HeroSection.tsx`
- Pattern: CVA variants in `src/components/ui/button.tsx`
- Routes: `src/App.tsx`
- Main layout: `src/pages/Index.tsx`

## 💡 Quick Reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | Check code quality |
| `npm run test:watch` | Run tests |
| `npm run preview` | Preview production build |

## 🆘 Troubleshooting

**Q: Still getting "crypto.getRandomValues is not a function"?**  
A: Node.js is still v16. Verify with `node --version`

**Q: "Cannot find module '@tanstack/react-query'"?**  
A: Run `npm install --legacy-peer-deps` again

**Q: Type errors in editor?**  
A: Restart TypeScript server (Ctrl+Shift+P → "Restart TS Server")

---

**Status**: ✅ Setup files created | ❌ Blocked on Node.js v18 upgrade
