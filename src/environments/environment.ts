export const environment = {
  production: true,
  // Placeholders — confirm the real LoginTerminal/Pivot production URLs and Netlify
  // subdomain before deploying (projectDocs/10-ENVIRONMENT-AND-DEPLOYMENT.md, 14-OPEN-QUESTIONS.md).
  loginTerminalUrl: 'https://ltscan.netlify.app',
  currentAppUrl: 'https://pivot-sanrachna.netlify.app',
  // Supabase project (see supabase/README.md for the schema this expects). The anon/
  // publishable key is meant to be public — it has no access except through row-level
  // security and the SECURITY DEFINER RPCs in supabase/migrations; never put the
  // service_role/secret key here.
  supabaseUrl: 'https://wnlmustytpabpximgqrp.supabase.co',
  supabaseAnonKey: 'sb_publishable_vemo62Uwah15hMExQ2X1Kg_PhWtSG8v',
  // Base path for the Netlify Functions that proxy Echo/Lili's AI connections
  // (netlify/functions/ai.mts) so provider API keys never reach the browser.
  aiFunctionsUrl: '/.netlify/functions/ai',
};

