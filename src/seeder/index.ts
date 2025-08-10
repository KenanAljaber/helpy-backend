import { Sequelize } from 'sequelize-typescript';
import dotenv from 'dotenv';
import models from '../database';
import RoleSeeder from './roleSeeder';
import UserSeeder from './userSeeder';
// Removed reputation seeder import
import RequestSeeder from './requestSeeder';
import ConversationSeeder from './conversationSeeder';
import MessageSeeder from './messageSeeder';
import FeedbackSeeder from './feedbackSeeder';

dotenv.config({ path: ".env" });

class Seeder {
  private database: any;

  async initialize() {
    try {
      console.log('🌱 Initializing seeder...');
      this.database = await models();
      console.log('✅ Database connection established');
    } catch (error) {
      console.error('❌ Failed to initialize seeder:', error);
      throw error;
    }
  }

  async run() {
    try {
      console.log('🚀 Starting seeding process...');

      // Run seeders in order (due to dependencies)
      await this.seedRoles();
      await this.seedUsers();
      // Removed reputation seeding since we now use simple decimal field
      await this.seedRequests();
      await this.seedConversations();
      await this.seedMessages();
      await this.seedFeedbacks();

      console.log('✅ Seeding completed successfully!');
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      throw error;
    }
  }

  private async seedRoles() {
    console.log('👑 Seeding roles...');
    const roleSeeder = new RoleSeeder(this.database);
    await roleSeeder.seed();
    console.log('✅ Roles seeded');
  }

  private async seedUsers() {
    console.log('👥 Seeding users...');
    const userSeeder = new UserSeeder(this.database);
    await userSeeder.seed();
    console.log('✅ Users seeded');
  }

  // Removed seedReputations method since we now use simple decimal field

  private async seedRequests() {
    console.log('📝 Seeding requests...');
    const requestSeeder = new RequestSeeder(this.database);
    await requestSeeder.seed();
    console.log('✅ Requests seeded');
  }

  private async seedConversations() {
    console.log('💬 Seeding conversations...');
    const conversationSeeder = new ConversationSeeder(this.database);
    await conversationSeeder.seed();
    console.log('✅ Conversations seeded');
  }

  private async seedMessages() {
    console.log('💭 Seeding messages...');
    const messageSeeder = new MessageSeeder(this.database);
    await messageSeeder.seed();
    console.log('✅ Messages seeded');
  }

  private async seedFeedbacks() {
    console.log('⭐ Seeding feedbacks...');
    const feedbackSeeder = new FeedbackSeeder(this.database);
    await feedbackSeeder.seed();
    console.log('✅ Feedbacks seeded');
  }
}

// Run seeder if this file is executed directly
if (require.main === module) {
  const seeder = new Seeder();
  seeder.initialize()
    .then(() => seeder.run())
    .then(() => {
      console.log('🎉 All seeding operations completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding failed:', error);
      process.exit(1);
    });
}

export default Seeder;
