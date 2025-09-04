import axios from "axios";
// import { clearToken, setToken } from "../redux/auth.slice";
import { store } from "../redux/store";

const axiosConfig = () => {
  axios.defaults.headers.common["Content-Type"] = "application/json";
  axios.defaults.baseURL = "https://localhost:5000";
  let token = store.getState().users.token;
  if (!token) {
    token = localStorage.getItem("token");
    if (token) {
      // store.dispatch(setToken(token));
    }
  }

  if (token) {
    axios.defaults.headers.common["Authorization"] = "Bearer " + token;
  }

};

export default axiosConfig;
