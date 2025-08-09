import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  helpWay: string;
  photoLink?: string;
  hashedPassword: string;
  timesHelped: number;
  timesGotHelped: number;
  latitude?: number;
  longitude?: number;
  roleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

class UserSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if users already exist
      const existingUsers = await this.database.user.count();
      if (existingUsers > 0) {
        console.log('⚠️  Users already exist, skipping user seeding');
        return;
      }

      // Get the default role
      const defaultRole = await this.database.role.findOne({ where: { name: 'user' } });
      if (!defaultRole) {
        throw new Error('Default user role not found');
      }

      const users: UserData[] = [
        // Le Havre, France - Main city center
        {
          id: uuidv4(),
          name: 'Pierre Dubois',
          email: 'pierre.dubois@example.com',
          phone: '+33123456789',
          helpWay: 'French language tutoring and cultural exchange',
          photoLink: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 25,
          timesGotHelped: 8,
          latitude: 49.4944,
          longitude: 0.1079,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Marie Laurent',
          email: 'marie.laurent@example.com',
          phone: '+33123456790',
          helpWay: 'Cooking and French cuisine lessons',
          photoLink: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 18,
          timesGotHelped: 12,
          latitude: 49.4921,
          longitude: 0.1056,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Jean Moreau',
          email: 'jean.moreau@example.com',
          phone: '+33123456791',
          helpWay: 'Maritime history and port tours',
          photoLink: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 32,
          timesGotHelped: 5,
          latitude: 49.4967,
          longitude: 0.1102,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Sophie Martin',
          email: 'sophie.martin@example.com',
          phone: '+33123456792',
          helpWay: 'Art and painting workshops',
          photoLink: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 15,
          timesGotHelped: 9,
          latitude: 49.4908,
          longitude: 0.1034,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Lucas Bernard',
          email: 'lucas.bernard@example.com',
          phone: '+33123456793',
          helpWay: 'Cycling and outdoor activities',
          photoLink: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 28,
          timesGotHelped: 6,
          latitude: 49.4989,
          longitude: 0.1087,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Camille Rousseau',
          email: 'camille.rousseau@example.com',
          phone: '+33123456794',
          helpWay: 'Music lessons and piano tutoring',
          photoLink: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 22,
          timesGotHelped: 11,
          latitude: 49.4915,
          longitude: 0.1067,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Antoine Leroy',
          email: 'antoine.leroy@example.com',
          phone: '+33123456795',
          helpWay: 'Technical support and computer repair',
          photoLink: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 35,
          timesGotHelped: 3,
          latitude: 49.4932,
          longitude: 0.1045,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Emma Petit',
          email: 'emma.petit@example.com',
          phone: '+33123456796',
          helpWay: 'Childcare and educational activities',
          photoLink: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 19,
          timesGotHelped: 14,
          latitude: 49.4956,
          longitude: 0.1098,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        // Surrounding areas near Le Havre
        {
          id: uuidv4(),
          name: 'Thomas Durand',
          email: 'thomas.durand@example.com',
          phone: '+33123456797',
          helpWay: 'Gardening and plant care',
          photoLink: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 16,
          timesGotHelped: 7,
          latitude: 49.5001,
          longitude: 0.1156,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Julie Lefevre',
          email: 'julie.lefevre@example.com',
          phone: '+33123456798',
          helpWay: 'Fitness training and yoga classes',
          photoLink: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 24,
          timesGotHelped: 10,
          latitude: 49.4889,
          longitude: 0.1002,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Nicolas Girard',
          email: 'nicolas.girard@example.com',
          phone: '+33123456799',
          helpWay: 'Home repair and DIY projects',
          photoLink: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 31,
          timesGotHelped: 4,
          latitude: 49.4978,
          longitude: 0.1123,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Claire Mercier',
          email: 'claire.mercier@example.com',
          phone: '+33123456800',
          helpWay: 'Photography and digital editing',
          photoLink: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 13,
          timesGotHelped: 16,
          latitude: 49.4923,
          longitude: 0.1089,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Maxime Simon',
          email: 'maxime.simon@example.com',
          phone: '+33123456801',
          helpWay: 'Car maintenance and repair',
          photoLink: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 27,
          timesGotHelped: 8,
          latitude: 49.4947,
          longitude: 0.1058,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Léa Moreau',
          email: 'lea.moreau@example.com',
          phone: '+33123456802',
          helpWay: 'Pet care and dog walking',
          photoLink: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 21,
          timesGotHelped: 13,
          latitude: 49.4961,
          longitude: 0.1072,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Hugo Blanc',
          email: 'hugo.blanc@example.com',
          phone: '+33123456803',
          helpWay: 'Translation services (English-French)',
          photoLink: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 29,
          timesGotHelped: 6,
          latitude: 49.4901,
          longitude: 0.1047,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: uuidv4(),
          name: 'Chloé Roux',
          email: 'chloe.roux@example.com',
          phone: '+33123456804',
          helpWay: 'Event planning and organization',
          photoLink: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop&crop=face',
          hashedPassword: await bcrypt.hash('password123', 10),
          timesHelped: 17,
          timesGotHelped: 15,
          latitude: 49.4952,
          longitude: 0.1115,
          roleId: defaultRole.id,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Insert users
      for (const user of users) {
        await this.database.user.create(user);
      }

      console.log(`✅ Created ${users.length} users in Le Havre, France`);
    } catch (error) {
      console.error('❌ Error seeding users:', error);
      throw error;
    }
  }
}

export default UserSeeder;
