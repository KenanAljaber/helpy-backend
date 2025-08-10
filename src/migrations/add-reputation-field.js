const { Sequelize } = require('sequelize');

async function addReputationField() {
   const models = require('../../dist/database').default;

  const database = await models();

  const sequelize = database.sequelize;
  try {
    console.log('Starting reputation field migration...');

    // Add reputation column to users table
    await sequelize.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS reputation DECIMAL(3,2) DEFAULT 0.00 
      CHECK (reputation >= 0 AND reputation <= 5)
    `);

    console.log('Added reputation column to users table');

    // Calculate and update reputation for all users based on their feedback
    const [users] = await sequelize.query(`
      SELECT id FROM users
    `);

    console.log(`Found ${users.length} users to update`);

    for (const user of users) {
      // Calculate average rating for each user
      const [feedbackResult] = await sequelize.query(`
        SELECT 
          COALESCE(AVG(rating), 0) as average_rating,
          COUNT(*) as total_ratings
        FROM feedbacks 
        WHERE recipient_id = :userId 
        AND status = 'active'
      `, {
        replacements: { userId: user.id },
        type: Sequelize.QueryTypes.SELECT
      });

      const averageRating = parseFloat(feedbackResult.average_rating || 0);
      const totalRatings = parseInt(feedbackResult.total_ratings || 0);

      // Update user's reputation
      await sequelize.query(`
        UPDATE users 
        SET reputation = :reputation 
        WHERE id = :userId
      `, {
        replacements: { 
          reputation: averageRating.toFixed(2),
          userId: user.id 
        }
      });

      console.log(`Updated user ${user.id}: ${averageRating.toFixed(2)} (${totalRatings} ratings)`);
    }

    console.log('Reputation migration completed successfully!');

  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run migration if this file is executed directly
if (require.main === module) {
  addReputationField()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = addReputationField;
