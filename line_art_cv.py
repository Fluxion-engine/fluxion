from fluxion import *
import cv2
import numpy as np

class LineArtGen(Scene):
    def construct(self):
        # 1. Load and Process Image
        image_path = r"C:/Users/satya/.gemini/antigravity/brain/ba043ae0-1fb5-4c26-bd3f-4c0f38d789e9/uploaded_image_1769626094971.png"
        
        # Read image
        img = cv2.imread(image_path)
        if img is None:
            raise FileNotFoundError(f"Could not load image at {image_path}")
            
        # Resize for performance and to match screen approximate resolution
        # Fluxion default is 1080p (height 1080 px). Let's keep height around 800px.
        height, width = img.shape[:2]
        target_height = 800
        scale_ratio = target_height / height
        new_width = int(width * scale_ratio)
        img = cv2.resize(img, (new_width, target_height))
        
        # Convert to Grayscale
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Blur to remove noise (crucial for good line art)
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Auto-Canny Edge Detection
        v = np.median(blurred)
        sigma = 0.33
        lower = int(max(0, (1.0 - sigma) * v))
        upper = int(min(255, (1.0 + sigma) * v))
        edges = cv2.Canny(blurred, lower, upper)
        
        # Find Contours (these are our lines)
        # RETR_LIST gives all contours. CHAIN_APPROX_TC89_L1 approximates nicely.
        contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_TC89_L1)
        
        # Filter very short contours (noise)
        min_length = 15  # pixels
        good_contours = [c for c in contours if cv2.arcLength(c, False) > min_length]
        
        print(f"Found {len(contours)} contours, keeping {len(good_contours)}")

        # 2. Sort Contours for Continuous Drawing
        # Simple greedy optimization: pick closest next start point
        if not good_contours:
            print("No contours found!")
            return

        ordered_contours = []
        # Start with the one closest to top-left (or just the first one)
        # Contours are (N, 1, 2) arrays.
        current_idx = 0
        visited = set([0])
        ordered_contours.append(good_contours[0])
        
        # Helper to get start/end points
        def get_endpoints(cnt):
            return cnt[0][0], cnt[-1][0] # Start (x,y), End (x,y)

        # Naive greedy sort (can be slow O(N^2), but N is usually < 2000 for line art)
        # Limit N to avoid freezing if complex image
        MAX_CONTOURS = 3000
        if len(good_contours) > MAX_CONTOURS:
             good_contours = good_contours[:MAX_CONTOURS] # Fallback if too detailed

        current_cnt = good_contours[0]
        
        # List of indices
        remaining_indices = set(range(1, len(good_contours)))
        
        while remaining_indices:
            start_curr, end_curr = get_endpoints(current_cnt)
            
            # Find closest start of a remaining contour to end of current
            best_idx = -1
            min_dist = float('inf')
            should_reverse = False
            
            # Optimization: distinct points check is expensive.
            # Just verify distance to a few candidates or all?
            # With 1000 contours, 1000 checks is fine.
            
            # Vectorized distance check would be better but loops are okay for <2000
            for idx in remaining_indices:
                cand = good_contours[idx]
                s_cand, e_cand = get_endpoints(cand)
                
                # Check dist from current_end to cand_start
                d1 = np.hypot(end_curr[0] - s_cand[0], end_curr[1] - s_cand[1])
                
                # Check dist from current_end to cand_end (if we reverse candidate)
                d2 = np.hypot(end_curr[0] - e_cand[0], end_curr[1] - e_cand[1])
                
                if d1 < min_dist:
                    min_dist = d1
                    best_idx = idx
                    should_reverse = False
                    
                if d2 < min_dist:
                    min_dist = d2
                    best_idx = idx
                    should_reverse = True
                
                # Heuristic optimization: if very close, just take it
                if min_dist < 5:
                    break
            
            if best_idx != -1:
                next_cnt = good_contours[best_idx]
                if should_reverse:
                     # Reverse the numpy array
                     next_cnt = next_cnt[::-1]
                
                ordered_contours.append(next_cnt)
                current_cnt = next_cnt
                remaining_indices.remove(best_idx)
            else:
                break

        # 3. Create Fluxion Objects
        # Map pixels to Scene coordinates
        # Fluxion screen: Height=8, Width=14.2 (16:9)
        # Image is (new_width, target_height)
        
        # Scaling factor: Fit height into 7.0 (leave some padding)
        scene_height = 8.0
        scale = 7.0 / target_height
        
        # Center offsets
        center_x = new_width / 2.0
        center_y = target_height / 2.0
        
        path_group = VGroup()
        
        for cnt in ordered_contours:
            # cnt shape is (N, 1, 2) -> (x, y) pixels
            points = []
            for p in cnt:
                px, py = p[0]
                # Transform:
                # x' = (px - center_x) * scale
                # y' = (center_y - py) * scale  (Flip Y because image iterates top-down)
                x_prime = (px - center_x) * scale
                y_prime = (center_y - py) * scale
                points.append(np.array([x_prime, y_prime, 0]))
            
            if len(points) > 1:
                vm = VMobject()
                vm.set_points_as_corners(points)
                vm.set_stroke(WHITE, 2) # White lines, width 2
                path_group.add(vm)

        # 4. Animation
        self.camera.background_color = BLACK
        
        # To make it look like ONE continuous drawing (or close to it)
        # we can put them in a group and animate.
        # lag_ratio=1 means one finishes, then next starts.
        # But we want it to be somewhat smoother if there are gaps.
        # If we use Create(path_group, lag_ratio=1), it will be very slow if there are strict pauses.
        # Let's try to combine them into one VMobject if they are close? 
        # For now, just animating the group is safest and easiest.
        
        # Calculate run time based on total length?
        # Or just fixed time.
        run_time = 12 # seconds
        
        self.play(
            Create(path_group, lag_ratio=1, run_time=run_time, rate_func=linear)
        )
        self.wait(2)
