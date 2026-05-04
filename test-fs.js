const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
const app = initializeApp({ projectId: 'demo-campusiq' });
const db = getFirestore(app);

async function test() {
  try {
    const snapshot = await db.collection('users').doc('RsdEkogu6VTpLXV8PffuhyeuoPk1').collection('topicProgress').where('subjectId', '==', 'ooc').get();
    console.log('SUCCESS', snapshot.size);
  } catch(e) {
    console.log('ERROR', e.code, e.message);
  }
}
test();
