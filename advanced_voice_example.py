from fluxion import *

class AdvancedVoiceExample(VoiceOverScene):
    """
    Advanced voiceover example showing different voices, rates, and techniques.
    This demonstrates:
    1. Switching between different neural voices
    2. Adjusting speech rate
    3. Using multiple voices for dialogue
    4. Synchronizing complex animations with narration
    """
    def construct(self):
        self.camera.background_color = "#0a0e27"
        
        # Define voice personas
        NARRATOR = "en-US-ChristopherNeural"  # Male, calm narrator
        TEACHER = "en-US-AriaNeural"           # Female, enthusiastic teacher
        STUDENT = "en-GB-RyanNeural"           # British male, curious student
        
        # Scene 1: Introduction
        title = Text("Advanced Voiceover Demo", font_size=52, color=TEAL)
        self.play(FadeIn(title, scale=0.8))
        
        self.speak(
            "Welcome to an advanced demonstration of Fluxion's voiceover capabilities.",
            voice=NARRATOR
        )
        
        self.play(title.animate.scale(0.6).to_edge(UP))
        
        # Scene 2: Different Voices Dialogue
        teacher_label = Text("Teacher:", color=PINK, font_size=36).to_edge(LEFT).shift(UP*2)
        student_label = Text("Student:", color=BLUE, font_size=36).to_edge(LEFT)
        
        self.play(Write(teacher_label))
        self.speak(
            "Today we're going to learn about the Pythagorean theorem!",
            voice=TEACHER
        )
        
        self.play(Write(student_label))
        self.speak(
            "Oh brilliant! I've always wanted to understand that.",
            voice=STUDENT
        )
        
        # Scene 3: Fast Speech with Visuals
        self.play(FadeOut(teacher_label), FadeOut(student_label))
        
        triangle = Polygon(
            ORIGIN, RIGHT*2, UP*1.5,
            color=YELLOW,
            fill_opacity=0.5
        )
        
        self.speak(
            "The theorem states that in a right triangle, the square of the hypotenuse equals the sum of squares of the other two sides!",
            voice=TEACHER,
            rate="+15%"  # Faster, enthusiastic speech
        )
        
        self.play(DrawBorderThenFill(triangle))
        
        # Scene 4: Slow, Explanatory Speech
        formula = MathTex("a^2 + b^2 = c^2", font_size=72, color=WHITE)
        formula.next_to(triangle, DOWN, buff=0.8)
        
        self.speak(
            "Let's break this down slowly. A squared, plus B squared, equals C squared.",
            voice=NARRATOR,
            rate="-10%"  # Slower, more deliberate
        )
        
        self.play(Write(formula))
        
        # Scene 5: Conclusion
        self.speak(
            "And that's how you can use different voices and speaking rates in Fluxion!",
            voice=TEACHER
        )
        
        self.wait(1)
        self.play(
            FadeOut(title),
            FadeOut(triangle),
            FadeOut(formula)
        )

if __name__ == "__main__":
    # To render this, run:
    # fluxion -p -ql advanced_voice_example.py AdvancedVoiceExample
    pass
