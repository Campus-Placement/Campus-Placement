import { useEffect } from 'react';

// A simple loading spinner for the splash screen
const LoadingSpinner = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center space-y-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin text-blue-400 mx-auto"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
            <p className="text-xl text-gray-300 font-mono">Loading Portal...</p>
        </div>
    </div>
);


export default function Index() {

  // This effect runs as soon as the component loads
  useEffect(() => {
    // Check if an authentication token exists in the browser's local storage
    const token = localStorage.getItem('token');

    // Use a short delay to prevent a jarring flash of content
    const timer = setTimeout(() => {
      if (token) {
        // If a token exists, the user is likely logged in.
        // Redirect them to the main home page using a full URL.
        window.location.href = `${window.location.origin}/home`;
      } else {
        // If no token exists, the user is not logged in.
        // Redirect them to the login page using a full URL.
        window.location.href = `${window.location.origin}/login`; 
      }
    }, 500); // 0.5 second delay

    // Cleanup the timer if the component unmounts
    return () => clearTimeout(timer);
  }, []); // The empty array ensures this effect runs only once

  // Display a loading spinner while the check is happening
  return <LoadingSpinner />;
}

