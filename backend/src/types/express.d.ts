import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "../shared/types.js";

declare global {
  namespace Express {
    interface Request {
      accessToken?: string;
      user?: User;
      profile?: UserProfile;
      rawBody?: Buffer;
    }
  }
}

export {};
