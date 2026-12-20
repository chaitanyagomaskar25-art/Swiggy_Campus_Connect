const DISH_IMAGES = {
  khichdi: '/images/dish-khichdi.jpg',
  paneer: '/images/dish-paneer.jpg',
  dosa: '/images/dish-dosa.jpg',
  biryani: '/images/dish-biryani.jpg',
  feast: '/images/hero-feast.jpg',
};

export function getDishImage(name = '', tags = []) {
  const text = `${name} ${(tags || []).join(' ')}`.toLowerCase();
  if (text.includes('dosa') || text.includes('south') || text.includes('idli')) {
    return DISH_IMAGES.dosa;
  }
  if (text.includes('biryani') || text.includes('pulao') || text.includes('hyderabad') || text.includes('rice')) {
    return DISH_IMAGES.biryani;
  }
  if (text.includes('paneer') || text.includes('tikka') || text.includes('tandoor') || text.includes('grill')) {
    return DISH_IMAGES.paneer;
  }
  if (text.includes('khichdi') || text.includes('dal') || text.includes('bowl') || text.includes('light')) {
    return DISH_IMAGES.khichdi;
  }
  return DISH_IMAGES.feast;
}

export function getRestaurantImage(name = '', cuisineTags = []) {
  return getDishImage(name, cuisineTags);
}
