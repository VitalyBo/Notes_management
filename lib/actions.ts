"use server"; 
import { getNotesCollection } from "./mongodb";
import { revalidatePath } from "next/cache";
import { ObjectId } from "mongodb";
import { z } from "zod";


// If someone sends empty fields, validation will throw an error before we touch the database
const NoteSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
});

// CREATE - create a new note to the database
export async function createNote(formData: FormData, userId: string) {
  const notes = await getNotesCollection();

  // First data validation - throws error if title or content is empty
  const data = NoteSchema.parse({
    title: formData.get("title"),
    content: formData.get("content"),
  });

  // Save to database with the current time and user's ID
  await notes.insertOne({
    ...data,
    userId,
    createdAt: new Date(),
  });

  // refresh the dashboard page and new note appears
  revalidatePath("/dashboard");
}

// UPDATE - changes an existing note
export async function updateNote(id: string, formData: FormData) {
  const notes = await getNotesCollection();

  // Validate again - same rules as creating
  const data = NoteSchema.parse({
    title: formData.get("title"),
    content: formData.get("content"),
  });

  // Find the note by its ID and update only the changed fields
  await notes.updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } }
  );

  // Refresh both the dashboard and the note detail page
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${id}`);
}

// DELETE - removes a note from the database
export async function deleteNote(id: string) {
  const notes = await getNotesCollection();

  // Find the note by its ID and delete it
  await notes.deleteOne({ _id: new ObjectId(id) });

  // Refresh the dashboard so the deleted note disappears
  revalidatePath("/dashboard");
}