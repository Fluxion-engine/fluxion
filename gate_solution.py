from fluxion import *

class GateSolution(Scene):
    def construct(self):
        # --- SCENE 1: Introduction ---
        question_title = Text("GATE 2024 (Linear Algebra)", font_size=40, color=BLUE)
        question_title.to_edge(UP)
        
        # Display simplified question parameters
        # Replaced Tex with Text to avoid LaTeX requirement
        params = VGroup(
            Text("Given: A is an n x m matrix where m > n", font_size=28),
            Text("System: Ax = 0 (Homogeneous)", font_size=28),
            Text("Which statement is TRUE?", font_size=32, color=YELLOW)
        ).arrange(DOWN, buff=0.4).next_to(question_title, DOWN, buff=0.5)
        
        self.play(Write(question_title), FadeIn(params))
        self.wait(1)

        # --- SCENE 2: The Core Concept (Rank-Nullity) ---
        self.play(FadeOut(params))
        
        theorem_title = Text("Key Concept: Rank-Nullity Theorem", font_size=36, color=GREEN)
        theorem_title.next_to(question_title, DOWN)
        
        eq_rank_nullity = Text("Rank(A) + Nullity(A) = Number of Columns (m)", font_size=32)
        eq_rank_nullity.scale(1.2).shift(UP*0.5)
        
        self.play(Write(theorem_title))
        self.play(Write(eq_rank_nullity))
        self.wait(1)
        
        # Logic Flow
        step1 = Text("Since A has n rows: Rank(A) <= n", font_size=28)
        step2 = Text("Nullity(A) = m - Rank(A)", font_size=28)
        step3 = Text("=> Nullity(A) >= m - n", font_size=32, color=YELLOW)
        
        deriv_group = VGroup(step1, step2, step3).arrange(DOWN, buff=0.4).next_to(eq_rank_nullity, DOWN, buff=0.8)
        
        self.play(FadeIn(step1))
        self.wait(1)
        self.play(FadeIn(step2))
        self.play(TransformFromCopy(step2, step3))
        self.play(Indicate(step3))
        self.wait(2)
        
        definition = Text("\"Nullity\" is the number of linearly independent solutions.", font_size=24, color=GRAY_A)
        definition.next_to(deriv_group, DOWN, buff=0.4)
        self.play(Write(definition))
        self.wait(2)
        
        # Clean up
        self.play(
            FadeOut(theorem_title),
            FadeOut(eq_rank_nullity),
            FadeOut(deriv_group),
            FadeOut(definition)
        )

        # --- SCENE 3: Analyzing Options ---
        
        # Option A
        opt_a_box = RoundedRectangle(height=3.5, width=6, corner_radius=0.2, stroke_color=GREEN).to_edge(LEFT, buff=0.5).shift(UP*0.5)
        opt_a_text = Text("Option (A)", color=GREEN, font_size=30).next_to(opt_a_box, UP)
        
        opt_a_content_group = VGroup(
            Text("There exist AT LEAST", font_size=24),
            Text("m-n linearly independent", font_size=24),
            Text("solutions.", font_size=24)
        ).arrange(DOWN).move_to(opt_a_box)
        
        self.play(Create(opt_a_box), Write(opt_a_text), Write(opt_a_content_group))
        
        check_mark = Text("✔ TRUE", color=GREEN, font_size=40).next_to(opt_a_box, DOWN)
        reason_a = Text("Since Nullity >= m-n", font_size=24).next_to(check_mark, DOWN)
        
        self.play(Write(check_mark), Write(reason_a))
        self.wait(1)
        
        # Counter Examples Box
        ce_box = RoundedRectangle(height=5, width=6, corner_radius=0.2, stroke_color=RED).to_edge(RIGHT, buff=0.5).shift(UP*0.5)
        ce_title = Text("Checking other options...", color=RED, font_size=30).next_to(ce_box, UP)
        
        self.play(Create(ce_box), Write(ce_title))
        
        # Option B
        b_text = Text("(B) Exactly m-n independent solutions?", font_size=20).move_to(ce_box.get_top() + DOWN*0.8)
        b_ref = Text("False if Rank(A) < n", color=RED, font_size=20).next_to(b_text, DOWN)
        
        self.play(Write(b_text))
        self.play(Write(b_ref))
        self.wait(1)

        # Option C
        c_text = Text("(C) Non-zero sol with >= m-n zeros?", font_size=20).next_to(b_ref, DOWN, buff=0.6)
        c_ex = Text("Ex: x1 + x2 = 0 => (1, -1)", font_size=20).next_to(c_text, DOWN)
        c_fail = Text("Zeros: 0 is not >= 1", color=RED, font_size=20).next_to(c_ex, DOWN)
        
        self.play(Write(c_text))
        self.play(Write(c_ex), Write(c_fail))
        self.wait(1)

        # Option D
        d_text = Text("(D) At least n variables non-zero?", font_size=20).next_to(c_fail, DOWN, buff=0.6)
        d_ref = Text("False counter-examples exist", color=RED, font_size=20).next_to(d_text, DOWN)
        
        self.play(Write(d_text), Write(d_ref))
        self.wait(2)
        
        # --- SCENE 4: Conclusion ---
        self.play(
            FadeOut(ce_box), FadeOut(ce_title), FadeOut(b_text), FadeOut(b_ref),
            FadeOut(c_text), FadeOut(c_ex), FadeOut(c_fail), FadeOut(d_text), FadeOut(d_ref)
        )
        
        final_msg = Text("Therefore, Option (A) is correct.", font_size=32, color=YELLOW)
        final_msg.move_to(RIGHT * 3)
        
        self.play(Write(final_msg))
        self.play(Indicate(opt_a_box))
        self.wait(3)
