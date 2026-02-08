import React, { useRef } from 'react';
import { useStore, SceneObject } from '../state/store';

// Map Fluxion coordinates (-7 to 7 approx) to Canvas pixels (800x450)
const SCENE_WIDTH = 14.2; // Standard Manim width
const SCENE_HEIGHT = 8.0;
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;
const SCALE_X = CANVAS_WIDTH / SCENE_WIDTH;
const SCALE_Y = CANVAS_HEIGHT / SCENE_HEIGHT;

function toPixelX(x: number) {
    return (x + SCENE_WIDTH / 2) * SCALE_X;
}

function toPixelY(y: number) {
    return ((-y) + SCENE_HEIGHT / 2) * SCALE_Y; // Y is inverted in screen coords
}

function toSceneX(px: number) {
    return (px / SCALE_X) - (SCENE_WIDTH / 2);
}

function toSceneY(py: number) {
    return -((py / SCALE_Y) - (SCENE_HEIGHT / 2));
}

export const Canvas: React.FC = () => {
    const { state, dispatch } = useStore();
    const stageRef = useRef<HTMLDivElement>(null);

    const handleSelect = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        dispatch({ type: 'SELECT_ITEM', payload: { type: 'object', id } });
    };

    const handleDrag = (e: React.MouseEvent, obj: SceneObject) => {
        // Simple drag implementation
        // In a real app, use a dnd library or proper event listeners for robust drag
        // For this prototype, we'll assume a click-to-move for simplicity or basic drag
        // Let's implement basic properties panel editing for position as primary, 
        // but adding drag handlers would comprise of mousedown, window mousemove, window mouseup.
        handleSelect(e, obj.id);
    };

    return (
        <div className="canvas-container" onClick={() => dispatch({ type: 'SELECT_ITEM', payload: null })}>
            <div className="canvas-stage" ref={stageRef}>
                {state.objects.map(obj => {
                    // Check if object is visible at current time
                    // Simple logic: if object exists, show it. Ideally we check startTime.
                    const isVisible = state.currentTime >= obj.startTime;
                    if (!isVisible) return null;

                    const style: React.CSSProperties = {
                        left: toPixelX(obj.props.x || 0),
                        top: toPixelY(obj.props.y || 0),
                        position: 'absolute',
                        transform: 'translate(-50%, -50%)', // Center anchor
                        border: state.selection?.id === obj.id ? '2px solid #007fd4' : '1px dashed #555',
                        cursor: 'grab',
                        color: obj.props.color || 'white',
                        fontSize: '20px',
                    };

                    // Basic rendering of shapes
                    let content: React.ReactNode = null;
                    if (obj.type === 'Square') {
                        style.width = (obj.props.size || 100) + 'px';
                        style.height = (obj.props.size || 100) + 'px';
                        style.backgroundColor = obj.props.color || 'white';
                    } else if (obj.type === 'Circle') {
                        style.width = (obj.props.size || 100) + 'px';
                        style.height = (obj.props.size || 100) + 'px';
                        style.borderRadius = '50%';
                        style.backgroundColor = obj.props.color || 'white';
                    } else if (obj.type === 'Text') {
                        content = obj.props.text || 'Text';
                        style.whiteSpace = 'nowrap';
                    } else {
                        // Default fallback
                        content = obj.type;
                        style.border = '1px solid white';
                        style.padding = '5px';
                    }

                    return (
                        <div
                            key={obj.id}
                            style={style}
                            onMouseDown={(e) => handleDrag(e, obj)}
                        >
                            {content}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
