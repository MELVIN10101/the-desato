// Local Storage fallback when no online database is required
export const isFirebaseConfigured = () => {
  return false; // Turn off live firebase config indicator in Admin Panel
};

// Local storage menu listener with session event bindings
export const subscribeToMenu = (callback) => {
  // Try to load cached data on load
  const cachedData = localStorage.getItem('desato_menu_data');
  if (cachedData) {
    try {
      callback(JSON.parse(cachedData));
    } catch (e) {
      console.warn("Failed to parse cached menu data:", e);
    }
  }

  // Set up a custom event listener to handle updates within the session
  const handleStorageChange = () => {
    const updatedData = localStorage.getItem('desato_menu_data');
    if (updatedData) {
      try {
        callback(JSON.parse(updatedData));
      } catch (e) {
        console.warn("Failed to parse updated menu data:", e);
      }
    }
  };

  window.addEventListener('desato_menu_updated', handleStorageChange);

  // Return unsubscribe cleanup function
  return () => {
    window.removeEventListener('desato_menu_updated', handleStorageChange);
  };
};

// Save menu updates to localStorage
export const saveMenuToFirestore = async (data) => {
  localStorage.setItem('desato_menu_data', JSON.stringify(data));
  // Dispatch a custom event to notify the listener in the current session
  window.dispatchEvent(new Event('desato_menu_updated'));
};
