// ============================================================
// Storage Service — Hybrid localStorage / Firestore persistence
// Automatically uses Firestore when Firebase is configured + user
// is authenticated. Falls back to localStorage otherwise.
// ============================================================

import { STORAGE_KEYS } from '../utils/constants/storage';
import { isFirebaseConfigured, getFirebaseDb } from './firebaseService';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import type { ProjectMetadata, ProjectData } from '../types';

// ============================================================
// localStorage Backend (fallback)
// ============================================================

class LocalStorageBackend {
  getProjectsList(): ProjectMetadata[] {
    try {
      const json = localStorage.getItem(STORAGE_KEYS.PROJECTS_LIST);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error('Failed to load projects list:', e);
      return [];
    }
  }

  saveProjectsList(projects: ProjectMetadata[]): void {
    localStorage.setItem(STORAGE_KEYS.PROJECTS_LIST, JSON.stringify(projects));
  }

  getProjectData(id: string): ProjectData | null {
    try {
      const json = localStorage.getItem(`${STORAGE_KEYS.PROJECT_PREFIX}${id}`);
      return json ? JSON.parse(json) : null;
    } catch (e) {
      console.error(`Failed to load project ${id}:`, e);
      return null;
    }
  }

  saveProjectData(id: string, data: ProjectData): void {
    localStorage.setItem(`${STORAGE_KEYS.PROJECT_PREFIX}${id}`, JSON.stringify(data));
  }

  deleteProjectData(id: string): void {
    localStorage.removeItem(`${STORAGE_KEYS.PROJECT_PREFIX}${id}`);
  }

  clearAll(): void {
    const projects = this.getProjectsList();
    projects.forEach(p => this.deleteProjectData(p.id));
    localStorage.removeItem(STORAGE_KEYS.PROJECTS_LIST);
  }
}

// ============================================================
// Firestore Backend
// ============================================================

class FirestoreBackend {
  private userId: string;

  constructor(userId: string) {
    this.userId = userId;
  }

  private get db() {
    return getFirebaseDb();
  }

