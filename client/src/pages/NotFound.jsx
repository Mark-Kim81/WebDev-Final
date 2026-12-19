import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <>
      <h1>404 - Page not found</h1>
      <p>No page matches that URL.</p>
      <Link to="/">Back to home</Link>
    </>
  );
}
