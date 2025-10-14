
import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  is_learner: boolean;
  photoURL?: string | null;
  jobSearchActive?: boolean;
  certificate_ids?: string[];
}

export interface Certificate {
  certificate_id: string;
  completion_date: string | Timestamp;
  course_title: string;
  email_id: string;
  full_name: string;
  issue_date: string | Timestamp;
  learner_id: string;
  organisation: string;
  level?: number;
  pathway?: string;
}

export interface OutsideCertificate extends Certificate {
    id: string; // Document id
}

export interface Job {
  id: string;
  recruiterId: string;
  recruiterName: string;
  recruiterEmail: string;
  title: string;
  location: string;
  fullDescription: string;
  shortDescription: string;
  requiredCourses: string[];
  createdAt: Timestamp;
}

export interface Application {
  id: string;
  jobId: string;
  learnerId: string;
  recruiterId: string;
  status: 'applied' | 'viewed' | 'contacted' | 'accepted' | 'declined';
  appliedAt: Timestamp;
}

export interface Conversation {
    id: string;
    participants: string[]; // array of user uids
    lastMessage: string;
    lastMessageAt: Timestamp;
    participantDetails: UserProfile[];
}

export interface Message {
    id: string;
    conversationId: string;
    senderId: string;
    text: string;
    createdAt: Timestamp;
}


// This is a hydrated type for easier use in components
export interface HydratedApplication extends Application {
    learner: UserProfile;
    job: Job;
}
