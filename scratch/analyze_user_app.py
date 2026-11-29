import os

html_path = r'scratch/user_app_extracted/assets/index.html'
js_path = r'scratch/user_app_extracted/assets/app.js'

print("=== SCREENS IN INDEX.HTML ===")
with open(html_path, 'r', encoding='utf-8', errors='ignore') as f:
    for i, line in enumerate(f):
        if 'id="screen' in line or 'SCREEN ' in line:
            print(f"{i+1}: {line.strip()}")

print("\n=== STORAGE KEYS & SERVICES IN APP.JS ===")
with open(js_path, 'r', encoding='utf-8', errors='ignore') as f:
    for i, line in enumerate(f):
        if any(k in line for k in ['localStorage', 'indexedDB', 'SERVICE_', 'SOS_', 'POLICE_', 'TOKEN', 'status', 'STATUS', 'createService', 'submit']):
            if len(line.strip()) < 120:
                print(f"{i+1}: {line.strip()}")
