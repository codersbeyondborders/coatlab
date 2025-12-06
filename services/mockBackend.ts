

import { getAssetUrl } from '../utils/assets';
import { 
  User, 
  UserRole, 
  PostType, 
  ForumPost, 
  Competition, 
  CompetitionStatus, 
  CompetitionStage,
  Team,
  Manual, 
  DifficultyRating, 
  ToolkitComponent, 
  ToolkitCategory,
  Comment,
  RepairSession,
  RepairStatus,
  Workshop,
  LocalEvent,
  ResearchProject
} from '../types';

// --- MOCK DATA ---

const USERS: User[] = [
  {
    id: 'u1',
    name: 'Sarah Jenks',
    role: UserRole.USER,
    location: { city: 'London', country: 'UK', coordinates: [51.5074, 0.1278] },
    badges: ['Community Starter'],
    bio: 'Wheelchair user looking for customized joystick adaptations.',
    accessibilityPrefs: { highContrast: false, screenReaderOptimized: false, dyslexiaFont: false },
    joinedCompetitionIds: []
  },
  {
    id: 'u2',
    name: 'Ahmed K.',
    role: UserRole.MAKER,
    location: { city: 'Cairo', country: 'Egypt', coordinates: [30.0444, 31.2357] },
    badges: ['Master Fixer', '3D Print Wizard'],
    bio: 'Mechanical engineer specializing in low-cost repairs.',
    accessibilityPrefs: { highContrast: true, screenReaderOptimized: false, dyslexiaFont: false },
    joinedCompetitionIds: ['c1']
  },
  {
    id: 'u3',
    name: 'Tech4All Foundation',
    role: UserRole.SPONSOR,
    location: { city: 'San Francisco', country: 'USA', coordinates: [37.7749, -122.4194] },
    badges: ['Gold Sponsor'],
    bio: 'Supporting inclusive innovation globally.',
    accessibilityPrefs: { highContrast: false, screenReaderOptimized: true, dyslexiaFont: false },
    joinedCompetitionIds: []
  },
  {
    id: 'u4',
    name: 'Maria G.',
    role: UserRole.ORGANIZER,
    location: { city: 'Berlin', country: 'Germany', coordinates: [52.5200, 13.4050] },
    badges: ['Event Lead'],
    bio: 'Organizing local repair cafes and hackathons.',
    accessibilityPrefs: { highContrast: false, screenReaderOptimized: false, dyslexiaFont: true },
    joinedCompetitionIds: []
  },
  {
    id: 'u5',
    name: 'Maya',
    role: UserRole.USER,
    location: { city: 'Austin', country: 'USA', coordinates: [30.2672, -97.7431] },
    badges: ['Challenger', 'Musician'],
    bio: 'Visually impaired musician looking for accessible interfaces.',
    accessibilityPrefs: { highContrast: false, screenReaderOptimized: true, dyslexiaFont: false },
    joinedCompetitionIds: ['c4']
  }
];

const FORUM_POSTS: ForumPost[] = [
  {
    id: 'p1',
    authorId: 'u1',
    type: PostType.PROBLEM,
    title: 'Joystick grip too slippery for tremors',
    description: 'My standard powerchair joystick is hard to grip when I have spasms. Need a textured, wider add-on.',
    tags: ['Mobility', '3D Printing', 'Design Challenge'],
    upvotes: 45,
    status: 'in_progress',
    commentsCount: 2,
    createdAt: '2023-10-25T10:00:00Z',
    needsWorkshop: true
  },
  {
    id: 'p2',
    authorId: 'u2',
    type: PostType.SOLUTION,
    title: 'Open Source Cane Holder V2',
    description: 'Updated design for the snap-fit cane holder. Now supports larger tube diameters.',
    tags: ['Mobility', 'CNC', 'Open Hardware'],
    upvotes: 120,
    status: 'solved',
    commentsCount: 1,
    createdAt: '2023-10-26T14:30:00Z',
    needsWorkshop: false
  },
  {
    id: 'p3',
    authorId: 'u3',
    type: PostType.ANNOUNCEMENT,
    title: 'Annual Grants for Assistive Tech',
    description: 'We are opening applications for $5k micro-grants for maker communities.',
    tags: ['Funding', 'Community'],
    upvotes: 200,
    status: 'open',
    commentsCount: 0,
    createdAt: '2023-11-01T09:00:00Z',
    needsWorkshop: false
  },
  {
    id: 'p4',
    authorId: 'u4',
    type: PostType.DISCUSSION,
    title: 'Best PLA filament for outdoor use?',
    description: 'Discussing which filaments hold up best against UV radiation for wheelchair attachments.',
    tags: ['Materials', '3D Printing'],
    upvotes: 15,
    status: 'open',
    commentsCount: 0,
    createdAt: '2023-11-05T11:20:00Z',
    needsWorkshop: false
  }
];

const COMMENTS: Comment[] = [
  {
    id: 'cm1',
    postId: 'p1',
    authorId: 'u2',
    authorName: 'Ahmed K.',
    text: 'Have you tried TPU material? It is flexible and offers good grip. I can share a file.',
    createdAt: '2023-10-25T12:00:00Z'
  },
  {
    id: 'cm2',
    postId: 'p1',
    authorId: 'u1',
    authorName: 'Sarah Jenks',
    text: 'That would be amazing! I have a friend with a printer.',
    createdAt: '2023-10-25T13:15:00Z'
  },
  {
    id: 'cm3',
    postId: 'p2',
    authorId: 'u4',
    authorName: 'Maria G.',
    text: 'This is great. We should feature this at the next repair cafe.',
    createdAt: '2023-10-27T09:00:00Z'
  }
];

