const Product = require('../models/Product');

/**
 * Seeds the database with realistic starter coupon products.
 * Only runs if the products collection is empty.
 */
async function seedDatabase() {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      console.log(`[Seeder] Collection already has ${count} products — skipping seed.`);
      return;
    }

    console.log('[Seeder] Empty collection detected — seeding starter products...');

    const products = [
      {
        name: 'Amazon Gift Card $100',
        description: 'Redeem for $100 of products on Amazon.com. Valid for any category.',
        type: 'COUPON',
        image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Amazon_logo.svg/320px-Amazon_logo.svg.png',
        cost_price: 80,
        margin_percentage: 25,
        // minimum_sell_price = 80 * 1.25 = 100.00 (auto-computed)
        value_type: 'STRING',
        value: 'AMZN-X7K2-9QLP-4MNR',
      },
      {
        name: 'Netflix 3-Month Subscription',
        description: 'Enjoy 3 months of Netflix streaming. Redeemable for new or existing accounts.',
        type: 'COUPON',
        image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Netflix_2015_logo.svg/320px-Netflix_2015_logo.svg.png',
        cost_price: 45,
        margin_percentage: 20,
        // minimum_sell_price = 45 * 1.20 = 54.00 (auto-computed)
        value_type: 'STRING',
        value: 'NFLX-2024-A8B3-C9D1',
      },
      {
        name: 'Spotify Premium 6 Months',
        description: 'Ad-free music on any device for 6 months. Works worldwide.',
        type: 'COUPON',
        image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Spotify_logo_without_text.svg/320px-Spotify_logo_without_text.svg.png',
        cost_price: 30,
        margin_percentage: 33.33,
        // minimum_sell_price = 30 * 1.3333 ≈ 40.00 (auto-computed)
        value_type: 'STRING',
        value: 'SPOT-6M-H5J8-K2L9',
      },
      {
        name: 'Steam Wallet $50',
        description: 'Add $50 to your Steam Wallet. Valid for games, DLC, and in-game purchases.',
        type: 'COUPON',
        image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Steam_icon_logo.svg/320px-Steam_icon_logo.svg.png',
        cost_price: 40,
        margin_percentage: 25,
        // minimum_sell_price = 40 * 1.25 = 50.00 (auto-computed)
        value_type: 'STRING',
        value: 'STM-W50-P3Q7-R1S4',
      },
    ];

    await Product.create(products);
    console.log(`[Seeder] Successfully seeded ${products.length} products.`);
  } catch (err) {
    console.error('[Seeder] Failed to seed database:', err.message);
  }
}

module.exports = seedDatabase;
