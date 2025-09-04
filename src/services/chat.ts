import axios from 'axios';

export const message = async (payload: { encryptedMessage: string; encryptedAesKey: string; iv: string }): Promise<{ message: string }> => {
  try {
    const response = await axios.post("chat/messages", payload);
    return { message: 'ok' };
  } catch (error) {
    console.error('Error connecting to server:', error);
    return { message: '' };
  }
};