const COMPETITIONS: Competition[] = [
  
  {
    id: 'c1',
    title: 'FixFest 2024: Global Edition',
    organizerId: 'u2',
    organizerName: 'Ahmed K.',
    status: CompetitionStatus.UPCOMING,
    stage: CompetitionStage.PROPOSAL,
    startDate: '2024-01-15',
    endDate: '2024-01-17',
    participantsCount: 340,
    theme: 'Sustainable Repair',
    description: 'A 48-hour global hackathon to design repairable hearing aid cases.',
    problemStatement: 'Hearing aids are glued shut, making battery replacement impossible.',
    evaluationCriteria: 'Repairability Score, Cost, Aesthetics',
    imgPath: 'c1.webp'
  },
  {
    id: 'c2',
    title: 'One-Handed Gaming Challenge',
    organizerId: 'u3',
    organizerName: 'Tech4All',
    status: CompetitionStatus.UPCOMING,
    stage: CompetitionStage.EVALUATION,
    startDate: '2023-08-10',
    endDate: '2023-08-12',
    participantsCount: 150,
    theme: 'Gaming',
    description: 'Designing cheap add-ons for standard controllers.',
    problemStatement: 'Standard controllers require two hands.',
    evaluationCriteria: 'Usability, Cost',
    imgPath: 'c2.webp'
  },
  {
    id: 'c3',
    title: 'Winter Accessibility Sprint',
    organizerId: 'u4',
    organizerName: 'Maria G.',
    status: CompetitionStatus.COMPLETED,
    stage: CompetitionStage.PROPOSAL,
    startDate: '2023-12-01',
    endDate: '2023-12-03',
    participantsCount: 0,
    theme: 'Snow Mobility',
    description: 'Cancelled due to lack of funding.',
    problemStatement: 'Snow blocks wheelchair wheels.',
    evaluationCriteria: 'Traction, Durability',
    imgPath: 'c3.webp'
  },
  {
    id: 'c4',
    title: 'Accessible Music Interfaces',
    organizerId: 'u5',
    organizerName: 'Maya (visually impaired musician)',
    status: CompetitionStatus.ACTIVE,
    stage: CompetitionStage.TEAM_FORMATION,
    startDate: '2024-02-01',
    endDate: '2024-04-01',
    participantsCount: 45,
    theme: 'Music Accessibility',
    description: 'A visually impaired musician highlights the barriers they face when interacting with conventional music equipment. This challenge invites teams to co-design accessible music interfaces that enable more intuitive, independent music creation.',
    problemStatement: 'This challenge is proposed by a visually impaired musician who regularly encounters barriers when using mainstream music instruments and production tools. Many current interfaces rely heavily on visual indicators—small screens, flat touch surfaces, intricate menus, or color-based feedback—which make navigation and creative control difficult or inaccessible for musicians with low or no vision.',
    evaluationCriteria: '1. Accessibility: Usable without sight.\n2. Tactile Feedback: Quality of physical controls.\n3. Affordability: BOM under $100.',
    imgPath: 'c4.webp'
  }
];

const TEAMS: Team[] = [
  {
    id: 't1',
    competitionId: 'c4',
    name: 'VibeSynth',
    goal: 'Build a tactile music controller',
    skillsNeeded: ['Hardware', 'Sound Design'],
    members: [
      { userId: 'u2', name: 'Ahmed K.' },
      { userId: 'u1', name: 'Sarah J.' },
      { userId: 'u6', name: 'Mike' }
    ],
    maxMembers: 5
  },
  {
    id: 't2',
    competitionId: 'c4',
    name: 'EchoTouch',
    goal: 'Audio-based navigation interface',
    skillsNeeded: ['Coding', 'UX/UI'],
    members: [
      { userId: 'u3', name: 'Tech4All' },
      { userId: 'u4', name: 'Maria G.' }
    ],
    maxMembers: 4
  }
];

const MANUALS: Manual[] = [
  {
    id: 'm1',
    title: 'Whill Model C2 - Maintenance Guide',
    deviceCategory: 'Powerchair',
    authorId: 'u1',
    downloadUrl: getAssetUrl('/assets/downloads/manuals/m1.pdf'),
    difficultyRating: DifficultyRating.EASY,
    description: 'Guide for basic maintenance including battery swapping and tire cleaning for Whill C2.',
    aiContext: {
      summary: 'Guide for basic maintenance including battery swapping and tire cleaning for Whill C2.',
      commonIssues: [
        {
          keywords: ['battery', 'charge', 'power'],
          answer: 'The battery is located under the seat. To remove, lift the blue lever and pull the pack outwards. Ensure the device is powered off.'
        },
        {
          keywords: ['beep', 'noise', 'error'],
          answer: 'A continuous beeping usually indicates the clutch is in freewheel mode. Engage the red levers at the rear wheels to lock motors.'
        }
      ]
    }
  },
  {
    id: 'm2',
    title: 'OrCam MyEye 2 - Gesture Controls',
    deviceCategory: 'Vision Aid',
    authorId: 'u2',
    downloadUrl: getAssetUrl('/assets/downloads/manuals/m2.pdf'),
    difficultyRating: DifficultyRating.EASY,
    description: 'Overview of touch bar gestures and pointing commands for text reading and facial recognition.',
    aiContext: {
      summary: 'Overview of touch bar gestures and pointing commands for text reading and facial recognition.',
      commonIssues: [
        {
          keywords: ['volume', 'loud', 'quiet'],
          answer: 'To adjust volume, swipe your finger forward (louder) or backward (quieter) along the touch bar on the side of the device.'
        },
        {
          keywords: ['stop', 'pause', 'reading'],
          answer: 'To stop the device from reading text or speaking, hold your open palm out in front of the camera (stop gesture) or tap the touch bar once.'
        }
      ]
    }
  },
  {
    id: 'm3',
    title: 'Tobii Dynavox I-13 - Eye Gaze Calibration',
    deviceCategory: 'AAC Device',
    authorId: 'u1',
    downloadUrl: getAssetUrl('/assets/downloads/manuals/m3.pdf'),
    difficultyRating: DifficultyRating.ADVANCED,
    description: 'Detailed instructions for setting up the eye tracker and troubleshooting calibration for users with glasses or strabismus.',
    aiContext: {
      summary: 'Detailed instructions for setting up the eye tracker and troubleshooting calibration for users with glasses or strabismus.',
      commonIssues: [
        {
          keywords: ['calibration', 'accuracy', 'drift'],
          answer: 'If the gaze cursor is drifting, clean the eye tracker strip with a microfiber cloth and rerun the "Track Status" tool in the Gaze Point software.'
        },
        {
          keywords: ['selection', 'click', 'dwell'],
          answer: 'If "dwell to click" is too fast or slow, open the User Settings in TD Snap and adjust the "Dwell Time" slider (default is usually 1000ms).'
        }
      ]
    }
  },
  {
    id: 'm4',
    title: 'Focus 40 Blue (5th Gen) - Connectivity',
    deviceCategory: 'Braille Display',
    authorId: 'u3',
    downloadUrl: getAssetUrl('/assets/downloads/manuals/m4.pdf'),
    difficultyRating: DifficultyRating.INTERMEDIATE,
    description: 'Pairing instructions for iOS (VoiceOver) and Windows (JAWS), including Bluetooth pin management.',
    aiContext: {
      summary: 'Pairing instructions for iOS (VoiceOver) and Windows (JAWS), including Bluetooth pin management.',
      commonIssues: [
        {
          keywords: ['bluetooth', 'pair', 'iphone'],
          answer: 'On iOS, go to Settings > Accessibility > VoiceOver > Braille. If prompted for a PIN, the default code is 0000.'
        },
        {
          keywords: ['dots', 'stuck', 'cleaning'],
          answer: 'If a Braille pin is stuck, do not use oil. Gently wipe the cells with a dry, lint-free cloth. Ensure your hands are clean and dry before use.'
        }
      ]
    }
  }
];

