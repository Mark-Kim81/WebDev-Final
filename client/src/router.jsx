import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import RouteError from "./components/RouteError";
import Home from "./pages/Home";
import HomeTrash from "./pages/HomeTrash";
import DeckDetail from "./pages/DeckDetail";
import DeckTrash from "./pages/DeckTrash";
import Study from "./pages/Study";
import NotFound from "./pages/NotFound";
import {
  homeLoader,
  homeTrashLoader,
  deckLoader,
  deckTrashLoader,
} from "./loaders";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    hydrateFallbackElement: <p>Loading...</p>,
    children: [
      {
        index: true,
        element: <Home />,
        loader: homeLoader,
        errorElement: <RouteError />,
      },
      {
        path: "trash",
        element: <HomeTrash />,
        loader: homeTrashLoader,
        errorElement: <RouteError />,
      },
      {
        path: "decks/:id",
        element: <DeckDetail />,
        loader: deckLoader,
        errorElement: <RouteError />,
      },
      {
        path: "decks/:id/trash",
        element: <DeckTrash />,
        loader: deckTrashLoader,
        errorElement: <RouteError />,
      },
      {
        path: "decks/:id/study",
        element: <Study />,
        loader: deckLoader,
        errorElement: <RouteError />,
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
