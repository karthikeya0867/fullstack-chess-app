import { Navigate } from "react-router-dom";
import LandingPage from "./LandingPage.jsx";
import Play from "./Play.jsx";

const routes = [
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/play',
    element: <Play />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
];

export default routes;
