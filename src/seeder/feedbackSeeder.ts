import { v4 as uuidv4 } from 'uuid';

interface FeedbackData {
  id: string;
  comment: string;
  rating: number;
  authorId: string;
  authorName: string;
  authorPhotoLink: string;
  recipientId: string;
  recipientName: string;
  recipientPhotoLink: string;
  conversationId?: string;
  requestId?: string;
  isAnonymous: boolean;
  status: 'active' | 'hidden' | 'reported';
  createdAt: Date;
  updatedAt: Date;
}

class FeedbackSeeder {
  private database: any;

  constructor(database: any) {
    this.database = database;
  }

  private async updateUserReputation(userId: string) {
    try {
      // Get all feedback for this user
      const userFeedbacks = await this.database.feedback.findAll({
        where: { recipientId: userId, status: 'active' }
      });

      if (userFeedbacks.length === 0) return;

      // Calculate average rating
      const totalRating = userFeedbacks.reduce((sum: number, feedback: any) => sum + feedback.rating, 0);
      const averageRating = totalRating / userFeedbacks.length;

      // Update user reputation
      await this.database.user.update(
        { reputation: parseFloat(averageRating.toFixed(2)) },
        { where: { id: userId } }
      );
    } catch (error) {
      console.error(`Error updating reputation for user ${userId}:`, error);
    }
  }

  async seed() {
    try {
      // Check if feedbacks already exist
      const existingFeedbacks = await this.database.feedback.count();
      if (existingFeedbacks > 0) {
        console.log('⚠️  Feedbacks already exist, skipping feedback seeding');
        return;
      }

      // Get all users
      const users = await this.database.user.findAll();
      if (users.length < 2) {
        console.log('⚠️  Need at least 2 users to create feedbacks, skipping feedback seeding');
        return;
      }

      // Get conversations to associate feedbacks with
      const conversations = await this.database.conversation.findAll();
      
      // Get requests to associate feedbacks with
      const requests = await this.database.request.findAll();

      const feedbacks: FeedbackData[] = [];

      // Create feedbacks between different users
      for (let i = 0; i < users.length; i++) {
        for (let j = 0; j < users.length; j++) {
          if (i !== j) { // Don't create feedback for the same user
            const author = users[i];
            const recipient = users[j];

            // Sample feedback comments
            const comments = [
              "Very helpful and responsive! Would definitely recommend.",
              "Great communication and solved my problem quickly.",
              "Professional and knowledgeable. Excellent service!",
              "Good help, but could have been faster.",
              "Very patient and explained everything clearly.",
              "Reliable and trustworthy helper.",
              "Quick response and effective solution.",
              "Friendly and professional approach.",
              "Good experience overall, would work with again.",
              "Helpful but communication could be improved.",
            ];

            const comment = comments[Math.floor(Math.random() * comments.length)];
            const rating = Math.floor(Math.random() * 5) + 1; // 1-5 stars
            // const isAnonymous = Math.random() > 0.7; // 30% chance of being anonymous

            // Find a conversation between these users if it exists
            let conversationId = null;
            if (conversations.length > 0) {
              const conversation = conversations.find((conv: any) => 
                (conv.user1Id === author.id && conv.user2Id === recipient.id) ||
                (conv.user1Id === recipient.id && conv.user2Id === author.id)
              );
              if (conversation) {
                conversationId = conversation.id;
              }
            }

            // Find a request between these users if it exists
            let requestId = null;
            if (requests.length > 0) {
              const request = requests.find((req: any) => 
                (req.requesterId === author.id && req.helperId === recipient.id) ||
                (req.requesterId === recipient.id && req.helperId === author.id)
              );
              if (request) {
                requestId = request.id;
              }
            }

            const feedback: FeedbackData = {
              id: uuidv4(),
              comment,
              rating,
              authorId: author.id,
              authorName: author.name,
              authorPhotoLink: author.photoLink,
              recipientId: recipient.id,
              recipientName: recipient.name,
              recipientPhotoLink: recipient.photoLink,
              conversationId,
              requestId,
              isAnonymous: false,
              status: 'active',
              createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
              updatedAt: new Date(),
            };

            feedbacks.push(feedback);
          }
        }
      }

      // Limit to a reasonable number of feedbacks (max 50)
      const limitedFeedbacks = feedbacks.slice(0, 50);

      // Insert feedbacks
      for (const feedback of limitedFeedbacks) {
        await this.database.feedback.create(feedback);
      }

      // Update reputation for all users
      const uniqueRecipientIds = [...new Set(limitedFeedbacks.map(f => f.recipientId))];
      for (const userId of uniqueRecipientIds) {
        await this.updateUserReputation(userId);
      }

      console.log(`✅ Created ${limitedFeedbacks.length} feedbacks and updated user reputations`);
    } catch (error) {
      console.error('❌ Error seeding feedbacks:', error);
      throw error;
    }
  }
}

export default FeedbackSeeder;
