# **App Name**: SkillConnect Pro

## Core Features:

- Dual Role Authentication: Firebase-integrated authentication system allowing users to register and login as either learners or recruiters, updating the user collection (users) with respective roles and details.
- Learner Profile and Settings: Learners have access to a profile page to show all data inside their certificates with the option to enable/disable job search availability; implemented with responsive design for both mobile and desktop.
- Intelligent Job Opportunity Suggestions: Generative AI tool to analyze recruiter job posts and learner profiles (specifically the course_title in outside_certificates). The tool identifies learners whose 'course_title' from certifications match the recruiter's requirements and suggests relevant job opportunities to the learner. This involves automated cross-referencing and notifications based on matched criteria. This module takes place within a Firestore database
- Certificate Display: A dedicated section for learners to view their certificates from the collection outside_certificates, displaying key information such as full name, course_title, certificate_id, organisation, and issue_date; includes an 'Apply' option that sends request to recruiters.
- Job Posting and Profile Matching (Recruiter): Recruiters have the ability to post job opportunities, which triggers the AI tool to match learners with relevant skills from the database based on their descriptions, and notify the learners who may apply; they also can recruit users when viewing their profiles.
- Real-time Notifications: Users receive real-time notifications via a chat system to notify them of job matches or recruitment interest. The system should facilitate direct recruiter-learner interactions when jobs match, encouraging recruitment when learner sends 'apply' request.
- Data Migration and Database Integration: Data must be automatically synchronized between Firestore collections (certificates and outside_certificates) with all authentication-related data connected to Firestore Authentication.

## Style Guidelines:

- Primary color: A vivid blue (#29ABE2), echoing trust and skill, and standing out effectively on a light background.
- Background color: Light blue (#E0F7FA), a soft backdrop maintaining a professional atmosphere.
- Accent color: A bright green (#90EE90), set ~30 degrees to the 'right' of vivid blue in the color wheel; meant to highlight essential CTAs without overpowering other UI elements.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines, paired with 'Inter' (sans-serif) for body text. Both fonts are suitable for on-screen reading and contribute to a modern, user-friendly design.
- Code font: 'Source Code Pro' for any displayed code snippets within the application.
- Use clear, professional icons that correspond with the different functions of the application. All icons should be uniform in style and size for consistency.
- The app layout is clean and intuitive, optimized for both desktop and mobile views, including clear visual hierarchies for each role's specific functionalities.
- Subtle animations and transitions to enhance user engagement, such as smooth loading indicators, card transitions, and form input highlights.