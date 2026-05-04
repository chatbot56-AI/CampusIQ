import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    const adminAuth = getAdminAuth();
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch (e) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const userId = decodedToken.uid;

    const body = await request.json();
    const { userId: bodyUserId, sessionSeconds } = body;

    if (userId !== bodyUserId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!sessionSeconds || typeof sessionSeconds !== 'number') {
      return NextResponse.json({ error: 'Invalid sessionSeconds' }, { status: 400 });
    }

    const adminDb = getAdminDb();
    const lifetimeRef = adminDb.collection('users').doc(userId).collection('studyTime').doc('lifetime');
    const docSnap = await lifetimeRef.get();
    
    // Format YYYY-MM-DD in local time (or UTC, but let's stick to standard YYYY-MM-DD)
    const today = new Date().toLocaleDateString('en-CA'); // e.g. "2026-05-01"
    
    if (!docSnap.exists) {
      await lifetimeRef.set({
        totalSeconds: sessionSeconds,
        todaySeconds: sessionSeconds,
        lastUpdated: today,
        lastAccessedAt: FieldValue.serverTimestamp()
      });
    } else {
      const data = docSnap.data();
      const lastUpdated = data?.lastUpdated;
      
      if (lastUpdated !== today) {
        // Reset todaySeconds if it's a new day
        await lifetimeRef.update({
          totalSeconds: FieldValue.increment(sessionSeconds),
          todaySeconds: sessionSeconds,
          lastUpdated: today,
          lastAccessedAt: FieldValue.serverTimestamp()
        });
      } else {
        // Increment both
        await lifetimeRef.update({
          totalSeconds: FieldValue.increment(sessionSeconds),
          todaySeconds: FieldValue.increment(sessionSeconds),
          lastAccessedAt: FieldValue.serverTimestamp()
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message?.includes('not initialized')) {
      console.warn('Skipping flush: Firebase Admin not initialized (missing .env.local keys).');
    } else {
      console.error('Error flushing study time:', error);
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
