export const environment = {
  production: false,
  loginTerminalUrl: 'http://localhost:4200',
  currentAppUrl: 'http://localhost:4207',
  // Supabase project (see supabase/README.md for the schema this expects). The anon/
  // publishable key is meant to be public — it has no access except through row-level
  // security and the SECURITY DEFINER RPCs in supabase/migrations; never put the
  // service_role/secret key here.
  supabaseUrl: 'https://wnlmustytpabpximgqrp.supabase.co',
  supabaseAnonKey: 'sb_publishable_vemo62Uwah15hMExQ2X1Kg_PhWtSG8v',
  // Base path for the Netlify Functions that proxy Echo/Lili's AI connections
  // (netlify/functions/ai.mts) so provider API keys never reach the browser.
  //
  // `ng serve` alone has no handler for this path. `netlify dev`'s combined proxy was
  // tried and rejected here because it broke Angular's Vite-based dev server's ES
  // module responses — so local dev instead runs two independent servers: `ng serve`
  // on 4207 (as usual) and `netlify functions:serve` on 9999 for just this function
  // (see netlify/functions/README.md "Local testing"). Absolute URL, cross-origin,
  // with CORS enabled on the function for exactly this case.
  aiFunctionsUrl: 'http://localhost:9999/.netlify/functions/ai',
};

