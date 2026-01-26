from fluxion import *

class KannadaVoiceExample(VoiceOverScene):
    """
    Kannada voiceover example demonstrating Karnataka language support.
    
    Available Kannada Voices:
    - kn-IN-GaganNeural (Male, clear and professional)
    - kn-IN-SapnaNeural (Female, warm and friendly)
    """
    def construct(self):
        self.camera.background_color = "#2c1810"
        
        # Title in Kannada and English
        title_kannada = Text("ಸ್ವಾಗತ", font_size=72, color="#FFD700")  # Gold color
        title_english = Text("Welcome", font_size=36, color=WHITE)
        title_english.next_to(title_kannada, DOWN)
        
        title_group = VGroup(title_kannada, title_english)
        
        # Male voice introduction
        self.play(Write(title_group))
        self.speak(
            "ನಮಸ್ಕಾರ! ನಾನು ಫ್ಲಕ್ಸಿಯನ್ ಎಂಜಿನ್ ಮತ್ತು ನಾನು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಬಲ್ಲೆ.",
            voice="kn-IN-GaganNeural"  # Male Kannada voice
        )
        
        # Create Karnataka-themed visuals
        self.play(title_group.animate.scale(0.5).to_edge(UP))
        
        # Circle representing unity
        circle = Circle(radius=1.5, color="#FF9933", fill_opacity=0.6)  # Saffron
        self.play(Create(circle))
        
        self.speak(
            "ಇದು ಒಂದು ವೃತ್ತ. ಈ ವೃತ್ತವು ಏಕತೆಯನ್ನು ಸಂಕೇತಿಸುತ್ತದೆ.",
            voice="kn-IN-GaganNeural"
        )
        
        # Transform to star
        star = Star(n=5, outer_radius=2, color="#138808", fill_opacity=0.6)  # Green
        self.play(Transform(circle, star), run_time=2)
        
        # Female voice
        self.speak(
            "ನಾನು ಮಹಿಳಾ ಧ್ವನಿಯಲ್ಲಿ ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ. ಈ ನಕ್ಷತ್ರ ಅತ್ಯಂತ ಸುಂದರವಾಗಿದೆ!",
            voice="kn-IN-SapnaNeural"  # Female Kannada voice
        )
        
        # Add informational text
        info = Text(
            "ಶೈಕ್ಷಣಿಕ ವೀಡಿಯೊಗಳಿಗಾಗಿ ಫ್ಲಕ್ಸಿಯನ್",
            font_size=32,
            color="#FFD700"
        ).to_edge(DOWN)
        
        self.play(Write(info))
        
        self.speak(
            "ಫ್ಲಕ್ಸಿಯನ್ ನೊಂದಿಗೆ, ನೀವು ಕನ್ನಡದಲ್ಲಿ ಶೈಕ್ಷಣಿಕ ವೀಡಿಯೊಗಳನ್ನು ರಚಿಸಬಹುದು.",
            voice="kn-IN-SapnaNeural"
        )
        
        # Number visualization instead of MathTex
        numbers = VGroup()
        for i in range(1, 6):
            num = Text(str(i), font_size=48, color=WHITE)
            numbers.add(num)
        numbers.arrange(RIGHT, buff=0.5)
        
        self.play(
            FadeOut(circle),
            FadeOut(info)
        )
        self.play(LaggedStart(*[FadeIn(n, shift=UP*0.5) for n in numbers], lag_ratio=0.2))
        
        self.speak(
            "ಗಣಿತದಲ್ಲಿ, ಸಂಖ್ಯೆಗಳು ಅತ್ಯಂತ ಮೂಲಭೂತವಾಗಿವೆ. ಇಲ್ಲಿ ಒಂದರಿಂದ ಐದು ವರೆಗಿನ ಸಂಖ್ಯೆಗಳಿವೆ.",
            voice="kn-IN-GaganNeural"
        )
        
        # Conclusion
        self.play(FadeOut(numbers))
        finale = Text("ಧನ್ಯವಾದಗಳು!", font_size=64, color="#FFD700")
        self.play(Write(finale))
        
        self.speak(
            "ಧನ್ಯವಾದಗಳು! ಫ್ಲಕ್ಸಿಯನ್ ಎಂಜಿನ್ ಬಳಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು.",
            voice="kn-IN-SapnaNeural"
        )
        
        self.wait(1)
        self.play(FadeOut(title_group), FadeOut(finale))

if __name__ == "__main__":
    # To render this example:
    # fluxion -p -ql kannada_voice_example.py KannadaVoiceExample
    pass
