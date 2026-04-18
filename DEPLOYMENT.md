# Dukanen - South Sudan Marketplace Platform

A modern, mobile-first marketplace application built with Next.js 16, React 19, TypeScript, and Supabase.

## 🎯 Features

### Core Marketplace
- 📦 **Product Listings** - Create, edit, view, and delete products
- 🔍 **Advanced Search & Filtering** - Filter by price, condition, date posted, location
- ❤️ **Favorites System** - Bookmark products for quick access
- 📍 **Location-Based Browsing** - Filter by city and neighborhood
- ⭐ **Trending Products** - Discover recently added listings

### User Features
- 👤 **User Profiles** - Manage account, phone, location, biography
- ✅ **Seller Verification** - Verified seller badges for increased trust
- 💬 **In-App Messaging** - Real-time chat between buyers and sellers
- ⭐ **Reviews & Ratings** - Leave feedback on sellers
- 🚨 **Report System** - Flag inappropriate listings

### Marketplace Categories
- 📱 Electronics
- 🍎 Food & Agriculture
- 👕 Fashion
- 🛠️ Services
- 🚜 Agriculture & Farming

### Language Support
- 🌍 **Bilingual** - English & Arabic (العربية)
- 🔄 **RTL Support** - Full right-to-left layout for Arabic

### Admin & Safety
- 🛡️ **Row Level Security (RLS)** - Secure database access
- 📊 **Admin Dashboard** - Moderate listings and users
- 🔐 **Authentication** - Supabase Auth with session management

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (npm or pnpm)
- Supabase account (free tier available)
- Git

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/bedpiny24/v0-dukanen-app.git
   cd v0-dukanen-app
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or npm install
   ```

3. **Set up environment variables**
   Create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Execute database migrations**
   - Go to Supabase dashboard → SQL Editor
   - Run: `scripts/000_complete_schema.sql`
   - Run: `scripts/001_storage_policies.sql`
   - Run: `scripts/002_sample_data.sql` (for test data)

5. **Create storage buckets**
   - Supabase → Storage → Create bucket
   - Name: `product-images` (make public)
   - Name: `user-avatars` (make public)

6. **Start development server**
   ```bash
   pnpm dev
   ```
   Open http://localhost:3000

---

## 📂 Project Structure

```
app/                       # Next.js 16 App Router
├── page.tsx              # Home page
├── layout.tsx            # Root layout
├── product/[id]/         # Product detail page
├── sell/                 # Create product page
├── profile/              # User profile
├── chat/                 # Messaging pages
├── favorites/            # Saved products
└── my-listings/          # User's products

components/
├── product-card.tsx      # Product card component
├── header.tsx            # Top navigation
├── bottom-nav.tsx        # Mobile bottom navigation
├── empty-state.tsx       # Empty state UI
├── advanced-filters.tsx  # Filtering component
├── ui/                   # Shadcn UI components
└── ...

lib/
├── database.ts           # Database service layer
├── store.tsx             # App state management
├── upload.ts             # File upload utilities
├── supabase/             # Supabase client config
├── error-handler.ts      # Error handling utilities
├── recently-viewed.ts    # Recently viewed tracking
└── i18n.tsx              # Bilingual support

scripts/
├── 000_complete_schema.sql       # Database schema
├── 001_storage_policies.sql      # Storage permissions
└── 002_sample_data.sql           # Test data
```

---

## 🛠️ Key Technologies

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | Full-stack React framework |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling |
| **Supabase** | Backend & authentication |
| **PostgreSQL** | Database |
| **jest** | Testing |

---

## 📱 Mobile-First Design

- Adaptive layouts for mobile, tablet, desktop
- Touch-friendly interface
- Progressive Web App (PWA) ready
- Optimized performance for slow networks

---

## 🚀 Deployment to Vercel

### Option 1: Automatic Deployment (Recommended)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Dukanen marketplace v1.0"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Environment Variables**
   In Vercel project settings:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your site is live! 🎉

### Option 2: Manual Deployment

1. **Build the app**
   ```bash
   pnpm build
   ```

2. **Deploy to your hosting** (Heroku, Railway, etc.)
   ```bash
   # Follow your hosting provider's deployment guide
   ```

---

## 🧪 Testing

### Run Tests
```bash
pnpm test                 # Run all tests
pnpm test:watch         # Watch mode
pnpm test:coverage      # Coverage report
```

### Type Checking
```bash
pnpm exec tsc --noEmit
```

### Build Check
```bash
pnpm build
```

---

## 🔧 Available Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm test             # Run tests
pnpm test:watch       # Watch mode testing
pnpm test:coverage    # Generate coverage report
pnpm lint             # Lint code (if configured)
```

---

## 📚 Database Schema

### Main Tables
- **profiles** - User accounts and info
- **products** - Marketplace listings
- **favorites** - Bookmarked products
- **conversations** - Chat threads
- **messages** - Chat messages
- **reviews** - Product ratings
- **product_reports** - Abuse reports

All tables have Row Level Security (RLS) policies for data privacy.

---

## 🔐 Security Features

✅ **Row Level Security** - Users can only access their own data  
✅ **Supabase Auth** - Secure authentication  
✅ **File Upload Validation** - Server-side file type checking  
✅ **CSRF Protection** - Cross-site request forgery prevention  
✅ **API Error Handling** - Secure error responses  
✅ **Environment Variables** - Sensitive data protection  

---

## 🎨 Customization

### Colors & Theme
Edit `app/globals.css` or Tailwind config

### Languages
Add new languages in `lib/i18n.tsx`

### Categories
Update categories in `lib/store.tsx`

### Cities
Modify city list in `lib/store.tsx`

---

## 📊 Performance Tips

- ✅ Image optimization (Next.js Image)
- ✅ Code splitting
- ✅ Lazy loading
- ✅ Database query optimization
- ✅ Caching strategies

---

## 🐛 Troubleshooting

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next node_modules pnpm-lock.yaml
pnpm install
pnpm build
```

### Database Issues
- Verify `.env.local` has correct Supabase URL and key
- Check that SQL migrations were executed
- Ensure storage buckets exist and are public

### Upload Not Working
- Run `scripts/001_storage_policies.sql` in Supabase
- Verify storage buckets are public
- Check browser console (F12) for errors

---

## 📞 Support

For issues, feature requests, or questions:
- Create an issue on GitHub
- Check existing discussions
- Review the documentation

---

## 📄 License

MIT License - Feel free to use for your own projects!

---

## 🙏 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

**Built for South Sudan. Empowering e-commerce. 🚀**

Last updated: April 18, 2026
