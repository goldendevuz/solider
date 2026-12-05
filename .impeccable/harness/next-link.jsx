import React from "react";
export default React.forwardRef(({ href, prefetch, replace, scroll, ...p }, ref) => <a ref={ref} href={typeof href === "string" ? href : "#"} {...p} onClick={(e) => { e.preventDefault(); p.onClick?.(e); }} />);
