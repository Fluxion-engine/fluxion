import os
import re

def fix_escaped_quotes(directory):
    """Fix escaped quotes in Python files"""
    count = 0
    for root, dirs, files in os.walk(directory):
        # Skip manim_source if it exists
        if 'manim_source' in root:
            continue
            
        for file in files:
            if file.endswith('.py'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    # Fix escaped quotes
                    new_content = content.replace('\"', '"')
                    
                    if new_content != content:
                        with open(filepath, 'w', encoding='utf-8') as f:
                            f.write(new_content)
                        count += 1
                        print(f"Fixed: {filepath}")
                except Exception as e:
                    print(f"Error processing {filepath}: {e}")
    
    print(f"\nTotal files fixed: {count}")

if __name__ == "__main__":
    fix_escaped_quotes('.')
