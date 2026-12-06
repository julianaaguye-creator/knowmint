import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Read VITE_ variables from both .env files and the Cloudflare build environment.
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const supabaseUrl = env.VITE_SUPABASE_URL || ''
  const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || ''

  // Fail the production build instead of silently deploying an app with disabled accounts.
  if (mode === 'production' && (!supabaseUrl || !supabasePublishableKey)) {
    throw new Error(
      'Missing Supabase build variables: VITE_SUPABASE_URL and/or VITE_SUPABASE_PUBLISHABLE_KEY. Configure both in the Cloudflare Production build variables.',
    )
  }

  return {
    plugins: [react()],
    // Explicitly embed the public Supabase connection values in the browser bundle.
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(supabaseUrl),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(supabasePublishableKey),
    },
  }
})
