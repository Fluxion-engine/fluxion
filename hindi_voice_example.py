from fluxion import *

class HindiVoiceExample(VoiceOverScene):
    """
    Hindi voiceover example demonstrating Indian language support.
    
    Available Hindi Voices:
    - hi-IN-MadhurNeural (Male, clear and professional)
    - hi-IN-SwaraNeural (Female, warm and friendly)
    """
    def construct(self):
        self.camera.background_color = "#1a1a2e"
        
        # Title in both Hindi and English
        title_hindi = Text("स्वागत है", font_size=72, color=ORANGE)
        title_english = Text("Welcome", font_size=36, color=WHITE)
        title_english.next_to(title_hindi, DOWN)
        
        title_group = VGroup(title_hindi, title_english)
        
        # Male voice introduction
        self.play(Write(title_group))
        self.speak(
            "नमस्कार! मैं फ्लक्सियन इंजन हूं और मैं हिंदी में बोल सकता हूं।",
            voice="hi-IN-MadhurNeural"  # Male Hindi voice
        )
        
        # Create some visuals
        self.play(title_group.animate.scale(0.5).to_edge(UP))
        
        circle = Circle(radius=1.5, color=BLUE, fill_opacity=0.6)
        self.play(Create(circle))
        
        self.speak(
            "यह एक नीला गोला है। देखिए यह कैसे बदलता है।",
            voice="hi-IN-MadhurNeural"
        )
        
        # Transform to square
        square = Square(side_length=3, color=GREEN, fill_opacity=0.6)
        self.play(Transform(circle, square), run_time=2)
        
        # Female voice
        self.speak(
            "अब मैं महिला आवाज़ में बोल रही हूं। यह वर्ग बहुत सुंदर है!",
            voice="hi-IN-SwaraNeural"  # Female Hindi voice
        )
        
        # Add some text
        info = Text(
            "फ्लक्सियन - शैक्षिक एनिमेशन के लिए",
            font_size=32,
            color=YELLOW
        ).to_edge(DOWN)
        
        self.play(Write(info))
        
        self.speak(
            "फ्लक्सियन के साथ, आप हिंदी में शैक्षिक वीडियो बना सकते हैं।",
            voice="hi-IN-SwaraNeural"
        )
        
        # Conclusion
        self.speak(
            "धन्यवाद! फ्लक्सियन इंजन का उपयोग करने के लिए धन्यवाद।",
            voice="hi-IN-MadhurNeural"
        )
        
        self.wait(1)
        self.play(
            FadeOut(title_group),
            FadeOut(circle),
            FadeOut(info)
        )

if __name__ == "__main__":
    # To render this example:
    # fluxion -p -ql hindi_voice_example.py HindiVoiceExample
    pass
