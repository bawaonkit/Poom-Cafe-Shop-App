import mongoose from 'mongoose';
import { connectDatabase, reportDatabaseError } from '../src/db.js';

try {
  await connectDatabase();
  await mongoose.connection.db.admin().ping();
  console.log('Database ping: OK');
  console.log(`Menu items: ${await mongoose.connection.db.collection('menuitems').countDocuments()}`);
  console.log(`Orders: ${await mongoose.connection.db.collection('orders').countDocuments()}`);
} catch (error) {
  reportDatabaseError(error);
} finally {
  await mongoose.disconnect();
}
