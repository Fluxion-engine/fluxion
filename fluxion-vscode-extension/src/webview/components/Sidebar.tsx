import React, { useState } from 'react';
import { useStore, ShapeType, AnimationType } from '../state/store';
// import { v4 as uuidv4 } from 'uuid'; -- Not using this anymore

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

export const Sidebar: React.FC = () => {
    const { state, dispatch } = useStore();
    const [activeTab, setActiveTab] = useState<'shapes' | 'animations' | 'audio'>('shapes');
    const [ttsText, setTtsText] = useState('');
    const [voiceModel, setVoiceModel] = useState('en_us_female');

    const addShape = (type: ShapeType) => {
        dispatch({
            type: 'ADD_OBJECT',
            payload: {
                id: generateId(),
                type,
                name: `${type} ${state.objects.length + 1}`,
                props: { x: 0, y: 0, color: '#FFFFFF', scale: 1 },
                startTime: 0,
                layer: state.objects.length
            }
        });
    };

    const addAnimation = (type: AnimationType) => {
        if (!state.selection || state.selection.type !== 'object') {
            alert('Please select an object first');
            return;
        }
        dispatch({
            type: 'ADD_ANIMATION',
            payload: {
                id: generateId(),
                type,
                targetId: state.selection.id,
                startTime: state.currentTime,
                duration: 1,
                props: {}
            }
        });
    };

    const addAudio = () => {
        if (!ttsText) return;
        dispatch({
            type: 'ADD_AUDIO',
            payload: {
                id: generateId(),
                type: 'tts',
                content: ttsText,
                voiceModel: voiceModel,
                startTime: state.currentTime,
                duration: 2 // estimate
            }
        });
        setTtsText('');
    };

    const shapes: ShapeType[] = ['Square', 'Circle', 'Triangle', 'Line', 'Arrow', 'Star', 'Text', 'MathTex', 'NumberPlane', 'Axes'];
    const animations: AnimationType[] = ['Create', 'FadeIn', 'FadeOut', 'Write', 'DrawBorderThenFill', 'Indicate', 'Transform', 'Wiggle'];

    return (
        <div className="sidebar">
            <div className="tabs">
                <button className={`tab ${activeTab === 'shapes' ? 'active' : ''}`} onClick={() => setActiveTab('shapes')}>Shapes</button>
                <button className={`tab ${activeTab === 'animations' ? 'active' : ''}`} onClick={() => setActiveTab('animations')}>Anim</button>
                <button className={`tab ${activeTab === 'audio' ? 'active' : ''}`} onClick={() => setActiveTab('audio')}>Audio</button>
            </div>

            <div className="tab-content">
                {activeTab === 'shapes' && (
                    <div className="shape-grid">
                        {shapes.map(shape => (
                            <div key={shape} className="shape-item" onClick={() => addShape(shape)}>
                                <div className="icon">⬜</div>
                                <span>{shape}</span>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'animations' && (
                    <div className="shape-grid">
                        {animations.map(anim => (
                            <div key={anim} className="shape-item" onClick={() => addAnimation(anim)}>
                                <div className="icon">✨</div>
                                <span>{anim}</span>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'audio' && (
                    <div className="audio-panel">
                        <div className="form-group">
                            <label>Text to Speech</label>
                            <textarea
                                rows={4}
                                value={ttsText}
                                onChange={(e) => setTtsText(e.target.value)}
                                placeholder="Enter text to speak..."
                            />
                        </div>
                        <div className="form-group">
                            <label>Voice Model</label>
                            <select value={voiceModel} onChange={(e) => setVoiceModel(e.target.value)}>
                                <option value="en_us_female">English US (Female)</option>
                                <option value="en_us_male">English US (Male)</option>
                                <option value="en_uk_female">English UK (Female)</option>
                                <option value="hi_in_female">Hindi (Female)</option>
                            </select>
                        </div>
                        <button style={{ width: '100%' }} onClick={addAudio}>Add Voiceover</button>
                    </div>
                )}
            </div>
        </div>
    );
};
