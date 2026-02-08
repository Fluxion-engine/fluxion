import React from 'react';
import { useStore } from '../state/store';

export const PropertiesPanel: React.FC = () => {
    const { state, dispatch } = useStore();
    const sel = state.selection;

    if (!sel) return <div className="properties-panel">No Selection</div>;

    const renderObjectProps = (id: string) => {
        const obj = state.objects.find(o => o.id === id);
        if (!obj) return null;

        const updateProp = (key: string, value: any) => {
            dispatch({
                type: 'UPDATE_OBJECT',
                payload: {
                    id,
                    props: {
                        props: { ...obj.props, [key]: value }
                    }
                }
            });
        };

        return (
            <div>
                <h3>{obj.type} Properties</h3>
                <div className="form-group">
                    <label>Name</label>
                    <input
                        value={obj.name}
                        onChange={(e) => dispatch({ type: 'UPDATE_OBJECT', payload: { id, props: { name: e.target.value } } })}
                    />
                </div>
                <div className="form-group">
                    <label>X Position</label>
                    <input
                        type="number" step="0.1"
                        value={obj.props.x || 0}
                        onChange={(e) => updateProp('x', parseFloat(e.target.value))}
                    />
                </div>
                <div className="form-group">
                    <label>Y Position</label>
                    <input
                        type="number" step="0.1"
                        value={obj.props.y || 0}
                        onChange={(e) => updateProp('y', parseFloat(e.target.value))}
                    />
                </div>
                <div className="form-group">
                    <label>Color</label>
                    <input
                        type="color"
                        value={obj.props.color || '#ffffff'}
                        onChange={(e) => updateProp('color', e.target.value)}
                    />
                </div>
                {obj.type === 'Text' && (
                    <div className="form-group">
                        <label>Content</label>
                        <input
                            value={obj.props.text || ''}
                            onChange={(e) => updateProp('text', e.target.value)}
                        />
                    </div>
                )}
                <div className="form-group">
                    <label>Start Time</label>
                    <input
                        type="number" step="0.1"
                        value={obj.startTime}
                        onChange={(e) => dispatch({ type: 'UPDATE_OBJECT', payload: { id, props: { startTime: parseFloat(e.target.value) } } })}
                    />
                </div>
                <button
                    style={{ backgroundColor: '#d9534f', marginTop: 10 }}
                    onClick={() => dispatch({ type: 'REMOVE_OBJECT', payload: id })}
                >
                    Delete Object
                </button>
            </div>
        );
    };

    const renderAnimProps = (id: string) => {
        const anim = state.animations.find(a => a.id === id);
        if (!anim) return null;
        return (
            <div>
                <h3>Animation: {anim.type}</h3>
                <div className="form-group">
                    <label>Start Time</label>
                    <input
                        type="number" step="0.1"
                        value={anim.startTime}
                        onChange={(e) => dispatch({ type: 'UPDATE_ANIMATION', payload: { id, props: { startTime: parseFloat(e.target.value) } } })}
                    />
                </div>
                <div className="form-group">
                    <label>Duration</label>
                    <input
                        type="number" step="0.1"
                        value={anim.duration}
                        onChange={(e) => dispatch({ type: 'UPDATE_ANIMATION', payload: { id, props: { duration: parseFloat(e.target.value) } } })}
                    />
                </div>
                <button
                    style={{ backgroundColor: '#d9534f', marginTop: 10 }}
                    onClick={() => dispatch({ type: 'REMOVE_ANIMATION', payload: id })}
                >
                    Delete Animation
                </button>
            </div>
        );
    };

    return (
        <div className="properties-panel">
            {sel.type === 'object' && renderObjectProps(sel.id)}
            {sel.type === 'animation' && renderAnimProps(sel.id)}
        </div>
    );
};
