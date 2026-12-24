const img = (name) => `${import.meta.env.BASE_URL}looks/${name}`

// height: model height as % of the stage. x/y: hotspot position as % of the clothing shot.
// Prices are placeholders.
export const LOOKS = [
  {
    word: 'bazinga', colour: '#A64AC9', height: 66, full: false,
    model: img('images-Photoroom.png'), shot: img('image1.1.png'),
    items: [{ name: 'Layered Graphic Tee', tone: 'Red / Sky', price: 1299, x: 50, y: 46 }],
  },
  {
    word: 'Mr. Bing', colour: '#17E9E0', height: 88, full: false, fadeFrom: 70, fadeTo: 89,
    model: img('image2-Photoroom.png'), shot: img('image2.1.png'),
    items: [
      { name: 'Oxford Shirt', tone: 'Light Blue', price: 1799, x: 29, y: 45 },
      { name: 'Sweater Vest', tone: 'Black', price: 1599, x: 61, y: 30 },
      { name: 'Pleated Chinos', tone: 'Khaki', price: 2199, x: 46, y: 66 },
    ],
  },
  {
    word: 'suit-up', colour: '#A64AC9', height: 82, full: false,
    model: img('image3-Photoroom.png'), shot: img('image3.1.png'),
    items: [
      { name: 'Three-Piece Suit', tone: 'Charcoal', price: 8999, x: 62, y: 43 },
      { name: 'Dress Shirt', tone: 'White', price: 1499, x: 46, y: 9 },
      { name: 'Striped Tie', tone: 'Black', price: 699, x: 50, y: 17 },
    ],
  },
  {
    word: 'cool cool', colour: '#FFB48F', height: 80, full: false,
    model: img('image4-Photoroom.png'), shot: img('image4.1.png'),
    items: [
      { name: 'Leather Jacket', tone: 'Dark Brown', price: 5499, x: 27, y: 45 },
      { name: 'Chambray Shirt', tone: 'Blue', price: 1699, x: 50, y: 62 },
      { name: 'Straight Jeans', tone: 'Indigo', price: 2299, x: 83, y: 50 },
    ],
  },
  {
    word: 'beets', colour: '#FCCD04', height: 96, full: true,
    model: img('image5-Photoroom.png'), shot: img('image5.1.png'),
    items: [
      { name: 'Half-Sleeve Shirt', tone: 'Mustard', price: 1499, x: 64, y: 25 },
      { name: 'Plaid Tie', tone: 'Brown', price: 699, x: 49, y: 23 },
      { name: 'Pleated Trousers', tone: 'Dark Brown', price: 2199, x: 49, y: 60 },
      { name: 'Blazer', tone: 'Dark Brown', price: 4499, x: 29, y: 34 },
      { name: 'Derby Shoes', tone: 'Black', price: 3499, x: 50, y: 92 },
    ],
  },
  {
    word: 'Gada electronics', colour: '#A64AC9', height: 96, full: true,
    model: img('image7-Photoroom.png'), shot: img('image7.1.png'),
    items: [
      { name: 'Oversized Layer', tone: 'Streetwear', price: 1999, x: 50, y: 38 },
      { name: 'Relaxed Trousers', tone: 'Neutral', price: 2499, x: 50, y: 68 },
    ],
  },
]
