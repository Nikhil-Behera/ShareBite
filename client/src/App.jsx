import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BrowsePage from './pages/BrowsePage';
import FoodDetailPage from './pages/FoodDetailPage';
import DonatePage from './pages/DonatePage';
import EditPostPage from './pages/EditPostPage';
import MyPostsPage from './pages/MyPostsPage';
import MyRequestsPage from './pages/MyRequestsPage';
import ProfilePage from './pages/ProfilePage';

const App = () => {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/food/:id" element={<FoodDetailPage />} />

        {/* Donor-only routes */}
        <Route
          path="/donate"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <DonatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/food/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <EditPostPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-posts"
          element={
            <ProtectedRoute allowedRoles={['donor']}>
              <MyPostsPage />
            </ProtectedRoute>
          }
        />

        {/* Receiver-only routes */}
        <Route
          path="/my-requests"
          element={
            <ProtectedRoute allowedRoles={['receiver']}>
              <MyRequestsPage />
            </ProtectedRoute>
          }
        />

        {/* Both roles */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center px-4">
              <span className="text-7xl">🫙</span>
              <h1 className="text-2xl font-bold text-dark">Page not found</h1>
              <p className="text-muted text-sm">Looks like this page went hungry.</p>
              <a href="/" className="btn-primary mt-2">Go Home</a>
            </div>
          }
        />
      </Route>
    </Routes>
  );
};

export default App;
