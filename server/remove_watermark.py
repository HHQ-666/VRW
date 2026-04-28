import sys
import json
import cv2
import numpy as np
import os

def remove_watermark(input_path, output_path, regions_json):
    try:
        # Load the image
        img = cv2.imread(input_path)
        if img is None:
            raise ValueError(f"Could not open or find the image: {input_path}")
        
        # Create a mask of the same size as the image, initialized to black
        mask = np.zeros(img.shape[:2], dtype=np.uint8)
        
        # Parse regions
        regions = json.loads(regions_json)
        
        # Draw white rectangles on the mask for each watermark region
        for region in regions:
            # The regions might be floats, so we need to convert to int
            x = int(round(region.get('x', 0)))
            y = int(round(region.get('y', 0)))
            w = int(round(region.get('width', 0)))
            h = int(round(region.get('height', 0)))
            
            # Add some padding to the mask to ensure we cover the edges of the watermark
            padding = 5
            x_start = max(0, x - padding)
            y_start = max(0, y - padding)
            x_end = min(img.shape[1], x + w + padding)
            y_end = min(img.shape[0], y + h + padding)
            
            # Fill the region with white (255)
            mask[y_start:y_end, x_start:x_end] = 255
            
        # Apply inpainting using Navier-Stokes based method (INPAINT_NS) or Telea (INPAINT_TELEA)
        # We use Telea as it's generally faster and works well for small patches
        inpaint_radius = 5
        result = cv2.inpaint(img, mask, inpaint_radius, cv2.INPAINT_TELEA)
        
        # Save the result
        success = cv2.imwrite(output_path, result)
        if not success:
            raise ValueError(f"Failed to save the image to {output_path}")
            
        print(json.dumps({"success": True, "output": output_path}))
        
    except Exception as e:
        print(json.dumps({"success": False, "error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(json.dumps({"success": False, "error": "Missing arguments. Usage: python remove_watermark.py <input_path> <output_path> '<regions_json>'"}))
        sys.exit(1)
        
    input_file = sys.argv[1]
    output_file = sys.argv[2]
    regions_data = sys.argv[3]
    
    remove_watermark(input_file, output_file, regions_data)
