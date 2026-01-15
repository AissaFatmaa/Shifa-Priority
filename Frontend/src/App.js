import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Profil from "./components/Profil";
import Register from "./components/Register";
import { userCurrent } from "./JS/userSlice/userSlice";
import PrivateRoute from "./Routes/PrivateRouter";
import Login from "./components/Login";
import Home from "./components/Home";
import Navbarr from "./components/Navbarr";
import 'bootstrap/dist/css/bootstrap.min.css';
import Ticket from "./components/Ticket";
import PatientInput from "./components/PatientInput";
import Dashboard from "./components/Dashboard";
function App() {
  const isAuth = localStorage.getItem("token");
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(userCurrent());
  });
function PatientFlow() {
  const [currentTicket, setCurrentTicket] = useState(null);

  const handleTicketGenerated = (ticket) => {
    setCurrentTicket(ticket);
  };

  const handleNewPatient = () => {
    setCurrentTicket(null);
  };

  return (
    <>
      {!currentTicket ? (
        <PatientInput onComplete={handleTicketGenerated} />
      ) : (
        <Ticket patient={currentTicket} onNewPatient={handleNewPatient} />
      )}
    </>
  );
}

  return (
    <div className="App">

     <Routes>
          <Route path="/" element={<PatientFlow />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    </div>
  );
}

export default App;
