import { v4 as uuidv4 } from 'uuid';

interface RoleData {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

class RoleSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if roles already exist
      const existingRoles = await this.database.role.count();
      if (existingRoles > 0) {
        console.log('⚠️  Roles already exist, skipping role seeding');
        return;
      }

      const roles: RoleData[] = [
        {
          id: uuidv4(),
          name: 'user',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'admin',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Insert roles
      for (const role of roles) {
        await this.database.role.create(role);
      }

      console.log(`✅ Created ${roles.length} roles`);
    } catch (error) {
      console.error('❌ Error seeding roles:', error);
      throw error;
    }
  }
}

export default RoleSeeder;








