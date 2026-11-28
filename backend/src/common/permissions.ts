// ─── OEMS Granular Permission Definitions ─────────────────────────────────────

export const Permissions = {
  // Institutions
  INSTITUTIONS_READ:    'institutions:read',
  INSTITUTIONS_CREATE:  'institutions:create',
  INSTITUTIONS_UPDATE:  'institutions:update',
  INSTITUTIONS_DELETE:  'institutions:delete',

  // Departments
  DEPARTMENTS_READ:    'departments:read',
  DEPARTMENTS_CREATE:  'departments:create',
  DEPARTMENTS_UPDATE:  'departments:update',
  DEPARTMENTS_DELETE:  'departments:delete',

  // Users & Administration
  USERS_READ:          'users:read',
  USERS_CREATE:        'users:create',
  USERS_UPDATE:        'users:update',
  USERS_DELETE:        'users:delete',
  USERS_MANAGE_ADMINS: 'users:manage_admins',
  USERS_MANAGE_ROLES:  'users:manage_roles',

  // Courses
  COURSES_READ:        'courses:read',
  COURSES_CREATE:      'courses:create',
  COURSES_UPDATE:      'courses:update',
  COURSES_DELETE:      'courses:delete',
  COURSES_ENROLL:      'courses:enroll',

  // Question Bank
  QUESTIONS_READ:      'questions:read',
  QUESTIONS_CREATE:    'questions:create',
  QUESTIONS_UPDATE:    'questions:update',
  QUESTIONS_DELETE:    'questions:delete',

  // Examinations
  EXAMS_READ:          'exams:read',
  EXAMS_CREATE:        'exams:create',
  EXAMS_UPDATE:        'exams:update',
  EXAMS_DELETE:        'exams:delete',
  EXAMS_PUBLISH:       'exams:publish',
  EXAMS_TAKE:          'exams:take',

  // Exam Sessions & Proctoring
  SESSIONS_START:      'sessions:start',
  SESSIONS_SUBMIT:     'sessions:submit',
  SESSIONS_MONITOR:    'sessions:monitor',
  SESSIONS_ANTI_CHEAT: 'sessions:anti_cheat',

  // Grading
  GRADING_READ:        'grading:read',
  GRADING_EVALUATE:    'grading:evaluate',

  // Results
  RESULTS_READ_ALL:         'results:read_all',
  RESULTS_READ_INSTITUTION: 'results:read_institution',
  RESULTS_READ_ASSIGNED:    'results:read_assigned',
  RESULTS_READ_OWN:         'results:read_own',
  RESULTS_PUBLISH:          'results:publish',

  // Analytics & Reporting
  ANALYTICS_PLATFORM:    'analytics:platform',
  ANALYTICS_INSTITUTION: 'analytics:institution',
  ANALYTICS_INSTRUCTOR:  'analytics:instructor',
  ANALYTICS_STUDENT:     'analytics:student',

  // Security & Audit Logs
  SECURITY_READ_GLOBAL:      'security:read_global',
  SECURITY_READ_INSTITUTION: 'security:read_institution',
  SECURITY_SESSIONS_MANAGE:  'security:sessions_manage',

  // System Settings
  SETTINGS_PLATFORM:    'settings:platform',
  SETTINGS_INSTITUTION: 'settings:institution',

  // Notifications
  NOTIFICATIONS_SEND: 'notifications:send',
  NOTIFICATIONS_READ: 'notifications:read',
} as const;

export type Permission = typeof Permissions[keyof typeof Permissions];

// Default baseline permissions assigned to each role
export const ROLE_DEFAULT_PERMISSIONS: Record<string, Permission[]> = {
  SUPER_ADMIN: Object.values(Permissions),

  ADMIN: [
    Permissions.INSTITUTIONS_READ,
    Permissions.DEPARTMENTS_READ,
    Permissions.DEPARTMENTS_CREATE,
    Permissions.DEPARTMENTS_UPDATE,
    Permissions.DEPARTMENTS_DELETE,
    Permissions.USERS_READ,
    Permissions.USERS_CREATE,
    Permissions.USERS_UPDATE,
    Permissions.USERS_DELETE,
    Permissions.COURSES_READ,
    Permissions.COURSES_CREATE,
    Permissions.COURSES_UPDATE,
    Permissions.COURSES_DELETE,
    Permissions.COURSES_ENROLL,
    Permissions.QUESTIONS_READ,
    Permissions.QUESTIONS_CREATE,
    Permissions.QUESTIONS_UPDATE,
    Permissions.QUESTIONS_DELETE,
    Permissions.EXAMS_READ,
    Permissions.EXAMS_CREATE,
    Permissions.EXAMS_UPDATE,
    Permissions.EXAMS_DELETE,
    Permissions.EXAMS_PUBLISH,
    Permissions.SESSIONS_MONITOR,
    Permissions.GRADING_READ,
    Permissions.GRADING_EVALUATE,
    Permissions.RESULTS_READ_INSTITUTION,
    Permissions.RESULTS_PUBLISH,
    Permissions.ANALYTICS_INSTITUTION,
    Permissions.SECURITY_READ_INSTITUTION,
    Permissions.SETTINGS_INSTITUTION,
    Permissions.NOTIFICATIONS_SEND,
    Permissions.NOTIFICATIONS_READ,
  ],

  INSTRUCTOR: [
    Permissions.DEPARTMENTS_READ,
    Permissions.COURSES_READ,
    Permissions.COURSES_CREATE,
    Permissions.COURSES_UPDATE,
    Permissions.QUESTIONS_READ,
    Permissions.QUESTIONS_CREATE,
    Permissions.QUESTIONS_UPDATE,
    Permissions.QUESTIONS_DELETE,
    Permissions.EXAMS_READ,
    Permissions.EXAMS_CREATE,
    Permissions.EXAMS_UPDATE,
    Permissions.EXAMS_DELETE,
    Permissions.EXAMS_PUBLISH,
    Permissions.SESSIONS_MONITOR,
    Permissions.GRADING_READ,
    Permissions.GRADING_EVALUATE,
    Permissions.RESULTS_READ_ASSIGNED,
    Permissions.RESULTS_PUBLISH,
    Permissions.ANALYTICS_INSTRUCTOR,
    Permissions.NOTIFICATIONS_SEND,
    Permissions.NOTIFICATIONS_READ,
  ],

  STUDENT: [
    Permissions.COURSES_READ,
    Permissions.EXAMS_READ,
    Permissions.EXAMS_TAKE,
    Permissions.SESSIONS_START,
    Permissions.SESSIONS_SUBMIT,
    Permissions.RESULTS_READ_OWN,
    Permissions.ANALYTICS_STUDENT,
    Permissions.NOTIFICATIONS_READ,
  ],
};
