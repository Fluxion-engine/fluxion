from fluxion import *
import numpy as np

class FluxionPossibilities(VoiceOverScene):
    def construct(self):
        self.camera.background_color = "#000000"
        voice = "en-US-AriaNeural"
        
        # 1. INTRO
        title = Text("Fluxion Engine", font_size=60, weight=BOLD)
        subtitle = Text("Code. Visualize. Narrate.", font_size=30, color=GRAY)
        subtitle.next_to(title, DOWN)
        
        self.play(Write(title))
        self.speak("Welcome to Fluxion. The unified engine for code-driven storytelling.", voice=voice)
        self.play(FadeIn(subtitle))
        self.wait(1)
        self.play(FadeOut(title), FadeOut(subtitle))
        
        # 2. 2D GEOMETRY
        square = Square(color=BLUE, fill_opacity=0.5)
        circle = Circle(color=RED, fill_opacity=0.5)
        triangle = Triangle(color=YELLOW, fill_opacity=0.5)
        
        group = VGroup(square, circle, triangle).arrange(RIGHT, buff=1)
        
        self.play(Create(group))
        self.speak("It starts with simple geometry. Precise, vector-based, and beautiful.", voice=voice)
        
        self.play(
            Rotate(square, PI/2),
            Rotate(triangle, -PI/2),
            circle.animate.scale(1.2)
        )
        self.play(FadeOut(group))
        
        # 3. 3D VISUALIZATION
        # Pseudo-3D effect in 2D scene or switch to 3D? 
        # VoiceOverScene inherits from Scene, so stick to 2D tricks or simple 3D
        self.speak("But it extends into the third dimension.", voice=voice)
        
        axes = ThreeDAxes(x_range=[-3, 3], y_range=[-3, 3], z_range=[-2, 2])
        # We can't easily rotate camera in standard Scene easily without ThreeDScene methods
        # But we can project 3D mobjects.
        
        surface_plane = NumberPlane()
        surface_plane.prepare_for_nonlinear_transform()
        surface_plane.apply_function(lambda p: np.array([
            p[0],
            p[1],
            0.5 * np.cos(p[0]**2 + p[1]**2)
        ]))
        surface_plane.rotate(60*DEGREES, axis=RIGHT)
        surface_plane.rotate(30*DEGREES, axis=UP)
        surface_plane.set_color(TEAL)
        
        self.play(Create(surface_plane))
        self.play(Rotate(surface_plane, angle=PI/2, axis=UP, run_time=3))
        self.play(FadeOut(surface_plane))
        
        # 4. DATA / HEATMAP
        self.speak("We can visualize complex scientific data...", voice=voice)
        
        # Mini heatmap grid
        grid = VGroup()
        for i in range(5):
            for j in range(8):
                g = Square(side_length=0.5)
                g.set_fill(color=random_color(), opacity=0.8)
                g.set_stroke(width=0)
                g.move_to(np.array([j-3.5, i-2, 0]) * 0.55)
                grid.add(g)
                
        self.play(FadeIn(grid))
        self.play(
            grid.animate.arrange_in_grid(rows=2, buff=0.1),
            run_time=1.5
        )
        self.speak("...and transform it dynamically.", voice=voice)
        self.play(FadeOut(grid))
        
        # 5. VOICE
        mic = Text("🎙️", font_size=100)
        self.play(GrowFromCenter(mic))
        self.speak(
            "And with purely neural voice synthesis, your code now speaks for itself.",
            voice=voice,
            rate="+10%"
        )
        self.play(FadeOut(mic))
        
        # 6. CONCLUSION
        final_text = Text("Endless Possibilities", font_size=72, gradient=(BLUE, PURPLE))
        self.play(Write(final_text))
        
        self.speak("Fluxion. What will you create?", voice=voice)
        self.wait(2)
        self.play(FadeOut(final_text))

