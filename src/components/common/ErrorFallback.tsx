import { Button, Flex } from "antd";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router-dom";

/** A page chunk failed to download — usually a new deployment replaced the old files. */
const isChunkLoadError = (error: unknown) =>
  error instanceof Error &&
  /dynamically imported module|Importing a module script failed|Failed to fetch|Loading chunk/i.test(error.message);

/**
 * Router error boundary (errorElement). Shows a friendly message instead of a blank screen.
 * Technical details are shown only in development so nothing internal leaks in production.
 * Plain markup on purpose: antd's <Result> bundles large illustrations into the main bundle.
 */
const ErrorFallback = () => {
  const error = useRouteError();
  const navigate = useNavigate();

  const reload = () => window.location.reload();
  const goHome = () => navigate("/", { replace: true });

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <div className="not-found">
        <div className="not-found-code">404</div>
        <h1>Out of frame</h1>
        <p>The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.</p>
        <Button type="primary" size="large" onClick={goHome}>
          Back to safety
        </Button>
      </div>
    );
  }

  if (isChunkLoadError(error)) {
    return (
      <div className="not-found" role="alert">
        <h1>A newer version is available</h1>
        <p>Reload the page to continue.</p>
        <Button type="primary" size="large" onClick={reload}>
          Reload
        </Button>
      </div>
    );
  }

  const detail = import.meta.env.DEV
    ? isRouteErrorResponse(error)
      ? `${error.status} ${error.statusText}`
      : error instanceof Error
        ? error.message
        : String(error)
    : null;

  return (
    <div className="not-found" role="alert">
      <h1>Something went wrong</h1>
      <p>{detail ?? "Please try again. If it keeps happening, contact the contest office."}</p>
      <Flex gap={8} justify="center">
        <Button size="large" onClick={goHome}>
          Go to home
        </Button>
        <Button type="primary" size="large" onClick={reload}>
          Try again
        </Button>
      </Flex>
    </div>
  );
};

export default ErrorFallback;
