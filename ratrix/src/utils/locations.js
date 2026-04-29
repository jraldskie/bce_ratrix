// Philippine Locations for shipping
export const PHILIPPINES_LOCATIONS = [
  'Manila',
  'Quezon City',
  'Caloocan',
  'Cebu',
  'Davao',
  'Zamboanga',
  'Iloilo',
  'Cagayan de Oro',
  'Bacolod',
  'Cavite',
  'Laguna',
  'Bulacan',
  'Antipolo',
  'Las Piñas',
  'Makati',
  'Pasay',
  'Marikina',
  'Paranaque',
  'Taguig',
  'Albay',
  'Baguio',
  'Ilocos Sur',
  'Vigan',
  'Pangasinan',
  'Pampanga',
  'Nueva Ecija',
  'Batangas',
  'Cavite',
  'Tagaytay',
  'Bicol',
  'Naga',
  'Sorsogon',
  'Albay',
  'Camarines Sur',
  'Camarines Norte',
  'Marinduque',
  'Romblon',
  'Oriental Mindoro',
  'Occidental Mindoro',
  'Palawan',
  'Coron',
  'Puerto Princesa',
  'Siquijor',
  'Negros Oriental',
  'Dumaguete',
  'Negros Occidental',
  'Aklan',
  'Capiz',
  'Antique',
  'Guimaras',
  'Misamis Occidental',
  'Misamis Oriental',
  'Lanao del Norte',
  'Lanao del Sur',
  'Marawi',
  'Maguindanao',
  'Cotabato',
  'General Santos',
  'South Cotabato',
  'Sultan Kudarat',
  'Sarangani',
  'Surigao del Norte',
  'Surigao del Sur',
  'Butuan',
  'Agusan del Norte',
  'Agusan del Sur',
  'Dinagat Islands',
  'Camiguin',
  'Bangui',
];

const PSGC_LOCATION_ENDPOINTS = [
  'https://psgc.gitlab.io/api/cities/',
  'https://psgc.gitlab.io/api/municipalities/',
];

export const fetchPhilippinesLocations = async () => {
  try {
    const responses = await Promise.all(
      PSGC_LOCATION_ENDPOINTS.map((url) => fetch(url))
    );

    if (responses.some((response) => !response.ok)) {
      throw new Error('Failed to fetch one or more Philippine location sources.');
    }

    const payloads = await Promise.all(responses.map((response) => response.json()));

    const apiLocations = payloads
      .flatMap((items) => items.map((item) => item?.name).filter(Boolean))
      .filter((name) => typeof name === 'string');

    const uniqueLocations = [...new Set(apiLocations)].sort((a, b) =>
      a.localeCompare(b)
    );

    return uniqueLocations.length > 0 ? uniqueLocations : PHILIPPINES_LOCATIONS;
  } catch (error) {
    return PHILIPPINES_LOCATIONS;
  }
};
