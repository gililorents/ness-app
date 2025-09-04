import React , {useState} from "react";
import { TextField, Button, Card, CardContent, Typography, Box } from '@mui/material';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from "../redux/store";
import { loginUser } from "../redux/user.slice";


const Login = () => {
    const dispatch = useDispatch<AppDispatch>();
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ userName?: string; password?: string; general?: string }>({});
  const navigate = useNavigate();


   const handleLogin = async() => {
    const newErrors: { userName?: string; password?: string; general?: string } = {};
    if (!userName) newErrors.userName = 'Username is required';
    if (!password) newErrors.password = 'Password is required';

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
        const result = await dispatch(
        loginUser({ userName, password })
      );
    }
        //  navigate("/DisplayChat");
  navigate("/DisplayChat");

  };
 return (
  <>
  <h2>whlecome to ypur chat gpt</h2>
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        bgcolor: '#f5f5f5',
      }}
    >
      <Card sx={{ minWidth: 300, padding: 2 }}>
        <CardContent>
          <Typography variant="h5" component="div" gutterBottom>
            Login
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Username"
              variant="outlined"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              error={!!errors.userName}
              helperText={errors.userName}
            />
            <TextField
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!errors.password}
              helperText={errors.password}
            />
            <Button variant="contained" color="primary" onClick={handleLogin}>
              Login
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  </>
  );
}

export default Login;