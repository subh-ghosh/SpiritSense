const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "SprintSense_Final_Review_Course_Format.html");
const shotsDir = path.join(__dirname, "feature-screens", "generated");

const screenshots = [
  ["home", "Landing Page"],
  ["login", "Login Page"],
  ["signup", "Signup Page"],
  ["forgot", "Forgot Password Page"],
  ["projects", "Projects Dashboard"],
  ["createproject", "Create Project Modal"],
  ["addmember", "Add Member Workflow"],
  ["sprints", "Sprint Planning Screen"],
  ["mytasks", "My Tasks Screen"],
  ["members", "Assign Task Screen"],
  ["chat", "Sprint Chatroom"],
  ["dashboard", "Project Intelligence Dashboard"],
  ["adminlogin", "Admin Login"],
  ["adminprojects", "Admin Project Matrix"],
  ["admindetails", "Admin Project Detail"],
  ["admintasks", "Admin Sprint Task View"],
  ["adminanalytics", "Admin Analytics"],
  ["adminusers", "Admin User Management"]
];

const screenshotNotes = {
  home: "The landing page introduces SprintSense as a collaborative project management platform and guides users toward authentication or project access. It is designed as the first interaction point, so clarity, branding, and direct call-to-action placement are emphasized.",
  login: "The login page provides secure user entry into the system. It keeps the interaction focused by showing only the essential authentication fields and links to recovery or administrator access where required.",
  signup: "The signup page supports user onboarding and gives the user an easy path to register before entering the collaboration environment. It reduces friction during first-time use.",
  forgot: "The forgot-password page supports account recovery through an email-based reset flow. It covers account support along with normal access control.",
  projects: "The projects dashboard acts as the user's primary workspace entry page. It displays project cards, ownership context, and key actions such as opening, creating, archiving, or deleting projects.",
  createproject: "This screen shows the project-creation workflow through a focused modal interface. The design keeps the user inside the dashboard context while allowing new workspace creation.",
  addmember: "The add-member workflow supports collaborative expansion of a project workspace. Team formation is a core requirement of project coordination.",
  sprints: "The sprint planning screen shows how project work is divided into time-bound cycles. It helps explain planned, active, and upcoming sprint handling in the system.",
  mytasks: "The My Tasks screen presents the execution layer of the project. It allows users to understand assigned work, status progression, and daily task responsibilities.",
  members: "The assign-task screen highlights how work is delegated across project members. It is important for demonstrating owner-driven task assignment and sprint-level coordination.",
  chat: "The sprint chatroom supports realtime collaboration inside the active project context. It visually connects team communication with sprint execution.",
  dashboard: "The project dashboard shows summarized health, progress, and task metrics. It supports monitoring and helps explain how SprintSense goes beyond simple CRUD operations.",
  adminlogin: "The admin login page marks the entry point for platform-level oversight. It separates administrator access from regular user access and supports role-based control.",
  adminprojects: "The admin project matrix provides a system-wide view of available projects. It helps demonstrate monitoring, visibility, and project-level administration from a central panel.",
  admindetails: "This screen shows project-level administrative detail, including members and sprint context. It helps administrators inspect a specific workspace in depth.",
  admintasks: "The admin sprint task view provides a tabular summary of sprint work, status, priority, and assignment. It supports tracking and administrative inspection of current execution.",
  adminanalytics: "The admin analytics screen presents health-oriented project reporting. It helps explain how the system summarizes delivery conditions and project risks through dashboard signals.",
  adminusers: "The admin user-management screen supports platform-level account monitoring and editing capabilities. It reflects the administrative governance layer of the system."
};

