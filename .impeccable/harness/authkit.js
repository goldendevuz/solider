const user = { id: "user_demo", firstName: "Sinov", lastName: "Hisobi", email: "sinov@example.uz", profilePictureUrl: null };
export const useAuth = () => ({ user: window.__guest ? null : user, loading: false, organizationId: undefined, entitlements: [], signOut: async () => {}, refreshAuth: async () => {}, switchToOrganization: async () => {} });
export const useAccessToken = () => ({ accessToken: "demo", loading: false, getAccessToken: async () => "demo", refresh: async () => "demo" });
export const useTokenClaims = () => ({});
export const AuthKitProvider = ({ children }) => children;
