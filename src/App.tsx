import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from './components/Login';
import DisplayChat from "./components/DisplayChat";
import axiosConfig from "./config/axios";

function App() {
  axiosConfig();
  return (
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/DisplayChat" element={<DisplayChat />} />
        </Routes>
      </Router>
  );
}

export default App;