const sections = [
  {
    chip: "Detailed Problem Statement",
    title: "Detailed Problem Statement",
    paragraphs: [
      "In many student and small-team software projects, collaboration is often fragmented across separate tools for communication, task notes, sprint planning, and project tracking. This scattered way of working creates confusion because project members do not always know what is currently active, which tasks are blocked, who owns a specific responsibility, or whether the project is progressing according to plan. As a result, teams spend more time collecting updates than actually moving the work forward.",
      "SprintSense addresses this problem by providing one integrated full stack platform for project collaboration. The application combines user authentication, workspace creation, member management, sprint planning, task assignment, realtime chat, and dashboard-based monitoring into a single system. Instead of shifting between multiple tools, users can manage the complete flow of project execution within one application.",
      "The need for such a platform is especially visible in academic project environments where deadlines are short, teams work asynchronously, and requirements change frequently. In this context, a centralized collaboration tool improves clarity, accountability, and continuity. Every major part of the workflow becomes visible: projects can be created, sprints can be planned, tasks can be assigned, and chat or analytics can be reviewed from the same workspace.",
      "Therefore, the real problem solved by SprintSense is not only data storage. The platform is designed to improve project awareness. A good collaboration system should help users understand the current state of work, identify responsibilities, reduce communication gaps, and monitor project health in a way that is clear during implementation and project documentation.",
      "Another part of the problem is the absence of a shared operational picture. When teams work with isolated notes or informal chat threads, members may interpret priorities differently and owners may lose control over scheduling. By linking projects, sprints, tasks, chat, and reporting inside one connected workflow, SprintSense reduces this ambiguity and creates a more disciplined collaboration environment.",
      "From an academic point of view, the problem statement also supports the educational purpose of the project. It justifies why a full stack solution is necessary, why multiple modules are connected, and why the project is more meaningful than a basic record-management application."
    ]
  },
  {
    chip: "Objectives",
    title: "Project Objectives",
    paragraphs: [
      "The first objective of SprintSense is to provide a complete and secure user access flow. The system must support registration, login, password recovery, OTP verification, and password update so that users can reliably access their workspaces and recover their accounts when necessary.",
      "The second objective is to support project-level collaboration. Users should be able to create a project, view all available projects, invite members, and maintain a structured workspace instead of managing project data through disconnected files or chat applications.",
      "The third objective is to support sprint-based execution. The platform should allow planned sprints to be created, active sprints to be started, and project work to be organized according to a time-boxed development model. This makes the system more relevant to modern software development practices.",
      "The fourth objective is to support task-level execution. Team members must be able to create tasks, assign them, view them by project or sprint, and update their status as the work moves forward. This converts planning into measurable implementation activity.",
      "The fifth objective is to provide realtime communication and reporting. The sprint chatroom supports immediate collaboration, while the dashboard and admin screens provide summarized visibility into project state, user activity, and project health.",
      "Another objective is to present an interface that is understandable enough for practical use and academic evaluation. A well-structured frontend helps users move from authentication into projects, then into sprints, tasks, chat, and analytics without confusion.",
      "The project also aims to demonstrate integration. Rather than treating authentication, projects, tasks, and reporting as isolated features, SprintSense connects them so that each module contributes to a complete collaboration workflow."
    ]
  },
  {
    chip: "Software Requirements",
    title: "Software Requirement Analysis",
    paragraphs: [
      "SprintSense requires a browser-based frontend that presents the project in a simple and understandable manner. The user-facing part of the system must cover public access pages, authentication pages, project dashboards, sprint screens, task screens, chat interfaces, report dashboards, and administrator pages. Navigation clarity and screen organization are major requirements.",
      "The backend must expose structured APIs for user authentication, project creation, sprint management, task operations, dashboard reporting, and chat-related data persistence. These backend services are important because the frontend depends on them for loading real project data instead of static mock information.",
      "The system also requires a persistent database layer. MongoDB is used to store user records, project data, sprint information, task documents, message history, and reporting output. This is necessary because project state must remain available across sessions and must support multiple linked modules rather than one isolated feature.",
      "Non-functional requirements are equally important. The application should remain readable, maintainable, and responsive. The interface should avoid clutter, the code should remain modular enough for extension, and the project should be structured well enough for formal academic documentation.",
      "Usability requirements include consistent page structure, understandable labels, direct action buttons, and visible task or project states. These requirements matter because the system contains several linked workflows and should remain accessible to both technical and non-technical users.",
      "Reliability requirements include stable persistence of tasks, projects, and messages, along with correct retrieval of current user, sprint, and reporting data. If these values are inconsistent, the collaboration model of the application becomes weak."
    ],
    table: {
      headers: ["Requirement Type", "Coverage", "Purpose"],
      rows: [
        ["Functional", "Auth, projects, sprints, tasks, chat, dashboard, admin", "Feature completeness"],
        ["Non-Functional", "Readable UI, quick flows, modular code", "Usability and maintainability"],
        ["Technology", "React, Vite, Node.js, Express, MongoDB, Socket.IO", "Implementation stack"],
        ["Operational", "Environment configuration and browser access", "Executable system behavior"]
      ]
    }
  },
  {
    chip: "UI Designs",
    title: "User Interface Design",
    paragraphs: [
      "The user interface of SprintSense is designed around role clarity, workflow visibility, and ease of navigation. Public pages such as the landing page and authentication pages are kept separate from the private project workspace so that users can clearly understand whether they are entering the system or operating inside it.",
      "Authentication screens are intentionally form-centered. Login, signup, forgot-password, OTP verification, and password update all use a focused layout because these operations require the user to complete one specific action without distraction. This design choice improves usability and keeps access-related tasks simple.",
      "After login, the projects dashboard becomes the main operational entry point. Project cards, action buttons, and ownership labels allow the user to identify existing workspaces and immediately understand what actions are available. This is useful both for daily use and for project presentation because the workflow is visually obvious.",
      "Inside an active project, the interface is divided into modules such as sprints, tasks, members, chat, and dashboard. This reflects the actual structure of collaborative work. Instead of placing every feature on one overloaded page, SprintSense groups related actions into screens that match the way software teams usually plan, execute, and review their work.",
      "The interface also tries to reduce unnecessary decision-making. When a user enters a screen, the expected action is usually obvious: log in, create a project, start a sprint, assign a task, open a chatroom, or review dashboard information. This clarity is important in a project-management product because the user should focus on work rather than interface interpretation.",
      "Visual grouping plays an important role in the design. Related information is placed together through cards, panels, and section blocks so that users can quickly identify where project details end and where sprint or task actions begin."
    ]
  },
  {
    chip: "Layout Design",
    title: "Layout Design",
    paragraphs: [
      "The layout design follows a dashboard-oriented structure similar to modern SaaS products. At the highest level, SprintSense can be divided into public access pages, user project-workspace pages, and administrator pages. Each part of the system uses a layout style that matches its purpose rather than forcing every feature into a single template.",
      "Project-oriented screens use a sidebar or navigation-led structure combined with cards, action controls, and focused modal interactions. This helps the user move from project listing to sprint planning, member management, task assignment, chatroom interaction, and dashboard review without losing the current workspace context.",
      "The chatroom is arranged as a conversation-driven layout because message ordering and sender separation are important to readability. The admin side, however, is more table-driven and analytical because it is intended for inspection, monitoring, and management of users and projects at a broader level.",
      "The layout design also reflects feature separation, user-flow planning, and interface consistency. The project contains distinct modules connected by a stable navigation pattern.",
      "Another important layout quality is continuity. The user should not feel that every page belongs to a different product. SprintSense preserves a recognizable structure across its user and administrator modules so that navigation, content placement, and page behavior remain familiar.",
      "This approach also improves documentation quality because each page can be explained as part of one coherent design language. The page arrangement supports the project story from onboarding to project execution and final reporting."
    ],
    table: {
      headers: ["Screen Group", "Layout Pattern", "Primary Role"],
      rows: [
        ["Landing and Auth", "Hero section and centered forms", "Onboarding and secure access"],
        ["Projects Dashboard", "Sidebar and cards", "Project selection and creation"],
        ["Project Workspace", "Navigation rail and content panel", "Sprints, tasks, members, chat, dashboard"],
        ["Admin Panels", "Sidebar and tables", "Monitoring and management"],
        ["Modal Actions", "Focused popup cards", "Create project, add member, assign task"]
      ]
    }
  }
];

