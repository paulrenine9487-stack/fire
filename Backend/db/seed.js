const bcrypt = require("bcryptjs");
const { db } = require("./database");
const { DEFAULT_SETTINGS } = require("./defaultSettings");

/**
 * Seed default users (customer + admin), catalog products, reviews, and site settings.
 */
async function seedDatabase() {
  await db.init();

  const userRow = await db.get("SELECT COUNT(*) AS count FROM users");
  const userCount = Number(userRow?.count || 0);

  if (userCount === 0) {
    const customerHash = await bcrypt.hash("user123", 10);

    await db.run(
      "INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)",
      ["Demo Customer", "user@deeksha.com", "9876543210", customerHash, "user"]
    );
    await db.run(
      "INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)",
      ["Karthik S", "karthik@deeksha.com", "9123456780", customerHash, "user"]
    );
    console.log("Seeded default SQL customer credentials");
  }

  // Ensure the primary admin credential exists
  const existingAdmin = await db.get("SELECT id FROM users WHERE email = ?", [
    "admin@deekasha.com"
  ]);
  if (!existingAdmin) {
    const adminHash = await bcrypt.hash("admin123", 10);
    await db.run(
      "INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)",
      ["Store Admin", "admin@deekasha.com", "8807406815", adminHash, "admin"]
    );
    console.log("Seeded admin@deekasha.com credential");
  }

  const prodRow = await db.get("SELECT COUNT(*) AS count FROM products");
  const productCount = Number(prodRow?.count || 0);

  if (productCount === 0) {
    const initialProducts = [
      {
        name: "5000 Wala Garland",
        price: 1850,
        category: "Wala",
        size: "large",
        description: "Continuous high-energy 5000 shot celebration garland from Sivakasi.",
        image: "/images/5000 wala.png",
        isNewArrival: 1,
        soldCount: 145
      },
      {
        name: "Family Gift Box (50 Items)",
        price: 1499,
        category: "Gift Box",
        size: "large",
        description: "Complete festive family pack with 50 assorted crackers for Diwali celebrations.",
        image: "/images/50 item.png",
        isNewArrival: 1,
        soldCount: 180
      },
      {
        name: "Grand Celebration Pack (51 Items)",
        price: 1750,
        category: "Gift Box",
        size: "large",
        description: "Premium 51-item Sivakasi assorted box with sparklers, pots, and rockets.",
        image: "/images/51 item.jpg",
        isNewArrival: 0,
        soldCount: 95
      },
      {
        name: "Kids Joy Box (40 Items)",
        price: 999,
        category: "Gift Box",
        size: "medium",
        description: "Curated safe and colorful 40-item celebration combo ideal for families.",
        image: "/images/40 items.png",
        isNewArrival: 0,
        soldCount: 82
      },
      {
        name: "Party Pack Combo",
        price: 1250,
        category: "Gift Box",
        size: "medium",
        description: "All-in-one party celebration fireworks pack with vibrant night effects.",
        image: "/images/Party pack.png",
        isNewArrival: 1,
        soldCount: 64
      },
      {
        name: "Golden Flower Pot Deluxe",
        price: 320,
        category: "Flower Pots",
        size: "medium",
        description: "Bright golden fountain cone with tall crackling sparks.",
        image: "/images/flowerpot.png",
        isNewArrival: 1,
        soldCount: 160
      },
      {
        name: "Wire Chakkar Special",
        price: 240,
        category: "Fancy Chakars",
        size: "small",
        description: "Fast-spinning ground wheel with multi-color sparkle trails.",
        image: "/images/wire chakkar.png",
        isNewArrival: 0,
        soldCount: 130
      },
      {
        name: "Spin Master Chakkar",
        price: 290,
        category: "Fancy Chakars",
        size: "medium",
        description: "Long-duration neon ground spinner for evening festivities.",
        image: "/images/spin master.jpg",
        isNewArrival: 1,
        soldCount: 74
      },
      {
        name: "Spin Max Deluxe",
        price: 340,
        category: "Fancy Chakars",
        size: "large",
        description: "Extra-large twin-ring ground spinner with bright silver sparks.",
        image: "/images/spin max.jpg",
        isNewArrival: 0,
        soldCount: 58
      },
      {
        name: "2 Sound Sky Rocket",
        price: 260,
        category: "Rockets",
        size: "small",
        description: "High-flying rocket with crisp double sky burst.",
        image: "/images/rocket1.png",
        isNewArrival: 0,
        soldCount: 152
      },
      {
        name: "3 Sound Whistle Rocket",
        price: 340,
        category: "Rockets",
        size: "medium",
        description: "Whistling ascent rocket with triple aerial burst.",
        image: "/images/rocket2.png",
        isNewArrival: 1,
        soldCount: 112
      },
      {
        name: "Deluxe Multi-Star Rocket",
        price: 450,
        category: "Rockets",
        size: "large",
        description: "Tall-altitude rocket bursting into vibrant multi-color stars.",
        image: "/images/rocket3.png",
        isNewArrival: 0,
        soldCount: 120
      },
      {
        name: "Electric Gold Sparklers",
        price: 150,
        category: "Sparklers",
        size: "small",
        description: "Low-smoke 30cm electric gold sparklers (pack of 10).",
        image: "/images/sparkler.png",
        isNewArrival: 1,
        soldCount: 210
      },
      {
        name: "Magic Pops & Hand Shooter",
        price: 220,
        category: "Sparklers",
        size: "small",
        description: "Fun party poppers and confetti hand shooter safe for kids.",
        image: "/images/handshooter.png",
        isNewArrival: 0,
        soldCount: 88
      },
      {
        name: "Magic Pops Classic",
        price: 120,
        category: "Sparklers",
        size: "small",
        description: "Snap-and-pop celebration pack for all ages.",
        image: "/images/magicpops.png",
        isNewArrival: 0,
        soldCount: 70
      }
    ];

    for (const p of initialProducts) {
      await db.run(
        `INSERT INTO products (name, price, category, size, description, image, is_new_arrival, sold_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.name,
          p.price,
          p.category,
          p.size,
          p.description,
          p.image,
          p.isNewArrival,
          p.soldCount
        ]
      );
    }
    console.log(`Seeded ${initialProducts.length} SQL products`);
  }

  const revRow = await db.get("SELECT COUNT(*) AS count FROM reviews");
  const reviewCount = Number(revRow?.count || 0);
  if (reviewCount === 0) {
    const sampleReviews = [
      {
        name: "Arun Kumar",
        rating: 5,
        comment: "Authentic Sivakasi quality! Every cracker in the 50-item gift box worked cleanly."
      },
      {
        name: "Priya Darshini",
        rating: 5,
        comment: "Fast delivery and neat packaging. The Electric Gold Sparklers and Flower Pots were a hit."
      },
      {
        name: "Vikram Raj",
        rating: 4,
        comment: "Great wholesale pricing and super responsive customer support on WhatsApp."
      },
      {
        name: "Meena Sundaram",
        rating: 5,
        comment: "Ordered the 5000 Wala and Deluxe Rockets for our wedding function—unforgettable show!"
      }
    ];

    for (const r of sampleReviews) {
      await db.run(
        "INSERT INTO reviews (user_id, name, rating, comment) VALUES (?, ?, ?, ?)",
        [null, r.name, r.rating, r.comment]
      );
    }
    console.log("Seeded initial SQL customer reviews");
  }

  const keyCol = db.client === "mysql" ? "`key`" : "key";
  for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await db.get(
      `SELECT ${keyCol} AS setting_key FROM site_settings WHERE ${keyCol} = ?`,
      [key]
    );
    if (!existing) {
      await db.run(
        `INSERT INTO site_settings (${keyCol}, value) VALUES (?, ?)`,
        [key, JSON.stringify(val)]
      );
    }
  }
}

module.exports = { seedDatabase };
