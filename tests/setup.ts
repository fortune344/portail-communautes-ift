import { config } from "dotenv";

config();
process.env.AUTH_SECRET ||= "test-secret-ne-pas-utiliser";
