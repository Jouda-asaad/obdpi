import { useState, useEffect } from 'react';

interface DisplayState {
    isPortrait: boolean;
    width: number;
    height: number;
    isMobile: boolean;
    isTablet: boolean;
}

/**
 * Hook for responsive display state, replacing Angular's DisplayService
 */
export function useDisplay(): DisplayState {
    const [state, setState] = useState<DisplayState>(() => ({
        isPortrait: window.innerHeight > window.innerWidth,
        width: window.innerWidth,
        height: window.innerHeight,
        isMobile: window.innerWidth < 600,
        isTablet: window.innerWidth >= 600 && window.innerWidth < 1024,
    }));

    useEffect(() => {
        const handleResize = () => {
            setState({
                isPortrait: window.innerHeight > window.innerWidth,
                width: window.innerWidth,
                height: window.innerHeight,
                isMobile: window.innerWidth < 600,
                isTablet: window.innerWidth >= 600 && window.innerWidth < 1024,
            });
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleResize);
        };
    }, []);

    return state;
}