const sourcePages = [
  {
    chip: "Source Code",
    title: "Source Code Overview",
    paragraphs: [
      "Representative source-code areas from the actual implementation are included here instead of the complete repository. These excerpts show the code structure behind the visible application features and the connection between major modules.",
      "The frontend route structure covers public pages, user pages, project-workspace pages, and administrator pages. These routes are directly visible in the frontend code and confirm that the application is organized into meaningful user flows rather than one combined page.",
      "The backend route groups reflect modular implementation. Authentication, projects, tasks, chat, and dashboard reporting are separated into feature-oriented services. This supports maintainability as the project grows.",
      "From a documentation perspective, these code excerpts are useful because they connect visible interface actions to actual implementation decisions. A login page, for example, is not only a form but also a route and service interaction; the same is true for project creation, sprint handling, and chat updates.",
      "The selected source code therefore serves two purposes. It demonstrates technical implementation and also helps explain why the application behaves the way it does when viewed through the frontend.",
      "Repository Links:<ol><li><a href=\"https://github.com/sanket-hasher/Frontend_Collaborative_Project_Management.git\">https://github.com/sanket-hasher/Frontend_Collaborative_Project_Management.git</a></li><li><a href=\"https://github.com/sanket-hasher/node-backend.git\">https://github.com/sanket-hasher/node-backend.git</a></li></ol>"
    ],
    codeBlocks: [
      {
        title: "Frontend Route Structure",
        note: "Representative frontend navigation coverage across user and admin screens.",
        code: `const routerStructure = [\n  "/",\n  "/login",\n  "/signup",\n  "/forgot-password",\n  "/verify-otp",\n  "/update-password",\n  "/projects",\n  "/projects/:projectId",\n  "/projects/:projectId/dashboard",\n  "/admin/login",\n  "/admin/dashboard"\n];`
      },
      {
        title: "Authentication Routes",
        note: "Account creation, login, identity retrieval, and password recovery endpoints.",
        code: `router.post('/register', authController.register);\nrouter.post('/login', authController.login);\nrouter.get('/me', authController.getCurrentUser);\nrouter.post('/forgot-password', authController.forgotPassword);\nrouter.post('/verify-otp', authController.verifyOtp);\nrouter.post('/update-password', authController.updatePassword);`
      }
    ]
  },
  {
    chip: "Source Code",
    title: "Project, Task, Chat, and Dashboard Logic",
    paragraphs: [
      "The project-service routes define the core collaboration workflow. They support project creation, member retrieval, member addition, sprint creation, sprint activation, and project archive handling. These are not theoretical endpoints; they directly power the features visible on the project dashboard and sprint screens.",
      "The task-service routes handle the execution side of the application. Through these routes the platform can create tasks, fetch tasks by project or sprint, retrieve task details, and update task status. This code is important because task progression is central to both collaboration and project monitoring.",
      "The chat and dashboard snippets highlight two key strengths of the project. The chat logic shows realtime interaction through sockets and message persistence through API calls, while the dashboard startup logic shows how reporting is exposed as a dedicated service. Together they confirm that SprintSense is implemented as a true full stack application rather than only a UI prototype.",
      "These implementation areas are also important because they connect user interaction with persistent state. Every sprint, task, message, and dashboard value is part of a data flow that begins at the interface, passes through service logic, and is stored or retrieved through the backend.",
      "This separation between routes, services, and stored records makes the application more scalable and easier to reason about during development, debugging, and documentation."
    ],
    codeBlocks: [
      {
        title: "Project Routes",
        note: "Workspace and sprint operations for the collaboration module.",
        code: `router.get('/:projectId/members', projectController.getProjectMembers);\nrouter.post('', projectController.createProject);\nrouter.post('/:projectId/members', projectController.addMember);\nrouter.get('', projectController.getProjects);\nrouter.get('/:projectId/sprints', projectController.getProjectSprints);\nrouter.post('/:projectId/sprints', projectController.createPlannedSprint);`
      },
      {
        title: "Task and Chat Logic",
        note: "Task retrieval, status update, and realtime chat behavior.",
        code: `router.post('/', taskController.createTask);\nrouter.put('/:taskId/status', taskController.updateStatus);\nconst socket = io(SOCKET_URL, { withCredentials: true });\nsocket.emit("joinRoom", sprintId);\nsocket.on("receiveMessage", (msg) => setMessages((prev) => [...prev, msg]));\nawait api.post(\`/api/chats/\${sprintId}/messages\`, payload);`
      },
      {
        title: "Dashboard Service Startup",
        note: "Report route exposure and database-backed service startup.",
        code: `app.use('/api/reports', reportRoutes);\nmongoose.connect(process.env.MONGODB_URI)\n  .then(() => app.listen(PORT, () => console.log('Dashboard Service running')))\n  .catch((err) => console.error('Failed to connect database', err));`
      }
    ]
  }
];

