import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing");
}

declare global {
  // eslint-disable-next-line no-var
  var pixelMartMongoClient: MongoClient | undefined;
}

const client =
  globalThis.pixelMartMongoClient ??
  new MongoClient(uri, { maxPoolSize: 10 });

if (process.env.NODE_ENV !== "production") {
  globalThis.pixelMartMongoClient = client;
}

export const auth = betterAuth({
  database: mongodbAdapter(
    client.db(process.env.MONGODB_DB_NAME || "pixelmart")
  ),

  baseURL:
    process.env.BETTER_AUTH_URL || "http://localhost:3000",

  trustedOrigins: [
    "https://pixelmartservice.netlify.app",
    "http://localhost:3000",
  ],

  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
  },

  socialProviders:
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "Buyer",
        input: false,
      },
      status: {
        type: "string",
        required: true,
        defaultValue: "Active",
        input: false,
      },
    },
  },

  plugins: [jwt()],
});