const TOOLKIT: ToolkitComponent[] = [
  {
    id: 't1',
    name: 'Tactile Color ID Badges',
    category: ToolkitCategory.PRODUCT_DESIGN,
    keywords: ['#Blind' , '#Visual Impairment' , '#3D Printing', '#Assistive Technology'],
    description: 'Touch based Tactile Color ID Badges for people with low vision.',
    accessibilityStandard: 'WCAG 2.2 AAA',
    downloadLink: getAssetUrl('/assets/tactile-color-id-badges.zip'),
    guide: `# Who Can Use\n\nBlind and low-vision individuals who want an independent way to identify clothing colors. Caregivers may assist with setup, but daily use is fully tactile and user-led.\n\n## How to Use\n- 3D-print the tactile badges using the provided open-source files.\n Caregivers apply the corresponding color to each badge following the user’s preferred color–shape mapping.\nSew the badges onto clothing in consistent, easy-to-reach locations such as collars or inner seams.\nThe user identifies clothing colors by touching the distinct shapes.\n\n## Outcome\nThe badges provide a simple, low-tech method for visually impaired users to recognize garment colors through touch, reducing dependence on others and enabling greater autonomy in dressing and personal style.\n\n ##File Format\n.stl/ .step/ .obj`,
    ratings: [{ userId: 'u2', value: 5 }, { userId: 'u4', value: 4 }],
    collaboratorIds: ['u2'],
    commentsCount: 0,
    imgPath: 't1.webp',
    downloadPath: 't1.zip',
    downloadCount: 2800,
  },
  {
    id: 't2',
    name: 'Mixed Ability Collaborate Guidance',
    category: ToolkitCategory.UI_DESIGN,
    keywords: ['#Online Co Creation' , '#Collaboration' , '#Inclusive Design', '#Assistive Technology'],
    description: 'A collection of guides for various abilities for a Collaborate Design Project.',
    accessibilityStandard: 'WCAG 2.2 AAA',
    downloadLink: getAssetUrl('/assets/mixed-ability-collaborate-guidance.zip'),
    guide: `# Who Can Use\n\nThis guidance can be used by disabled participants, makers, designers, engineers, facilitators, documenters, and anyone involved in online repair or co-creation activities.\n\n## How to Use\nUsers should read this guidance before starting a project, follow the communication and accessibility principles during collaboration, and refer to the roles, workspace structure, and documentation practices whenever they share updates, files, or feedback.\n\n #Outcome \nBy following this guidance, teams can achieve smoother collaboration, more accessible and inclusive participation, clearer communication, and better-documented project progress.\n\n#File Format\n.doc/ .docx/ .pdf`,
    ratings: [{ userId: 'u2', value: 5 }, { userId: 'u4', value: 4 }],
    collaboratorIds: ['u2'],
    commentsCount: 0,
    imgPath: 't2.webp',
    downloadPath: 't2.zip',
    downloadCount: 1700,
  },
  {
    id: 't3',
    name: 'Medicine Label Kit',
    category: ToolkitCategory.PRODUCT_DESIGN,
    keywords: ['#Elderly Care' , '#Low Vision' , '#Visual Impairment', '#Accessible Design'],
    description: 'A medicine label kit for people with low vision.',
    accessibilityStandard: 'WCAG 2.2 AAA',
    downloadLink: getAssetUrl('/assets/medicine-label-kit.zip'),
    guide: `# Who Can Use\n\nPrimarily serves individuals with visual impairments or memory loss who require independent medication management.\n\n## How to Use\n\n1) Download: Obtain the provided Adobe illustrator/PDF template.\n2) Fill Out: Select labels of appropriate size. Use large font and high-contrast colors to fill in the dosage, and time.\n3) Print: Print on adhesive paper or cardstock and cut out.\n4) Paste: Affix the label to the front of the medicine bottle or the top of the cap. It is recommended to place labels in a consistent location for easy retrieval.\n\n #Outcome \nThis printable kit provides a low-cost, high-contrast method for users with low vision to identify medications visually, reducing the risk of dosage errors and supporting independent medication management.\n\n#File Format\n.ai/.pdf`,
    ratings: [{ userId: 'u2', value: 5 }, { userId: 'u4', value: 4 }],
    collaboratorIds: ['u2'],
    commentsCount: 0,
    imgPath: 't3.webp',
    downloadPath: 't3.zip',
    downloadCount: 1200,
  }, 
  {
    id: 't4',
    name: 'High-Contrast Icon Set',
    category: ToolkitCategory.UI_DESIGN,
    keywords: ['#Low Vision' , '#Visual Impairment' , '#Color Contrast', '#Accessible Design'],
    description: 'SVG icons optimized for low-vision users. Meets AAA contrast standards.',
    accessibilityStandard: 'WCAG 2.2 AAA',
    downloadLink: getAssetUrl('/assets/icons.zip'),
    guide: `# Using the High-Contrast Icon Set\n\nThis set includes over 200 icons designed for maximum visibility.\n\n## Key Features\n- Bold stroke width (minimum 3px)\n- High contrast ratio (7:1)\n- Scalable SVG format\n\n## Usage\nImport these SVGs directly into your React components or use as image sources. Ensure you provide alt text for screen readers.`,
    ratings: [{ userId: 'u2', value: 5 }, { userId: 'u4', value: 4 }],
    collaboratorIds: ['u2'],
    commentsCount: 0,
    imgPath: 't4.webp',
    downloadPath: 't4.zip',
    downloadCount: 650,
  }
];

