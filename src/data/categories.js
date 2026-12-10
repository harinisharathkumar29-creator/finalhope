export const ITEM_CATEGORIES = [
  { id: 'mobile-phones', label: 'Mobile phones', keywords: ['phone', 'iphone', 'samsung', 'pixel', 'oneplus', 'mobile', 'smartphone', 'android', 'cell'] },
  { id: 'laptops', label: 'Laptops', keywords: ['laptop', 'macbook', 'thinkpad', 'dell', 'hp', 'lenovo', 'asus', 'notebook', 'ultrabook'] },
  { id: 'wallets', label: 'Wallets', keywords: ['wallet', 'purse', 'cardholder', 'bifold', 'billfold', 'money clip'] },
  { id: 'bags', label: 'Bags', keywords: ['bag', 'backpack', 'rucksack', 'tote', 'duffel', 'handbag', 'satchel', 'messenger', 'sling'] },
  { id: 'watches', label: 'Watches', keywords: ['watch', 'smartwatch', 'apple watch', 'garmin', 'casio', 'rolex', 'timepiece', 'fitbit'] },
  { id: 'jewellery', label: 'Jewellery', keywords: ['ring', 'necklace', 'bracelet', 'earring', 'pendant', 'chain', 'jewellery', 'jewelry', 'bangle'] },
  { id: 'documents', label: 'Documents', keywords: ['document', 'passport', 'id card', 'license', 'certificate', 'folder', 'aadhaar', 'file', 'transcript'] },
  { id: 'keys', label: 'Keys', keywords: ['key', 'keys', 'keychain', 'fob', 'car key', 'room key', 'lanyard'] },
  { id: 'books', label: 'Books', keywords: ['book', 'textbook', 'notebook', 'journal', 'diary', 'novel', 'binder', 'planner'] },
  { id: 'electronic-accessories', label: 'Electronic accessories', keywords: ['airpods', 'earbuds', 'headphones', 'charger', 'adapter', 'cable', 'powerbank', 'mouse', 'ssd', 'usb', 'earphones', 'tablet', 'ipad', 'kindle'] },
  { id: 'other-belongings', label: 'Other belongings', keywords: ['umbrella', 'bottle', 'glasses', 'spectacles', 'sunglasses', 'jacket', 'hoodie', 'helmet', 'camera', 'calculator'] },
];

export const COLOUR_PALETTE = [
  { name: 'Black', hex: '#111827', rgb: [17, 24, 39], aliases: ['black', 'matte black', 'charcoal', 'dark', 'onyx', 'obsidian'] },
  { name: 'White', hex: '#f8fafc', rgb: [248, 250, 252], aliases: ['white', 'ivory', 'cream', 'pearl', 'off-white'] },
  { name: 'Silver / Grey', hex: '#94a3b8', rgb: [148, 163, 184], aliases: ['silver', 'grey', 'gray', 'metallic', 'space grey', 'titanium', 'slate'] },
  { name: 'Blue', hex: '#2563eb', rgb: [37, 99, 235], aliases: ['blue', 'navy', 'cobalt', 'sky blue', 'denim', 'teal', 'cyan'] },
  { name: 'Red', hex: '#dc2626', rgb: [220, 38, 38], aliases: ['red', 'crimson', 'maroon', 'burgundy', 'scarlet', 'ruby'] },
  { name: 'Green', hex: '#16a34a', rgb: [22, 163, 74], aliases: ['green', 'olive', 'emerald', 'mint', 'forest'] },
  { name: 'Brown / Tan', hex: '#92400e', rgb: [146, 64, 14], aliases: ['brown', 'tan', 'leather', 'beige', 'camel', 'khaki', 'bronze'] },
  { name: 'Gold / Yellow', hex: '#eab308', rgb: [234, 179, 8], aliases: ['gold', 'yellow', 'amber', 'mustard', 'brass'] },
  { name: 'Purple', hex: '#7c3aed', rgb: [124, 58, 237], aliases: ['purple', 'violet', 'lavender', 'plum', 'indigo'] },
  { name: 'Pink / Rose', hex: '#ec4899', rgb: [236, 72, 153], aliases: ['pink', 'rose', 'rose gold', 'magenta', 'coral'] },
  { name: 'Orange', hex: '#f97316', rgb: [249, 115, 22], aliases: ['orange', 'peach', 'terracotta', 'rust'] },
];

export const KNOWN_LOCATIONS = [
  { id: 'college-library', label: 'College Central Library', zone: 'Academic North', lat: 17.4448, lng: 78.3498, aliases: ['library', 'college library', 'central library', 'reading room'] },
  { id: 'engineering-block', label: 'Engineering & Tech Block A', zone: 'Academic Core', lat: 17.4461, lng: 78.3512, aliases: ['engineering', 'tech block', 'lab', 'computer lab', 'block a'] },
  { id: 'campus-cafeteria', label: 'Campus Food Court & Cafeteria', zone: 'Student Hub', lat: 17.4435, lng: 78.3489, aliases: ['cafeteria', 'canteen', 'food court', 'coffee', 'cafe'] },
  { id: 'sports-complex', label: 'Indoor Sports Complex', zone: 'West Wing', lat: 17.4419, lng: 78.3455, aliases: ['sports', 'gym', 'court', 'stadium', 'ground'] },
  { id: 'main-gate', label: 'Main Gate Transit & Bus Stop', zone: 'Perimeter South', lat: 17.4398, lng: 78.3524, aliases: ['main gate', 'bus stop', 'parking', 'gate', 'entrance', 'metro'] },
  { id: 'auditorium', label: 'Innovation Auditorium', zone: 'Academic East', lat: 17.4472, lng: 78.3541, aliases: ['auditorium', 'seminar', 'hall', 'conference'] },
  { id: 'hostel-quad', label: 'Student Residence Courtyard', zone: 'Residential Zone', lat: 17.4491, lng: 78.3468, aliases: ['hostel', 'dorm', 'courtyard', 'residence'] },
  { id: 'city-station', label: 'City Transit Metro Station', zone: 'Metro Corridor', lat: 17.4565, lng: 78.3622, aliases: ['station', 'metro station', 'train', 'transit'] },
];

export const RECOVERY_STATUSES = [
  'Reported',
  'Potential Match',
  'Verification Pending',
  'Ownership Confirmed',
  'Recovery Arranged',
  'Successfully Returned',
];

export const DELIVERY_STATUSES = [
  'Delivery Requested',
  'Pickup Pending',
  'In Transit',
  'Delivered',
];

export const DEFAULT_REWARD_RULES = {
  returnItemTokens: 50,
  verifyAssistTokens: 10,
  exceptionalBonusMax: 25,
  tokenUsdValue: 0.12, // Simulated discount credit per token ($0.12 -> 50 tokens = $6.00 discount)
};
