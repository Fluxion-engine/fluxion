from fluxion import *
import numpy as np

class SynecaMCPExplainer(VoiceOverScene, ThreeDScene):
    def construct(self):
        # --- Configuration ---
        self.camera.background_color = "#0B0C10" # Dark professional background
        PURPLE_BRAND = "#A020F0"
        WHITE_BRAND = "#FFFFFF"
        
        # --- Roles ---
        sia_voice = "en-US-AriaNeural"
        narrator_voice = "en-US-ChristopherNeural"
        
        # --- Scene 1: Introduction ---
        title = Text("SYNECA", font_size=72, color=PURPLE_BRAND, weight=BOLD)
        subtitle = Text("The Intelligent Data Platform", font_size=32, color=WHITE_BRAND)
        subtitle.next_to(title, DOWN)
        
        self.play(Write(title))
        self.speak("Welcome to the future of data interaction. Welcome to Syneca.", voice=sia_voice)
        self.play(FadeIn(subtitle))
        self.wait(1)
        self.play(FadeOut(title), FadeOut(subtitle))
        
        # --- Scene 2: Syneca Core Architecture ---
        # Data Archival (Foundation)
        archival = Cube(side_length=2, fill_color=PURPLE_BRAND, fill_opacity=0.3, stroke_color=WHITE_BRAND)
        archival_label = Text("Data Archival", font_size=24, color=WHITE_BRAND).next_to(archival, DOWN)
        
        self.set_camera_orientation(phi=75 * DEGREES, theta=-45 * DEGREES)
        self.play(Create(archival), Write(archival_label))
        self.speak("At our core lies the Data Archival layer – a secure, immutable storage for your most critical information.", voice=narrator_voice)
        
        # Catalogs & Workspaces
        catalog_icons = VGroup(*[Cube(side_length=0.5, fill_color=WHITE_BRAND, fill_opacity=0.8) for _ in range(3)]).arrange(RIGHT, buff=0.5)
        catalog_icons.next_to(archival, UP, buff=1)
        catalog_label = Text("Catalogs & Workspaces", font_size=24, color=PURPLE_BRAND).next_to(catalog_icons, UP)
        
        self.play(
            archival.animate.shift(DOWN*1.5),
            archival_label.animate.shift(DOWN*1.5),
            LaggedStart(*[FadeIn(c, shift=UP) for c in catalog_icons]),
            Write(catalog_label)
        )
        self.speak("Above this, we organize data into Workspaces and Catalogs, providing logical isolation and high-speed discovery for your teams.", voice=narrator_voice)
        self.wait(1)
        
        # --- Scene 3: What is MCP? ---
        self.play(FadeOut(archival), FadeOut(archival_label), FadeOut(catalog_icons), FadeOut(catalog_label))
        self.set_camera_orientation(phi=0, theta=-90 * DEGREES) # Back to 2D for diagrams
        
        mcp_title = Text("Model Context Protocol (MCP)", font_size=40, color=PURPLE_BRAND).to_edge(UP)
        self.play(Write(mcp_title))
        
        # The MCP Triangle
        client = RoundedRectangle(width=2, height=1, color=WHITE_BRAND).shift(LEFT*4 + DOWN*1)
        agent = RoundedRectangle(width=2, height=1, color=PURPLE_BRAND).shift(DOWN*1)
        server = RoundedRectangle(width=2, height=1, color=WHITE_BRAND).shift(RIGHT*4 + DOWN*1)
        
        client_lbl = Text("Client\n(Manager UI)", font_size=18).move_to(client)
        agent_lbl = Text("Agent\n(SIA)", font_size=18).move_to(agent)
        server_lbl = Text("Server\n(Syneca MCP)", font_size=18).move_to(server)
        
        self.play(Create(client), Write(client_lbl))
        self.speak("MCP is the bridge between AI and Data. It consists of three parts.", voice=sia_voice)
        
        self.play(Create(agent), Write(agent_lbl))
        self.speak("The Client provides the interface, the Agent – that's me, SIA – understands your request...", voice=sia_voice)
        
        self.play(Create(server), Write(server_lbl))
        self.speak("And the Server, which is Syneca, provides the tools and resources for me to act.", voice=sia_voice)
        
        # Connections
        conn1 = Arrow(client.get_right(), agent.get_left(), color=PURPLE_BRAND)
        conn2 = Arrow(agent.get_right(), server.get_left(), color=PURPLE_BRAND)
        self.play(Create(conn1), Create(conn2))
        self.speak("By standardizing this communication, we unlock seamless integration.", voice=sia_voice)
        
        # --- Scene 4: Futureproofing (API vs MCP) ---
        self.play(FadeOut(client), FadeOut(client_lbl), FadeOut(agent), FadeOut(agent_lbl), FadeOut(server), FadeOut(server_lbl), FadeOut(conn1), FadeOut(conn2))
        
        api_txt = Text("Legacy: Restricted API Endpoints", font_size=32, color=WHITE_BRAND).shift(UP*1)
        mcp_txt = Text("Future: Universal MCP Endpoints", font_size=32, color=PURPLE_BRAND).shift(DOWN*1)
        
        self.play(Write(api_txt))
        self.speak("Today, we expose fixed API endpoints. They are rigid and require manual coding for every new task.", voice=narrator_voice)
        
        self.play(Write(mcp_txt))
        self.play(Indicate(mcp_txt))
        self.speak("Tomorrow, we expose MCP endpoints. These are futureproof, allowing any LLM to automatically discover and use Syneca's capabilities without extra development.", voice=narrator_voice)
        
        # --- Scene 5: SIA Interaction ---
        self.play(FadeOut(api_txt), FadeOut(mcp_txt))
        
        sia_sphere = Sphere(radius=1, color=PURPLE_BRAND).shift(LEFT*3)
        syneca_box = Cube(side_length=2, fill_color=WHITE_BRAND, fill_opacity=0.2).shift(RIGHT*3)
        syneca_inner = Text("SYNECA", font_size=20, color=WHITE_BRAND).move_to(syneca_box)
        
        self.set_camera_orientation(phi=65 * DEGREES, theta=-20 * DEGREES)
        self.play(Create(sia_sphere), Create(syneca_box), Write(syneca_inner))
        
        pulse = sia_sphere.copy().set_color(WHITE_BRAND).set_fill(opacity=0.5)
        self.play(pulse.animate.scale(1.5).set_opacity(0), run_time=1)
        
        self.speak("When you ask me to analyze a dataset, I don't just guess. I call the Syneca MCP Server directly.", voice=sia_voice)
        
        stream = VGroup(*[Dot(color=PURPLE_BRAND) for _ in range(5)])
        self.play(LaggedStart(*[MoveAlongPath(d, Line(sia_sphere.get_right(), syneca_box.get_left())) for d in stream]), run_time=2)
        
        self.speak("I traverse your Catalogs and search the Data Archival in seconds, returning deterministic, verifiable answers.", voice=sia_voice)
        
        # --- Conclusion ---
        self.play(FadeOut(sia_sphere), FadeOut(syneca_box), FadeOut(syneca_inner), FadeOut(mcp_title))
        
        final_text = Text("Unified. Scalable. Futureproof.", font_size=42, color=PURPLE_BRAND)
        self.play(Write(final_text))
        self.speak("Syneca and SIA. Building the deterministic foundation for your enterprise AI journey.", voice=narrator_voice)
        self.wait(2)
        self.play(FadeOut(final_text))
