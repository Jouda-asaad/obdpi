import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import type { OBDCommand, OBDResponse, ResponseSet, Protocol } from '../types';

const OBD_SOCKET_URL = `http://${window.location.hostname}:60000`;
const APP_SOCKET_URL = window.location.origin;

interface OBDContextValue {
    socket: Socket | null;
    isConnected: boolean;
    status: string;
    watchingData: ResponseSet;
    connect: (portstr?: string, baudrate?: number) => Promise<boolean>;
    disconnect: () => void;
    watch: (cmds: string[]) => void;
    unwatch: (cmds: string[]) => void;
    query: (cmd: string) => Promise<OBDResponse>;
    getSupported: () => Promise<OBDCommand[]>;
    getAllCommands: () => Promise<OBDCommand[][]>;
    getProtocolName: () => Promise<string>;
    getPortName: () => Promise<string>;
    getAvailablePorts: () => Promise<string[]>;
    getAllDTCs: () => Promise<{ [key: string]: string }>;
    clearDTCs: () => Promise<void>;
    allProtocols: () => Promise<Protocol[]>;
}

interface AppSocketContextValue {
    socket: Socket | null;
}

const OBDContext = createContext<OBDContextValue | null>(null);
const AppSocketContext = createContext<AppSocketContextValue | null>(null);

export function OBDProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [status, setStatus] = useState('Not Connected');
    const [watchingData, setWatchingData] = useState<ResponseSet>({});

    useEffect(() => {
        const newSocket = io(OBD_SOCKET_URL, {
            transports: ['websocket'],
            timeout: 30000,
        });

        newSocket.on('connect', () => {
            newSocket.emit('status');
            newSocket.emit('is_connected');
        });

        newSocket.on('disconnect', () => {
            setIsConnected(false);
            setStatus('Not Connected');
        });

        newSocket.on('status', (s: string) => setStatus(s));
        newSocket.on('is_connected', (c: boolean) => setIsConnected(c));

        newSocket.on('obd_closed', () => {
            newSocket.emit('status');
            newSocket.emit('is_connected');
        });

        newSocket.on('obd_connecting', () => {
            newSocket.emit('status');
            newSocket.emit('is_connected');
        });

        newSocket.on('watching', (response: OBDResponse) => {
            setWatchingData(prev => ({
                ...prev,
                [response.command.name]: response,
            }));
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    const connect = useCallback((portstr?: string, baudrate?: number): Promise<boolean> => {
        return new Promise((resolve) => {
            if (!socket) {
                resolve(false);
                return;
            }
            socket.emit('connect_obd', portstr, baudrate);
            socket.once('connect_obd', (result: boolean) => {
                // Request status update to refresh UI
                socket.emit('status');
                socket.emit('is_connected');
                resolve(result);
            });
        });
    }, [socket]);

    const disconnect = useCallback(() => {
        socket?.emit('close');
    }, [socket]);

    const watch = useCallback((cmds: string[]) => {
        socket?.emit('watch', cmds);
    }, [socket]);

    const unwatch = useCallback((cmds: string[]) => {
        socket?.emit('unwatch', cmds);
    }, [socket]);

    const query = useCallback((cmd: string): Promise<OBDResponse> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('query', cmd);
            socket.once('query', (response: OBDResponse) => resolve(response));
        });
    }, [socket]);

    const getSupported = useCallback((): Promise<OBDCommand[]> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('supported_commands');
            socket.once('supported_commands', (cmds: OBDCommand[]) => resolve(cmds));
        });
    }, [socket]);

    const getAllCommands = useCallback((): Promise<OBDCommand[][]> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('all_commands');
            socket.once('all_commands', (cmds: OBDCommand[][]) => resolve(cmds));
        });
    }, [socket]);

    const getProtocolName = useCallback((): Promise<string> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('protocol_name');
            socket.once('protocol_name', (name: string) => resolve(name));
        });
    }, [socket]);

    const getPortName = useCallback((): Promise<string> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('port_name');
            socket.once('port_name', (name: string) => resolve(name));
        });
    }, [socket]);

    const getAvailablePorts = useCallback((): Promise<string[]> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('available_ports');
            socket.once('available_ports', (ports: string[]) => resolve(ports));
        });
    }, [socket]);

    const getAllDTCs = useCallback((): Promise<{ [key: string]: string }> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('all_dtcs');
            socket.once('all_dtcs', (dtcs: { [key: string]: string }) => resolve(dtcs));
        });
    }, [socket]);

    const clearDTCs = useCallback((): Promise<void> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('clear_dtc', () => resolve());
        });
    }, [socket]);

    const allProtocols = useCallback((): Promise<Protocol[]> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit('all_protocols');
            socket.once('all_protocols', (protocols: Protocol[]) => resolve(protocols));
        });
    }, [socket]);

    const value: OBDContextValue = {
        socket,
        isConnected,
        status,
        watchingData,
        connect,
        disconnect,
        watch,
        unwatch,
        query,
        getSupported,
        getAllCommands,
        getProtocolName,
        getPortName,
        getAvailablePorts,
        getAllDTCs,
        clearDTCs,
        allProtocols,
    };

    return <OBDContext.Provider value={value}>{children}</OBDContext.Provider>;
}

export function AppSocketProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);

    useEffect(() => {
        const newSocket = io(APP_SOCKET_URL, {
            transports: ['websocket'],
        });

        setSocket(newSocket);

        return () => {
            newSocket.close();
        };
    }, []);

    return (
        <AppSocketContext.Provider value={{ socket }}>
            {children}
        </AppSocketContext.Provider>
    );
}

export function useOBD() {
    const context = useContext(OBDContext);
    if (!context) {
        throw new Error('useOBD must be used within an OBDProvider');
    }
    return context;
}

export function useAppSocket() {
    const context = useContext(AppSocketContext);
    if (!context) {
        throw new Error('useAppSocket must be used within an AppSocketProvider');
    }
    return context;
}