const additionalCodePages = [
  {
    chip: "Source Code",
    title: "Frontend Core Code - Application Shell and Authentication Context",
    paragraphs: [
      "The frontend application shell is important because it defines how users move through the system. The main application file wraps the platform inside the authentication provider, configures routing, and connects public, user, project, and administrator screens through one route hierarchy.",
      "The authentication context is equally important because it centralizes current-user state, login, logout, and initial session restoration. This reduces duplication across pages and keeps access control logic closer to the root of the React application."
    ],
    codeBlocks: [
      {
        title: "Frontend App Router",
        note: "Main route structure connecting home, auth, projects, dashboard, and admin pages.",
        code: `import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "@/context/AuthContext";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer theme="dark" position="bottom-right" />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<ProjectPage />} />
          <Route path="/projects/:projectId/dashboard" element={<ProjectDashboard />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}`
      },
      {
        title: "Authentication Context",
        note: "Shared user-state and auth operations for the frontend.",
        code: `const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await API.get("api/auth/me");
        setUser(res.data);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    await API.post("api/auth/login", { email, password });
    const res = await API.get("api/auth/me");
    setUser(res.data);
  };

  const logout = async () => {
    await API.post("api/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}`
      }
    ]
  },
  {
    chip: "Source Code",
    title: "Frontend Feature Code - Projects, Chatroom, and Dashboard",
    paragraphs: [
      "The projects page is one of the most important frontend screens because it acts as the main workspace entry point. It loads project data, controls active or archived filtering, supports create, delete, archive, and unarchive actions, and links directly to project-level collaboration.",
      "The chatroom and project dashboard represent two advanced areas of the frontend. The chatroom uses socket communication to keep discussion live, while the dashboard combines API data, task counts, and visual feedback to present project health in a more analytical way."
    ],
    codeBlocks: [
      {
        title: "Projects Page Logic",
        note: "Project loading and workspace actions on the main user dashboard.",
        code: `const fetchProjects = async () => {
  try {
    const res = await api.get("/api/projects", { headers: { 'x-user-id': user.userId } });
    setProjects(res.data);
  } catch (error) {
    toast.error("Failed to load projects");
  } finally {
    setLoading(false);
  }
};

const handleDeleteProject = async () => {
  await api.delete(\`/api/projects/\${deleteConfirm.id}\`, {
    headers: { 'x-user-id': user.userId }
  });
  setProjects((prev) => prev.filter((p) => p.id !== deleteConfirm.id));
};

const handleArchiveProject = async () => {
  await api.put(\`/api/projects/\${archiveConfirm.id}/archive\`, {}, {
    headers: { 'x-user-id': user.userId }
  });
};`
      },
      {
        title: "Chatroom Component Logic",
        note: "Realtime room join, message history load, optimistic UI, and message send flow.",
        code: `const socket = io(SOCKET_URL, { withCredentials: true });

const fetchHistory = async () => {
  const res = await api.get(\`/api/chats/\${sprintId}/messages\`);
  setMessages(res.data);
};

const joinRoom = () => {
  socket.emit("joinRoom", sprintId);
};

socket.on("connect", joinRoom);
socket.on("receiveMessage", (msg) => {
  setMessages((prev) => [...prev, msg]);
});

const handleSend = async (e) => {
  e.preventDefault();
  const payload = {
    content: newMessage,
    senderId: user?.userId,
    senderName: user?.name || user?.username,
    channelId: sprintId,
    createdAt: Date.now()
  };
  setMessages((prev) => [...prev, { ...payload, id: \`optimistic_\${Date.now()}\` }]);
  await api.post(\`/api/chats/\${sprintId}/messages\`, payload);
};`
      },
      {
        title: "Project Dashboard Logic",
        note: "Health fetch, task fetch, socket updates, and CSV export behavior.",
        code: `const [healthRes, tasksRes] = await Promise.all([
  api.get(\`/api/dashboard/\${projectId}/health\`),
  api.get(taskEndpoint, { headers: { "X-User-Id": user?.userId } })
]);

newSocket.on("dashboardUpdate", (data) => {
  setHealthData(prev => ({
    ...prev,
    healthScore: data.healthScore,
    healthStatus: data.healthStatus,
    history: data.history || (prev?.history || [])
  }));
  refetchTasks();
});

const handleDownloadCSV = () => {
  const csvRows = [
    'SPRINT SENSE PROJECT ANALYTICS REPORT',
    \`Project ID,\${projectId}\`,
    \`Current Health Score,\${healthData?.healthScore || 'N/A'}\`
  ];
};`
      }
    ]
  },
  {
    chip: "Source Code",
    title: "Node Backend Code - Authentication, Projects, Tasks, and Dashboard",
    paragraphs: [
      "The Node backend is divided into domain services so that business responsibilities remain separated. Authentication is handled independently from projects and tasks, while dashboard reporting operates as its own service layer. This structure makes the system easier to evolve and easier to document.",
      "The route and server files shown here are especially important because they expose the operational contract between the frontend and backend. Through them, user actions on the frontend become persisted or computed backend outcomes."
    ],
    codeBlocks: [
      {
        title: "Auth Service Routes",
        note: "Core access-control endpoints of the Node backend.",
        code: `const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authController.getCurrentUser);
router.post('/forgot-password', authController.forgotPassword);
router.post('/verify-otp', authController.verifyOtp);
router.post('/update-password', authController.updatePassword);

module.exports = router;`
      },
      {
        title: "Project and Task Routes",
        note: "Main operational endpoints for workspace and task execution.",
        code: `router.get('/:projectId/members', projectController.getProjectMembers);
router.post('', projectController.createProject);
router.post('/:projectId/members', projectController.addMember);
router.get('', projectController.getProjects);
router.get('/:projectId/sprints', projectController.getProjectSprints);
router.post('/:projectId/sprints', projectController.createPlannedSprint);

router.post('/', taskController.createTask);
router.put('/:taskId/status', taskController.updateStatus);
router.get('/project/:projectId/sprint/:sprintId', taskController.getTasksByProjectAndSprint);
router.get('/:taskId', taskController.getTaskById);
router.get('/project/:projectId/user/:userId', taskController.getTasksByProjectAndUser);`
      },
      {
        title: "Dashboard Service Server",
        note: "Express server, MongoDB connection, Kafka consumer, and health endpoint.",
        code: `const app = express();
const PORT = process.env.PORT || 8088;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/dashboard/:projectId/health', DashboardController.getHealth);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

const initKafka = async () => {
  await kafkaClient.startConsumer(['task-events'], async (topic, payload) => {
    if (topic === 'task-events') {
      const { eventType, projectId } = payload;
      if (projectId && eventType) {
        await HealthService.processTaskEvent(projectId, eventType);
      }
    }
  });
};

app.listen(PORT, () => {
  console.log(\`Dashboard Service running on port \${PORT}\`);
  initKafka();
});`
      }
    ]
  }
];

