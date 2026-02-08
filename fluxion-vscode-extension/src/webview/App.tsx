import React, { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './state/store';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { Timeline } from './components/Timeline';
import { PropertiesPanel } from './components/PropertiesPanel';
import './App.css';

// VS Code API wrapper
const vscode = acquireVsCodeApi();

const VisualEditor: React.FC = () => {
    const { state, dispatch } = useStore();

    // Listen for messages from extension host
    useEffect(() => {
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.type) {
                case 'updateStatus':
                    console.log('Status:', message.status);
                    break;
                // Add more handlers here
            }
        });
    }, []);

    const handleRun = () => {
        // Serialize state and send to extension to generate Python code
        vscode.postMessage({
            command: 'generateAndRun',
            data: state
        });
    };

    return (
        <div className="app-container">
            <header className="toolbar">
                <div className="title">Fluxion Visual Editor</div>
                <div className="actions">
                    <button className="btn-primary" onClick={handleRun}>Run Simulation</button>
                    <button className="btn-secondary" onClick={() => console.log('Export')}>Export</button>
                </div>
            </header>

            <div className="main-layout">
                <Sidebar />
                <div className="center-panel">
                    <Canvas />
                    <Timeline />
                </div>
                <PropertiesPanel />
            </div>
        </div>
    );
};

export const App: React.FC = () => {
    return (
        <StoreProvider>
            <VisualEditor />
        </StoreProvider>
    );
};

// Declare VS Code API global
declare function acquireVsCodeApi(): {
    postMessage(message: any): void;
    getState(): any;
    setState(state: any): void;
};
