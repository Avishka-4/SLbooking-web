import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { AdminProvider } from './contexts/AdminContext';
import { LikedPostsProvider } from './contexts/LikedPostsContext';
import { ReviewsProvider } from './contexts/ReviewsContext';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <LikedPostsProvider>
          <ReviewsProvider>
            <RouterProvider router={router} />
            <Toaster />
          </ReviewsProvider>
        </LikedPostsProvider>
      </AdminProvider>
    </AuthProvider>
  );
}