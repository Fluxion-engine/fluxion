from fluxion import *
import cv2
import numpy as np

class SatyamProfile(Scene):
    def construct(self):
        # 1. Load and Process Image
        image_path = r"C:/Users/satya/.gemini/antigravity/brain/ba043ae0-1fb5-4c26-bd3f-4c0f38d789e9/uploaded_image_1769627060605.jpg"
        
        img = cv2.imread(image_path)
        if img is None:
            raise FileNotFoundError(f"Could not load image at {image_path}")
            
        target_height = 800
        height, width = img.shape[:2]
        scale_ratio = target_height / height
        new_width = int(width * scale_ratio)
        img = cv2.resize(img, (new_width, target_height))
        
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        v = np.median(blurred)
        sigma = 0.33
        lower = int(max(0, (1.0 - sigma) * v))
        upper = int(min(255, (1.0 + sigma) * v))
        edges = cv2.Canny(blurred, lower, upper)
        
        contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_TC89_L1)
        
        good_contours = [c for c in contours if cv2.arcLength(c, False) > 20]
        
        # Sort contours
        ordered_contours = []
        if good_contours:
            MAX_CONTOURS = 2500
            if len(good_contours) > MAX_CONTOURS:
                good_contours = good_contours[:MAX_CONTOURS]
            
            # Using a simplified sorting for speed
            current_cnt = good_contours[0]
            ordered_contours.append(current_cnt)
            remaining_indices = set(range(1, len(good_contours)))
            
            def get_endpoints(cnt): return cnt[0][0], cnt[-1][0]
            
            while remaining_indices:
                _, end_curr = get_endpoints(current_cnt)
                
                # Check nearest 100 to avoid O(N^2) on large sets
                best_idx = -1
                min_dist = float('inf')
                should_reverse = False
                
                candidates = list(remaining_indices)
                if len(candidates) > 200: candidates = candidates[:200]
                
                for idx in candidates:
                    cand = good_contours[idx]
                    s_cand, e_cand = get_endpoints(cand)
                    
                    d1 = (end_curr[0]-s_cand[0])**2 + (end_curr[1]-s_cand[1])**2
                    d2 = (end_curr[0]-e_cand[0])**2 + (end_curr[1]-e_cand[1])**2
                    
                    if d1 < min_dist: min_dist, best_idx, should_reverse = d1, idx, False
                    if d2 < min_dist: min_dist, best_idx, should_reverse = d2, idx, True
                    if min_dist < 50: break
                
                if best_idx != -1:
                    next_cnt = good_contours[best_idx]
                    if should_reverse: next_cnt = next_cnt[::-1]
                    ordered_contours.append(next_cnt)
                    current_cnt = next_cnt
                    remaining_indices.remove(best_idx)
                else: 
                     next_idx = list(remaining_indices)[0]
                     current_cnt = good_contours[next_idx]
                     ordered_contours.append(current_cnt)
                     remaining_indices.remove(next_idx)

        # Fluxion Objects
        scale = 7.0 / target_height
        center_x = new_width / 2.0
        center_y = target_height / 2.0
        
        path_group = VGroup()
        colors = [GREEN, TEAL, BLUE, GOLD] # Different palette
        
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
                color_idx = int((i / len(ordered_contours)) * (len(colors)-1))
                vm.set_stroke(colors[color_idx], 2)
                path_group.add(vm)

        self.camera.background_color = "#111111"
        
        # 1. Animate Drawing
        self.play(
            Create(path_group, lag_ratio=0.1, run_time=5, rate_func=linear)
        )
        self.wait(0.5)
        
        # 2. Layout Transformation
        # PROBLEM: Previously scaling/moving pushed text offscreen.
        # SOLUTION: Create the FINAL state invisible, then transform to it.
        
        name_text = Text("Satyam Pote", font_size=60, color=WHITE)
        
        # Create a temporary group representing the final layout
        # We want the image on the left, Name on the right.
        # Scale image down a bit so there is plenty of room.
        
        final_group = VGroup(path_group.copy(), name_text).arrange(RIGHT, buff=1)
        
        # Scale the whole group to fit screen width with margin
        # Screen width is roughly 14.
        if final_group.width > 12:
            final_group.scale(12 / final_group.width)
            
        final_group.move_to(ORIGIN)
        
        # Now we know exactly where path_group SHOULD go.
        target_path_group = final_group[0]
        final_text_pos = final_group[1].get_center()
        final_text_scale = final_group[1].get_height() / name_text.get_height() # Extract scale applied
        
        # Prepare text for animation
        name_text.scale(final_text_scale)
        name_text.move_to(final_text_pos)
        
        self.play(
            Transform(path_group, target_path_group),
            run_time=1.5
        )
        
        self.play(Write(name_text))
        self.wait(3)
