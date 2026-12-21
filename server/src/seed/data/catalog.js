// Demo catalogue used by the seed script. Prices are integer cents.
// Product copy and images come from the free DummyJSON sample dataset (https://dummyjson.com).

export const categories = [
  { name: 'Electronics', slug: 'electronics' },
  { name: 'Fashion', slug: 'fashion' },
  { name: 'Home & Kitchen', slug: 'home-kitchen' },
];

export const products = [
  {
    name: 'Apple MacBook Pro 14 Inch Space Grey',
    description:
      "The MacBook Pro 14 Inch in Space Grey is a powerful and sleek laptop, featuring Apple's M1 Pro chip for exceptional performance and a stunning Retina display.",
    price: 199999,
    sku: 'LAP-APP-APP-078',
    stock: 25,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp',
      'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp',
      'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/3.webp',
    ],
  },
  {
    name: 'Asus Zenbook Pro Dual Screen Laptop',
    description:
      'The Asus Zenbook Pro Dual Screen Laptop is a high-performance device with dual screens, providing productivity and versatility for creative professionals.',
    price: 179999,
    sku: 'LAP-ASU-ASU-079',
    stock: 40,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/1.webp',
      'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/2.webp',
      'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/3.webp',
    ],
  },
  {
    name: 'Huawei Matebook X Pro',
    description:
      'The Huawei Matebook X Pro is a slim and stylish laptop with a high-resolution touchscreen display, offering a premium experience for users on the go.',
    price: 139999,
    sku: 'LAP-HUA-HUA-080',
    stock: 12,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/1.webp',
      'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/2.webp',
      'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/3.webp',
    ],
  },
  {
    name: 'Lenovo Yoga 920',
    description:
      'The Lenovo Yoga 920 is a 2-in-1 convertible laptop with a flexible hinge, allowing you to use it as a laptop or tablet, offering versatility and portability.',
    price: 109999,
    sku: 'LAP-LEN-LEN-081',
    stock: 3,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/1.webp',
      'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/2.webp',
      'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/3.webp',
    ],
  },
  {
    name: 'iPhone 13 Pro',
    description:
      'The iPhone 13 Pro is a cutting-edge smartphone with a powerful camera system, high-performance chip, and stunning display. It offers advanced features for users who demand top-notch technology.',
    price: 109999,
    sku: 'SMA-APP-IPH-123',
    stock: 60,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp',
    ],
  },
  {
    name: 'Samsung Galaxy S10',
    description:
      'The Samsung Galaxy S10 is a flagship device featuring a dynamic AMOLED display, versatile camera system, and powerful performance. It represents innovation and excellence in smartphone technology.',
    price: 69999,
    sku: 'SMA-SAM-SAM-133',
    stock: 18,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/1.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/2.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/3.webp',
    ],
  },
  {
    name: 'Oppo F19 Pro Plus',
    description:
      'The Oppo F19 Pro Plus is a feature-rich smartphone with a focus on camera capabilities. It boasts advanced photography features and a powerful performance for a premium user experience.',
    price: 39999,
    sku: 'SMA-OPP-OPP-126',
    stock: 0,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/1.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/2.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/oppo-f19-pro-plus/3.webp',
    ],
  },
  {
    name: 'Realme XT',
    description:
      'The Realme XT is a feature-rich smartphone with a focus on camera technology. It comes equipped with advanced camera sensors, delivering high-quality photos and videos for photography enthusiasts.',
    price: 34999,
    sku: 'SMA-REA-REA-130',
    stock: 33,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/smartphones/realme-xt/1.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/realme-xt/2.webp',
      'https://cdn.dummyjson.com/product-images/smartphones/realme-xt/3.webp',
    ],
  },
  {
    name: 'iPad Mini 2021 Starlight',
    description:
      'The iPad Mini 2021 in Starlight is a compact and powerful tablet from Apple. Featuring a stunning Retina display, powerful A-series chip, and a sleek design, it offers a premium tablet experience.',
    price: 49999,
    sku: 'TAB-APP-IPA-159',
    stock: 4,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/1.webp',
      'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/2.webp',
      'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/3.webp',
      'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/4.webp',
    ],
  },
  {
    name: 'Samsung Galaxy Tab S8 Plus Grey',
    description:
      "The Samsung Galaxy Tab S8 Plus in Grey is a high-performance Android tablet by Samsung. With a large AMOLED display, powerful processor, and S Pen support, it's ideal for productivity and entertainment.",
    price: 59999,
    sku: 'TAB-SAM-SAM-160',
    stock: 50,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/1.webp',
      'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/2.webp',
      'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/3.webp',
      'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/4.webp',
    ],
  },
  {
    name: 'Apple Airpods',
    description:
      'The Apple Airpods offer a seamless wireless audio experience. With easy pairing, high-quality sound, and Siri integration, they are perfect for on-the-go listening.',
    price: 12999,
    sku: 'MOB-APP-APP-100',
    stock: 22,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp',
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/2.webp',
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/3.webp',
    ],
  },
  {
    name: 'Apple Watch Series 4 Gold',
    description:
      'The Apple Watch Series 4 in Gold is a stylish and advanced smartwatch with features like heart rate monitoring, fitness tracking, and a beautiful Retina display.',
    price: 34999,
    sku: 'MOB-APP-APP-106',
    stock: 15,
    categorySlug: 'electronics',
    images: [
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp',
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/2.webp',
      'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/3.webp',
    ],
  },
  {
    name: 'Blue & Black Check Shirt',
    description:
      "The Blue & Black Check Shirt is a stylish and comfortable men's shirt featuring a classic check pattern. Made from high-quality fabric, it's suitable for both casual and semi-formal occasions.",
    price: 2999,
    sku: 'MEN-FAS-BLU-083',
    stock: 25,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/4.webp',
    ],
  },
  {
    name: 'Man Plaid Shirt',
    description:
      "The Man Plaid Shirt is a timeless and versatile men's shirt with a classic plaid pattern. Its comfortable fit and casual style make it a wardrobe essential for various occasions.",
    price: 3499,
    sku: 'MEN-CLA-PLA-085',
    stock: 40,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/4.webp',
    ],
  },
  {
    name: 'Man Short Sleeve Shirt',
    description:
      "The Man Short Sleeve Shirt is a breezy and stylish option for warm days. With a comfortable fit and short sleeves, it's perfect for a laid-back yet polished look.",
    price: 1999,
    sku: 'MEN-CAS-SHO-086',
    stock: 12,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/4.webp',
    ],
  },
  {
    name: 'Nike Air Jordan 1 Red And Black',
    description:
      'The Nike Air Jordan 1 in Red and Black is an iconic basketball sneaker known for its stylish design and high-performance features, making it a favorite among sneaker enthusiasts and athletes.',
    price: 14999,
    sku: 'MEN-NIK-NIK-088',
    stock: 3,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/4.webp',
    ],
  },
  {
    name: 'Puma Future Rider Trainers',
    description:
      'The Puma Future Rider Trainers offer a blend of retro style and modern comfort. Perfect for casual wear, these trainers provide a fashionable and comfortable option for everyday use.',
    price: 8999,
    sku: 'MEN-PUM-PUM-090',
    stock: 60,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/4.webp',
    ],
  },
  {
    name: 'Sports Sneakers Off White & Red',
    description:
      'The Sports Sneakers in Off White and Red combine style and functionality, making them a fashionable choice for sports enthusiasts. The red and off-white color combination adds a bold and energetic touch.',
    price: 11999,
    sku: 'MEN-OFF-SPO-091',
    stock: 18,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/2.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/3.webp',
      'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/4.webp',
    ],
  },
  {
    name: "Blue Women's Handbag",
    description:
      "The Blue Women's Handbag is a stylish and spacious accessory for everyday use. With a vibrant blue color and multiple compartments, it combines fashion and functionality.",
    price: 4999,
    sku: 'WOM-FAS-BLU-172',
    stock: 0,
    categorySlug: 'fashion',
    images: [
      "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/blue-women's-handbag/3.webp",
    ],
  },
  {
    name: "Heshe Women's Leather Bag",
    description:
      "The Heshe Women's Leather Bag is a luxurious and high-quality leather bag for the sophisticated woman. With a timeless design and durable craftsmanship, it's a versatile accessory.",
    price: 12999,
    sku: 'WOM-HES-HES-173',
    stock: 33,
    categorySlug: 'fashion',
    images: [
      "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-bags/heshe-women's-leather-bag/3.webp",
    ],
  },
  {
    name: 'White Faux Leather Backpack',
    description:
      "The White Faux Leather Backpack is a trendy and practical backpack for the modern woman. With a sleek white design and ample storage space, it's perfect for both casual and on-the-go styles.",
    price: 3999,
    sku: 'WOM-URB-WHI-175',
    stock: 4,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp',
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/2.webp',
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/3.webp',
    ],
  },
  {
    name: "Black Women's Gown",
    description:
      "The Black Women's Gown is an elegant and timeless evening gown. With a sleek black design, it's perfect for formal events and special occasions, exuding sophistication and style.",
    price: 12999,
    sku: 'WOM-BRD-BLA-177',
    stock: 50,
    categorySlug: 'fashion',
    images: [
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/1.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/2.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/3.webp",
      "https://cdn.dummyjson.com/product-images/womens-dresses/black-women's-gown/4.webp",
    ],
  },
  {
    name: 'Dress Pea',
    description:
      'The Dress Pea is a stylish and comfortable dress with a pea pattern. Perfect for casual outings, it adds a playful and fun element to your wardrobe, making it a great choice for day-to-day wear.',
    price: 4999,
    sku: 'WOM-BRD-DRE-180',
    stock: 22,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp',
      'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/2.webp',
      'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/3.webp',
      'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/4.webp',
    ],
  },
  {
    name: 'Classic Sun Glasses',
    description:
      'The Classic Sun Glasses offer a timeless design with a neutral frame and UV-protected lenses. These sunglasses are versatile and suitable for various occasions.',
    price: 2499,
    sku: 'SUN-FAS-CLA-155',
    stock: 15,
    categorySlug: 'fashion',
    images: [
      'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/1.webp',
      'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/2.webp',
      'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/3.webp',
    ],
  },
  {
    name: 'Annibale Colombo Sofa',
    description:
      'The Annibale Colombo Sofa is a sophisticated and comfortable seating option, featuring exquisite design and premium upholstery for your living room.',
    price: 249999,
    sku: 'FUR-ANN-ANN-012',
    stock: 25,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp',
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/2.webp',
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/3.webp',
    ],
  },
  {
    name: 'Bedside Table African Cherry',
    description:
      'The Bedside Table in African Cherry is a stylish and functional addition to your bedroom, providing convenient storage space and a touch of elegance.',
    price: 29999,
    sku: 'FUR-FUR-BED-013',
    stock: 40,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp',
      'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/2.webp',
      'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/3.webp',
    ],
  },
  {
    name: 'Knoll Saarinen Executive Conference Chair',
    description:
      'The Knoll Saarinen Executive Conference Chair is a modern and ergonomic chair, perfect for your office or conference room with its timeless design.',
    price: 49999,
    sku: 'FUR-KNO-KNO-014',
    stock: 12,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp',
      'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/2.webp',
      'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/3.webp',
    ],
  },
  {
    name: 'Decoration Swing',
    description:
      'The Decoration Swing is a charming addition to your home decor. Crafted with intricate details, it adds a touch of elegance and whimsy to any room.',
    price: 5999,
    sku: 'HOM-BRD-DEC-043',
    stock: 3,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/1.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/2.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/decoration-swing/3.webp',
    ],
  },
  {
    name: 'House Showpiece Plant',
    description:
      'The House Showpiece Plant is an artificial plant that brings a touch of nature to your home without the need for maintenance. It adds greenery and style to any space.',
    price: 3999,
    sku: 'HOM-BRD-HOU-045',
    stock: 60,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/1.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/2.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/3.webp',
    ],
  },
  {
    name: 'Plant Pot',
    description:
      'The Plant Pot is a stylish container for your favorite plants. With a sleek design, it complements your indoor or outdoor garden, adding a modern touch to your plant display.',
    price: 1499,
    sku: 'HOM-BRD-PLA-046',
    stock: 18,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/1.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/2.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/3.webp',
      'https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/4.webp',
    ],
  },
  {
    name: 'Table Lamp',
    description:
      'The Table Lamp is a functional and decorative lighting solution for your living space. With a modern design, it provides both ambient and task lighting, enhancing the atmosphere.',
    price: 4999,
    sku: 'HOM-BRD-TAB-047',
    stock: 0,
    categorySlug: 'home-kitchen',
    images: ['https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/1.webp'],
  },
  {
    name: 'Boxed Blender',
    description:
      'The Boxed Blender is a powerful and compact blender perfect for smoothies, shakes, and more. Its convenient design and multiple functions make it a versatile kitchen appliance.',
    price: 3999,
    sku: 'KIT-BRD-BOX-051',
    stock: 33,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/2.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/3.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/4.webp',
    ],
  },
  {
    name: 'Electric Stove',
    description:
      'The Electric Stove provides a portable and efficient cooking solution. Ideal for small kitchens or as an additional cooking surface for various culinary needs.',
    price: 4999,
    sku: 'KIT-BRD-ELE-056',
    stock: 4,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/1.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/2.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/3.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/electric-stove/4.webp',
    ],
  },
  {
    name: 'Microwave Oven',
    description:
      'The Microwave Oven is a versatile kitchen appliance for quick and efficient cooking, reheating, and defrosting. Its compact size makes it suitable for various kitchen setups.',
    price: 8999,
    sku: 'KIT-BRD-MIC-066',
    stock: 50,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/2.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/3.webp',
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/4.webp',
    ],
  },
  {
    name: 'Carbon Steel Wok',
    description:
      'The Carbon Steel Wok is a versatile cooking pan suitable for stir-frying, sautéing, and deep frying. Its sturdy construction ensures even heat distribution for delicious meals.',
    price: 2999,
    sku: 'KIT-BRD-CAR-052',
    stock: 22,
    categorySlug: 'home-kitchen',
    images: [
      'https://cdn.dummyjson.com/product-images/kitchen-accessories/carbon-steel-wok/1.webp',
    ],
  },
  {
    name: 'Spice Rack',
    description:
      'The Spice Rack is a convenient organizer for your spices and seasonings. Keep your kitchen essentials within reach and neatly arranged with this stylish spice rack.',
    price: 1999,
    sku: 'KIT-BRD-SPI-073',
    stock: 15,
    categorySlug: 'home-kitchen',
    images: ['https://cdn.dummyjson.com/product-images/kitchen-accessories/spice-rack/1.webp'],
  },
];
