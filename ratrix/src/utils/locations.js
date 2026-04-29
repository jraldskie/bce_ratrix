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

    return uniqueLocations;
  } catch (error) {
    return [];
  }
};
