const r = { push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {} };
export const useRouter = () => r;
export const usePathname = () => window.__path || "/";
export const useParams = () => window.__params || {};
export const useSearchParams = () => new URLSearchParams();
export const redirect = () => {}; export const notFound = () => {};
