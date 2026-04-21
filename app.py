import os
from flask import Flask, render_template, request, jsonify, url_for
from flask_cors import CORS
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'static/face_db'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

# This stops the 404 error in your console
@app.route('/favicon.ico')
def favicon():
    return '', 204

@app.route('/upload', methods=['POST'])
def upload():
    files = request.files.getlist('file_data')
    paths = request.form.getlist('paths')
    db_summary = {}

    for file, path in zip(files, paths):
        parts = path.split('/')
        if len(parts) < 2: continue
        
        folder_name = secure_filename(parts[0])
        person_dir = os.path.join(app.config['UPLOAD_FOLDER'], folder_name)
        os.makedirs(person_dir, exist_ok=True)
        
        _, ext = os.path.splitext(file.filename)
        if not ext: ext = ".jpg"
        
        count = len(os.listdir(person_dir)) + 1
        new_filename = f"{folder_name}{count}{ext}"
        file.save(os.path.join(person_dir, new_filename))
        
        if folder_name not in db_summary:
            db_summary[folder_name] = {"count": 0, "thumbs": []}
        db_summary[folder_name]["count"] += 1
        if len(db_summary[folder_name]["thumbs"]) < 3:
            db_summary[folder_name]["thumbs"].append(url_for('static', filename=f'face_db/{folder_name}/{new_filename}'))

    return jsonify(db_summary)

if __name__ == '__main__':
    app.run(debug=True)