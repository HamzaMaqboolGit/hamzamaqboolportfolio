import Link from "next/link";
export default function NotFound() {
  return (
    <main className="section page-space">
      <p>404</p>
      <h1 className="page-title">A little off the path.</h1>
      <p>This page could not be found.</p>
      <Link className="button" href="/">
        Back home
      </Link>
    </main>
  );
}
