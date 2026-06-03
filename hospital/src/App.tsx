import { createBrowserRouter, RouterProvider } from "react-router";
import Home from "./pages/Home";
import CreateRoomPage from "./pages/CreateRoomPage";
import CreatePatientPage from "./pages/CreatePatientPage";
import RoomAssignmentPage from "./pages/RoomAssignmentPage";
import RoomStatusPage from "./pages/RoomStatusPage";
import PatientLogPage from "./pages/PatientLogPage";
import PatientDischargePage from "./pages/PatientDischargePage"; 


//aquí definimos las rutas de nuestra aplicación, cada ruta tiene un PATH que es lo que se verá 
//en la url  y un ELEMENTO que es a la página de react que se mostrará al acceder a esa ruta
//{ path: "/rooms/new", element: <CreateRoomPage /> }
const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/rooms/new", element: <CreateRoomPage /> },
  { path: "/patients/new", element: <CreatePatientPage /> },
  { path: "/admissions/new", element: <RoomAssignmentPage /> },
  { path: "/rooms/status", element: <RoomStatusPage /> },
  { path: "/patients/history", element: <PatientLogPage /> },
  { path: "/patients/discharge", element: <PatientDischargePage /> }
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;