const modulePages = [
  {
    chip: "Project Modules",
    title: "Functional Modules of SprintSense",
    paragraphs: [
      "SprintSense is organized as a set of related functional modules instead of one large undivided application. This modular approach improves maintainability and also makes the project easier to understand from a documentation perspective. Each major feature area solves a specific collaboration problem while still remaining connected to the larger workflow of the platform.",
      "The authentication module controls secure access to the system. It supports registration, login, current-user retrieval, password recovery, OTP verification, and password update. This module is essential because all other parts of the platform depend on user identity and access control before project data can be shown or modified.",
      "The project module manages collaborative workspaces. Through this module, users can create new projects, retrieve their projects, add members, archive or unarchive projects, and navigate into specific project workspaces. This module acts as the structural entry point for most user activity after login.",
      "The sprint and task modules handle execution planning. Sprints help divide project work into time-bound phases, while tasks turn those plans into specific assignments with status values, priority, and ownership. Together, these modules represent the operational core of the platform.",
      "The chat, dashboard, and admin modules add visibility and control. Chat supports realtime team coordination, the dashboard summarizes health and progress signals, and the administrator area allows broader platform monitoring. These modules strengthen the application by extending it beyond basic project CRUD operations.",
      "Because these modules are separated by responsibility, the project remains easier to document and extend. New features can be added within the appropriate module without forcing unrelated changes into every other part of the system."
    ],
    table: {
      headers: ["Module", "Main Responsibility", "Key Outcome"],
      rows: [
        ["Authentication", "Account access and identity flows", "Secure user entry"],
        ["Projects", "Workspace creation and membership", "Organized collaboration"],
        ["Sprints", "Time-boxed work planning", "Structured execution"],
        ["Tasks", "Assignment and status tracking", "Measurable progress"],
        ["Chat", "Realtime sprint communication", "Faster coordination"],
        ["Dashboard/Admin", "Monitoring and reporting", "Project visibility and control"]
      ]
    }
  },
  {
    chip: "Project Workflow",
    title: "End-to-End Project Workflow",
    paragraphs: [
      "The complete workflow of SprintSense begins with user entry into the application. A new user can sign up manually or continue through the supported registration flow, while an existing user can log in and immediately access the project dashboard. This makes authentication the first stage in the operational sequence of the system.",
      "Once authenticated, the user reaches the projects dashboard. From there, a new project can be created or an existing project can be opened. If the user is a project owner, members can be added into the workspace so that collaboration becomes visible and role-based rather than informal.",
      "After the workspace is established, the user can move into sprint planning. Planned sprints are created first, and active sprints are started when execution begins. This structure mirrors standard agile-style planning and helps the project avoid unstructured task accumulation.",
      "Inside the active project workspace, tasks are assigned to members and their statuses are updated as work progresses. Team discussion occurs through the sprint chatroom so that communication is kept close to the context of the work rather than scattered across external platforms.",
      "Finally, the dashboard and administrator views provide visibility into the state of execution. This allows both team-level users and platform-level observers to inspect project activity, monitor health signals, and understand how well the current sprint is progressing.",
      "This full workflow is one of the strongest aspects of the project because it shows continuity from entry into the system to execution and monitoring. Each stage naturally leads into the next instead of existing as an isolated screen."
    ]
  },
  {
    chip: "Technology Stack",
    title: "Technology Stack and Implementation Role",
    paragraphs: [
      "The frontend of SprintSense is built using React with Vite. React is used because the application contains multiple interactive screens, repeated UI patterns, and route-based navigation. Vite helps keep the development workflow fast and responsive, which is useful during active project building and iterative UI refinement.",
      "The backend is built with Node.js and Express. This combination is appropriate for service-oriented project development because it allows route grouping, middleware-based request handling, and easier separation of modules such as authentication, projects, tasks, and reporting. Express also keeps the backend readable for academic documentation and explanation.",
      "MongoDB serves as the persistent database layer. It is used because the platform stores related but flexible documents such as users, projects, sprints, tasks, chat messages, and reports. A document-oriented store is suitable for this type of application because module data is connected but not restricted to rigid relational structures in the current implementation.",
      "Socket.IO is used for realtime interaction in the sprint chatroom. Instead of repeatedly polling the server for updates, the platform can push message events to connected clients. This improves responsiveness and makes the collaborative behavior of the system easier to demonstrate.",
      "Together, these technologies provide a practical full stack environment: React handles interface rendering, Express exposes service endpoints, MongoDB stores persistent state, and Socket.IO enables live communication.",
      "The selection of this stack also supports educational clarity. Each technology has a clear role, which makes it easier to describe the implementation in a formal project document and easier to justify during presentation."
    ]
  },
  {
    chip: "Implementation Details",
    title: "Frontend and Backend Implementation Approach",
    paragraphs: [
      "The frontend implementation is organized around page-level routing and component-based rendering. This allows the application to separate authentication pages from project pages and administrator pages. The result is a cleaner UI structure in which each route corresponds to a meaningful user workflow instead of one oversized component.",
      "On the backend side, route groups are used to keep domain responsibilities separate. Authentication routes focus on access control, project routes focus on workspace operations, task routes focus on execution records, and report routes support dashboard summaries. This modular structure makes the code easier to read and maintain.",
      "Another implementation strength is that the application keeps visible features closely linked to service behavior. For example, creating a sprint is not only a UI action; it maps directly to a backend route. Updating a task status, joining a sprint room, or loading dashboard data also reflects explicit service behavior. This connection is important in a final project document because it shows that the interface is backed by actual implementation logic.",
      "The overall implementation approach is therefore layered but understandable. The browser presents the workflow, the backend services process requests, MongoDB stores the results, and the dashboard or chat modules reflect those results back to the user. This is the core full stack value of the project.",
      "The implementation approach also helps with future growth. Because responsibilities are separated, new reporting logic, new task rules, or stronger administrative controls can be introduced with limited disruption to existing user-facing modules."
    ]
  }
];

