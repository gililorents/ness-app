import axios from 'axios';

export const login = async (userName: string, password: string): Promise<{ token: string }> => {
  try {
    const response = await axios.post("api/login", {
      userName,
      password,
    });
    return { token: response.data };
  }
  catch (error) {
    console.error('Error connecting to server:', error);
    return { token: '' };
  }
};