  async getProjectsList(): Promise<ProjectMetadata[]> {
    try {
      const q = query(
        collection(this.db, 'projects'),
        where('userId', '==', this.userId),
        orderBy('lastModified', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'Untitled',
        lastModified: doc.data().lastModified?.toDate?.()?.toISOString() || new Date().toISOString(),
        preview: doc.data().preview || '',
      }));
    } catch (e) {
      console.error('[Firestore] Failed to load projects list:', e);
      return [];
    }
  }

  async saveProjectsList(_projects: ProjectMetadata[]): Promise<void> {
    // In Firestore, the projects list is derived from individual project docs.
    // This is a no-op — metadata is updated via saveProjectData.
  }

  async getProjectData(id: string): Promise<ProjectData | null> {
    try {
      const docRef = doc(this.db, 'projects', id);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) return null;

      const data = docSnap.data();
      return {
        messages: data.messages || [],
        prdContent: data.prdContent || '',
        prdHistory: data.prdHistory || [],
        history: data.history || [],
        phase: data.phase,
        metadata: data.metadata,
      };
    } catch (e) {
      console.error(`[Firestore] Failed to load project ${id}:`, e);
      return null;
    }
  }

  async saveProjectData(
    id: string,
    data: ProjectData,
    meta?: Partial<ProjectMetadata>
  ): Promise<void> {
    try {
      const docRef = doc(this.db, 'projects', id);
      await setDoc(
        docRef,
        {
          userId: this.userId,
          ...data,
          name: meta?.name || undefined,
          preview: meta?.preview || undefined,
          lastModified: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      console.error(`[Firestore] Failed to save project ${id}:`, e);
      throw new Error(`Failed to save project: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  }

  async deleteProjectData(id: string): Promise<void> {
    try {
      const docRef = doc(this.db, 'projects', id);
      await deleteDoc(docRef);
    } catch (e) {
      console.error(`[Firestore] Failed to delete project ${id}:`, e);
      throw new Error(`Failed to delete project: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  }

  async createProject(
    id: string,
    name: string,
    initialData: ProjectData
  ): Promise<void> {
    try {
      const docRef = doc(this.db, 'projects', id);
      await setDoc(docRef, {
        userId: this.userId,
        name,
        preview: 'Start chatting to build blueprint...',
        lastModified: serverTimestamp(),
        ...initialData,
      });
    } catch (e) {
      console.error(`[Firestore] Failed to create project ${id}:`, e);
      throw new Error(`Failed to create project: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  }

  async renameProject(id: string, name: string): Promise<void> {
    try {
      const docRef = doc(this.db, 'projects', id);
      await setDoc(docRef, { name, lastModified: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.error(`[Firestore] Failed to rename project ${id}:`, e);
      throw new Error(`Failed to rename project: ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  }

  /**
   * Subscribe to real-time project list updates.
   * Returns an unsubscribe function.
   */
  onProjectsChange(callback: (projects: ProjectMetadata[]) => void): Unsubscribe {
    const q = query(
      collection(this.db, 'projects'),
      where('userId', '==', this.userId),
      orderBy('lastModified', 'desc')
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const projects: ProjectMetadata[] = snapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name || 'Untitled',
          lastModified: doc.data().lastModified?.toDate?.()?.toISOString() || new Date().toISOString(),
          preview: doc.data().preview || '',
        }));
        callback(projects);
      },
      (error) => {
        console.error('[Firestore] onSnapshot error:', error);
        // Don't crash the app — just log the error
      }
    );
  }

  async clearAll(): Promise<void> {
    const projects = await this.getProjectsList();
    await Promise.all(projects.map(p => this.deleteProjectData(p.id)));
  }
}

// ============================================================
// Unified Storage Service
// ============================================================

/**
 * Unified Storage Service for project persistence.
 * Automatically uses Firestore when Firebase is configured and user
 * is authenticated. Falls back to localStorage otherwise.
 */
export class StorageService {
  private localBackend = new LocalStorageBackend();
  private firestoreBackend: FirestoreBackend | null = null;
  private _useFirestore = false;

  /**
   * Enable Firestore mode for an authenticated user.
   * Call this after Firebase Auth login.
   *
   * @param userId - The Firebase Auth UID, or null to switch back to localStorage
   */
  setUser(userId: string | null): void {
    if (userId && isFirebaseConfigured()) {
      this.firestoreBackend = new FirestoreBackend(userId);
      this._useFirestore = true;
      console.log('[StorageService] Switched to Firestore backend');
    } else {
      this.firestoreBackend = null;
      this._useFirestore = false;
      console.log('[StorageService] Using localStorage backend');
    }
  }

  get isFirestoreMode(): boolean {
    return this._useFirestore;
  }

  // ---- Projects List ----

  /**
   * Retrieve the list of all projects for the current user.
   * @returns Array of project metadata, sorted by last modified date
   */
  async getProjectsList(): Promise<ProjectMetadata[]> {
    if (this._useFirestore && this.firestoreBackend) {
      return this.firestoreBackend.getProjectsList();
    }
    return this.localBackend.getProjectsList();
  }

  // Synchronous version for localStorage (backward compat)
  getProjectsListSync(): ProjectMetadata[] {
    return this.localBackend.getProjectsList();
  }

  async saveProjectsList(projects: ProjectMetadata[]): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.saveProjectsList(projects);
    } else {
      this.localBackend.saveProjectsList(projects);
    }
  }

  // ---- Individual Project ----

  /**
   * Load full project data by ID.
   * @param id - The project ID
   * @returns Project data or null if not found
   */
  async getProjectData(id: string): Promise<ProjectData | null> {
    if (this._useFirestore && this.firestoreBackend) {
      return this.firestoreBackend.getProjectData(id);
    }
    return this.localBackend.getProjectData(id);
  }

  // Synchronous version for localStorage (backward compat)
  getProjectDataSync(id: string): ProjectData | null {
    return this.localBackend.getProjectData(id);
  }

  async saveProjectData(
    id: string,
    data: ProjectData,
    meta?: Partial<ProjectMetadata>
  ): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.saveProjectData(id, data, meta);
    } else {
      this.localBackend.saveProjectData(id, data);
      // Also update the project list entry for localStorage
      if (meta) {
        const projects = this.localBackend.getProjectsList();
        const updated = projects.map(p =>
          p.id === id
            ? { ...p, ...meta, lastModified: new Date().toISOString() }
            : p
        );
        this.localBackend.saveProjectsList(updated);
      }
    }
  }

  async deleteProjectData(id: string): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.deleteProjectData(id);
    } else {
      this.localBackend.deleteProjectData(id);
    }
  }

  // ---- Create / Rename (Firestore-specific) ----

  async createProject(id: string, name: string, data: ProjectData): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.createProject(id, name, data);
    } else {
      this.localBackend.saveProjectData(id, data);
      const projects = this.localBackend.getProjectsList();
      const newMeta: ProjectMetadata = {
        id,
        name,
        lastModified: new Date().toISOString(),
        preview: 'Start chatting to build blueprint...',
      };
      this.localBackend.saveProjectsList([newMeta, ...projects]);
    }
  }

  async renameProject(id: string, name: string): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.renameProject(id, name);
    } else {
      const projects = this.localBackend.getProjectsList();
      const updated = projects.map(p => (p.id === id ? { ...p, name } : p));
      this.localBackend.saveProjectsList(updated);
    }
  }

  // ---- Real-time listeners (Firestore only) ----

  onProjectsChange(callback: (projects: ProjectMetadata[]) => void): (() => void) | null {
    if (this._useFirestore && this.firestoreBackend) {
      return this.firestoreBackend.onProjectsChange(callback);
    }
    return null;
  }

  // ---- Utility ----

  async clearAll(): Promise<void> {
    if (this._useFirestore && this.firestoreBackend) {
      await this.firestoreBackend.clearAll();
    } else {
      this.localBackend.clearAll();
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
