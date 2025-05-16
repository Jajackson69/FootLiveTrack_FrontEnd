import axios from 'axios';

const GEOAPIFY_API_KEY = '00a8128aed70437db6d729f62c4d3e37';
const BASE_URL = 'https://api.geoapify.com/v1/geocode';

// Function to get address autocomplete suggestions
export const getAddressSuggestions = async (text) => {
    try {
        const response = await axios.get(`${BASE_URL}/autocomplete`, {
            params: {
                text,
                apiKey: GEOAPIFY_API_KEY,
                format: 'json',
                limit: 5
            }
        });

        return response.data.results || [];
    } catch (error) {
        console.error('Error fetching address suggestions:', error);
        return [];
    }
};

// Function to get address details by place ID
export const getAddressDetails = async (placeId) => {
    try {
        const response = await axios.get(`${BASE_URL}/place_details`, {
            params: {
                id: placeId,
                apiKey: GEOAPIFY_API_KEY,
                format: 'json'
            }
        });

        return response.data.results[0] || null;
    } catch (error) {
        console.error('Error fetching address details:', error);
        return null;
    }
};

// Function to format address data from API response
export const formatAddressData = (addressData) => {
    if (!addressData) return null;

    return {
        street: addressData.street || '',
        houseNumber: addressData.housenumber || '',
        fullStreet: `${addressData.housenumber || ''} ${addressData.street || ''}`.trim(),
        city: addressData.city || addressData.suburb || addressData.town || '',
        state: addressData.state || addressData.county || '',
        country: addressData.country || '',
        countryCode: addressData.country_code || '',
        zipCode: addressData.postcode || '',
        formattedAddress: addressData.formatted || '',
        latitude: addressData.lat,
        longitude: addressData.lon
    };
};
