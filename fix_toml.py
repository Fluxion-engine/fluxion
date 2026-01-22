import re

# Read the file
with open('pyproject.toml', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix escaped quotes
content = content.replace('\"', '"')

# Write back
with open('pyproject.toml', 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed pyproject.toml")
