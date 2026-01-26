from fluxion import *

class MarathiVoiceExample(VoiceOverScene):
    """
    Marathi voiceover example demonstrating Maharashtra language support.
    
    Available Marathi Voices:
    - mr-IN-ManoharNeural (Male, clear and professional)
    - mr-IN-AarohiNeural (Female, warm and friendly)
    """
    def construct(self):
        self.camera.background_color = "#1a0f0a"
        
        # Title in Marathi and English
        title_marathi = Text("स्वागत आहे", font_size=72, color="#FF9933")  # Saffron
        title_english = Text("Welcome", font_size=36, color=WHITE)
        title_english.next_to(title_marathi, DOWN)
        
        title_group = VGroup(title_marathi, title_english)
        
        # Male voice introduction
        self.play(Write(title_group))
        self.speak(
            "नमस्कार! मी फ्लक्सियन इंजिन आहे आणि मी मराठीत बोलू शकतो.",
            voice="mr-IN-ManoharNeural"  # Male Marathi voice
        )
        
        # Create Maharashtra-themed visuals
        self.play(title_group.animate.scale(0.5).to_edge(UP))
        
        # Triangle representing strength
        triangle = Polygon(
            ORIGIN, RIGHT*2.5, UP*2,
            color="#138808",  # Green
            fill_opacity=0.6
        )
        self.play(Create(triangle))
        
        self.speak(
            "हा एक त्रिकोण आहे. हा आकार शक्ती आणि स्थिरता दर्शवितो.",
            voice="mr-IN-ManoharNeural"
        )
        
        # Transform to rectangle
        rectangle = Rectangle(width=4, height=2.5, color="#000080", fill_opacity=0.6)  # Navy blue
        self.play(Transform(triangle, rectangle), run_time=2)
        
        # Female voice
        self.speak(
            "आता मी महिला आवाजात बोलत आहे. हा आयत खूप सुंदर आहे!",
            voice="mr-IN-AarohiNeural"  # Female Marathi voice
        )
        
        # Add informational text
        info = Text(
            "शैक्षणिक व्हिडिओंसाठी फ्लक्सियन",
            font_size=32,
            color="#FFD700"
        ).to_edge(DOWN)
        
        self.play(Write(info))
        
        self.speak(
            "फ्लक्सियनसह, तुम्ही मराठीत शैक्षणिक व्हिडिओ तयार करू शकता.",
            voice="mr-IN-AarohiNeural"
        )
        
        # Science demonstration
        self.play(FadeOut(triangle), FadeOut(info))
        
        # Create a simple pendulum visualization
        dot = Dot(color=RED, radius=0.2)
        line = Line(UP*2, dot.get_center(), color=WHITE)
        pendulum = VGroup(line, dot)
        
        self.play(Create(pendulum))
        
        self.speak(
            "विज्ञानात, दोलक हे एक महत्त्वाचे साधन आहे. ते वेळ मोजण्यासाठी वापरले जाते.",
            voice="mr-IN-ManoharNeural"
        )
        
        # Animate pendulum swing
        self.play(
            Rotate(pendulum, angle=PI/6, about_point=UP*2),
            rate_func=there_and_back,
            run_time=2
        )
        
        # Education message
        self.play(FadeOut(pendulum))
        
        education_text = Text(
            "शिक्षण हे सर्वोत्तम शस्त्र आहे",
            font_size=40,
            color="#FF9933"
        )
        self.play(Write(education_text))
        
        self.speak(
            "ज्ञान हे सर्वात मोठे बल आहे. फ्लक्सियनच्या माध्यमातून आपण ज्ञान सामायिक करू शकतो.",
            voice="mr-IN-AarohiNeural",
            rate="-5%"  # Slightly slower for emphasis
        )
        
        # Conclusion
        self.play(FadeOut(education_text))
        finale = Text("धन्यवाद!", font_size=72, color="#FFD700")
        self.play(Write(finale))
        
        self.speak(
            "धन्यवाद! फ्लक्सियन इंजिन वापरल्याबद्दल धन्यवाद.",
            voice="mr-IN-ManoharNeural"
        )
        
        self.wait(1)
        self.play(FadeOut(title_group), FadeOut(finale))

if __name__ == "__main__":
    # To render this example:
    # fluxion -p -ql marathi_voice_example.py MarathiVoiceExample
    pass
