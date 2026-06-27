// Base44 SDK client
// If running outside the Base44 platform, set VITE_BASE44_APP_ID in your .env file
import { appParams } from '@/lib/app-params';

let base44;

try {
  const { createClient } = await import('@base44/sdk');
  const { appId, token, functionsVersion, appBaseUrl } = appParams;

  base44 = createClient({
    appId,
    token,
    functionsVersion,
    serverUrl: '',
    requiresAuth: false,
    appBaseUrl,
  });
} catch (e) {
  // Fallback stub for environments where @base44/sdk is not available
  console.warn('Base44 SDK not available. Using stub client.');
  const noop = async () => [];
  const entityStub = () => ({
    filter: noop,
    list: noop,
    get: noop,
    create: noop,
    update: noop,
    delete: noop,
  });
  base44 = {
    entities: new Proxy({}, { get: entityStub }),
    auth: {
      me: async () => { throw new Error('Not authenticated'); },
      loginViaEmailPassword: noop,
      loginWithProvider: noop,
      register: noop,
      verifyOtp: noop,
      resendOtp: noop,
      logout: noop,
      redirectToLogin: noop,
      setToken: noop,
    },
  };
}

export { base44 };
