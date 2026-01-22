from fluxion import *
import numpy as np

class PythagorasExplained(VoiceOverScene):
    def construct(self):
        self.camera.background_color = "#111111"
        voice = "en-US-ChristopherNeural"
        
        # 1. INTRO
        title = Text("Pythagorean Theorem", font_size=48, color=TEAL).to_edge(UP)
        self.play(Write(title))
        self.speak(
            "The Pythagorean theorem is a fundamental relation in Euclidean geometry.",
            voice=voice
        )
        
        # 2. TRIANGLE
        # 3-4-5 Triangle scaled down
        scale = 0.8
        pC = np.array([0.0, 0.0, 0.0])
        pB = np.array([4.0, 0.0, 0.0]) * scale
        pA = np.array([0.0, 3.0, 0.0]) * scale
        
        # Shift to center
        center_shift = (pA + pB + pC) / 3
        pA -= center_shift
        pB -= center_shift
        pC -= center_shift
        
        triangle = Polygon(pA, pB, pC, color=WHITE, stroke_width=4)
        triangle.set_fill(BLUE, opacity=0.3)
        
        # Right angle marker
        elbow = Elbow(width=0.4, angle=0)
        elbow.move_to(pC)
        # Need to align elbow correctly. pC is at bottom-left corner relative to sides?
        # A is up, B is right. So strictly standard orientation at corner C.
        # But we centered it, so rotation doesn't change.
        elbow.shift( (np.array([0.2, 0.2, 0]) if pC[0] < pB[0] else np.array([-0.2, 0.2, 0])) ) 
        # Actually easier to just draw a small square
        sq_mark = Square(side_length=0.4 * scale, stroke_width=2, color=YELLOW)
        sq_mark.move_to(pC + np.array([0.2, 0.2, 0])*scale)
        
        self.play(Create(triangle))
        self.play(Create(sq_mark))
        self.speak(
            "Consider a right-angled triangle. It has two legs, and a hypotenuse.", 
            voice=voice
        )
        
        # 3. LABELS
        # Side a (BC) length 4
        # Side b (AC) length 3
        # Side c (AB) length 5
        
        lbl_a = Text("a", font_size=36, color=RED).next_to((pC+pB)/2, DOWN)
        lbl_b = Text("b", font_size=36, color=GREEN).next_to((pC+pA)/2, LEFT)
        lbl_c = Text("c", font_size=36, color=YELLOW).next_to((pA+pB)/2, UP+RIGHT, buff=0.1)
        
        self.play(FadeIn(lbl_a), FadeIn(lbl_b), FadeIn(lbl_c))
        
        # 4. SQUARES
        self.speak(
            "The theorem states that the square on the hypotenuse is equal to the sum of the squares on the other two sides.",
            voice=voice
        )
        
        # Square A (on side a, bottom)
        sq_a = Square(side_length=4*scale, color=RED, fill_opacity=0.5)
        sq_a.next_to((pC+pB)/2, DOWN, buff=0)
        
        # Square B (on side b, left)
        sq_b = Square(side_length=3*scale, color=GREEN, fill_opacity=0.5)
        sq_b.next_to((pC+pA)/2, LEFT, buff=0)
        
        # Square C (on hypotenuse)
        # Length 5*scale. Needs rotation.
        # Angle of AB: vector is pB - pA = [4, -3, 0].
        # Angle = arctan(-3/4).
        angle = np.arctan2(pB[1]-pA[1], pB[0]-pA[0])
        
        sq_c = Square(side_length=5*scale, color=YELLOW, fill_opacity=0.5)
        # Move to midpoint
        sq_c.move_to((pA+pB)/2)
        # Shift outward by half side length perpendicular to AB
        # Normal vector to [4, -3] is [3, 4] (rotated 90 deg ccw) or [-3, -4]
        # We want "up/right" direction. From A to B is down-right. Normal is up-right.
        sq_c.rotate(angle)
        sq_c.shift(
            np.array([np.cos(angle + PI/2), np.sin(angle + PI/2), 0]) * (5*scale/2)
        )
        
        self.play(DrawBorderThenFill(sq_a), DrawBorderThenFill(sq_b))
        self.play(DrawBorderThenFill(sq_c))
        
        # 5. EQUATION
        # a^2 + b^2 = c^2
        eq_text = Text("a² + b² = c²", font_size=60)
        eq_text.to_edge(DOWN)
        
        # Color parts
        eq_text[0:2].set_color(RED)   # a²
        eq_text[3:5].set_color(GREEN) # b²
        eq_text[6:8].set_color(YELLOW)# c²
        
        self.play(Write(eq_text))
        self.speak(
            "In algebraic terms: A squared plus B squared equals C squared.",
            voice=voice
        )
        
        # 6. VISUAL CHECK
        # Highlight areas
        self.play(sq_a.animate.set_opacity(0.8), sq_b.animate.set_opacity(0.8))
        self.speak("If we add the area of the red square and the green square...", voice=voice)
        
        self.play(sq_a.animate.set_opacity(0.5), sq_b.animate.set_opacity(0.5))
        self.play(sq_c.animate.set_opacity(0.8))
        self.speak("...we get exactly the area of the yellow square.", voice=voice)
        
        # 7. OUTRO
        self.wait(1)
        self.speak("This simple equation connects algebra and geometry beautifully.", voice=voice)
        self.play(FadeOut(Group(*self.mobjects)))