const REPAIR_DATA: RepairSession[] = [
  { id: 'r1', submittedBy: 'u4', groupName: 'Berlin Repair Café', date: '2023-11-10', productType: 'Wheelchair', brand: 'Invacare', yearOfManufacture: 2018, problem: 'Brake cable snapped', status: RepairStatus.FIXED, barrier: 'None' },
  { id: 'r2', submittedBy: 'u4', groupName: 'Berlin Repair Café', date: '2023-11-10', productType: 'Hearing Aid', brand: 'Phonak', yearOfManufacture: 2015, problem: 'Battery door loose', status: RepairStatus.REPAIRABLE, barrier: 'Spare Parts' },
  { id: 'r3', submittedBy: 'u2', groupName: 'Cairo Fixers', date: '2023-11-12', productType: 'Prosthetic Leg', brand: 'Ottobock', yearOfManufacture: 2019, problem: 'Alignment screw stripped', status: RepairStatus.FIXED, barrier: 'None' },
  { id: 'r4', submittedBy: 'u2', groupName: 'Cairo Fixers', date: '2023-11-12', productType: 'Scooter', brand: 'Pride Mobility', yearOfManufacture: 2010, problem: 'Motor failure', status: RepairStatus.END_OF_LIFE, barrier: 'Cost' },
  { id: 'r5', submittedBy: 'u1', groupName: 'London Accessibility Hack', date: '2023-11-15', productType: 'Braille Display', brand: 'HumanWare', yearOfManufacture: 2016, problem: 'Pins stuck', status: RepairStatus.REPAIRABLE, barrier: 'Information' },
  { id: 'r6', submittedBy: 'u4', groupName: 'Berlin Repair Café', date: '2023-11-10', productType: 'Wheelchair', brand: 'Sunrise Medical', yearOfManufacture: 2020, problem: 'Flat tire', status: RepairStatus.FIXED, barrier: 'None' },
  { id: 'r7', submittedBy: 'u3', groupName: 'SF Tech Repair', date: '2023-11-18', productType: 'Communication Device', brand: 'Tobii Dynavox', yearOfManufacture: 2017, problem: 'Screen cracked', status: RepairStatus.REPAIRABLE, barrier: 'Design' },
  { id: 'r8', submittedBy: 'u1', groupName: 'London Accessibility Hack', date: '2023-11-15', productType: 'Wheelchair', brand: 'Permobil', yearOfManufacture: 2014, problem: 'Joystick drift', status: RepairStatus.FIXED, barrier: 'None' },
];

const WORKSHOPS: Workshop[] = [
  {
    id: 'w1',
    title: 'Intro to Parametric CAD for Accessibility',
    description: 'Learn how to use OpenSCAD to create customizable assistive devices that can be easily resized for different users. No prior CAD experience required.',
    date: '2024-02-15T18:00:00Z',
    duration: '2 hours',
    platform: 'Zoom',
    instructor: 'Ahmed K.',
    category: 'CAD & Design',
    registeredUserIds: ['u1'],
    maxParticipants: 30,
    status: 'upcoming'
  },
  {
    id: 'w2',
    title: 'Soldering Basics for Assistive Tech Repair',
    description: 'A guided session on repairing broken connections in simple electronics like switch interfaces and battery packs. Requires your own soldering iron.',
    date: '2024-02-20T14:00:00Z',
    duration: '90 mins',
    platform: 'Google Meet',
    instructor: 'Maria G.',
    category: 'Electronics',
    registeredUserIds: [],
    maxParticipants: 15,
    status: 'upcoming'
  },
  {
    id: 'w3',
    title: 'The Right to Repair: Policy Advocacy',
    description: 'Discussing the latest legislation changes in EU and US and how it affects medical devices and wheelchairs.',
    date: '2024-01-10T10:00:00Z',
    duration: '1 hour',
    platform: 'Discord Stage',
    instructor: 'Tech4All Foundation',
    category: 'Policy',
    registeredUserIds: ['u2', 'u4'],
    maxParticipants: 100,
    status: 'completed'
  },
  {
    id: 'w4',
    title: 'Accessible UI Design for Makers',
    description: 'How to design control interfaces that work for people with low vision and motor impairments.',
    date: new Date().toISOString(), // Simulating "Live" if matches current time broadly, but used for sorting
    duration: '1 hour',
    platform: 'Twitch',
    instructor: 'Sarah Jenks',
    category: 'Design',
    registeredUserIds: ['u3'],
    maxParticipants: 200,
    status: 'live',
    meetingLink: 'https://twitch.tv/coatlab'
  }
];

