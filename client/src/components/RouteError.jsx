import { isRouteErrorResponse, useRouteError, Link } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? error.data
    : "Something went wrong loading this page.";

  return (
    <>
      <h1>Something went wrong</h1>
      <p className="error">{message}</p>
      <Link to="/">Back to home</Link>
    </>
  );
}
