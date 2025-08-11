import { v4 as uuidv4 } from 'uuid';

interface RequestData {
  id: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  requesterId: string;
  requesterName: string;
  requesterPhotoLink?: string;
  helperId: string;
  helperName: string;
  helperPhotoLink?: string;
  latitude?: number;
  longitude?: number;
  locationAddress?: string;
  createdAt: Date;
  updatedAt: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  rejectedAt?: Date;
}

class RequestSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  async seed() {
    try {
      // Check if requests already exist
      const existingRequests = await this.database.request.count();
      if (existingRequests > 0) {
        console.log('⚠️  Requests already exist, skipping request seeding');
        return;
      }

      // Get all users
      const users = await this.database.user.findAll();
      if (users.length < 2) {
        console.log('⚠️  Need at least 2 users for request seeding');
        return;
      }

      const requestMessages = [
        "I need help fixing my laptop - it won't turn on",
        "Looking for someone to help me move furniture this weekend",
        "Need assistance with cooking a special dinner for my anniversary",
        "Can someone help me practice Spanish conversation?",
        "Looking for help with a home repair project",
        "Need someone to help me with my garden",
        "Looking for music lessons for my daughter",
        "Need help organizing my home office",
        "Looking for someone to help with pet sitting",
        "Need assistance with computer programming",
        "Looking for help with painting my apartment",
        "Need someone to help me learn to play guitar",
        "Looking for assistance with meal prep",
        "Need help with car maintenance",
        "Looking for someone to help with child care"
      ];

      const locations = [
        { latitude: 40.7128, longitude: -74.0060, address: "Manhattan, NY" },
        { latitude: 40.7589, longitude: -73.9851, address: "Times Square, NY" },
        { latitude: 40.7505, longitude: -73.9934, address: "Chelsea, NY" },
        { latitude: 40.7829, longitude: -73.9654, address: "Upper East Side, NY" },
        { latitude: 40.7549, longitude: -73.9840, address: "Midtown, NY" },
        { latitude: 40.7614, longitude: -73.9776, address: "Upper West Side, NY" },
        { latitude: 40.7484, longitude: -73.9857, address: "Flatiron District, NY" },
        { latitude: 40.7587, longitude: -73.9787, address: "Gramercy Park, NY" }
      ];

      const statuses: ('pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled')[] = [
        'pending', 'accepted', 'completed', 'rejected', 'cancelled'
      ];

      const requests: RequestData[] = [];

      // Create requests between different users
      for (let i = 0; i < 20; i++) {
        const requester = users[Math.floor(Math.random() * users.length)];
        let helper = users[Math.floor(Math.random() * users.length)];
        
        // Make sure requester and helper are different
        while (helper.id === requester.id) {
          helper = users[Math.floor(Math.random() * users.length)];
        }

        const status = statuses[Math.floor(Math.random() * statuses.length)];
        const location = locations[Math.floor(Math.random() * locations.length)];
        const message = requestMessages[Math.floor(Math.random() * requestMessages.length)];
        
        const createdAt = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Random date within last 30 days
        const updatedAt = new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000); // Random update time

        const request: RequestData = {
          id: uuidv4(),
          message,
          status,
          requesterId: requester.id,
          requesterName: requester.name,
          requesterPhotoLink: requester.photoLink,
          helperId: helper.id,
          helperName: helper.name,
          helperPhotoLink: helper.photoLink,
          latitude: location.latitude + (Math.random() - 0.5) * 0.01, // Add some randomness
          longitude: location.longitude + (Math.random() - 0.5) * 0.01,
          locationAddress: location.address,
          createdAt,
          updatedAt
        };

        // Add status-specific timestamps
        if (status === 'accepted' || status === 'completed') {
          request.acceptedAt = new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000);
        }
        if (status === 'completed') {
          request.completedAt = new Date(request.acceptedAt!.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000);
        }
        if (status === 'rejected') {
          request.rejectedAt = new Date(createdAt.getTime() + Math.random() * 24 * 60 * 60 * 1000);
        }

        requests.push(request);
      }

      // Insert requests
      for (const request of requests) {
        await this.database.request.create(request);
      }

      console.log(`✅ Created ${requests.length} requests`);
    } catch (error) {
      console.error('❌ Error seeding requests:', error);
      throw error;
    }
  }
}

export default RequestSeeder;








