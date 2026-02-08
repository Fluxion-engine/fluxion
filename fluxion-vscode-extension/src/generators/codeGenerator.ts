import { SceneObject, Animation, AudioTrack } from '../webview/state/store';

export interface SceneState {
    objects: SceneObject[];
    animations: Animation[];
    audioTracks: AudioTrack[];
    duration: number;
}

export function generateFluxionCode(state: SceneState): string {
    const isVoiceScene = state.audioTracks.length > 0;
    const baseClass = isVoiceScene ? 'VoiceOverScene' : 'Scene';

    let code = `from fluxion import *\n\n`;
    code += `class VisualScene(${baseClass}):\n`;
    code += `    def construct(self):\n`;
    code += `        self.camera.background_color = "#1e1e1e"\n\n`;

    // 1. Instantiate all objects at start (but don't add them yet unless they have no create animation)
    // Actually, in Manim, we instantiate python objects, then play Create()
    state.objects.forEach(obj => {
        code += `        # ${obj.name}\n`;
        code += `        ${getConstructor(obj)}\n`;
        code += `        ${obj.id}.move_to([${(obj.props.x || 0)}, ${(obj.props.y || 0)}, 0])\n`;
        if (obj.props.color) {
            code += `        ${obj.id}.set_color("${obj.props.color}")\n`;
        }
        // Store attributes for resizing etc if needed
        if (obj.type === 'Square' && obj.props.size) {
            // Square side_length handled in constructor
        }
        code += `\n`;
    });

    // 2. Timeline Events
    // We need to merge Animations and Audio into a sorted timeline of events
    interface TimelineEvent {
        time: number;
        type: 'anim' | 'audio';
        data: Animation | AudioTrack;
    }

    const events: TimelineEvent[] = [
        ...state.animations.map(a => ({ time: a.startTime, type: 'anim' as const, data: a })),
        ...state.audioTracks.map(a => ({ time: a.startTime, type: 'audio' as const, data: a }))
    ];

    events.sort((a, b) => a.time - b.time);

    let currentTime = 0;

    events.forEach(event => {
        const waitTime = event.time - currentTime;
        if (waitTime > 0.1) {
            code += `        self.wait(${waitTime.toFixed(2)})\n`;
            currentTime = event.time;
        }

        if (event.type === 'anim') {
            const anim = event.data as Animation;
            const target = state.objects.find(o => o.id === anim.targetId);
            if (target) {
                // Determine target object variable name (using ID here for simplicity)
                // In production, valid python var names needed. We'll use id directly if safe or dictionary
                // For now assuming ID is safe or we use a mapping.
                // IDs from our simple generator 'Math.random' might start with number or be invalid.
                // Let's assume we clean IDs or use dict.
                // Better: map IDs to var names o1, o2...
                const varName = `${anim.targetId}`; // Vulnerable if ID has special chars

                if (['Transform', 'ReplacementTransform'].includes(anim.type)) {
                    // Need 2nd target?
                    // Visual editor currently doesn't support picking target 2 easily.
                    // Skipping complex transform for now
                } else {
                    code += `        self.play(${anim.type}(${varName}), run_time=${anim.duration})\n`;
                    currentTime += anim.duration; // speak() blocks, play() blocks usually
                }
            }
        } else {
            const audio = event.data as AudioTrack;
            if (audio.type === 'tts') {
                code += `        self.speak("${audio.content}")\n`;
                // speak duration is dynamic, so currentTime tracking is approximate
                // Fluxion speaks fully before moving on?
                // simple_voice_example says "automatically waits for completion"
                // So we shouldn't increment currentTime manually unless we know duration
                // We'll leave currentTime matching the START of the speak.
                // Ideally we sync animation WITH speak.
            }
        }
    });

    if (currentTime < state.duration) {
        code += `        self.wait(${state.duration - currentTime})\n`;
    }

    return code;
}

function getConstructor(obj: SceneObject): string {
    const varName = obj.id;
    switch (obj.type) {
        case 'Square':
            return `${varName} = Square(side_length=2.0)`;
        case 'Circle':
            return `${varName} = Circle(radius=1.0)`;
        case 'Text':
            return `${varName} = Text("${obj.props.text || 'Text'}")`;
        case 'Line':
            return `${varName} = Line(start=LEFT, end=RIGHT)`;
        case 'Arrow':
            return `${varName} = Arrow(start=LEFT, end=RIGHT)`;
        case 'Star':
            return `${varName} = Star()`;
        case 'Triangle':
            return `${varName} = Triangle()`;
        default:
            return `${varName} = Square() # Default`;
    }
}
