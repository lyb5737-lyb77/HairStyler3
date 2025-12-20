import { create } from 'zustand';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updatePassword,
    User,
    sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, increment } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface UserData {
    email: string;
    credits: number;
    role: 'user' | 'admin';
    isFirstLogin?: boolean;
    createdAt: number;
}

interface UserState {
    credits: number;
    user: User | null;
    userData: UserData | null;
    email: string | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string) => Promise<void>;
    logout: () => Promise<void>;
    deductCredit: (amount: number) => Promise<boolean>;
    initializeAuthListener: () => () => void;
    resetPassword: (email: string) => Promise<void>;
    changePassword: (newPassword: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
    credits: 0,
    user: null,
    userData: null,
    email: null,
    isAuthenticated: false,
    isAdmin: false,
    isLoading: true,

    login: async (email, password) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            console.error("Login failed:", error);
            throw error;
        }
    },

    signup: async (email: string) => {
        try {
            // Generate Random Password (8 chars)
            const randomPassword = Math.random().toString(36).slice(-8);

            // Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, randomPassword);
            const user = userCredential.user;

            // Send Email with Password
            await fetch('/api/send-system-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    subject: 'Welcome to HairStyler3 - Your Default Password',
                    text: `Welcome! Your temporary password is: ${randomPassword}\nPlease login and change your password immediately.`,
                    html: `<div style="font-family: sans-serif; padding: 20px;">
                        <h2>Welcome to HairStyler3!</h2>
                        <p>Your account has been created successfully.</p>
                        <p><strong>Temporary Password:</strong> <span style="font-size: 1.2em; color: #D4AF37; font-weight: bold;">${randomPassword}</span></p>
                        <p>Please login and change your password immediately.</p>
                    </div>`
                })
            });

            // Create user document in Firestore
            const newUserData: UserData = {
                email: user.email!,
                credits: 10,
                role: email === 'lyb5737@gmail.com' ? 'admin' : 'user',
                isFirstLogin: true, // Mark as first login
                createdAt: Date.now()
            };

            await setDoc(doc(db, "users", user.uid), newUserData);

            // Force Logout so user has to login with the temp password
            await signOut(auth);

            // We don't set local state because signOut triggers onAuthStateChanged which sets state to null
            console.log("Signup successful, user signed out.");
        } catch (error) {
            console.error("Signup failed:", error);
            throw error;
        }
    },

    logout: async () => {
        try {
            await signOut(auth);
            set({
                user: null,
                userData: null,
                email: null,
                isAuthenticated: false,
                isAdmin: false,
                credits: 0
            });
        } catch (error) {
            console.error("Logout failed:", error);
        }
    },

    deductCredit: async (amount: number) => {
        const { user, credits } = get();
        if (!user) return false;

        if (credits >= amount) {
            // Optimistic update
            set({ credits: credits - amount });

            try {
                const userRef = doc(db, "users", user.uid);
                await updateDoc(userRef, {
                    credits: increment(-amount)
                });
                return true;
            } catch (err) {
                console.error("Failed to deduct credit on server:", err);
                // Rollback
                set({ credits: credits });
                return false;
            }
        }
        return false;
    },

    initializeAuthListener: () => {
        let unsubscribeFirestore: (() => void) | null = null;

        const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Subscribe to Firestore User Data
                unsubscribeFirestore = onSnapshot(doc(db, "users", user.uid), (docText) => {
                    if (docText.exists()) {
                        const data = docText.data() as UserData;
                        set({
                            user,
                            email: user.email,
                            userData: data,
                            credits: data.credits,
                            isAuthenticated: true,
                            isAdmin: data.role === 'admin',
                            isLoading: false
                        });
                    } else {
                        // Handle legacy users or sync issues
                        console.warn("User document not found, initializing...");
                        const legacyData: UserData = {
                            email: user.email!,
                            credits: 0,
                            role: user.email === 'lyb5737@gmail.com' ? 'admin' : 'user',
                            isFirstLogin: false, // Assume legacy users don't need forced reset
                            createdAt: Date.now()
                        };
                        setDoc(doc(db, "users", user.uid), legacyData);
                    }
                });
            } else {
                if (unsubscribeFirestore) unsubscribeFirestore();
                set({
                    user: null,
                    userData: null,
                    email: null,
                    isAuthenticated: false,
                    isAdmin: false,
                    isLoading: false,
                    credits: 0
                });
            }
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeFirestore) unsubscribeFirestore();
        };
    },

    resetPassword: async (email: string) => {
        try {
            await sendPasswordResetEmail(auth, email);
        } catch (error) {
            console.error("Reset password failed:", error);
            throw error;
        }
    },

    changePassword: async (newPassword: string) => {
        const { user } = get();
        if (!user) throw new Error("No user logged in");

        try {
            // Update Auth Password
            await updatePassword(user, newPassword);

            // Update Firestore isFirstLogin -> false
            await updateDoc(doc(db, "users", user.uid), {
                isFirstLogin: false
            });

        } catch (error) {
            console.error("Change password failed:", error);
            throw error;
        }
    },
}));
