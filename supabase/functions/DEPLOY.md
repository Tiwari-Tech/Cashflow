# Edge Function Deployment Guide

## Quick Fix for CORS Issues

The `generate-insights` edge function has been updated with proper CORS handling:
- ✅ Added `Access-Control-Allow-Methods: POST, OPTIONS`
- ✅ Changed OPTIONS response to return `'ok'` with status 200 (instead of null)
- ✅ Kept `Access-Control-Allow-Origin: *` for maximum compatibility

## Deploy the Function

From your project root, run:

```powershell
# Install Supabase CLI if you haven't already
# npm install -g supabase

# Login to Supabase (one-time setup)
supabase login

# Link your project (replace with your project ref)
supabase link --project-ref cjeuygypuddcixgckudj

# Deploy the function
supabase functions deploy generate-insights
```

## Set Required Secrets (Optional)

If you want to use OpenAI or Lovable AI gateway, set the secrets:

```powershell
# For OpenAI (recommended)
supabase secrets set OPENAI_API_KEY=sk-...

# OR for Lovable gateway
supabase secrets set LOVABLE_API_KEY=...
```

If you don't set any secrets, the function will use local heuristic fallback (which still works fine).

## Verify Deployment

After deployment:

1. Open your Vercel app: https://cashflow-ruddy-theta.vercel.app
2. Navigate to Dashboard
3. Click "Generate Insights"
4. Check browser console - the CORS errors should be gone

## Troubleshooting

If CORS errors persist:

1. **Check the function is deployed**: Go to Supabase dashboard → Edge Functions → verify `generate-insights` shows recent deployment
2. **Check browser cache**: Hard refresh (Ctrl+Shift+R) or open in incognito
3. **Check logs**: In Supabase dashboard → Edge Functions → generate-insights → Logs
4. **Verify Vercel env vars**: Make sure these are set in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`

## Alternative: Test Locally

```powershell
# Serve functions locally
supabase functions serve generate-insights

# Then update your .env to point to local function:
# VITE_SUPABASE_URL=http://localhost:54321
```

---

**Note**: The frontend already uses `supabase.functions.invoke()` which is the correct way to call edge functions. No frontend changes needed.
