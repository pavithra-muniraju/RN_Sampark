import { useNetworkSync } from '@/hooks/useNetworkSync';
import React from 'react';

export const NetworkSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    useNetworkSync();
    return <>{children}</>;
};