const schemaPages = [
  {
    chip: "Source Code",
    title: "MongoDB Schema Design - Core Collections",
    paragraphs: [
      "The database structure of SprintSense is centered on the major entities of collaborative work. The user collection stores identity and account state, the project collection stores workspace information, and the sprint collection introduces time-boxed execution on top of projects.",
      "These core collections are important because they define the structural backbone of the application. A project can exist independently, users can be linked to it, and sprints can be created under it. This gives the system a clear foundation for later operations such as task assignment, chatroom activity, and reporting.",
      "In practical terms, these collections support the identity of the application. Without them, user access, project structure, and sprint-level execution would have no durable model to build upon."
    ],
    tables: [
      {
        title: "User Collection",
        rows: [
          ["userId", "String", "User identifier"],
          ["email", "String", "Unique login email"],
          ["username", "String", "Display name"],
          ["passwordHash", "String", "Stored password hash"],
          ["signupProvider", "String", "Local or Google signup source"],
          ["isActive", "Boolean", "Current account state"]
        ]
      },
      {
        title: "Project Collection",
        rows: [
          ["id", "String", "Project identifier"],
          ["name", "String", "Project name"],
          ["createdBy", "String", "Creator user reference"],
          ["createdAt", "Number", "Creation timestamp"],
          ["isArchived", "Boolean", "Archive state"]
        ]
      },
      {
        title: "Sprint Collection",
        rows: [
          ["id", "String", "Sprint identifier"],
          ["projectId", "String", "Parent project"],
          ["status", "String", "ACTIVE, PLANNED, COMPLETED"],
          ["startTime", "Number", "Start timestamp"],
          ["endTime", "Number", "End timestamp"]
        ]
      }
    ]
  },
  {
    chip: "Source Code",
    title: "MongoDB Schema Design - Operational Collections",
    paragraphs: [
      "The operational collections move the system from simple project storage to active collaboration support. The task collection stores unit work, the message collection stores sprint communication history, and the report collection stores summary information used by the dashboard and analytics screens.",
      "These collections are significant because they prove that the system supports real workflow continuity. Users are not only creating screens and forms; they are working with persistent task records, retrievable messages, and dashboard-oriented data that reflect project execution.",
      "The operational collections also demonstrate that the application connects collaboration with analysis. Messages reflect communication, tasks reflect execution, and reports reflect interpretation of project state."
    ],
    tables: [
      {
        title: "Task Collection",
        rows: [
          ["id", "String", "Task identifier"],
          ["projectId", "String", "Parent project"],
          ["sprintId", "String", "Parent sprint"],
          ["title", "String", "Task title"],
          ["status", "String", "PLANNED, ACTIVE, WAITING, DONE"],
          ["ownerId", "String", "Assigned user"]
        ]
      },
      {
        title: "Message Collection",
        rows: [
          ["_id", "String", "Message identifier"],
          ["channelId", "String", "Sprint or room identifier"],
          ["senderId", "String", "Sender user"],
          ["senderName", "String", "Sender display name"],
          ["content", "String", "Message content"],
          ["createdAt", "Number", "Message creation time"]
        ]
      },
      {
        title: "Report Collection",
        rows: [
          ["id", "String", "Report identifier"],
          ["projectId", "String", "Linked project"],
          ["healthScore", "Number", "Current health score"],
          ["healthStatus", "String", "HEALTHY, WARNING, RISK, CRITICAL"],
          ["contribution", "Array", "Contribution distribution"],
          ["history", "Array", "Health history timeline"]
        ]
      }
    ]
  }
];

