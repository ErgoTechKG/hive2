import os
import re

# Find all affected .tsx files
affected_files = []
for root, dirs, files in os.walk('src'):
    for file in files:
        if file.endswith('.tsx'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
                if '\\n' in content or '\\"' in content:
                    affected_files.append(filepath)

# Fix each file
for filepath in affected_files:
    print(f"Fixing {filepath}")
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace escaped characters
    content = content.replace('\\n', '\n')
    content = content.replace('\\"', '"')
    content = content.replace('\\\\', '\\')
    
    # Write back
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Fixed {len(affected_files)} files")
