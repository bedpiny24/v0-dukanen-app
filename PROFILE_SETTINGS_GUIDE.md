# Profile & Settings Management Guide

Complete implementation for user profile picture uploads and expanded profile settings control.

## What Was Added

### 1. Database Schema Updates
- **New columns on `profiles` table:**
  - `profile_picture_url` (text, nullable) — Stores Vercel Blob URL for user's profile picture
  - `bio` (text, nullable) — User-written bio/about section
- **New RLS policy:** `profiles_update_own` — Allows users to update their own profile picture and bio

### 2. New Components & Pages

#### `components/profile-picture-upload.tsx`
- Drag-and-drop image uploader with preview
- File validation (JPEG, PNG, WebP, max 5MB)
- Shows upload progress
- Displays current picture with option to remove
- Integrates with `/api/upload-profile-picture` endpoint

#### `app/settings/profile/page.tsx`
- Full settings form with:
  - Profile picture upload
  - Name, phone, city, neighborhood, language
  - Bio/about text area
  - Save button with loading state
  - Success/error notifications
- Mobile-responsive design with card layout
- Bilingual (English/Arabic) labels

#### `app/api/upload-profile-picture/route.ts`
- Handles multipart form-data file uploads
- Validates auth and file type
- Uploads to Vercel Blob (private storage)
- Deletes old picture when replacing
- Returns signed URL for client
- Updates Supabase profile with new URL

### 3. Updated Existing Components

#### `lib/store.tsx` — Profile Type
- Added `profilePictureUrl: string | null`
- Added `bio: string | null`
- Updated `fetchProfile()` to load new fields from database

#### `components/header.tsx`
- Added user profile picture avatar in top-right menu
- Shows initials fallback if no picture
- Dropdown menu links to `/profile` and `/settings/profile`
- Displays user name and phone in dropdown

#### `app/profile/page.tsx`
- Displays profile picture (circular, 64×64px) with verified badge
- Shows bio section if populated
- Edit Profile button links to `/settings/profile`
- Full contact card layout with verified indicator

### 4. Dependencies Installed
- `@vercel/blob` — For file storage and CDN delivery

## Integration Checklist

### ✅ Environment Setup
- Ensure `BLOB_READ_WRITE_TOKEN` is set in your Vercel project (auto-configured if using Vercel Blob integration)
- If running locally, add to `.env.local`:
  ```bash
  BLOB_READ_WRITE_TOKEN=your_token_here
  ```

### ✅ Database Migration Applied
The migration automatically:
- Added `profile_picture_url` and `bio` columns
- Created RLS policy for user profile updates
- Reloaded PostgREST schema

No manual SQL needed.

### ✅ File Routes
New routes now available:
- `GET /settings/profile` — Edit profile form
- `POST /api/upload-profile-picture` — Upload handler

### ✅ Type Safety
All TypeScript types updated. Build passes with zero errors.

## How Users Access It

### Flow 1: Upload Profile Picture
1. User clicks profile avatar in top-right header
2. Selects "Settings"
3. Lands on `/settings/profile`
4. Drags image into upload zone or clicks to select
5. Preview shown before upload
6. Clicks "Save" to persist
7. Picture appears in header immediately

### Flow 2: View Profile with Picture
1. User clicks "Profile" in header menu
2. Sees profile card with picture, name, phone
3. Clicks "Edit Profile" to go to settings
4. Bio section displays if filled in

## Styling Notes

- Profile pictures are rounded (32px radius) and displayed at 64×64px in profile view, 32×32px in header menu
- Uses `object-cover` to maintain aspect ratio
- Fallback avatar shows user initials on green background if no picture
- Upload component has drag-drop visual feedback (dashed border, highlight on drag)
- Settings form uses card layout matching existing design
- All form inputs use existing shadcn/ui components

## Testing Checklist

- [ ] Upload a profile picture (JPEG, PNG, or WebP under 5MB)
- [ ] Refresh page — picture persists
- [ ] Upload a new picture — old one is replaced and deleted from Blob storage
- [ ] Edit name, phone, city — all saved to database
- [ ] Write bio — displays on profile page
- [ ] Verify picture appears in header dropdown
- [ ] Test on mobile — responsive layout
- [ ] Try removing picture — resets to initials fallback
- [ ] Test with slow network — progress indicator shows

## Rollback Steps (if needed)

If you need to remove profile picture feature:

1. Delete `/app/settings/profile/page.tsx`
2. Delete `/app/api/upload-profile-picture/route.ts`
3. Delete `/components/profile-picture-upload.tsx`
4. Revert changes in `components/header.tsx` (remove user menu, keep notifications)
5. Revert changes in `app/profile/page.tsx` (remove picture display)
6. Keep database columns (`profile_picture_url`, `bio`) — they don't hurt if unused
7. Remove `@vercel/blob` dependency: `pnpm remove @vercel/blob`

## Future Enhancements

- Image cropping before upload
- Picture gallery with multiple photos
- Profile completeness indicator
- Public profile URLs (e.g., `/seller/john-doe`)
- Profile background image
- Seller badges/verification UI
