from fluxion import *
import cv2
import numpy as np

class AhmedProfile(Scene):
    def construct(self):
        # 1. Load and Process Image
        image_path = r"C:/Users/satya/.gemini/antigravity/brain/ba043ae0-1fb5-4c26-bd3f-4c0f38d789e9/uploaded_image_1769626599584.png"
        
        img = cv2.imread(image_path)
        if img is None:
            raise FileNotFoundError(f"Could not load image at {image_path}")
            
        # Resize
        target_height = 800
        height, width = img.shape[:2]
        scale_ratio = target_height / height
        new_width = int(width * scale_ratio)
        img = cv2.resize(img, (new_width, target_height))
        
        # Grayscale & Blur
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Edge Detection
        v = np.median(blurred)
        sigma = 0.33
        lower = int(max(0, (1.0 - sigma) * v))
        upper = int(min(255, (1.0 + sigma) * v))
        edges = cv2.Canny(blurred, lower, upper)
        
        contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_TC89_L1)
        
        # Filter noise
        min_length = 20 
        good_contours = [c for c in contours if cv2.arcLength(c, False) > min_length]
        
        # Sort contours (greedy)
        ordered_contours = []
        if good_contours:
            # Limit to prevent freezing on details
            MAX_CONTOURS = 2500
            if len(good_contours) > MAX_CONTOURS:
                good_contours = good_contours[:MAX_CONTOURS]
                
            current_cnt = good_contours[0]
            ordered_contours.append(current_cnt)
            remaining_indices = set(range(1, len(good_contours)))
            
            # Helper
            def get_endpoints(cnt): return cnt[0][0], cnt[-1][0]
            
            while remaining_indices:
                _, end_curr = get_endpoints(current_cnt)
                
                best_idx = -1
                min_dist = float('inf')
                should_reverse = False
                
                # Check a subset to speed up sorting if too many
                candidates = list(remaining_indices)
                if len(candidates) > 500: # Heuristic optimization
                    candidates = candidates[:500] 
                
                for idx in candidates:
                    cand = good_contours[idx]
                    s_cand, e_cand = get_endpoints(cand)
                    
                    d1 = (end_curr[0]-s_cand[0])**2 + (end_curr[1]-s_cand[1])**2
                    d2 = (end_curr[0]-e_cand[0])**2 + (end_curr[1]-e_cand[1])**2
                    
                    if d1 < min_dist:
                        min_dist, best_idx, should_reverse = d1, idx, False
                    if d2 < min_dist:
                        min_dist, best_idx, should_reverse = d2, idx, True
                        
                    if min_dist < 100: break # Close enough
                
                if best_idx != -1:
                    next_cnt = good_contours[best_idx]
                    if should_reverse: next_cnt = next_cnt[::-1]
                    ordered_contours.append(next_cnt)
                    current_cnt = next_cnt
                    remaining_indices.remove(best_idx)
                else: 
                     # Start a new arbitrary path if we hit a dead end
                    next_idx = list(remaining_indices)[0]
                    current_cnt = good_contours[next_idx]
                    ordered_contours.append(current_cnt)
                    remaining_indices.remove(next_idx)

        # Create Fluxion Objects
        scene_height = 8.0
        scale = 7.0 / target_height
        center_x = new_width / 2.0
        center_y = target_height / 2.0
        
        path_group = VGroup()
        
        # Colors: nice gradient from TEAL to BLUE to PURPLE
        colors = [TEAL, BLUE, PURPLE, MAROON]
        
        for i, cnt in enumerate(ordered_contours):
            points = []
            for p in cnt:
                px, py = p[0]
                x_prime = (px - center_x) * scale
                y_prime = (center_y - py) * scale
                points.append(np.array([x_prime, y_prime, 0]))
            
            if len(points) > 1:
                vm = VMobject()
                vm.set_points_as_corners(points)
                
                # Assign color based on progress
                color_idx = int((i / len(ordered_contours)) * (len(colors)-1))
                vm.set_stroke(colors[color_idx], 2)
                
                path_group.add(vm)

        # Animation
        # Dark Gray background for better contrast with colors
        self.camera.background_color = "#111111" 
        
        # 1. Draw the Art
        # Faster run time as requested "speedy"
        self.play(
            Create(path_group, lag_ratio=0.1,run_time=5, rate_func=linear)
        )
        self.wait(0.5)
        
        # 2. Slide and Text
        # Group everything drawn so far
        
        name_text = Text("Ahmed Isa Zaweel", font_size=48, color=WHITE)
        name_text.next_to(path_group, RIGHT, buff=1)
        
        # Calculate target position for image to make room
        # We want the combined group (Image + Text) to be centered?
        # Or just slide image left, text appears right.
        
        self.play(
            path_group.animate.to_edge(LEFT, buff=1),
            Write(name_text, run_time=1.5) # Write text while sliding or slightly after?
        )
        
        # Ensure text is properly positioned if the slide changed things dynamically
        # Actually, let's slide first then write, or together.
        # If I 'animate' the group to left, I need to know where it lands to place text.
        # But 'next_to' works on current position.
        
        # Better approach for slide + reveal:
        # Move image left.
        # Place text at right half.
        
        self.wait(3)
