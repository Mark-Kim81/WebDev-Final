import { Link, Outlet, useNavigation } from "react-router-dom";

export default function App() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  return (
    <div className="app">
      <header className="nav">
        <Link to="/" className="brand">
          Active reCall
        </Link>
      </header>
      <main className={isLoading ? "pending" : ""}>
        <Outlet />
      </main>
    </div>
  );
}
