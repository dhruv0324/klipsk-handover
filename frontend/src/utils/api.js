export const authorizedFetch = async (url, options = {}) => {
  const token = localStorage.getItem("token");
  
  if (!token) {
    // Redirect to login if no token
    window.location.href = '/login';
    return;
  }

  let headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
  };

  // Only set Content-Type if not FormData
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // If token is expired (403 or 401)
    if (response.status === 403 || response.status === 401) {
      // Clear the invalid token
      localStorage.removeItem("token");
      // Redirect to login
      window.location.href = '/login';
      return;
    }

    return response;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};