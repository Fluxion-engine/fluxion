import React, { createContext, useContext, useReducer } from 'react';

// --- Types ---

export type ShapeType =
    | 'Square' | 'Circle' | 'Rectangle' | 'Triangle' | 'Line' | 'Arrow'
    | 'Star' | 'Polygon' | 'Text' | 'MathTex' | 'NumberPlane' | 'Axes';

export type AnimationType =
    | 'Create' | 'FadeIn' | 'FadeOut' | 'Write' | 'DrawBorderThenFill'
    | 'Indicate' | 'Flash' | 'Wiggle' | 'Transform' | 'ReplacementTransform';

export interface SceneObject {
    id: string;
    type: ShapeType;
    name: string;
    props: Record<string, any>; // color, size, position, text_content, etc.
    startTime: number; // When it appears (if not animated)
    layer: number;
}

export interface Animation {
    id: string;
    type: AnimationType;
    targetId: string;
    startTime: number;
    duration: number;
    props: Record<string, any>; // e.g. target_position for Transform
}

export interface AudioTrack {
    id: string;
    type: 'tts' | 'file';
    content: string; // text for TTS, path for file
    voiceModel?: string; // for TTS
    startTime: number;
    duration: number; // estimated or actual
}

export interface AppState {
    objects: SceneObject[];
    animations: Animation[];
    audioTracks: AudioTrack[];
    selection: { type: 'object' | 'animation' | 'audio', id: string } | null;
    currentTime: number;
    duration: number; // Total scene duration
    isPlaying: boolean;
}

// --- Actions ---

export type Action =
    | { type: 'ADD_OBJECT'; payload: SceneObject }
    | { type: 'UPDATE_OBJECT'; payload: { id: string; props: Partial<SceneObject> } }
    | { type: 'REMOVE_OBJECT'; payload: string }
    | { type: 'ADD_ANIMATION'; payload: Animation }
    | { type: 'UPDATE_ANIMATION'; payload: { id: string; props: Partial<Animation> } }
    | { type: 'REMOVE_ANIMATION'; payload: string }
    | { type: 'ADD_AUDIO'; payload: AudioTrack }
    | { type: 'UPDATE_AUDIO'; payload: { id: string; props: Partial<AudioTrack> } }
    | { type: 'REMOVE_AUDIO'; payload: string }
    | { type: 'SELECT_ITEM'; payload: { type: 'object' | 'animation' | 'audio', id: string } | null }
    | { type: 'SET_TIME'; payload: number }
    | { type: 'SET_PLAYING'; payload: boolean }
    | { type: 'LOAD_STATE'; payload: AppState };

// --- Reducer ---

const initialState: AppState = {
    objects: [],
    animations: [],
    audioTracks: [],
    selection: null,
    currentTime: 0,
    duration: 10,
    isPlaying: false,
};

function reducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        case 'ADD_OBJECT':
            return { ...state, objects: [...state.objects, action.payload] };
        case 'UPDATE_OBJECT':
            return {
                ...state,
                objects: state.objects.map(obj =>
                    obj.id === action.payload.id ? { ...obj, ...action.payload.props } : obj
                )
            };
        case 'REMOVE_OBJECT':
            return {
                ...state,
                objects: state.objects.filter(obj => obj.id !== action.payload),
                animations: state.animations.filter(anim => anim.targetId !== action.payload),
                selection: state.selection?.id === action.payload ? null : state.selection
            };
        case 'ADD_ANIMATION':
            return { ...state, animations: [...state.animations, action.payload] };
        case 'UPDATE_ANIMATION':
            return {
                ...state,
                animations: state.animations.map(anim =>
                    anim.id === action.payload.id ? { ...anim, ...action.payload.props } : anim
                )
            };
        case 'REMOVE_ANIMATION':
            return {
                ...state,
                animations: state.animations.filter(anim => anim.id !== action.payload),
                selection: state.selection?.id === action.payload ? null : state.selection
            };
        case 'ADD_AUDIO':
            return { ...state, audioTracks: [...state.audioTracks, action.payload] };
        case 'UPDATE_AUDIO':
            return {
                ...state,
                audioTracks: state.audioTracks.map(track =>
                    track.id === action.payload.id ? { ...track, ...action.payload.props } : track
                )
            };
        case 'REMOVE_AUDIO':
            return {
                ...state,
                audioTracks: state.audioTracks.filter(track => track.id !== action.payload),
                selection: state.selection?.id === action.payload ? null : state.selection
            };
        case 'SELECT_ITEM':
            return { ...state, selection: action.payload };
        case 'SET_TIME':
            return { ...state, currentTime: action.payload };
        case 'SET_PLAYING':
            return { ...state, isPlaying: action.payload };
        case 'LOAD_STATE':
            return action.payload;
        default:
            return state;
    }
}

// --- Context ---

const StoreContext = createContext<{
    state: AppState;
    dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => null });

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, initialState);
    return (
        <StoreContext.Provider value={{ state, dispatch }}>
            {children}
        </StoreContext.Provider>
    );
};

export const useStore = () => useContext(StoreContext);
