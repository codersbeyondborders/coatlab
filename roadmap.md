
# Project Roadmap: CoAT Lab

## Phase 1: MVP Foundation (Completed)
- [x] **Project Setup**
    - Single-file React structure adaptation (`App.tsx` + components).
    - Tailwind CSS integration for high-contrast styling.
    - TypeScript interfaces and Enums (`types.ts`).
- [x] **Backend Simulation**
    - `MockBackend` service with asynchronous delays.
    - Data definitions for Users, Forum, Competitions, Manuals, Toolkit.
- [x] **Core UI Architecture**
    - Reusable `UI.tsx` (Button, Card, Badge, Loader).
    - Accessibility-first design (large click targets, semantic HTML).
- [x] **Feature Implementation**
    - **Home**: Hero section and active competition summary.
    - **Forum**: Post listing with "Filter by Type" functionality.
    - **Competitions**: Visual status indicators (Active vs Upcoming).
    - **Manuals**: Interactive "Chat with Manual" using mock AI/RAG.
    - **Toolkit**: Resource grid with accessibility standards badges.

## Phase 2: Enhance the MockBackend (Completed)
- [x] Dummy Users of various types for Authentication flow.
- [x] Search and CRUD Operations for Users (Create, Update, Delete, Search).
- [x] Search and CRUD Operations for Forum.
- [x] Search and CRUD Operations for Competitions.
- [x] Search and CRUD Operations for Manuals.
- [x] Search and CRUD Operations for Toolkit.

## Phase 3: Interaction & Engagement (Completed)
- [x] **User Authentication UI**: Login page with role-based demo login and state management.
- [x] **Profile Dashboard**: Authenticated user view with "Edit Profile" capability using CRUD backend.
- [x] **Members Directory**: Searchable list of community members using backend Search.

## Phase 4: Enhance the Forum (Completed)
- [x] Integrate Search and CRUD Operations for Forum into the UI.
- [x] Make Forums Interactive with Authenticated Users (Create Post, Upvote).
- [x] Add Search Feature to search by Title or type.

## Phase 5: Enhance the Competitions (Completed)
- [x] Integrate Search and CRUD Operations for Competitions into the UI.
- [x] Join Competition logic.
- [x] Make Competitions Interactive with Authenticated Users.
- [x] Create Competition functionality for Organizer Users.
- [x] Join Competition logic for Participant Users.
- [x] User Competition Profile dashboard.

## Phase 6: Enhance the Manuals (Completed)
- [x] Integrate Search and CRUD Operations for Manuals into the UI.
- [x] Make Manuals Interactive with Authenticated Users (Upload Manuals).
- [x] Improve Chat integration (History, Context).

## Phase 7: Enhance the Toolkit (Completed)
- [x] Integrate Search and CRUD Operations for Toolkit into the UI.
- [x] File upload for Toolkit submissions.

## Phase 8: Fix or implement missing parts (Completed)
- [x] On Community Forum, Logged-in Users should be able to Comment and Like
- [x] On Competitions, Logged-in Users should be able to view full details of Competitions
- [x] On Manuals, Logged-in Users should have an advanced search and filter.
- [x] On Toolkit, Logged-in Users should be able to add their own toolkit.
- [x] On Members, Logged-in Users should be able to see more details about the other users like their number of posts, engangement, etc.

## Phase 9: Enhance Homepage (Completed)
- [x] Enhance Homepage to reflect all the above features.
- [x] Enhance Homepage to also include options for more future features like Online Workshops, Offline Workshops, Workshops Near Me, Trainings, Certifications, Raise Funds.

## Phase 10: Enhance the Inclusive Maker Toolkit (Completed)
- [x] Each Toolkit should open and show a detailed description and guide.
- [x] Users should be able to comment on each Toolkit and rate it
- [x] Users should be able to collab on each Toolkit

## Phase 11: Add Data storytelling (Completed)
- [x] Data sharing by Upload and compare data feature. Data Collection Sample:
    1) Session data (Information about when the repair took place and through which community repair group) Repair Group Name, Event date
    2) Product data: Type of product, Brand, Year of manufacture
    3) Repair data: Problem, Repair Status, Repair Barrier
