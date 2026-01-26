from fluxion import *
import os

class FluxionLogoIntro(Scene):
    def construct(self):
        # Configuration
        IMAGE_PATH = r"C:\Users\satya\Desktop\tablaeu SEE report pics\logo3.png"
        TEXT_COLOR = "#333333"
        
        self.camera.background_color = "#FFFFFF"
        
        # 1. Load the actual logo image
        if os.path.exists(IMAGE_PATH):
            logo = ImageMobject(IMAGE_PATH)
        else:
            # Fallback to a text if image not found (should not happen based on user request)
            logo = Text("Fluxion", color=TEXT_COLOR)
            
        logo.scale(0.15)
        
        # 2. Text
        text = Text("Fluxion Engine", font_size=64, color=TEXT_COLOR, weight=BOLD)
        
        # Calculate final layout
        # We want the combined logo + text to be centered at the end
        full_group = Group(logo.copy(), text.copy()).arrange(RIGHT, buff=0.6).move_to(ORIGIN)
        logo_final_pos = full_group[0].get_center()
        text_final_pos = full_group[1].get_center()
        
        # --- ANIMATION ---
        
        # Step 1: Logo appears first (centered)
        logo.move_to(ORIGIN)
        self.play(
            FadeIn(logo, scale=1.2),
            run_time=1.2,
            rate_func=smooth
        )
        self.wait(0.5)
        
        # Step 2: Logo slides to the left
        self.play(
            logo.animate.move_to(logo_final_pos),
            run_time=1.0,
            rate_func=smooth
        )
        self.wait(0.2)
        
        # Step 3: Text is typed beside it
        text.move_to(text_final_pos)
        self.play(
            Write(text),
            run_time=1.5
        )
        
        self.wait(3)
        
        # Final fade out
        self.play(FadeOut(Group(logo, text)), run_time=1)

if __name__ == "__main__":
    # Render command:
    # fluxion -qh logo_intro.py FluxionLogoIntro
    pass
