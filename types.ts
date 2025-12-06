

export enum UserRole {
  MAKER = 'maker',
  USER = 'user',
  ORGANIZER = 'organizer',
  SPONSOR = 'sponsor'
}

export enum PostType {
  PROBLEM = 'problem_statement',
  SOLUTION = 'solution_showcase',
  DISCUSSION = 'discussion',
  ANNOUNCEMENT = 'announcement'
}

export enum CompetitionStatus {
  UPCOMING = 'upcoming',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  DISCARDED = 'discarded'
}

export enum CompetitionStage {
  PROPOSAL = 'Proposal',
  TEAM_FORMATION = 'Team formation',
  CO_CREATION = 'Co-creation',
  SUBMISSION = 'Submission',
  EVALUATION = 'Evaluation'
}

export enum ToolkitCategory {
  SOFTWARE = 'software',
  HARDWARE = 'hardware',
  UI_DESIGN = 'ui_design',
  PRODUCT_DESIGN = 'design',
  GUIDELINE = 'guideline'
}

export enum DifficultyRating {
  EASY = 'easy',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced'
}

export enum RepairStatus {
  FIXED = 'Fixed',
  REPAIRABLE = 'Repairable',
  END_OF_LIFE = 'End of Life'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  location: {
    city: string;
    country: string;
    coordinates: [number, number];
  };
  badges: string[];
  bio: string;
  accessibilityPrefs: {
    highContrast: boolean;
    screenReaderOptimized: boolean;
    dyslexiaFont: boolean;
  };
  joinedCompetitionIds?: string[];
}

export interface ForumPost {
  id: string;
  authorId: string;
  type: PostType;
  title: string;
  description: string;
  tags: string[];
  upvotes: number;
  status: 'open' | 'in_progress' | 'solved';
  commentsCount: number;
  createdAt: string;
  needsWorkshop: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface Competition {
  id: string;
  title: string;
  organizerId: string;
  organizerName?: string; // Phase 17: To show "Raised by: Name"
  status: CompetitionStatus;
  stage: CompetitionStage; // Phase 17: Track progress
  startDate: string;
  endDate: string;
  participantsCount: number;
  theme: string;
  description: string;
  problemStatement?: string; // Phase 17
  evaluationCriteria?: string; // Phase 17
  imgPath?: string;
}

export interface Team {
  id: string;
  competitionId: string;
  name: string;
  goal: string;
  skillsNeeded: string[];
  members: { userId: string; name: string }[];
  maxMembers: number;
}

export interface Manual {
  id: string;
  title: string;
  deviceCategory: string;
  authorId: string;
  downloadUrl: string;
  difficultyRating: DifficultyRating;
  description: string;
  aiContext: {
    summary: string;
    commonIssues: {
      keywords: string[];
      answer: string;
    }[];
  };
}

export interface ToolkitComponent {
  id: string;
  name: string;
  category: ToolkitCategory;
  keywords: string[];
  description: string;
  accessibilityStandard: string;
  downloadLink: string;
  guide: string;
  ratings: { userId: string; value: number }[];
  collaboratorIds: string[];
  commentsCount: number;
  imgPath: string;
  downloadPath: string;
  downloadCount: number;
}

// Phase 11: Data Storytelling
export interface RepairSession {
  id: string;
  submittedBy: string;
  groupName: string;
  date: string;
  productType: string;
  brand: string;
  yearOfManufacture: number;
  problem: string;
  status: RepairStatus;
  barrier: string; // e.g., 'None', 'Spare Parts', 'Design', 'Cost', 'Information'
}

// Phase 13: Workshops
export interface Workshop {
  id: string;
  title: string;
  description: string;
  date: string;
  duration: string;
  platform: string;
  instructor: string;
  category: string;
  registeredUserIds: string[];
  maxParticipants: number;
  status: 'upcoming' | 'live' | 'completed';
  meetingLink?: string;
}

// Phase 14: Local Events
export interface LocalEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  location: {
    city: string;
    country: string;
    address: string;
    coordinates: [number, number];
  };
  organizer: string;
  type: 'Repair Cafe' | 'Hackathon' | 'Meetup' | 'Exhibition';
  attendeesCount: number;
}

// Phase 23: Citizen Science Research Projects
export interface ResearchProject {
  id: string;
  title: string;
  description: string;
  researchInstitution: string;
  leadResearcher: string;
  objectives: string[];
  dataNeeded: string;
  participantCount: number;
  status: 'active' | 'completed' | 'recruiting';
  startDate: string;
  endDate?: string;
  findings?: string;
  participantIds: string[];
}