- [x] Add Data storytelling: Visualising shared data to tell community stories.

## Phase 12: Enhance Homepage (Completed)
- [x] Enhance Homepage to reflect all the above features (Real-time stats integration).
- [x] Make sure the Homepage is fully accessible (ARIA labels, Keyboard nav).

## Phase 13: Implement Online Workshops (Next)
- [x] Implement Online Workshops
- [ ] Link to related online campaigns like Fixfest, Restart Project, Open Repair Alliance.

## Phase 14: Implement Local Events (Next)
- [x] Implement Local Repair Events
- [ ] Map integration for "Maker Spaces Near Me" location.
- [ ] Link to related online campaigns like Fixfest, Restart Project, Open Repair Alliance.

## Phase 15: Enhance Homepage (Completed)
- [x] Enhance Homepage to reflect all the above features.
- [x] Make sure the Homepage is fully accessible (ARIA labels, Keyboard nav).
- [x] Coming Soon features Blog, Trainings, Certifications, Micro-Grants.

## Phase 16: Change the Manuals (Completed)
- [x] Change the "manuals" route to AI Assistant.
- [x] Refer to MANUALS from the mockBackend.js and implement a new page for User Manuals.
- [x] Implement Search and CRUD Operations for User Manuals.

## Phase 17: Enhance the new User Manuals (Completed)
- [x] Implement a AI chat feature User Manuals to allow users to chat with a specific User Manual.

## Phase 18: Enhance and Finalize Discussion Forums (Completed)
- [x] Discussion Forums should have a separate route that is linked from Homepage and Navigation Menu
- [x] Discussion Forums should have working Search and CRUD operations implemented. 
- [x] New Post should also have option to upload an image or video.
- [x] Users should be allowed to interact with Existing Posts, comment and discuss.
- [x] Finalize Discussion Forums by enhancing UI and accessibility issues.

## Phase 19: Enhance and Finalize User Manuals (Completed)
- [x] Improve the UI of User Manuals
- [x] User Manuals should have working Search and Filter and all CRUD operations implemented.
- [x] Each User Manual should open full on the screen and not a popup.
- [x] Once each User Manual is opened, user should be able to read through its specs, and chat on screen.
- [x] Finalize User Manuals by enhancing UI and accessibility issues.


## Phase 20: Enhance and Finalize Competitions (Completed)
- [x] Improve the UI of User Competitions
- [x] Competitions should have working Search and Filter and all CRUD operations implemented.
- [x] Finalize Competitions by enhancing UI and accessibility issues.

## Phase 21: Enhance and Finalize Toolkit (Completed)
- [x] Improve the UI of Toolkit
- [x] Toolkit should have working Search and Filter and all CRUD operations implemented.
- [x] Each Toolkit should open full on the screen and not a popup.
- [x] Finalize Toolkit by enhancing UI and accessibility issues.

## Phase 22: Enhance and Finalize Events (Completed)
- [x] Move Online Workshops and Local Under Events
- [x] Events should have working Search and Filter and all CRUD operations implemented.
- [x] Implement Basic Online Workshops
- [x] Implement Basic Local Events
- [x] Finalize Events by enhancing UI and accessibility issues.

## Phase 23: Enhance and Finalize Open Data (Completed)
- [x] Explore Implementing Citizen Science i.e. public participation in scientific research, where volunteers work with scientists to collect and analyze data
- [x] Implement a clean interface for Open Data
- [x] Implement a clean interface for Open Data
- [x] Finalize Open Data by enhancing UI and accessibility issues.

## Phase 24: Enhance and Finalize Dashboard (Completed)
- [x] Implement clean and easy to use Dashboard
- [x] Dashboard should have a clean search and filter on top
- [x] Dashboard should give easy access to Discussion Forums, User Guides, Competitions, Toolkit, Events and Open Data
- [x] Finalize Dashboard by enhancing UI and accessibility issues.

## Phase 25: Advanced (Future)
- [ ] Implement Blog
- [ ] Implement Trainings
- [ ] Implement Certifications
- [ ] Implement Micro-Grants


