
import { doc, setDoc, getDoc, updateDoc, collection, getDocs, query, where, Timestamp, documentId, addDoc, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, OutsideCertificate, Job, Certificate, Application, Conversation, Message } from './types';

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
      return { uid: docSnap.id, ...docSnap.data() } as UserProfile;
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

export async function getApplicationsForRecruiter(recruiterId: string) {
  try {
    const applicationsQuery = query(collection(db, 'applications'), where('recruiterId', '==', recruiterId));
    const appSnapshot = await getDocs(applicationsQuery);
    const applications = appSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));

    if (applications.length === 0) return [];

    const learnerIds = [...new Set(applications.map(app => app.learnerId))];
    const jobIds = [...new Set(applications.map(app => app.jobId))];

    const learners: Record<string, UserProfile> = {};
    const jobs: Record<string, Job> = {};

    // Fetch learners in batches
    for (let i = 0; i < learnerIds.length; i += 10) {
      const batchIds = learnerIds.slice(i, i + 10);
      const userQuery = query(collection(db, 'users'), where(documentId(), 'in', batchIds));
      const userSnapshot = await getDocs(userQuery);
      userSnapshot.forEach(doc => learners[doc.id] = { uid: doc.id, ...doc.data() } as UserProfile);
    }

    // Fetch jobs in batches
    for (let i = 0; i < jobIds.length; i += 10) {
      const batchIds = jobIds.slice(i, i + 10);
      const jobQuery = query(collection(db, 'jobs'), where(documentId(), 'in', batchIds));
      const jobSnapshot = await getDocs(jobQuery);
      jobSnapshot.forEach(doc => jobs[doc.id] = { id: doc.id, ...doc.data() } as Job);
    }

    return applications.map(app => ({
      ...app,
      learner: learners[app.learnerId],
      job: jobs[app.jobId],
    })).filter(app => app.learner && app.job); // Filter out any apps with missing learner/job

  } catch (error) {
    console.error("Error fetching applications for recruiter:", error);
    return [];
  }
}

export async function getApplicationDetails(applicationId: string) {
  try {
    const appRef = doc(db, 'applications', applicationId);
    const appSnap = await getDoc(appRef);

    if (!appSnap.exists()) return null;

    const application = { id: appSnap.id, ...appSnap.data() } as Application;
    
    const learner = await getUserProfile(application.learnerId);
    
    const jobRef = doc(db, 'jobs', application.jobId);
    const jobSnap = await getDoc(jobRef);
    const job = jobSnap.exists() ? { id: jobSnap.id, ...jobSnap.data() } as Job : null;

    if (!learner || !job) return null;

    return {
        ...application,
        learner,
        job,
    };
  } catch (error) {
    console.error("Error fetching application details:", error);
    return null;
  }
}

export async function updateApplicationStatus(applicationId: string, status: Application['status']) {
    try {
        const appRef = doc(db, 'applications', applicationId);
        await updateDoc(appRef, { status });
    } catch (error) {
        console.error("Error updating application status:", error);
        throw new Error("Failed to update application status.");
    }
}


export async function findOrCreateConversation(user1Id: string, user2Id: string): Promise<string> {
    const participants = [user1Id, user2Id].sort();
    const q = query(
        collection(db, 'conversations'),
        where('participants', '==', participants)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        return querySnapshot.docs[0].id;
    } else {
        const newConversationRef = await addDoc(collection(db, 'conversations'), {
            participants: participants,
            lastMessage: '',
            lastMessageAt: Timestamp.now(),
        });
        return newConversationRef.id;
    }
}

export async function getConversationsForUser(userId: string): Promise<Conversation[]> {
    const q = query(collection(db, 'conversations'), where('participants', 'array-contains', userId), orderBy('lastMessageAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const conversations = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Conversation));

    for (const conv of conversations) {
        const participantIds = conv.participants.filter(p => p !== userId);
        const userProfiles = await Promise.all(participantIds.map(id => getUserProfile(id)));
        conv.participantDetails = userProfiles.filter(p => p !== null) as UserProfile[];
    }
    
    return conversations;
}

export function getMessages(conversationId: string, callback: (messages: Message[]) => void) {
    const q = query(collection(db, 'conversations', conversationId, 'messages'), orderBy('createdAt', 'asc'));
    return onSnapshot(q, (querySnapshot) => {
        const messages = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
        callback(messages);
    });
}

export async function sendMessage(conversationId: string, senderId: string, text: string) {
    if (!text.trim()) return;

    const messagesCol = collection(db, 'conversations', conversationId, 'messages');
    await addDoc(messagesCol, {
        conversationId,
        senderId,
        text,
        createdAt: Timestamp.now(),
    });

    const conversationRef = doc(db, 'conversations', conversationId);
    await updateDoc(conversationRef, {
        lastMessage: text,
        lastMessageAt: Timestamp.now(),
    });
}
