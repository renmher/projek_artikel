import { collection, getDocs, doc, setDoc, deleteDoc, getDoc, increment, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';

const COLLECTION_NAME = 'articles';
const USERS_COLLECTION = 'users';

// Periksa apakah firebase sudah dikonfigurasi
const isConfigured = () => {
  return import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_API_KEY !== 'your_api_key_here';
};

export const getArticles = async () => {
  if (!isConfigured() || !db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
    const articles = [];
    querySnapshot.forEach((doc) => {
      articles.push({ id: doc.id, ...doc.data() });
    });
    // Sort by date descending (simple sort)
    return articles.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (error) {
    console.error("Error fetching articles:", error);
    return [];
  }
};

export const getArticle = async (id) => {
  if (!isConfigured() || !db) return null;
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
};

export const saveArticle = async (article) => {
  if (!isConfigured() || !db) return;
  try {
    const articleRef = doc(db, COLLECTION_NAME, article.id);
    await setDoc(articleRef, article, { merge: true });
    window.dispatchEvent(new Event('articles_updated'));
  } catch (error) {
    console.error("Error saving article:", error);
    throw error;
  }
};

export const deleteArticle = async (id) => {
  if (!isConfigured() || !db) return;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
    window.dispatchEvent(new Event('articles_updated'));
  } catch (error) {
    console.error("Error deleting article:", error);
    throw error;
  }
};

export const incrementLike = async (id) => {
  if (!isConfigured() || !db) return;
  try {
    const articleRef = doc(db, COLLECTION_NAME, id);
    await setDoc(articleRef, { likes: increment(1) }, { merge: true });
  } catch (error) {
    console.error("Error incrementing likes:", error);
  }
};

export const incrementView = async (id) => {
  if (!isConfigured() || !db) return;
  try {
    const articleRef = doc(db, COLLECTION_NAME, id);
    await setDoc(articleRef, { views: increment(1) }, { merge: true });
  } catch (error) {
    console.error("Error incrementing views:", error);
  }
};

export const generateId = (title) => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// ============ User Management ============

export const getUsers = async () => {
  if (!isConfigured() || !db) return [];
  try {
    const querySnapshot = await getDocs(collection(db, USERS_COLLECTION));
    const users = [];
    querySnapshot.forEach((docSnap) => {
      users.push({ id: docSnap.id, ...docSnap.data() });
    });
    // Sort by createdAt descending
    return users.sort((a, b) => {
      const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
      const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
      return dateB - dateA;
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};

export const getUserByUsername = async (username) => {
  if (!isConfigured() || !db) return null;
  try {
    const querySnapshot = await getDocs(collection(db, USERS_COLLECTION));
    let foundUser = null;
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.username && data.username.toLowerCase() === username.toLowerCase()) {
        foundUser = { id: docSnap.id, ...data };
      }
    });
    return foundUser;
  } catch (error) {
    console.error("Error fetching user by username:", error);
    return null;
  }
};

export const isUsernameTaken = async (username, excludeUserId = null) => {
  if (!isConfigured() || !db) return false;
  try {
    const querySnapshot = await getDocs(collection(db, USERS_COLLECTION));
    let taken = false;
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.username && data.username.toLowerCase() === username.toLowerCase()) {
        if (excludeUserId && docSnap.id === excludeUserId) return;
        taken = true;
      }
    });
    return taken;
  } catch (error) {
    console.error("Error checking username:", error);
    return false;
  }
};

export const saveUser = async (userData) => {
  if (!isConfigured() || !db) return;
  try {
    const userRef = doc(db, USERS_COLLECTION, userData.id);
    await setDoc(userRef, userData, { merge: true });
    window.dispatchEvent(new Event('users_updated'));
  } catch (error) {
    console.error("Error saving user:", error);
    throw error;
  }
};

export const deleteUser = async (id) => {
  if (!isConfigured() || !db) return;
  try {
    await deleteDoc(doc(db, USERS_COLLECTION, id));
    window.dispatchEvent(new Event('users_updated'));
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};
