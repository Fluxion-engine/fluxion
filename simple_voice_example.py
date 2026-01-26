from fluxion import *

class SimpleVoiceExample(VoiceOverScene):
    """
    Simple example showing the basics of voiceover in Fluxion.
    This demonstrates:
    1. How to inherit from VoiceOverScene
    2. How to use the speak() method
    3. How speech automatically waits for completion
    """
    def construct(self):
        self.camera.background_color = "#1a1a1a"
        
        # Title
        title = Text("My First Voiceover", font_size=56, color=BLUE)
        self.play(Write(title))
        
        # Introduction
        self.speak("Hello! This is my first voiceover animation using Fluxion.")
        
        # Create a shape
        self.play(title.animate.to_edge(UP))
        circle = Circle(radius=1.5, color=YELLOW, fill_opacity=0.7)
        
        self.speak("Let me show you a beautiful yellow circle.")
        self.play(Create(circle))
        
        # Transform it
        self.speak("Now watch as we transform it into a square.")
        square = Square(side_length=3, color=GREEN, fill_opacity=0.7)
        self.play(Transform(circle, square), run_time=2)
        
        # Finish
        self.speak("And that's how easy it is to add voiceovers to your animations!")
        self.wait(1)
        self.play(FadeOut(title), FadeOut(circle))

if __name__ == "__main__":
    # To render this, run:
    # fluxion -p -ql simple_voice_example.py SimpleVoiceExample
    pass
