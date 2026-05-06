import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token'); // Token irukka nu check panrom

  const handleLogout = () => {
    localStorage.removeItem('token'); // Token-ai delete panrom
    navigate('/login');
  };

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">Mini SaaS Store</Link>
        <div className="space-x-4 flex items-center">
          <Link to="/" className="hover:text-blue-200">Templates</Link>
          
          {/* Token irundhal mattum Favorites & Logout kaattuvom */}
          {token ? (
            <>
              <Link to="/favorites" className="hover:text-blue-200">Favorites</Link>
              <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded font-semibold hover:bg-red-600">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-blue-200">Login</Link>
              <Link to="/register" className="bg-white text-blue-600 px-4 py-2 rounded font-semibold hover:bg-gray-100">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}