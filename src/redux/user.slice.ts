import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { login } from '../services/user';
import { authState } from '../types/user.type';


const initialState: authState = {
  userName: '',
  password: '',
  token: null
};

export const loginUser = createAsyncThunk<
  { token: string }, // טיפוס התוצאה המוחזרת
  { userName: string; password: string } // פרמטרים שהפונקציה מקבלת
>("user/login", async ({ userName, password }) => {
  const response = await login(userName, password);
  return response;
});

const categorySlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        state.token = action.payload.token;
        localStorage.setItem("token", state.token);
        state.userName = action.meta.arg.userName;
      })
  },
});

export default categorySlice.reducer;