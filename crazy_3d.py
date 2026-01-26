from fluxion import *
import numpy as np

class Crazy3D(VoiceOverScene, ThreeDScene):
    def construct(self):
        self.camera.background_color = "#000000"
        voice = "en-US-ChristopherNeural"
        
        # 1. SETUP CAMERA
        self.set_camera_orientation(phi=60 * DEGREES, theta=30 * DEGREES)
        self.begin_ambient_camera_rotation(rate=0.4)
        
        title = Text("Fluxion Dimension", font_size=50, color=BLUE)
        self.add_fixed_in_frame_mobjects(title)
        self.play(Write(title))
        self.speak("Welcome to the third dimension. Where math gets wild.", voice=voice)
        self.play(FadeOut(title))
        
        # 2. PARAMETRIC CHAOS
        # Start: Sphere
        surface = Surface(
            lambda u, v: np.array([
                1.5 * np.cos(u) * np.cos(v),
                1.5 * np.cos(u) * np.sin(v),
                1.5 * np.sin(u)
            ]),
            v_range=[0, TAU],
            u_range=[-PI/2, PI/2],
            resolution=(24, 24),
            checkerboard_colors=[BLUE_D, BLUE_E],
            fill_opacity=0.5,
            stroke_color=WHITE,
            stroke_width=0.5
        )
        
        self.play(Create(surface))
        self.speak("Here is a standard sphere.", voice=voice)
        
        # Transform: Torus
        torus = Surface(
            lambda u, v: np.array([
                (2 + np.cos(v)) * np.cos(u),
                (2 + np.cos(v)) * np.sin(u),
                np.sin(v)
            ]),
            v_range=[0, TAU],
            u_range=[0, TAU],
            resolution=(24, 24),
            checkerboard_colors=[RED_D, RED_E],
            fill_opacity=0.5,
            stroke_color=YELLOW,
            stroke_width=0.5
        )
        
        self.play(Transform(surface, torus), run_time=3)
        self.speak("Watch it topologically morph into a torus.", voice=voice)
        
        # 3. CRAZY WAVES
        # Complex wavy surface
        def complex_func(u, v):
            x = u
            y = v
            z = np.sin(x*y) + np.cos(x+y)
            return np.array([x, y, z])
            
        waves = Surface(
            complex_func,
            u_range=[-3, 3],
            v_range=[-3, 3],
            resolution=(32, 32),
            checkerboard_colors=[PURPLE_D, TEAL_D],
            fill_opacity=0.8,
            stroke_color=TEAL,
            stroke_width=0.2
        )
        
        self.play(Transform(surface, waves), run_time=4)
        self.speak("And now, pure mathematical chaos.", voice=voice)
        
        # 4. CAMERA FLYBY
        self.speak("Hold on tight.", voice=voice)
        self.move_camera(phi=80*DEGREES, zoom=1.5, run_time=2)
        self.move_camera(theta=-45*DEGREES, zoom=0.8, run_time=3)
        
        # 5. ABSTRACT ENDING
        # Create a field of 3D vectors
        # Just random lines exploding
        explosion = VGroup()
        for i in range(50):
            start = np.random.uniform(-1, 1, 3)
            end = start * 5
            line = Line3D(start, end, color=random_color())
            explosion.add(line)
        
        self.play(ReplacementTransform(surface, explosion))
        self.speak("Fluxion renders it all.", voice=voice)
        
        self.play(Rotate(explosion, angle=PI, axis=UP, run_time=3))
        self.stop_ambient_camera_rotation()
        self.play(FadeOut(explosion))

