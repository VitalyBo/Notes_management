import { MongoClient, Collection, ObjectId } from "mongodb";

// This describes what a "Note" looks like in our database

export interface Note {
  _id?: ObjectId;
  title: string;
  content: string;
  userId: string; // who owns this note
  createdAt: Date;
}

// Get the database address from our secret .env.local file
const uri = process.env.MONGODB_URI!;

// If there's no address - crash early with a helpful message
if (!uri) {
  throw new Error("Please add MONGODB_URI to the .env.local file");
}

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

// This allows TypeScript to know about our global variable
declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

//(Hot Reload)
// Without this, code will create hundreds of connections and crash
if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

// Export the connection so NextAuth can use it too
export default clientPromise;

// A helper function to get our "notes" collection from the database

export async function getNotesCollection(): Promise<Collection<Note>> {
  const client = await clientPromise;
  const db = client.db("notes_db"); // our database name
  return db.collection<Note>("notes"); // our collection name
}