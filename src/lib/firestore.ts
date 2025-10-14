import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where, Timestamp, documentId, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, OutsideCertificate, Job, Certificate, Application } from './types';

export async function createUserProfile(uid: string, data: Omit<UserProfile, 'uid'>) {
  try {
    const profileData: any = {
      uid,
      name: data.name,
      email: data.email,
      is_learner: data.is_learner,
      photoURL: data.photoURL ?? null,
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

export async function updateJobSearchStatus(uid: string, newStatus: boolean) {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      jobSearchActive: newStatus
    });
  } catch (error) {
    console.error("Error updating job search status: ", error);
    throw new Error('Failed to update job search status.');
  }
}

export async function getLearnerCertificates(uid: string): Promise<OutsideCertificate[]> {
  try {
    const userProfile = await getUserProfile(uid);
    if (!userProfile || !userProfile.certificate_ids || userProfile.certificate_ids.length === 0) {
      return [];
    }

    const certificateIds = userProfile.certificate_ids;
    if (certificateIds.length === 0) {
        return [];
    }
    
    const certificates: OutsideCertificate[] = [];
    
    // Firestore's 'in' query is limited to 30 items.
    // Fetch in batches to avoid this limitation.
    for (let i = 0; i < certificateIds.length; i += 30) {
        const batchIds = certificateIds.slice(i, i + 30);
        const q = query(collection(db, 'certificates'), where(documentId(), 'in', batchIds));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            certificates.push({ id: doc.id, ...doc.data() } as OutsideCertificate);
        });
    }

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

export async function updateJob(jobId: string, jobData: Partial<Omit<Job, 'id' | 'createdAt'>>) {
    try {
        const jobRef = doc(db, 'jobs', jobId);
        await updateDoc(jobRef, jobData);
    } catch (error) {
        console.error("Error updating job:", error);
        throw new Error("Failed to update job.");
    }
}

export async function createApplication(applicationData: Omit<Application, 'id' | 'appliedAt' | 'status'>) {
    try {
        await addDoc(collection(db, "applications"), {
            ...applicationData,
            status: 'applied',
            appliedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error("Error creating application:", error);
        throw new Error("Failed to apply for job.");
    }
}

export async function hasUserApplied(learnerId: string, jobId: string): Promise<boolean> {
    try {
        const q = query(
            collection(db, 'applications'),
            where('learnerId', '==', learnerId),
            where('jobId', '==', jobId)
        );
        const querySnapshot = await getDocs(q);
        return !querySnapshot.empty;
    } catch (error) {
        console.error("Error checking application status:", error);
        // Default to true to be safe and prevent duplicate applications on error
        return true; 
    }
}
