import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, OutsideCertificate, Job, Certificate } from './types';

export async function createUserProfile(uid: string, data: Omit<UserProfile, 'uid'>) {
  try {
    const profileData = {
      ...data,
      uid,
    };

    if (data.is_learner) {
      profileData.jobSearchActive = data.jobSearchActive ?? true;
      profileData.certificate_ids = data.certificate_ids ?? [];
    }
    
    await setDoc(doc(db, 'users', uid), profileData);
  } catch (error) {
    console.error("Error creating user profile: ", error);
    throw new Error('Failed to create user profile.');
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile: ", error);
    throw new Error('Failed to fetch user profile.');
  }
}

export async function getLearnerCertificates(uid: string): Promise<OutsideCertificate[]> {
  try {
    const userProfile = await getUserProfile(uid);
    if (!userProfile || !userProfile.certificate_ids || userProfile.certificate_ids.length === 0) {
      return [];
    }

    const certificateIds = userProfile.certificate_ids;
    const certificates: OutsideCertificate[] = [];
    
    // Firestore's 'in' query is limited to 30 items. 
    // If there can be more, we need to fetch in batches.
    const promises = [];
    for (let i = 0; i < certificateIds.length; i += 30) {
        const batchIds = certificateIds.slice(i, i + 30);
        const q = query(collection(db, 'certificates'), where('certificate_id', 'in', batchIds));
        promises.push(getDocs(q));
    }

    const snapshots = await Promise.all(promises);
    snapshots.forEach(snapshot => {
        snapshot.forEach((doc) => {
            certificates.push({ id: doc.id, ...doc.data() } as OutsideCertificate);
        });
    });

    return certificates;
  } catch (error) {
    console.error("Error fetching certificates: ", error);
    return [];
  }
}


export async function getJobs(): Promise<Job[]> {
  try {
    const querySnapshot = await getDocs(collection(db, "jobs"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
  } catch (error) {
    console.error("Error fetching jobs: ", error);
    return [];
  }
}

export async function addJob(jobData: Omit<Job, 'id' | 'createdAt'>): Promise<string> {
    try {
        const newJobRef = doc(collection(db, "jobs"));
        const newJob = {
            ...jobData,
            createdAt: Timestamp.now(),
        }
        await setDoc(newJobRef, newJob);
        return newJobRef.id;
    } catch (error) {
        console.error("Error adding job:", error);
        throw new Error("Failed to post job.");
    }
}
