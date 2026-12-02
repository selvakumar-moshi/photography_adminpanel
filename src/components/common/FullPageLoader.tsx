import BrandMark from "./BrandMark";

/** Branded loading state. `fullscreen` for the very first paint; inline otherwise (inside the shell). */
const FullPageLoader = ({ fullscreen = false }: { fullscreen?: boolean }) => (
  <div className={`page-loader${fullscreen ? " is-fullscreen" : ""}`} role="status" aria-label="Loading">
    <span className="page-loader-mark">
      <BrandMark size={40} showText={false} />
    </span>
  </div>
);

export default FullPageLoader;
