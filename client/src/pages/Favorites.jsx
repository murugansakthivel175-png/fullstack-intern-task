import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const navigate = useNavigate();
  
  // Local storage-il irundhu token edukurom
  const token = localStorage.getItem('token');

  useEffect(() => {
    // Login aagalaina login page-kku anuppiduvom (Protected Route)
    if (!token) {
      navigate('/login');
      return;
    }
    fetchFavorites();
  }, [token, navigate]);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/favorites', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(response.data);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const handleRemoveFavorite = async (templateId) => {
    try {
      // Namma backend logic padi thirumba adhe route-ai call panna adhu remove aagidum
      await axios.post(`http://localhost:5000/api/favorites/${templateId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFavorites(); // List-ai refresh panrom
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  return (
    <div className="px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">My Favorite Templates</h1>

      {favorites.length === 0 ? (
        <div className="text-center mt-10">
          <p className="text-gray-500 text-lg mb-4">You haven't added any templates to your favorites yet.</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700"
          >
            Browse Templates
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(template => (
            <div key={template.id} className="bg-white border rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
              <img 
                src={template.thumbnail_url} 
                alt={template.name} 
                className="w-full h-48 object-cover bg-gray-200" 
                onError={(e) => {
                  e.target.onerror = null; 
                  e.target.src = `https://placehold.co/600x400/eeeeee/31343c?text=${template.name.replace(/ /g, '+')}`;
                }} 
              />
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-xl font-bold text-gray-800">{template.name}</h2>
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-semibold">
                    {template.category}
                  </span>
                </div>
                <p className="text-gray-600 flex-1 mb-4">{template.description}</p>
                <button 
                  onClick={() => handleRemoveFavorite(template.id)}
                  className="w-full py-2 rounded font-bold transition-colors bg-red-500 text-white hover:bg-red-600"
                >
                  Remove from Favorites
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}