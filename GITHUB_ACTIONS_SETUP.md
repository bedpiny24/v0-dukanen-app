# GitHub Actions Setup Guide

## Automated Repository Sync

This workflow automatically syncs your code from the v0 repository to your new GitHub repository and triggers Vercel deployments.

## Setup Steps

### 1. Create a Personal Access Token (PAT)

1. Go to https://github.com/settings/tokens/new
2. Click **Generate new token** → **Generate new token (classic)**
3. Set these permissions:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `workflow` (Update GitHub Actions workflows)
4. Click **Generate token**
5. **Copy the token** (you'll only see it once)

### 2. Add Token to Current Repository

1. Go to: https://github.com/bedpiny24/v0-dukanen-app
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `NEW_REPO_TOKEN`
5. Value: Paste the token you created
6. Click **Add secret**

### 3. Update Workflow File

The workflow file is already created at `.github/workflows/sync-to-new-repo.yml`

It will:
- Trigger on every push to `main` or `v0/**` branches
- Automatically push code to `https://github.com/bedpiny24/Dukanen-marketplace-.git`
- Keep both repositories in sync
- Trigger Vercel deployments on the new repo (once connected)

### 4. Connect New Repo to Vercel

1. Go to https://vercel.com/dashboard
2. Create a new project or update existing
3. Import repository: `bedpiny24/Dukanen-marketplace-`
4. Deploy (Vercel will auto-deploy on every push)

## Verification

After setup, every push to your v0 repo will:
1. ✅ Sync code to new repo automatically
2. ✅ Trigger GitHub Actions workflow
3. ✅ Deploy to Vercel (if connected)

## Troubleshooting

If sync fails:
- Check the **Actions** tab in your current repo
- Look at the workflow run logs
- Verify the PAT token is still valid
- Check that the new repo exists and is accessible

## Disabling

To stop syncing:
1. Go to `.github/workflows/sync-to-new-repo.yml`
2. Delete the file or disable the workflow in Actions settings
