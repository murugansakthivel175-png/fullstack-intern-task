import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [favorites, setFavorites] = useState([]); // Favorite panna template ID-gal
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const navigate = useNavigate();
  
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchTemplates();
    if (token) {
      fetchFavorites(); // User login aagirundhal favorites-aiyum edukkum
    }
  }, [token]);

  const fetchTemplates = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/templates');
      setTemplates(response.data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchFavorites = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/favorites', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Favorite panna templates-oda ID-ai mattum thaniya oru array-vil vaikkurom
      const favIds = response.data.map(fav => fav.id);
      setFavorites(favIds);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const handleFavoriteToggle = async (templateId) => {
    if (!token) {
      alert('Please login to add to favorites!');
      navigate('/login');
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/favorites/${templateId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchFavorites(); // Action mudinchadhum favorites list-ai refresh panrom
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  // Bonus: Search & Filter Logic
  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === '' || template.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Backend-il irundhu unique categories-ai edukurom dropdown-kaga
  const uniqueCategories = [...new Set(templates.map(t => t.category))];

  return (
    <div className="px-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Available Templates</h1>

      {/* Bonus Features: Search and Filter */}
      <div className="max-w-3xl mx-auto mb-8 flex flex-col sm:flex-row gap-4">
        <input 
          type="text" 
          placeholder="Search templates..." 
          className="flex-1 border p-2 rounded shadow-sm focus:outline-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select 
          className="border p-2 rounded shadow-sm focus:outline-blue-500 bg-white"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {uniqueCategories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map(template => (
          <div key={template.id} className="bg-white border rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden flex flex-col">
            
            {/* Image Fix panniyachu */}
            <img 
              src={template.thumbnail_url} 
              alt={template.name} 
              className="w-full h-48 object-cover bg-gray-200" 
              onError={(e) => {
                e.target.onerror = null; 
                // Space irundhal '+' aaga maatri image generate pannum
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
                onClick={() => handleFavoriteToggle(template.id)}
                className={`w-full py-2 rounded font-bold transition-colors ${
                  favorites.includes(template.id) 
                    ? 'bg-red-50 text-red-500 border border-red-200 hover:bg-red-100' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {favorites.includes(template.id) ? '❤️ Favorited' : '🤍 Add to Favorites'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <p className="text-center text-gray-500 mt-10">No templates found.</p>
      )}
    </div>
  );
}