import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';

const RootLayout = () => {
  const { pathname } = useLocation();

  // Auth pages don't need the full padded layout
  const isAuthPage = ['/login', '/register'].includes(pathname);

  return (
    <div className="min-h-screen bg-app-bg font-poppins">
      <Navbar />
      <main className={isAuthPage ? '' : 'pt-20'}>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default RootLayout;
