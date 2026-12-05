import React, { Suspense, lazy } from "react";
export default function dynamic(load, opts = {}) {
  const L = lazy(async () => { const m = await load(); return { default: m.default || m }; });
  return (props) => <Suspense fallback={opts.loading ? opts.loading({}) : null}><L {...props} /></Suspense>;
}
