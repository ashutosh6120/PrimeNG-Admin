import type { User } from '../interfaces/user.interface';

export const MOCK_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

export const MOCK_USER: User = {
  id: 1,
  name: 'Hwasa',
  email: 'admin@example.com',
  role: 'admin',
  token: 'mock-jwt-token-123',
};