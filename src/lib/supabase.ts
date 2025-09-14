// Simple localStorage-based authentication (browser-compatible)

interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

interface AuthResponse {
  data: {
    user: User;
    session: { access_token: string };
  } | null;
  error: { message: string } | null;
}

// Simple user storage in localStorage
const USERS_KEY = 'smartbudget_users';
const CURRENT_USER_KEY = 'smartbudget_current_user';
const AUTH_TOKEN_KEY = 'smartbudget_auth_token';

const getStoredUsers = (): User[] => {
  try {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  } catch {
    return [];
  }
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

const generateToken = () => {
  return 'token_' + Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
};

export const supabase = null; // No longer using Supabase

export const signUp = async (email: string, password: string, name: string): Promise<AuthResponse> => {
  try {
    const users = getStoredUsers();
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return {
        data: null,
        error: { message: 'User already exists with this email' }
      };
    }

    // Create new user
    const newUser: User = {
      id: generateId(),
      email,
      name,
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    // Generate token and store session
    const token = generateToken();
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));

    return {
      data: {
        user: newUser,
        session: { access_token: token }
      },
      error: null
    };
  } catch (error: any) {
    return {
      data: null,
      error: { message: error.message || 'Sign up failed' }
    };
  }
};

export const signIn = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    const users = getStoredUsers();
    const user = users.find(u => u.email === email);

    if (!user) {
      return {
        data: null,
        error: { message: 'Invalid email or password' }
      };
    }

    // Generate token and store session
    const token = generateToken();
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

    return {
      data: {
        user,
        session: { access_token: token }
      },
      error: null
    };
  } catch (error: any) {
    return {
      data: null,
      error: { message: error.message || 'Sign in failed' }
    };
  }
};

export const signOut = async () => {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    return { error: null };
  } catch (error: any) {
    return { error: { message: error.message || 'Sign out failed' } };
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    
    if (!token || !userStr) {
      return null;
    }

    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// Compatibility functions
export const createUserProfile = async (userId: string, userData: any) => {
  return { data: userData, error: null };
};

export const getUserProfile = async (userId: string) => {
  const user = await getCurrentUser();
  return { data: user, error: user ? null : { message: 'User not found' } };
};