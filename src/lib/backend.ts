import {
  createClient,
  type BackendClient,
} from '@aws-amplifygen3/backend-client-js';
import type { Database } from '@/lib/db.types';

/**
 * Backend URL: public by nature (it is the API origin). The default is this app's
 * production backend; override it in `.env.local` to point at `aws amplifygen3 local run`.
 */
export const BACKEND_URL: string =
  process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL ||
  'https://cerogrados.backend.amplify.app';

/**
 * Branch publishable key: safe to ship to the browser (it only grants the `anon`
 * role, and every table is protected by row-level security). It is NOT hardcoded.
 */
const PUBLISHABLE_KEY: string =
  process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY || '';

/** False until the publishable key is provided; the UI degrades to read-only zeros. */
export const IS_BACKEND_CONFIGURED: boolean = PUBLISHABLE_KEY.length > 0;

export const BACKEND_NOT_CONFIGURED_MESSAGE =
  'Falta configurar NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY. Agrégala en .env.local (o en las variables de entorno de Amplify) y reinicia.';

let client: BackendClient<Database> | null = null;

/** Lazily-created singleton. Browser only: it keeps the user session. */
export function backend(): BackendClient<Database> {
  if (!IS_BACKEND_CONFIGURED) {
    throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
  }
  if (!client) {
    client = createClient<Database>(BACKEND_URL, PUBLISHABLE_KEY, {
      auth: { locale: 'es' },
    });
  }
  return client;
}
