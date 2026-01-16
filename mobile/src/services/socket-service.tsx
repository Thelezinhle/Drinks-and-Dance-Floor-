import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

interface SocketContextType {
    socket: Socket | null;
    connected: boolean;
    emit: (event: string, data: any) => void;
    on: (event: string, callback: (data: any) => void) => void;
    off: (event: string, callback?: (data: any) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const { user } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        if (!user) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setConnected(false);
            }
            return;
        }

        const connectSocket = async () => {
            try {
                const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:3000';

                const newSocket = io(BACKEND_URL, {
                    auth: {
                        userId: user?.id,
                    },
                    reconnection: true,
                    reconnectionDelay: 1000,
                    reconnectionDelayMax: 5000,
                    reconnectionAttempts: 5,
                });

                newSocket.on('connect', () => {
                    console.log('✅ Connected to backend');
                    // Authenticate with user ID from Supabase
                    if (user?.id) {
                        newSocket.emit('authenticate', user.id);
                    }
                    setConnected(true);
                });

                newSocket.on('authenticated', () => {
                    console.log('✅ Socket authenticated');
                });

                newSocket.on('disconnect', () => {
                    console.log('❌ Disconnected from backend');
                    setConnected(false);
                });

                newSocket.on('error', (error) => {
                    console.error('Socket error:', error);
                });

                setSocket(newSocket);
            } catch (error) {
                console.error('Failed to connect socket:', error);
            }
        };

        connectSocket();

        return () => {
            if (socket) {
                socket.disconnect();
            }
        };
    }, [user]);

    const emit = (event: string, data: any) => {
        if (socket && connected) {
            socket.emit(event, data);
        } else {
            console.warn('Socket not connected');
        }
    };

    const on = (event: string, callback: (data: any) => void) => {
        if (socket) {
            socket.on(event, callback);
        }
    };

    const off = (event: string, callback?: (data: any) => void) => {
        if (socket) {
            if (callback) {
                socket.off(event, callback);
            } else {
                socket.off(event);
            }
        }
    };

    return (
        <SocketContext.Provider value={{ socket, connected, emit, on, off }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within SocketProvider');
    }
    return context;
};
