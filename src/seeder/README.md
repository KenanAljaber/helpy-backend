# Database Seeder

This directory contains the database seeder for the Helpy application. The seeder creates realistic demo data for testing and development purposes.

## 🚀 Usage

To run the seeder, use the following command:

```bash
npm run seed
```

## 📁 Structure

```
src/seeder/
├── index.ts              # Main seeder orchestrator
├── roleSeeder.ts         # Creates user and admin roles
├── userSeeder.ts         # Creates demo users
├── reputationSeeder.ts   # Creates user reputations
├── requestSeeder.ts      # Creates help requests
├── conversationSeeder.ts # Creates conversations
├── messageSeeder.ts      # Creates messages
└── README.md            # This file
```

## 🎯 What Gets Created

### Roles
- **user**: Default role for regular users
- **admin**: Administrative role

### Users (8 demo users)
- John Doe - Technical support
- Sarah Johnson - Cooking and recipes
- Mike Chen - Language tutoring
- Emily Rodriguez - Fitness training
- David Wilson - Home repair
- Lisa Thompson - Art and creative projects
- Alex Kim - Music lessons
- Maria Garcia - Childcare

### Reputations
- Each user gets a reputation record with random positive/negative ratings
- Positive ratings: 5-55
- Negative ratings: 0-10

### Requests (20 demo requests)
- Various help requests between users
- Different statuses: pending, accepted, completed, rejected, cancelled
- Realistic locations around New York City
- Random creation dates within the last 30 days

### Conversations
- Created for accepted and completed requests
- Status: active (for accepted) or archived (for completed)
- Random unread message counts

### Messages (40+ demo messages)
- 3-8 messages per conversation
- Mix of system messages and user messages
- Realistic conversation flow
- Random read/unread status

## 🔄 Re-running the Seeder

The seeder is designed to be idempotent. If data already exists, it will skip seeding that particular entity. To re-seed the database:

1. **Clear existing data** (if needed):
   ```sql
   -- Run these SQL commands in your database
   DELETE FROM messages;
   DELETE FROM conversations;
   DELETE FROM requests;
   DELETE FROM reputations;
   DELETE FROM users;
   DELETE FROM roles;
   ```

2. **Run the seeder again**:
   ```bash
   npm run seed
   ```

## 🎨 Demo Data Features

- **Realistic user profiles** with photos, locations, and help preferences
- **Geographic diversity** with users located around NYC
- **Varied help categories** including technical support, cooking, language tutoring, fitness, home repair, art, music, and childcare
- **Realistic conversation flow** with appropriate message timing and content
- **Diverse request statuses** to test different scenarios
- **Location-based data** for testing nearby request features

## 🔧 Customization

You can modify the seeder files to:
- Add more users with different profiles
- Change the types of help requests
- Adjust the geographic locations
- Modify the conversation content
- Add more realistic data patterns

## 🚨 Important Notes

- The seeder requires a database connection
- Make sure your `.env` file is properly configured
- The seeder will not overwrite existing data
- All passwords are set to `password123` for demo users
- Photos use Unsplash URLs for realistic profile pictures

## 🎯 Testing

After running the seeder, you can test the API endpoints using:
- Swagger UI: `http://localhost:3000/api-docs`
- Direct API calls to test the seeded data
- Frontend application to see the data in action








