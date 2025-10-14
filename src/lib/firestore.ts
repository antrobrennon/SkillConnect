import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, OutsideCertificate, Job } from './types';

export async function createUserProfile(uid: string, data: Omit<UserProfile, 'uid' | 'jobSearchActive' | 'certificate_ids'>) {
  try {
    await setDoc(doc(db, 'users', uid), {
      ...data,
      uid,
      jobSearchActive: data.is_learner ? true : false,
      certificate_ids: [],
    });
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

export async function getLearnerCertificates(email: string): Promise<OutsideCertificate[]> {
  try {
    const q = query(collection(db, 'outside_certificates'), where('email_id', '==', email));
    const querySnapshot = await getDocs(q);
    const certificates: OutsideCertificate[] = [];
    querySnapshot.forEach((doc) => {
      certificates.push({ id: doc.id, ...doc.data() } as OutsideCertificate);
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
