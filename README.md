# FACE/OFF - FACIAL RECOGNITION SUITE

This is a local, real-time facial recognition dashboard. The system uses computer vision to detect faces, estimate biometrics (age/gender/emotion), and identify individuals based on a local folder-based database.

---

## 🛠️ ONE-TIME SETUP
Before the first run, you must create the virtual environment and install dependencies.

### **Windows**
1. Open **Command Prompt** in this folder.
2. Run: 
   ```batch
   setup.bat
   ```
### **Mac / Linux**
1. Open **Terminal** in this folder.
2. Run: 
   ```chmod +x setup.sh
   ./setup.sh
    ```

## HOW TO RUN

Always ensure you are in the project folder before running these commands.

### **Windows**
   ```venv\Scripts\python app.py
   ```
### **Mac / Linux**
   ```source venv/bin/activate
   python app.py
    ```

### Access the Dashboard:
Once the terminal says "Running on https://www.google.com/search?q=http://127.0.0.1:5000", open a browser and go to that address.

## HOW TO ADD INDIVIDUALS TO THE FACIAL DATABASE
The system identifies people based on the folders you upload.

1. Prepare Folders: Create a folder named after the person (e.g., Elon_Musk).
2. Add Images: Put 3–5 clear photos of that person inside the folder.
3. Upload: In the app, click "SYNC BIOMETRICS" and select the folders you created.
4. Processing: The app will rename the files locally and encode the "Face Points."
5. Detection: Once the UI shows "POINTS SYNCED", the system will recognize that person live.

## INTERFACE CONTROLS
- **Landmarks Toggle**: Use the "Show Landmarks" checkbox to toggle the facial mesh (the dots) on/off.

- **Neural Confidence**: Shows the percentage of certainty the AI has regarding a subject's identity.

- **Biometric Feed**: Real-time stream of Age, Gender, and Emotion data.

## ⚠️ TROUBLESHOOTING
- ModuleNotFoundError: This means the virtual environment isn't active. Make sure to run the source or activate command before running app.py.
- Camera Error: Make sure no other apps (Zoom, Teams, etc.) are using your camera.
- Sync Failed: If a folder fails to sync, ensure the images are clear, well-lit, and contain only one face.

**Note: All facial data is stored locally in the static/face_db folder. No data is sent to external servers.**

Developed by D.S. Martinez Pandiani in the context of the Face/Off: Adversarial Drag workshop at the launch of QFIN.


face_off/
├── app.py
├── requirements.txt
├── README.md
├── setup.bat
├── setup.sh
├── static/
│   ├── js/
│   │   └── script.js
│   └── face_db/         <-- (Keep this empty)
└── templates/
    └── index.html