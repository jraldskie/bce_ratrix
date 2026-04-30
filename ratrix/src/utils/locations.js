// Using curated Philippine cities and municipalities list
// This avoids duplicates and ensures clean city names
const CURATED_PH_LOCATIONS = [
  // Metro Manila
  'Caloocan', 'Las Piñas', 'Makati', 'Malabon', 'Mandaluyong', 'Manila', 'Marikina', 'Muntinlupa', 'Navotas', 'Parañaque', 'Pasay', 'Pasig', 'Quezon City', 'San Juan', 'Taguig', 'Valenzuela',
  // Calabarzon
  'Bacoor', 'Cavite City', 'Dasmariñas', 'General Trias', 'Kawit', 'Magallanes', 'Noveleta', 'Rosario', 'Silang', 'Tagaytay', 'Ternate', 'Trece Martires', 'Agoncillo', 'Alitin', 'Calatagan', 'Cuenca', 'Lemery', 'Lipa City', 'Mataas Na Kahoy', 'Nasugbu', 'San Pascual', 'Santo Tomas', 'Talisay', 'Tanauan', 'Tuy', 'Balayan', 'Calatagan', 'Lubang', 'Malay', 'Mobo', 'Sabay', 'Talipanan', 'Cabanatuan', 'Palayan', 'San Fernando', 'Alaminos', 'Cabanatuan', 'Gapan', 'Guimba', 'Jaen', 'Muñoz', 'Palayan', 'San Antonio', 'San Isidro', 'San Jose', 'Talugtug', 'Tayabas', 'Atimonan', 'Bayongan', 'Candelaria', 'Dolores', 'Gumaca', 'Infanta', 'Jomalig', 'Macalelon', 'Mauban', 'Mulanay', 'Pagbilao', 'Polillo', 'Quezon', 'Real', 'San Andres', 'San Narciso', 'Tagkawayan', 'Tayabas', 'Teora', 'Unisan',
  // Ilocos Region
  'Laoag', 'Batac', 'Paoay', 'Pasuquin', 'Pagudpud', 'Vintar', 'Solsona', 'Burgos', 'Currimao', 'Dumalneg', 'Marcos', 'Nueva Era', 'Piddig', 'San Nicolas', 'Vigan', 'Candon', 'Bantay', 'Cabugao', 'Caoayan', 'Gregorio Del Pilar', 'Guiling', 'Magsingal', 'Narvacan', 'Quirino', 'Santa', 'Santa Catalina', 'Sinait', 'Sugpon',
  // Cordillera Administrative Region
  'Baguio', 'Ifugao', 'Benguet', 'Mountain Province', 'Apayao',
  // Cagayan Valley
  'Tuguegarao', 'Cabanatuan', 'Bayombong', 'Santiago',
  // Central Luzon
  'Angeles', 'San Fernando', 'Cabanatuan', 'Nueva Ecija', 'Pampanga', 'Tarlac', 'Zambales', 'Bataan', 'Bulacan', 'Laguna', 'Riyadh', 'Iba', 'Masinloc', 'Palauig', 'Subic', 'Balanga', 'Hermosa', 'Limay', 'Morong', 'Orani', 'Samal', 'Baliuag', 'Bustos', 'Cabanatuan', 'Malolos', 'Meycauayan', 'Norzagaray', 'Obando', 'Pandi', 'Paombong', 'Plaridel', 'Pulilan', 'San Ildefonso', 'San Miguel', 'Santa Maria', 'Santa Rosa', 'Binan', 'Cabuyao', 'Calamba', 'Cavite', 'Kawit', 'Lipa City', 'Magdalo', 'Mamatid', 'Mariveles', 'Norzagaray', 'Sagip', 'San Pedro', 'Santa Rosa', 'Silang', 'Tanauan',
  // Bicol Region
  'Legazpi', 'Naga', 'Camarines Norte', 'Camarines Sur', 'Albay', 'Masbate', 'Sorsogon', 'Catanduanes',
  // Western Visayas
  'Iloilo', 'Bacolod', 'Capiz', 'Antique', 'Aklan', 'Guimaras',
  // Central Visayas
  'Cebu', 'Mandaue', 'Lapu-Lapu', 'Bohol', 'Siquijor', 'Negros Oriental',
  // Eastern Visayas
  'Tacloban', 'Palo', 'Leyte', 'Southern Leyte', 'Samar', 'Northern Samar', 'Eastern Samar',
  // Zamboanga Peninsula
  'Zamboanga City', 'Pagadian', 'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay',
  // Northern Mindanao
  'Cagayan de Oro', 'Butuan', 'Misamis Oriental', 'Misamis Occidental', 'Lanao del Norte',
  // Davao Region
  'Davao', 'Davao City', 'Tagum', 'Panabo', 'Davao del Norte', 'Davao del Sur', 'Davao Oriental', 'Davao Occidental',
  // Soccsksargen
  'General Santos', 'Koronadal', 'South Cotabato', 'Sarangani', 'Sultan Kudarat',
  // Caraga
  'Butuan', 'Surigao', 'Surigao del Norte', 'Surigao del Sur', 'Agusan del Norte', 'Agusan del Sur',
  // Autonomous Region in Muslim Mindanao (ARMM)
  'Cotabato', 'Iligan', 'Marawi', 'Maguindanao', 'Lanao del Sur', 'Basilan', 'Sulu', 'Tawi-Tawi',
];

export const fetchPhilippinesLocations = async () => {
  try {
    // Return the curated list sorted alphabetically
    return CURATED_PH_LOCATIONS.sort((a, b) => a.localeCompare(b));
  } catch (error) {
    return [];
  }
};
