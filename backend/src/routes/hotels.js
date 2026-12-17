
import express from 'express';

const router = express.Router();

const hotels = [
  {
    id: 'H001',
    name: 'Veg Paradise',
    type: 'Veg',
    cuisine: 'South Indian',
    description: 'Fresh vegetarian favourites in a calm, welcoming space.',
    menu: ['South Indian', 'North Indian', 'Fresh Juices'],
    price: '₹₹',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H002',
    name: 'Grill House',
    type: 'Non-Veg',
    cuisine: 'Grill & Barbecue',
    description: 'A relaxed grill house for flavour-packed meals.',
    menu: ['Grills', 'Biryani', 'Starters'],
    price: '₹₹₹',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H003',
    name: 'Global Bites',
    type: 'Multi-Cuisine',
    cuisine: 'Global Cuisine',
    description: 'A little taste of everywhere, made for sharing.',
    menu: ['Continental', 'Asian', 'Indian'],
    price: '₹₹',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H004',
    name: 'Chennai Spice',
    type: 'Veg',
    cuisine: 'Tamil Cuisine',
    description: 'Traditional Tamil meals and authentic regional flavours.',
    menu: ['Meals', 'Dosa', 'Idli'],
    price: '₹',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H005',
    name: 'Royal Biryani',
    type: 'Non-Veg',
    cuisine: 'Indian & Mughlai',
    description: 'A selection of aromatic biryanis and Indian favourites.',
    menu: ['Chicken Biryani', 'Mutton Biryani', 'Kebabs'],
    price: '₹₹',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXwFxoJy7_WDqIu088cnoJA1ILXlY8V-CqShesnm-qRA&s=10'
  },
  {
    id: 'H006',
    name: 'Italian Corner',
    type: 'Multi-Cuisine',
    cuisine: 'Italian',
    description: 'Enjoy comforting Italian-inspired dishes.',
    menu: ['Pizza', 'Pasta', 'Garlic Bread'],
    price: '₹₹₹',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H007',
    name: 'Green Leaf Cafe',
    type: 'Veg',
    cuisine: 'Healthy & Organic',
    description: 'Fresh vegetarian dishes, salads and refreshing drinks.',
    menu: ['Salads', 'Sandwiches', 'Fresh Juices'],
    price: '₹₹',
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H008',
    name: 'Seafood Bay',
    type: 'Non-Veg',
    cuisine: 'Coastal Cuisine',
    description: 'Coastal-inspired seafood dishes and delicious sides.',
    menu: ['Fish', 'Prawns', 'Seafood Meals'],
    price: '₹₹₹',
    image: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H009',
    name: 'The Dessert Studio',
    type: 'Veg',
    cuisine: 'Desserts & Cafe',
    description: 'A cosy cafe for desserts, coffee and sweet treats.',
    menu: ['Cakes', 'Ice Cream', 'Coffee'],
    price: '₹₹',
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=85'
  },
  {
    id: 'H010',
    name: 'Asian Fusion',
    type: 'Multi-Cuisine',
    cuisine: 'Asian',
    description: 'Explore popular Asian-inspired dishes and flavours.',
    menu: ['Noodles', 'Fried Rice', 'Dumplings'],
    price: '₹₹₹',
    image: 'https://images.unsplash.com/photo-1512003867696-6d5ce6835040?auto=format&fit=crop&w=1200&q=85'
  }
];

// GET all restaurants or filter by type
router.get('/', (req, res) => {
  const type = String(req.query.type || '').toLowerCase();

  const result =
    !type || type === 'all'
      ? hotels
      : hotels.filter(
          hotel =>
            hotel.type.toLowerCase().replace(/-/g, '') ===
            type.replace(/-/g, '')
        );

  return res.json(result);
});

// GET one restaurant
router.get('/:id', (req, res) => {
  const hotel = hotels.find(item => item.id === req.params.id);

  if (!hotel) {
    return res.status(404).json({
      message: 'Restaurant not found.'
    });
  }

  return res.json(hotel);
});

export default router;
