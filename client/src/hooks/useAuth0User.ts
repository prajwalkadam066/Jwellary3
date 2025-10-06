import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';

interface Auth0User {
  id: string;
  name: string;
  email: string;
  picture?: string;
  emailVerified?: boolean;
}

export const useAuth0User = () => {
  const { 
    isLoading, 
    isAuthenticated, 
    user, 
    getAccessTokenSilently,
    loginWithRedirect,
    logout
  } = useAuth0();
  
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // Get access token for API calls
  useEffect(() => {
    const getToken = async () => {
      if (isAuthenticated) {
        try {
          const token = await getAccessTokenSilently({
            authorizationParams: {
              audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            },
          });
          setAccessToken(token);
        } catch (error) {
          console.error('Error getting access token:', error);
        }
      }
    };

    getToken();
  }, [isAuthenticated, getAccessTokenSilently]);

  // Transform Auth0 user to our user format
  const transformedUser: Auth0User | null = user ? {
    id: user.sub || '',
    name: user.name || '',
    email: user.email || '',
    picture: user.picture,
    emailVerified: user.email_verified
  } : null;

  // API helper function with authentication
  const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
    if (!accessToken) {
      throw new Error('No access token available');
    }

    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  };

  return {
    isLoading,
    isAuthenticated,
    user: transformedUser,
    accessToken,
    loginWithRedirect,
    logout,
    authenticatedFetch,
  };
};