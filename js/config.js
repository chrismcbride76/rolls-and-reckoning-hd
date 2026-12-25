// =====================================================================
//  ROLLS & RECKONING HD (v2) — personal configuration
//  Edit this file to change names, colors, the card message, and photos.
// =====================================================================
window.CONFIG = {
  title: 'ROLLS & RECKONING HD',
  playerName: 'Ryan',
  from: 'Dad',

  // Ryan's look: dirty-blonde medium hair, Patagonia R1-style technical fleece
  ryan: {
    colors: {
      hair: '#c8a866', hairLight: '#e3c788', hairDark: '#8c6f3b',
      skin: '#f4cba5', skinShade: '#d9a47b', eye: '#242733',
      hood: '#2d5e8e', hoodLight: '#4982b8', hoodDark: '#1b3e63', zip: '#e2eaf2',
      pants: '#363b4a', pantsDark: '#232633', shoe: '#191b22', sole: '#edf1f7'
    }
  },

  // Circe = 9 lb (chonky), Aspen = 7 lb (sleek)
  cats: {
    circe: { name: 'Circe', weight: 9, body: '#6f707a', dark: '#44454f', light: '#d0d1d9', eye: '#9be36b', nose: '#e899a8' },
    aspen: { name: 'Aspen', weight: 7, body: '#dba35a', dark: '#a36e32', light: '#f8e6ca', eye: '#63bef0', nose: '#e899a8' }
  },

  people: {
    mom:     { name: 'Mom',     height: 21, hair: '#7a5230', hairStyle: 'long',     shirt: '#b54340', pants: '#34495e', skin: '#f4cba5' },
    dad:     { name: 'Dad',     height: 23, hair: '#6b5332', hairStyle: 'short',    shirt: '#3e703a', pants: '#2c3e50', skin: '#f4cba5' },
    lillian: { name: 'Lillian', height: 19, hair: '#b38c54', hairStyle: 'long',     shirt: '#9060a6', pants: '#2c3e50', skin: '#f4cba5' },
    ellen:   { name: 'Ellen',   height: 14, hair: '#d8b46c', hairStyle: 'ponytail', shirt: '#eb729d', pants: '#5c4d8e', skin: '#f4cba5' },
    jacob:   { name: 'Jacob "Sidepiece"', short: 'Sidepiece', height: 22, hair: '#3b2a1e', hairStyle: 'short', shirt: '#d95a00', pants: '#2c3e50', skin: '#e8b88f' },
    ashlynn: { name: 'Ashlynn', height: 20, hair: '#5a3b24', hairStyle: 'ponytail', shirt: '#18a388', pants: '#34495e', skin: '#f4cba5' }
  },

  card: {
    heading: 'Merry Christmas, Ryan!',
    paragraphs: [
      'You made it through every world (and even survived doing the pizza on the ski slope) — honestly, I never doubted you for a second.',
      "Watching you grow up has been one of the best parts of my life. Straight A's in school, summiting Mt. Whitney together this year (14,505 ft!), and being a great big brother to Lillian and Ellen — you amaze me every day.",
      "No matter how steep the mountain gets — in a game or in life — you never have to climb it alone. I'm always in your corner.",
      "I'm so proud of you, and I love you more than you know. (More than you love rolls, Domino's pizza, and chocolate ice cream combined.)",
      'Merry Christmas, buddy. (P.S. Circe & Aspen say hi — their food bowls and litter box still exist!)'
    ],
    signoff: 'Love, Dad',
    // Put 3–5 photos in /photos and list them here, e.g. 'photos/1.jpg'
    photos: []
  }
};