const closingPages = [
  {
    chip: "Conclusion and Future Work",
    title: "Conclusion",
    paragraphs: [
      "SprintSense is a complete collaborative project management platform that combines authentication, project workspaces, sprint planning, task execution, realtime communication, reporting, and administrative oversight into one connected application.",
      "The project is suitable for final project documentation because every major feature can be explained through a visible and realistic workflow. A reader can begin at login, move into projects and sprints, inspect task management, review chatroom communication, and finally observe dashboard or admin reporting.",
      "As a result, the project stands as both an implementation artifact and a presentation-ready academic submission. It brings together frontend design, backend routing, database integration, and module coordination in a form that is easy to explain and justify.",
      "The project also reflects a complete learning exercise in full stack development because it connects interface design, API design, persistence, and realtime communication inside one coherent system."
    ]
  },
  {
    chip: "Conclusion and Future Work",
    title: "Future Work",
    paragraphs: [
      "Future work for SprintSense can include richer notifications, stronger role management, improved dependency tracking, exportable reports, and more advanced dashboard visualizations. These features would make the project more useful in a larger team setting while preserving the current core design.",
      "Another useful extension would be deeper collaboration intelligence. For example, future versions could identify blocked-task patterns, highlight workload imbalance, generate automatic sprint summaries, or support document and file attachment inside chat workflows.",
      "Even without those extensions, the current version of SprintSense already satisfies the major expectations of a full stack academic project: it is modular, database-backed, workflow-driven, and supported by visible implementation across frontend and backend layers.",
      "Future versions could also strengthen deployment readiness, validation quality, analytics depth, and cross-service observability. These improvements would move the platform closer to production quality while preserving the same conceptual foundation."
    ]
  }
];

