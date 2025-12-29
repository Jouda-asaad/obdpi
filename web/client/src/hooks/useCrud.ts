import { useState, useEffect, useCallback } from 'react';
import { useAppSocket } from '../contexts/SocketContext';

/**
 * Generic CRUD hook for socket-based database operations
 * Replaces Angular's CrudService pattern
 */
export function useCrud<T extends { id?: number }>(entity: string) {
    const { socket } = useAppSocket();
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    // Listen for response events
    useEffect(() => {
        if (!socket) return;

        const handleResponse = (response: T[]) => {
            setData(response);
            setLoading(false);
        };

        const handleError = (err: { message: string }) => {
            setError(new Error(err.message));
            setLoading(false);
        };

        socket.on(`${entity}:response`, handleResponse);
        socket.on(`${entity}:error`, handleError);

        // Initial read
        socket.emit(`${entity}:read`);

        return () => {
            socket.off(`${entity}:response`, handleResponse);
            socket.off(`${entity}:error`, handleError);
        };
    }, [socket, entity]);

    const create = useCallback((item: Omit<T, 'id'>) => {
        if (!socket) return;
        socket.emit(`${entity}:create`, item);
    }, [socket, entity]);

    const update = useCallback((item: T) => {
        if (!socket) return;
        socket.emit(`${entity}:update`, item);
    }, [socket, entity]);

    const remove = useCallback((id: number) => {
        if (!socket) return;
        socket.emit(`${entity}:delete`, { id });
    }, [socket, entity]);

    const refresh = useCallback(() => {
        if (!socket) return;
        setLoading(true);
        socket.emit(`${entity}:read`);
    }, [socket, entity]);

    return {
        data,
        loading,
        error,
        create,
        update,
        remove,
        refresh,
    };
}
