
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "../lib/firebase";

export interface SavedLocation {
  id: string;
  name: string;
  region?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

function getUserId() {
  const uid = auth.currentUser?.uid;

  if (!uid) {
    throw new Error("User is not authenticated.");
  }

  return uid;
}

export async function addSavedLocation(
  location: Omit<SavedLocation, "id">
) {
  const uid = getUserId();

  const id = [
    location.name,
    location.region ?? "",
    location.country ?? "",
  ]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  await setDoc(
    doc(db, "users", uid, "savedLocations", id),
    {
      ...location,
      createdAt: serverTimestamp(),
    }
  );

  return id;
}

export async function getSavedLocations(): Promise<SavedLocation[]> {
  const uid = getUserId();

  const locationsRef = collection(
    db,
    "users",
    uid,
    "savedLocations"
  );

  const q = query(locationsRef, orderBy("name"));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as SavedLocation[];
}

export async function removeSavedLocation(id: string) {
  const uid = getUserId();

  await deleteDoc(
    doc(db, "users", uid, "savedLocations", id)
  );
}