function esc(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function paras(items) {
  return items.map((p) => `<p>${p}</p>`).join("");
}

function renderTable(table, titled = false) {
  const head = table.headers || ["Field", "Type", "Purpose"];
  const title = titled ? `<h3>${table.title}</h3>` : "";
  const rows = table.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("");
  const headerRow = `<tr>${head.map((col) => `<th>${col}</th>`).join("")}</tr>`;
  return `${title}<table><thead>${headerRow}</thead><tbody>${rows}</tbody></table>`;
}

function renderCodeBlock(block) {
  return `<div class="code-card"><h3>${block.title}</h3><p class="muted">${block.note}</p><pre>${esc(block.code)}</pre></div>`;
}

function renderPage(section) {
  const table = section.table ? renderTable(section.table) : "";
  const codes = (section.codeBlocks || []).map(renderCodeBlock).join("");
  const schemaTables = (section.tables || []).map((t) => renderTable(t, true)).join("");
  const afterHtml = section.afterHtml || "";
  return `<section class="page"><div class="chip">${section.chip}</div><h2>${section.title}</h2>${paras(section.paragraphs)}${table}${codes}${afterHtml}${schemaTables}</section>`;
}

function screenshotPages() {
  return screenshots.map(([view, title], i) => {
    const file = path.join(shotsDir, `${view}.png`);
    const src = fs.existsSync(file) ? `./feature-screens/generated/${view}.png` : "";
    const note = screenshotNotes[view] || `${title} execution screen of the SprintSense platform.`;
    return `<section class="page"><div class="chip">Execution Screenshots</div><h2>${title}</h2><p>${note}</p><div class="shot">${src ? `<img class="shot-img" src="${src}" alt="${title}" width="620" height="388" />` : `<div class="shot-missing">Missing generated image for ${title}</div>`}</div><p class="caption">Figure ${i + 1}: ${title}</p></section>`;
  }).join("");
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SprintSense Final Project Document</title>
  <style>
    @page { size: A4; margin: 14mm; }
    :root { --blue:#355d90; --muted:#55657e; --line:#ccd7e7; --soft:#f3f7fc; --ink:#17253b; }
    * { box-sizing: border-box; }
    body { margin:0; color:var(--ink); font-family:"Times New Roman", Georgia, serif; font-size:11.5pt; line-height:1.52; background:#fff; }
    .page { page-break-after: always; break-after: page; page-break-inside: avoid; break-inside: avoid-page; }
    .cover {
      height: 257mm;
      border: 2px solid #111;
      padding: 28mm 18mm 20mm;
      position: relative;
      overflow: hidden;
    }
    .cover h1,.cover h2,.cover h3,.cover p { margin:0; text-align:center; }
    .title-main { font-size:25pt; color:var(--blue); font-weight:700; margin-bottom:8mm; }
    .rule { width:86%; height:1px; background:#333; margin:0 auto 14mm; }
    .course,.term { font-size:18pt; font-weight:700; }
    .term { margin:0 0 12mm; }
    .submitted { font-size:17pt; font-weight:700; margin-bottom:8mm; }
    .team { font-size:14pt; line-height:1.9; }
    .page-break {
      display:block;
      height:0;
      page-break-before: always;
      break-before: page;
    }
    .chip { display:inline-block; background:#edf3fb; color:var(--blue); border:1px solid var(--line); font-weight:700; font-size:9.5pt; padding:5px 10px; border-radius:999px; letter-spacing:.04em; text-transform:uppercase; margin-bottom:8px; page-break-after: avoid; break-after: avoid-page; }
    h2 { font-size:20pt; margin:0 0 6px; color:var(--blue); page-break-after: avoid; break-after: avoid-page; }
    h3 { font-size:14pt; margin:8px 0 5px; color:var(--blue); page-break-after: avoid; break-after: avoid-page; }
    p { margin:0 0 10px; text-align:justify; text-indent:24px; }
    .muted { color:var(--muted); }
    table { width:100%; border-collapse:collapse; margin-top:10px; font-size:10.5pt; page-break-inside: avoid; break-inside: avoid-page; }
    th,td { border:1px solid var(--line); padding:8px 9px; vertical-align:top; }
    th { background:#edf3fb; color:var(--blue); text-align:left; }
    .code-card { border:1px solid var(--line); border-radius:10px; background:#fff; padding:12px 14px; margin:10px 0; page-break-inside: avoid; break-inside: avoid-page; }
    pre { white-space:pre-wrap; word-break:break-word; font-size:9.2pt; line-height:1.42; background:#f8fbff; color:#1f2937; border-radius:8px; padding:12px 14px; border:1px solid var(--line); overflow:hidden; page-break-inside: avoid; break-inside: avoid-page; }
    .shot {
      border:1px solid var(--line);
      border-radius:12px;
      margin:12px auto 8px;
      background:#fafcff;
      padding:8px;
      width:640px;
      height:420px;
      overflow:hidden;
      text-align:center;
      page-break-inside: avoid;
      break-inside: avoid-page;
    }
    .shot img,
    .shot-img {
      width:620px;
      height:388px;
      display:inline-block;
      border:1px solid #dde6f2;
      vertical-align:middle;
    }
    .shot-missing {
      width:100%;
      height:100%;
      display:flex;
      align-items:center;
      justify-content:center;
      color:var(--muted);
      font-weight:600;
      text-align:center;
      padding:24px;
    }
    .caption { font-size:10pt; color:var(--muted); font-style:italic; text-indent:0; page-break-before: avoid; break-before: avoid-page; }
  </style>
</head>
<body>
  <section class="page cover">
    <div class="title-main">SprintSense Collaborative Project Management Platform</div>
    <div class="rule"></div>
    <div class="course">PAMCA506 - FULL STACK WEB DEVELOPMENT</div>
    <div class="term">WINTER 2025 - 2026</div>
    <div class="submitted">Submitted By:</div>
    <div class="team">1. Sanket Dey - (25MCA0229)<br/>2. Parth - (25MCA0107)<br/>3. Dishika Jain - (25MCA0213)<br/>4. Isha Sharma - (25MCA0196)<br/>5. Subarta Ghosh - (25MCA0187)</div>
  </section>
  <div class="page-break"></div>
  <section class="page">
    <div class="chip">Project Contents</div>
    <h2>Final Project Document Structure</h2>
    <table>
      <thead><tr><th>S.No</th><th>Review Deliverable</th><th>Coverage in This Report</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>Detailed Problem Statement</td><td>Included as opening analytical section</td></tr>
        <tr><td>2</td><td>Objectives</td><td>Included as dedicated objective section</td></tr>
        <tr><td>3</td><td>Software Requirements</td><td>Included with requirement analysis</td></tr>
        <tr><td>4</td><td>UI Designs</td><td>Included with user interface discussion</td></tr>
        <tr><td>5</td><td>Layout Design</td><td>Included with layout explanation</td></tr>
        <tr><td>6</td><td>Source Code</td><td>Included with route and schema excerpts</td></tr>
        <tr><td>7</td><td>Execution Screenshots</td><td>Included as a separate image-only feature section</td></tr>
        <tr><td>8</td><td>Conclusion and Future Work</td><td>Included at the end of the report</td></tr>
      </tbody>
    </table>
  </section>
  ${sections.map(renderPage).join("")}
  ${modulePages.map(renderPage).join("")}
  ${sourcePages.map(renderPage).join("")}
  ${additionalCodePages.map(renderPage).join("")}
  ${schemaPages.map(renderPage).join("")}
  ${screenshotPages()}
  ${closingPages.map(renderPage).join("")}
</body>
</html>`;

fs.writeFileSync(out, html, "utf8");
console.log(`Generated ${out}`);
