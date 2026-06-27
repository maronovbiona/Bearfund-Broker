// Local data stub - replace with your real backend (Firestore, Supabase, etc.)
// All methods return empty arrays/objects so the UI renders without crashing

const makeEntity = () => ({
  filter: () => Promise.resolve([]),
  list: () => Promise.resolve([]),
  get: () => Promise.resolve(null),
  create: async (data) => ({ id: Date.now().toString(), ...data }),
  update: async (id, data) => ({ id, ...data }),
  delete: async () => ({}),
});

export const User = makeEntity();
export const CopyTrade = makeEntity();
export const Deposit = makeEntity();
export const Withdrawal = makeEntity();
export const Notification = makeEntity();
export const Trader = makeEntity();
export const WalletAddress = makeEntity();
export const SupportTicket = makeEntity();