const LOCAL_EVENTS: LocalEvent[] = [
  {
    id: 'le1',
    title: 'London Repair Cafe',
    description: 'Bring your broken electronics and textiles. We have tools and fixers to help.',
    date: '2024-03-15T10:00:00Z',
    location: { city: 'London', country: 'UK', address: 'Hackney Community Centre', coordinates: [51.5, 0.1] },
    organizer: 'Sarah Jenks',
    type: 'Repair Cafe',
    attendeesCount: 45
  },
  {
    id: 'le2',
    title: 'Berlin Accessibility Hack',
    description: 'A day of hacking on open source prosthetics. Mentors from Ottobock will be present.',
    date: '2024-03-20T09:00:00Z',
    location: { city: 'Berlin', country: 'Germany', address: 'MotionLab, Kreuzberg', coordinates: [52.5, 13.4] },
    organizer: 'Maria G.',
    type: 'Hackathon',
    attendeesCount: 120
  },
  {
    id: 'le3',
    title: 'Cairo Makers Meetup',
    description: 'Monthly meetup for local makers interested in assistive tech. Topic: Low-cost 3D printers.',
    date: '2024-03-18T18:00:00Z',
    location: { city: 'Cairo', country: 'Egypt', address: 'FabLab Egypt, Downtown', coordinates: [30.0, 31.2] },
    organizer: 'Ahmed K.',
    type: 'Meetup',
    attendeesCount: 30
  },
  {
    id: 'le4',
    title: 'SF Assistive Tech Expo',
    description: 'Showcase of the latest open source projects from the Bay Area community.',
    date: '2024-04-05T11:00:00Z',
    location: { city: 'San Francisco', country: 'USA', address: 'Exploratorium', coordinates: [37.8, -122.4] },
    organizer: 'Tech4All Foundation',
    type: 'Exhibition',
    attendeesCount: 500
  }
];

const RESEARCH_PROJECTS: ResearchProject[] = [
  {
    id: 'rp1',
    title: 'Long-term Durability of 3D-Printed Assistive Devices',
    description: 'Tracking the wear and performance of open-source 3D-printed assistive technology over 12 months in real-world conditions.',
    researchInstitution: 'UCL Institute of Making',
    leadResearcher: 'Dr. Sarah Chen',
    objectives: [
      'Document failure modes of 3D-printed AT',
      'Compare material choices (PLA vs PETG vs TPU)',
      'Assess user-reported satisfaction'
    ],
    dataNeeded: 'Repair logs, photos of wear, user feedback surveys',
    participantCount: 25,
    status: 'active',
    startDate: '2024-01-15',
    participantIds: ['u1', 'u2']
  },
  {
    id: 'rp2',
    title: 'Accessibility Barriers in Repair Documentation',
    description: 'Analyzing how repair manuals can be made more accessible for people with visual impairments and motor disabilities.',
    researchInstitution: 'MIT Media Lab',
    leadResearcher: 'Prof. James Wilson',
    objectives: [
      'Identify common accessibility barriers',
      'Test multimodal documentation formats',
      'Develop accessibility guidelines'
    ],
    dataNeeded: 'User testing results, accessibility audit reports',
    participantCount: 40,
    status: 'recruiting',
    startDate: '2024-03-01',
    participantIds: ['u5']
  }
];

// --- SERVICE IMPLEMENTATION ---

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const generateId = (prefix: string) => `${prefix}${Math.random().toString(36).substr(2, 9)}`;

