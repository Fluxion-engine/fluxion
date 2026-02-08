import React from 'react';
import { useStore, SceneObject, Animation, AudioTrack } from '../state/store';

const PIXELS_PER_SECOND = 50;

export const Timeline: React.FC = () => {
    const { state, dispatch } = useStore();

    const handleSeek = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetX = e.clientX - rect.left; // Adjust for scroll if needed
        const time = offsetX / PIXELS_PER_SECOND;
        dispatch({ type: 'SET_TIME', payload: time });
    };

    return (
        <div className="timeline-container">
            <div
                className="timeline-header"
                style={{ width: state.duration * PIXELS_PER_SECOND, height: 20, position: 'relative', borderBottom: '1px solid #555' }}
                onClick={handleSeek}
            >
                {/* Time Markers could go here */}
                <div
                    style={{
                        position: 'absolute',
                        left: state.currentTime * PIXELS_PER_SECOND,
                        top: 0,
                        bottom: 0,
                        width: 2,
                        height: '1000px', // Hack to span downwards
                        backgroundColor: 'red',
                        zIndex: 10
                    }}
                />
            </div>

            <div className="tracks">
                {state.objects.map(obj => (
                    <div key={obj.id} className="track" style={{ marginBottom: 5 }}>
                        <div className="track-label" style={{ width: 100, display: 'inline-block', fontSize: 10 }}>{obj.name}</div>
                        <div className="track-lane" style={{ display: 'inline-block', position: 'relative', width: state.duration * PIXELS_PER_SECOND }}>
                            <div
                                style={{
                                    position: 'absolute',
                                    left: obj.startTime * PIXELS_PER_SECOND,
                                    width: (obj.props.duration || 5) * PIXELS_PER_SECOND, // Default life 5s
                                    height: 20,
                                    backgroundColor: '#3a3a3a',
                                    border: state.selection?.id === obj.id ? '1px solid #007fd4' : '1px solid #555',
                                    borderRadius: 4
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    dispatch({ type: 'SELECT_ITEM', payload: { type: 'object', id: obj.id } });
                                }}
                            />
                            {/* Overlay Animations */}
                            {state.animations.filter(a => a.targetId === obj.id).map(anim => (
                                <div
                                    key={anim.id}
                                    style={{
                                        position: 'absolute',
                                        left: anim.startTime * PIXELS_PER_SECOND,
                                        width: anim.duration * PIXELS_PER_SECOND,
                                        height: 16,
                                        top: 2,
                                        backgroundColor: 'rgba(100, 200, 100, 0.5)',
                                        fontSize: 10,
                                        overflow: 'hidden',
                                        whiteSpace: 'nowrap'
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        dispatch({ type: 'SELECT_ITEM', payload: { type: 'animation', id: anim.id } });
                                    }}
                                >
                                    {anim.type}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="audio-tracks" style={{ marginTop: 20, borderTop: '1px solid #555' }}>
                {state.audioTracks.map(track => (
                    <div key={track.id} className="track" style={{ marginTop: 5 }}>
                        <div className="track-label" style={{ width: 100, display: 'inline-block', fontSize: 10 }}>Audio</div>
                        <div className="track-lane" style={{ display: 'inline-block', position: 'relative' }}>
                            <div
                                style={{
                                    position: 'absolute',
                                    left: track.startTime * PIXELS_PER_SECOND,
                                    width: track.duration * PIXELS_PER_SECOND,
                                    height: 20,
                                    backgroundColor: '#a255fc',
                                    color: 'white',
                                    fontSize: 10,
                                    overflow: 'hidden'
                                }}
                            >
                                🔊 {track.content.substring(0, 20)}...
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
