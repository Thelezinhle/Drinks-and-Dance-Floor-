import { createContext, ReactNode, useContext } from 'react';

// NOTE: Firebase service is kept for future use with native Firebase
// Currently, Supabase handles all authentication across web and native
// This prevents import errors while allowing potential Firebase integration later

interface FirebaseContextType {
    user: null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, displayName: string) => Promise<void>;
    logout: () => Promise<void>;
    getIdToken: () => Promise<string | null>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider = ({ children }: { children: ReactNode }) => {
    const login = async (email: string, password: string) => {
        throw new Error('Use Supabase auth via Redux instead');
    };

    const register = async (email: string, password: string, displayName: string) => {
        throw new Error('Use Supabase auth via Redux instead');
    };

    const logout = async () => {
        throw new Error('Use Supabase auth via Redux instead');
    };

    const getIdToken = async (): Promise<string | null> => {
        return null;
    };

    return (
        <FirebaseContext.Provider value={{ user: null, loading: false, login, register, logout, getIdToken }}>
            {children}
        </FirebaseContext.Provider>
    );
};

export const useFirebase = () => {
    const context = useContext(FirebaseContext);
    if (!context) {
        throw new Error('useFirebase must be used within FirebaseProvider');
    }
    return context;
};
