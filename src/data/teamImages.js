// Team image mapping. Add your own team images to src/assets/teams/ and map them here.
// Example: "Paris SG": require('../assets/teams/paris-sg.png'),

const defaultImage = require('../assets/teams/default logo.png'); // Add a default image in your assets

const teamImages = {
  "Paris SG": require('../assets/teams/psg-logo.png'),
  "Marseille": require('../assets/teams/OM-logo.png'),
  "PSV": require('../assets/teams/PSV-logo.png'),
  "Ajax": require('../assets/teams/AJAX-logo.png')
};

export { teamImages, defaultImage }; 