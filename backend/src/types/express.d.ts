// Global Express Request augmentation — adds authenticated user to req.user
// No imports here: keeping this a pure ambient declaration file so global augmentation works correctly

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        isActive: boolean;
        institutionId?: string;
      };
    }
  }
}

export {};
