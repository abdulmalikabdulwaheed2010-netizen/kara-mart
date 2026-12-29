const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`KARA MART server running on port ${PORT}`);
    });
  })
  .catch(() => {
    console.error('MongoDB connection failed.');
    process.exit(1);
  });