import { v4 as uuidv4 } from 'uuid';

interface ReputationData {
  id: string;
  userId: string;
  positive: number;
  negative: number;
  total: number;
  createdAt: Date;
  updatedAt: Date;
}

class ReputationSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if reputations already exist
      const existingReputations = await this.database.reputation.count();
      if (existingReputations > 0) {
        console.log('⚠️  Reputations already exist, skipping reputation seeding');
        return;
      }

      // Get all users
      const users = await this.database.user.findAll();
      if (users.length === 0) {
        console.log('⚠️  No users found, skipping reputation seeding');
        return;
      }

      const reputations: ReputationData[] = users.map((user: any) => ({
        id: uuidv4(),
        userId: user.id,
        positive: Math.floor(Math.random() * 50) + 5, // 5-55 positive ratings
        negative: Math.floor(Math.random() * 10), // 0-10 negative ratings
        total: 0, // Will be calculated
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      // Calculate total for each reputation
      reputations.forEach(reputation => {
        reputation.total = reputation.positive + reputation.negative;
      });

      // Insert reputations
      for (const reputation of reputations) {
        await this.database.reputation.create(reputation);
      }

      console.log(`✅ Created ${reputations.length} reputations`);
    } catch (error) {
      console.error('❌ Error seeding reputations:', error);
      throw error;
    }
  }
}

export default ReputationSeeder;