export const MockBackend = {
  
  // --- AUTH & USERS ---
  login: async () => {
    await delay(500); 
    return USERS[0]; 
  },
  
  getUserProfile: async (id: string) => {
    await delay(300);
    return USERS.find(u => u.id === id);
  },

  searchUsers: async (query: string) => {
    await delay(400);
    const lowerQuery = query.toLowerCase();
    return USERS.filter(u => 
      u.name.toLowerCase().includes(lowerQuery) || 
      u.bio.toLowerCase().includes(lowerQuery) ||
      u.role.toLowerCase().includes(lowerQuery)
    );
  },

  createUser: async (user: Omit<User, 'id'>) => {
    await delay(500);
    const newUser = { ...user, id: generateId('u'), joinedCompetitionIds: [] };
    USERS.push(newUser);
    return newUser;
  },

  updateUser: async (id: string, updates: Partial<User>) => {
    await delay(400);
    const index = USERS.findIndex(u => u.id === id);
    if (index === -1) throw new Error("User not found");
    USERS[index] = { ...USERS[index], ...updates };
    return USERS[index];
  },

  deleteUser: async (id: string) => {
    await delay(400);
    const index = USERS.findIndex(u => u.id === id);
    if (index !== -1) USERS.splice(index, 1);
    return true;
  },

  getUserStats: async (userId: string) => {
    await delay(300);
    const postCount = FORUM_POSTS.filter(p => p.authorId === userId).length;
    const compCount = USERS.find(u => u.id === userId)?.joinedCompetitionIds?.length || 0;
    return { posts: postCount, competitions: compCount };
  },

  // --- FORUM ---
  getPosts: async () => {
    await delay(600);
    return FORUM_POSTS;
  },

  getPostsByType: async (type: PostType) => {
    await delay(400);
    return FORUM_POSTS.filter(p => p.type === type);
  },

  searchPosts: async (query: string) => {
    await delay(500);
    const lowerQuery = query.toLowerCase();
    return FORUM_POSTS.filter(p => 
      p.title.toLowerCase().includes(lowerQuery) || 
      p.description.toLowerCase().includes(lowerQuery) ||
      p.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  },

  createPost: async (post: Partial<ForumPost>) => {
    await delay(600);
    const newPost = { 
      ...post, 
      id: generateId('p'), 
      createdAt: new Date().toISOString(),
      commentsCount: 0,
      upvotes: 0
    } as ForumPost;
    
    FORUM_POSTS.unshift(newPost);
    return newPost;
  },

  updatePost: async (id: string, updates: Partial<ForumPost>) => {
    await delay(400);
    const index = FORUM_POSTS.findIndex(p => p.id === id);
    if (index === -1) throw new Error("Post not found");
    FORUM_POSTS[index] = { ...FORUM_POSTS[index], ...updates };
    return FORUM_POSTS[index];
  },

  deletePost: async (id: string) => {
    await delay(400);
    const index = FORUM_POSTS.findIndex(p => p.id === id);
    if (index !== -1) FORUM_POSTS.splice(index, 1);
    return true;
  },

  // --- COMMENTS ---
  getComments: async (postId: string) => {
    await delay(300);
    return COMMENTS.filter(c => c.postId === postId).sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  },

  createComment: async (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    await delay(400);
    const newComment = {
      ...comment,
      id: generateId('cmt'),
      createdAt: new Date().toISOString()
    };
    COMMENTS.push(newComment);
    
    // Update post comment count (Forum)
    const postIndex = FORUM_POSTS.findIndex(p => p.id === comment.postId);
    if (postIndex !== -1) {
      FORUM_POSTS[postIndex] = {
        ...FORUM_POSTS[postIndex],
        commentsCount: FORUM_POSTS[postIndex].commentsCount + 1
      };
    }

    // Update toolkit comment count (Toolkit)
    const toolIndex = TOOLKIT.findIndex(t => t.id === comment.postId);
    if (toolIndex !== -1) {
      TOOLKIT[toolIndex] = {
        ...TOOLKIT[toolIndex],
        commentsCount: TOOLKIT[toolIndex].commentsCount + 1
      };
    }
    
    return newComment;
  },

  // --- COMPETITIONS ---
  getCompetitions: async () => {
    await delay(400);
    return COMPETITIONS.filter(c => c.status !== CompetitionStatus.DISCARDED);
  },
  
  getAllCompetitions: async () => {
    await delay(400);
    return COMPETITIONS;
  },

  searchCompetitions: async (query: string) => {
    await delay(400);
    const lowerQuery = query.toLowerCase();
    return COMPETITIONS.filter(c => 
      c.title.toLowerCase().includes(lowerQuery) || 
      c.theme.toLowerCase().includes(lowerQuery) || 
      c.description.toLowerCase().includes(lowerQuery)
    );
  },

  createCompetition: async (competition: Omit<Competition, 'id' | 'organizerName' | 'stage'>) => {
    await delay(500);
    const newComp: Competition = { 
      ...competition, 
      id: generateId('c'),
      organizerName: 'You', // Placeholder
      stage: CompetitionStage.PROPOSAL 
    };
    COMPETITIONS.push(newComp);
    return newComp;
  },

  updateCompetition: async (id: string, updates: Partial<Competition>) => {
    await delay(400);
    const index = COMPETITIONS.findIndex(c => c.id === id);
    if (index === -1) throw new Error("Competition not found");
    COMPETITIONS[index] = { ...COMPETITIONS[index], ...updates };
    return COMPETITIONS[index];
  },

  deleteCompetition: async (id: string) => {
    await delay(400);
    const index = COMPETITIONS.findIndex(c => c.id === id);
    if (index !== -1) COMPETITIONS.splice(index, 1);
    return true;
  },

  joinCompetition: async (userId: string, competitionId: string) => {
    await delay(500);
    const userIndex = USERS.findIndex(u => u.id === userId);
    const compIndex = COMPETITIONS.findIndex(c => c.id === competitionId);
    
    if (userIndex === -1 || compIndex === -1) throw new Error("Not found");
    
    const user = USERS[userIndex];
    const comp = COMPETITIONS[compIndex];

    // Check if already joined
    if (!user.joinedCompetitionIds?.includes(competitionId)) {
      // Update User
      user.joinedCompetitionIds = [...(user.joinedCompetitionIds || []), competitionId];
      USERS[userIndex] = user;
      
      // Update Competition Count
      comp.participantsCount += 1;
      COMPETITIONS[compIndex] = comp;
    }
    
    return { user: USERS[userIndex], competition: COMPETITIONS[compIndex] };
  },

  leaveCompetition: async (userId: string, competitionId: string) => {
    await delay(500);
    const userIndex = USERS.findIndex(u => u.id === userId);
    const compIndex = COMPETITIONS.findIndex(c => c.id === competitionId);
    
    if (userIndex === -1 || compIndex === -1) throw new Error("Not found");
    
    const user = USERS[userIndex];
    const comp = COMPETITIONS[compIndex];

    if (user.joinedCompetitionIds?.includes(competitionId)) {
      // Update User
      user.joinedCompetitionIds = user.joinedCompetitionIds.filter(id => id !== competitionId);
      USERS[userIndex] = user;
      
      // Update Competition Count
      comp.participantsCount = Math.max(0, comp.participantsCount - 1);
      COMPETITIONS[compIndex] = comp;
    }

    return { user: USERS[userIndex], competition: COMPETITIONS[compIndex] };
  },

  // --- TEAMS (Phase 17) ---
  getTeamsForCompetition: async (compId: string) => {
    await delay(300);
    return TEAMS.filter(t => t.competitionId === compId);
  },

  // --- MANUALS & AI ---
  getManuals: async () => {
    await delay(400);
    return MANUALS;
  },

  searchManuals: async (query: string) => {
    await delay(400);
    const lowerQuery = query.toLowerCase();
    return MANUALS.filter(m => 
      m.title.toLowerCase().includes(lowerQuery) || 
      m.deviceCategory.toLowerCase().includes(lowerQuery) ||
      m.aiContext.summary.toLowerCase().includes(lowerQuery)
    );
  },

  createManual: async (manual: Omit<Manual, 'id'>) => {
    await delay(500);
    const newManual = { ...manual, id: generateId('m') };
    MANUALS.push(newManual);
    return newManual;
  },

  updateManual: async (id: string, updates: Partial<Manual>) => {
    await delay(400);
    const index = MANUALS.findIndex(m => m.id === id);
    if (index === -1) throw new Error("Manual not found");
    MANUALS[index] = { ...MANUALS[index], ...updates };
    return MANUALS[index];
  },

  deleteManual: async (id: string) => {
    await delay(400);
    const index = MANUALS.findIndex(m => m.id === id);
    if (index !== -1) MANUALS.splice(index, 1);
    return true;
  },

  chatWithManual: async (manualId: string, userQuery: string) => {
    await delay(1000); 
    const manual = MANUALS.find(m => m.id === manualId);
    if (!manual) return "Error: Manual not found.";
    
    const lowerQuery = userQuery.toLowerCase();
    
    const hit = manual.aiContext.commonIssues.find(issue => 
      issue.keywords.some(k => lowerQuery.includes(k))
    );

    if (hit) return hit.answer;
    return "I couldn't find that specific info in the manual. Try asking about 'battery', 'power', or 'error codes'.";
  },

  // --- TOOLKIT ---
  getToolkit: async () => {
    await delay(300);
    return TOOLKIT;
  },

  getToolkitByCategory: async (category: ToolkitCategory) => {
    await delay(300);
    return TOOLKIT.filter(t => t.category === category);
  },

  searchToolkit: async (query: string) => {
    await delay(300);
    const lowerQuery = query.toLowerCase();
    return TOOLKIT.filter(t => 
      t.name.toLowerCase().includes(lowerQuery) || 
      t.description.toLowerCase().includes(lowerQuery) ||
      t.accessibilityStandard.toLowerCase().includes(lowerQuery)
    );
  },

  createToolkitComponent: async (tool: Omit<ToolkitComponent, 'id' | 'ratings' | 'collaboratorIds' | 'commentsCount'>) => {
    await delay(500);
    const newTool = { 
      ...tool, 
      id: generateId('t'),
      guide: 'No guide available yet.',
      ratings: [],
      collaboratorIds: [],
      commentsCount: 0
    };
    TOOLKIT.push(newTool);
    return newTool;
  },

  updateToolkitComponent: async (id: string, updates: Partial<ToolkitComponent>) => {
    await delay(400);
    const index = TOOLKIT.findIndex(t => t.id === id);
    if (index === -1) throw new Error("Tool not found");
    TOOLKIT[index] = { ...TOOLKIT[index], ...updates };
    return TOOLKIT[index];
  },

  deleteToolkitComponent: async (id: string) => {
    await delay(400);
    const index = TOOLKIT.findIndex(t => t.id === id);
    if (index !== -1) TOOLKIT.splice(index, 1);
    return true;
  },

  rateToolkitComponent: async (id: string, userId: string, rating: number) => {
    await delay(300);
    const index = TOOLKIT.findIndex(t => t.id === id);
    if (index === -1) throw new Error("Tool not found");
    
    const tool = TOOLKIT[index];
    const existingRatingIndex = tool.ratings.findIndex(r => r.userId === userId);
    
    if (existingRatingIndex !== -1) {
      tool.ratings[existingRatingIndex].value = rating;
    } else {
      tool.ratings.push({ userId, value: rating });
    }
    
    TOOLKIT[index] = tool;
    return tool;
  },

  joinToolkitCollaboration: async (id: string, userId: string) => {
    await delay(300);
    const index = TOOLKIT.findIndex(t => t.id === id);
    if (index === -1) throw new Error("Tool not found");
    
    if (!TOOLKIT[index].collaboratorIds.includes(userId)) {
      TOOLKIT[index].collaboratorIds.push(userId);
    }
    return TOOLKIT[index];
  },

  leaveToolkitCollaboration: async (id: string, userId: string) => {
    await delay(300);
    const index = TOOLKIT.findIndex(t => t.id === id);
    if (index === -1) throw new Error("Tool not found");
    
    TOOLKIT[index].collaboratorIds = TOOLKIT[index].collaboratorIds.filter(uid => uid !== userId);
    return TOOLKIT[index];
  },

  // --- IMPACT / DATA ---
  getRepairData: async () => {
    await delay(500);
    return REPAIR_DATA;
  },

  searchRepairData: async (query: string) => {
    await delay(300);
    const lowerQuery = query.toLowerCase();
    return REPAIR_DATA.filter(d => 
      d.groupName.toLowerCase().includes(lowerQuery) ||
      d.productType.toLowerCase().includes(lowerQuery) ||
      d.brand.toLowerCase().includes(lowerQuery) ||
      d.problem.toLowerCase().includes(lowerQuery) ||
      d.barrier.toLowerCase().includes(lowerQuery)
    );
  },

  submitRepairData: async (data: Omit<RepairSession, 'id'>) => {
    await delay(600);
    const newSession = { ...data, id: generateId('r') };
    REPAIR_DATA.push(newSession);
    return newSession;
  },

  updateRepairData: async (id: string, data: Partial<RepairSession>) => {
    await delay(400);
    const index = REPAIR_DATA.findIndex(d => d.id === id);
    if (index === -1) throw new Error("Repair session not found");
    REPAIR_DATA[index] = { ...REPAIR_DATA[index], ...data };
    return REPAIR_DATA[index];
  },

  deleteRepairData: async (id: string) => {
    await delay(300);
    const index = REPAIR_DATA.findIndex(d => d.id === id);
    if (index === -1) throw new Error("Repair session not found");
    REPAIR_DATA.splice(index, 1);
  },

  // --- WORKSHOPS (Phase 13) ---
  getWorkshops: async () => {
    await delay(500);
    // Sort by status importance and date
    return WORKSHOPS.sort((a, b) => {
        if (a.status === 'live') return -1;
        if (b.status === 'live') return 1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  },

  searchWorkshops: async (query: string) => {
    await delay(300);
    const lowerQuery = query.toLowerCase();
    return WORKSHOPS.filter(w => 
      w.title.toLowerCase().includes(lowerQuery) ||
      w.description.toLowerCase().includes(lowerQuery) ||
      w.category.toLowerCase().includes(lowerQuery) ||
      w.instructor.toLowerCase().includes(lowerQuery)
    );
  },

  createWorkshop: async (data: Omit<Workshop, 'id'>) => {
    await delay(400);
    const newWorkshop: Workshop = {
      id: `w${Date.now()}`,
      ...data
    };
    WORKSHOPS.push(newWorkshop);
    return newWorkshop;
  },

  updateWorkshop: async (id: string, data: Partial<Workshop>) => {
    await delay(400);
    const index = WORKSHOPS.findIndex(w => w.id === id);
    if (index === -1) throw new Error("Workshop not found");
    WORKSHOPS[index] = { ...WORKSHOPS[index], ...data };
    return WORKSHOPS[index];
  },

  deleteWorkshop: async (id: string) => {
    await delay(300);
    const index = WORKSHOPS.findIndex(w => w.id === id);
    if (index === -1) throw new Error("Workshop not found");
    WORKSHOPS.splice(index, 1);
  },

  registerForWorkshop: async (workshopId: string, userId: string) => {
    await delay(400);
    const index = WORKSHOPS.findIndex(w => w.id === workshopId);
    if (index === -1) throw new Error("Workshop not found");
    
    if (!WORKSHOPS[index].registeredUserIds.includes(userId)) {
      WORKSHOPS[index].registeredUserIds.push(userId);
    }
    return WORKSHOPS[index];
  },

  // --- LOCAL EVENTS (Phase 14) ---
  getLocalEvents: async () => {
    await delay(500);
    return LOCAL_EVENTS.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  searchLocalEvents: async (query: string) => {
    await delay(300);
    const lowerQuery = query.toLowerCase();
    return LOCAL_EVENTS.filter(e => 
      e.title.toLowerCase().includes(lowerQuery) ||
      e.description.toLowerCase().includes(lowerQuery) ||
      e.location.city.toLowerCase().includes(lowerQuery) ||
      e.location.country.toLowerCase().includes(lowerQuery) ||
      e.type.toLowerCase().includes(lowerQuery) ||
      e.organizer.toLowerCase().includes(lowerQuery)
    );
  },

  createLocalEvent: async (data: Omit<LocalEvent, 'id'>) => {
    await delay(400);
    const newEvent: LocalEvent = {
      id: `le${Date.now()}`,
      ...data
    };
    LOCAL_EVENTS.push(newEvent);
    return newEvent;
  },

  updateLocalEvent: async (id: string, data: Partial<LocalEvent>) => {
    await delay(400);
    const index = LOCAL_EVENTS.findIndex(e => e.id === id);
    if (index === -1) throw new Error("Local event not found");
    LOCAL_EVENTS[index] = { ...LOCAL_EVENTS[index], ...data };
    return LOCAL_EVENTS[index];
  },

  deleteLocalEvent: async (id: string) => {
    await delay(300);
    const index = LOCAL_EVENTS.findIndex(e => e.id === id);
    if (index === -1) throw new Error("Local event not found");
    LOCAL_EVENTS.splice(index, 1);
  },

  // --- CITIZEN SCIENCE / RESEARCH PROJECTS (Phase 23) ---
  getResearchProjects: async () => {
    await delay(500);
    return RESEARCH_PROJECTS.sort((a, b) => {
      if (a.status === 'active') return -1;
      if (b.status === 'active') return 1;
      if (a.status === 'recruiting') return -1;
      if (b.status === 'recruiting') return 1;
      return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    });
  },

  searchResearchProjects: async (query: string) => {
    await delay(300);
    const lowerQuery = query.toLowerCase();
    return RESEARCH_PROJECTS.filter(p => 
      p.title.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.researchInstitution.toLowerCase().includes(lowerQuery) ||
      p.leadResearcher.toLowerCase().includes(lowerQuery) ||
      p.objectives.some(obj => obj.toLowerCase().includes(lowerQuery))
    );
  },

  createResearchProject: async (data: Omit<ResearchProject, 'id'>) => {
    await delay(400);
    const newProject: ResearchProject = {
      id: `rp${Date.now()}`,
      ...data
    };
    RESEARCH_PROJECTS.push(newProject);
    return newProject;
  },

  updateResearchProject: async (id: string, data: Partial<ResearchProject>) => {
    await delay(400);
    const index = RESEARCH_PROJECTS.findIndex(p => p.id === id);
    if (index === -1) throw new Error("Research project not found");
    RESEARCH_PROJECTS[index] = { ...RESEARCH_PROJECTS[index], ...data };
    return RESEARCH_PROJECTS[index];
  },

  deleteResearchProject: async (id: string) => {
    await delay(300);
    const index = RESEARCH_PROJECTS.findIndex(p => p.id === id);
    if (index === -1) throw new Error("Research project not found");
    RESEARCH_PROJECTS.splice(index, 1);
  },

  joinResearchProject: async (projectId: string, userId: string) => {
    await delay(300);
    const index = RESEARCH_PROJECTS.findIndex(p => p.id === projectId);
    if (index === -1) throw new Error("Research project not found");
    
    if (!RESEARCH_PROJECTS[index].participantIds.includes(userId)) {
      RESEARCH_PROJECTS[index].participantIds.push(userId);
      RESEARCH_PROJECTS[index].participantCount += 1;
    }
    return RESEARCH_PROJECTS[index];
  },

  leaveResearchProject: async (projectId: string, userId: string) => {
    await delay(300);
    const index = RESEARCH_PROJECTS.findIndex(p => p.id === projectId);
    if (index === -1) throw new Error("Research project not found");
    
    RESEARCH_PROJECTS[index].participantIds = RESEARCH_PROJECTS[index].participantIds.filter(uid => uid !== userId);
    RESEARCH_PROJECTS[index].participantCount = Math.max(0, RESEARCH_PROJECTS[index].participantCount - 1);
    return RESEARCH_PROJECTS[index];
  }
};