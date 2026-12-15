import type { DefaultSession } from "next-auth";
import type { Role } from "@/lib/roles";

declare module "next-auth" {
  interface User {
    role: Role;
    communityId: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      communityId: string | null;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role?: Role;
    communityId?: string | null;
  }
}
