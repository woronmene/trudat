const { MongoClient } = require('mongodb');

const categories = [
  {
    _id: "entertainment",
    name: "Entertainment",
    description: "Movies, TV shows, music, and general entertainment",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "sports",
    name: "Sports",
    description: "All sports activities, competitions, and athletic events",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "gaming",
    name: "Gaming",
    description: "Video games, esports, and gaming culture",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "music",
    name: "Music",
    description: "Music genres, artists, concerts, and musical events",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "technology",
    name: "Technology",
    description: "Tech innovations, gadgets, and digital advancements",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "ai-ml",
    name: "AI & Machine Learning",
    description: "Artificial intelligence, machine learning, and automation",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "cybersecurity",
    name: "Cybersecurity",
    description: "Digital security, privacy, and online protection",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "blockchain",
    name: "Blockchain",
    description: "Cryptocurrency, NFTs, and blockchain technology",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "business",
    name: "Business",
    description: "Business operations, entrepreneurship, and corporate affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "finance",
    name: "Finance",
    description: "Financial markets, investments, and economic trends",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "startups",
    name: "Startups",
    description: "Startup culture, innovation, and entrepreneurship",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "cryptocurrency",
    name: "Cryptocurrency",
    description: "Digital currencies, trading, and blockchain finance",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "elon-musk",
    name: "Elon Musk",
    description: "News and discussions about Elon Musk and his ventures",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "health",
    name: "Health",
    description: "Physical health, medical care, and wellness",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "mental-health",
    name: "Mental Health",
    description: "Psychological well-being and mental health awareness",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "fitness",
    name: "Fitness",
    description: "Exercise, physical fitness, and sports activities",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "nutrition",
    name: "Nutrition",
    description: "Diet, nutrition, and healthy eating habits",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "culture",
    name: "Culture",
    description: "Cultural topics, traditions, and heritage",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "politics",
    name: "Politics",
    description: "Political discussions, elections, and governance",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "education",
    name: "Education",
    description: "Learning, academic institutions, and educational trends",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "social-issues",
    name: "Social Issues",
    description: "Current social challenges and community matters",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "religion",
    name: "Religion",
    description: "Faith, spirituality, and religious discussions",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "marriage",
    name: "Marriage",
    description: "Marriage, relationships, and family life",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "sex",
    name: "Sex",
    description: "Sexual health, education, and relationships",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "food-drinks",
    name: "Food & Drinks",
    description: "Culinary preferences, beverages, and dining experiences",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "travel",
    name: "Travel",
    description: "Travel experiences, destinations, and tourism",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "fashion",
    name: "Fashion",
    description: "Fashion trends, style, and clothing",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "lifestyle",
    name: "Lifestyle",
    description: "Personal lifestyle choices and habits",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "nigeria",
    name: "Nigeria",
    description: "Topics specific to Nigeria and its affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "africa",
    name: "Africa",
    description: "Topics specific to the African continent",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "burkina-faso",
    name: "Burkina Faso",
    description: "Topics specific to Burkina Faso and its affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "france",
    name: "France",
    description: "Topics specific to France and its affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "usa",
    name: "USA",
    description: "Topics specific to the United States of America",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "ukraine",
    name: "Ukraine",
    description: "Topics specific to Ukraine and its affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "russia",
    name: "Russia",
    description: "Topics specific to Russia and its affairs",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "international",
    name: "International",
    description: "Global affairs and international relations",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "local-news",
    name: "Local News",
    description: "Local events and community news",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "science",
    name: "Science",
    description: "Scientific discoveries and research",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "environment",
    name: "Environment",
    description: "Environmental issues and sustainability",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "climate",
    name: "Climate",
    description: "Climate change and weather patterns",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "space",
    name: "Space",
    description: "Space exploration and astronomy",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "energy",
    name: "Energy",
    description: "Energy production, consumption, and sustainability",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "donald-trump",
    name: "Donald Trump",
    description: "News and discussions about Donald Trump",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "emmanuel-macron",
    name: "Emmanuel Macron",
    description: "News and discussions about Emmanuel Macron",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "volodymyr-zelensky",
    name: "Volodymyr Zelensky",
    description: "News and discussions about Volodymyr Zelensky",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function updateCategories() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/trudat';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const database = client.db();
    const collection = database.collection('categories');

    // Update or insert each category
    for (const category of categories) {
      const result = await collection.updateOne(
        { _id: category._id },
        { 
          $set: {
            name: category.name,
            description: category.description,
            updatedAt: category.updatedAt
          },
          $setOnInsert: {
            createdAt: category.createdAt
          }
        },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        console.log(`Created new category: ${category.name}`);
      } else if (result.modifiedCount > 0) {
        console.log(`Updated existing category: ${category.name}`);
      } else {
        console.log(`No changes needed for category: ${category.name}`);
      }
    }

    console.log('Successfully updated all categories');
  } catch (error) {
    console.error('Error updating categories:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

updateCategories().catch(console.error); 