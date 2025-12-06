# CoAT Lab

**CoAT Lab** (Collaborative Assistive Technology Lab) is an inclusive platform that brings together makers, engineers, and users to co-create open-source assistive technology solutions. The platform facilitates collaboration, knowledge sharing, and innovation in the assistive technology space.

## 🌟 Features

### Core Functionality
- **🏠 Home Dashboard**: Overview of active competitions, recent forum posts, featured toolkits, and community events
- **💬 Community Forum**: Interactive discussions, problem statements, solution showcases, and Q&A
- **🏆 Competitions**: Co-creation challenges with team formation, Q&A boards, and submission tracking
- **📚 User Manuals**: Comprehensive guides for assistive technology devices with AI-powered chat support
- **🛠️ Toolkit**: Open-source resources, design guidelines, and downloadable components
- **🤖 AI Assistant**: Intelligent search across all platform content with speech interaction
- **📊 Dashboard**: Personalized view of user activity, competitions, posts, and data records
- **👥 Members Directory**: Searchable community member profiles
- **📅 Events**: Workshops and local events calendar

### User Management
- **🔐 Authentication**: Sign up and sign in with role-based access (User, Maker, Organizer, Sponsor)
- **👤 User Profiles**: Customizable profiles with accessibility preferences
- **⚙️ Accessibility Settings**: Personalized accessibility options (high contrast, screen reader optimization, dyslexia-friendly fonts, etc.)

### Accessibility Features
- **🎨 Built-in Accessibility Tools**: Floating accessibility menu with font size, line height, contrast, and grayscale options
- **⌨️ Keyboard Navigation**: Full keyboard support throughout the application
- **🔊 Speech Interaction**: Text-to-speech and speech-to-text capabilities in AI Assistant and User Manuals
- **📱 Responsive Design**: Mobile-first, accessible design following WCAG 2.1 guidelines
- **♿ ARIA Labels**: Comprehensive ARIA attributes for screen reader support

## 🛠️ Tech Stack

- **Frontend Framework**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 6.2.0
- **Styling**: Tailwind CSS (via CDN)
- **Icons**: Lucide React
- **State Management**: React Hooks (useState, useEffect)
- **Backend**: Mock backend service (ready for API integration)

## 📋 Prerequisites

- **Node.js** (v16 or higher recommended)
- **npm** or **yarn** package manager

## 🚀 Getting Started

### Installation

1. **Clone the repository** (or download the project):
   ```bash
   git clone <repository-url>
   cd coATlab
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables** (optional, for AI features):
   - Create a `.env.local` file in the root directory
   - Add your Gemini API key:
     ```
     GEMINI_API_KEY=your_api_key_here
     ```
   - Note: The app works without this key, but AI features may be limited

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   - Navigate to `http://localhost:3000` (or the port shown in the terminal)

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## 📁 Project Structure

```
coATlab/
├── assets/                 # Static assets (images, downloads)
│   ├── downloads/         # PDFs, ZIP files
│   └── images/            # Image assets
├── components/            # Reusable UI components
│   ├── A11yMenu.tsx      # Accessibility menu
│   └── UI.tsx            # Button, Card, Badge, etc.
├── pages/                 # Page components
│   ├── Home.tsx
│   ├── Dashboard.tsx
│   ├── Forum.tsx
│   ├── Competitions.tsx
│   ├── UserManuals.tsx
│   ├── Toolkit.tsx
│   ├── AIAssistant.tsx
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── Profile.tsx
│   ├── Members.tsx
│   ├── Events.tsx
│   └── DataStory.tsx
├── services/              # Backend services
│   └── mockBackend.ts    # Mock API service
├── utils/                 # Utility functions
│   └── assets.ts         # Asset URL helper
├── public/                # Public static files
│   └── assets/           # Public assets (served as-is)
├── App.tsx               # Main application component
├── index.tsx             # Application entry point
├── types.ts              # TypeScript type definitions
├── vite.config.ts        # Vite configuration
└── package.json          # Project dependencies
```

## 🌐 Deployment

The application is configured to be deployed to a subfolder (`/coatlab/`) on a shared server.

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

### Deploy to Subfolder

1. **Build the application** (see above)

2. **Upload the `dist/` folder** to your server's `/coatlab/` directory

3. **Configure your server** for client-side routing:
   
   **Apache** (`.htaccess` in `/coatlab/`):
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /coatlab/
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /coatlab/index.html [L]
   </IfModule>
   ```
   
   **Nginx**:
   ```nginx
   location /coatlab/ {
     alias /path/to/your/dist/;
     try_files $uri $uri/ /coatlab/index.html;
   }
   ```

4. **Verify deployment**:
   - Main page: `https://yourserver.com/coatlab/`
   - Check browser DevTools Network tab for asset loading
   - Test navigation and routes

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## 🎨 Accessibility

CoAT Lab is built with accessibility as a core principle:

- **WCAG 2.1 Compliance**: Meets AA standards
- **Keyboard Navigation**: Full keyboard support
- **Screen Reader Support**: Comprehensive ARIA labels and semantic HTML
- **Customizable Settings**: Font size, line height, contrast, and more
- **Speech Features**: Text-to-speech and speech-to-text integration
- **High Contrast Mode**: Enhanced visibility options
- **Dyslexia-Friendly**: Optional dyslexia-friendly fonts

## 👥 User Roles

- **User**: Individuals who use assistive technology
- **Maker**: People who build and create solutions
- **Organizer**: Event and competition organizers
- **Sponsor**: Project supporters and sponsors

## 🔧 Development

### Adding New Features

1. Create new page components in `pages/`
2. Add routing in `App.tsx` `renderView()` function
3. Update navigation in `headerNav` array if needed
4. Add mock data in `services/mockBackend.ts` if required

### Mock Backend

The application uses a mock backend service (`services/mockBackend.ts`) that simulates API calls with delays. This can be easily replaced with real API endpoints when ready.

## 📝 License

This project is part of the UCL MSc DDI course on Future Global Technologies for Disability and Development.

## 🤝 Contributing

This is an academic project. For questions or contributions, please contact the project team.

## 📧 Contact

For more information about the project, visit: https://ai.studio/apps/drive/1GT8ihd1vLTGoB-UE60fb9pJarxK8CAgP

---

**Built with ❤️ for accessibility and inclusion**
