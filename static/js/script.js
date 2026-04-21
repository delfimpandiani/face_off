const video = document.getElementById('video');
const folderInput = document.getElementById('folderInput');
const uploadBtn = document.getElementById('uploadBtn');
const registry = document.getElementById('registry');
const loader = document.getElementById('loader');
const fill = document.getElementById('fill');
const landmarkToggle = document.getElementById('landmarkToggle');

const el = {
    name: document.getElementById('val-name'),
    age: document.getElementById('val-age'),
    gender: document.getElementById('val-gender'),
    emotion: document.getElementById('val-emotion'),
    conf: document.getElementById('val-conf')
};

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

// --- BUG FIX 1: Move these to global scope so they aren't reset on every click ---
let faceMatcher = null;
let allLabeledDescriptors = []; 
// ---------------------------------------------------------------------------------

async function init() {
    console.log("System: Initializing AI Engines...");
    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
            faceapi.nets.ageGenderNet.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
            faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL)
        ]);
        startVideo();
    } catch (err) {
        console.error("Initialization Failed:", err);
    }
}

function startVideo() {
    navigator.mediaDevices.getUserMedia({ video: {} })
        .then(stream => { video.srcObject = stream; })
        .catch(err => console.error("Camera Access Denied:", err));
}

uploadBtn.onclick = async () => {
    const files = Array.from(folderInput.files);
    if (!files.some(f => f.webkitRelativePath.includes('/'))) {
        return alert("Error: Please select a FOLDER structure.");
    }

    loader.style.display = 'block';
    fill.style.width = "20%";

    const formData = new FormData();
    files.forEach(file => {
        formData.append('file_data', file);
        formData.append('paths', file.webkitRelativePath);
    });

    try {
        const response = await fetch('/upload', { method: 'POST', body: formData });
        const dbSummary = await response.json();
        
        fill.style.width = "50%";
        // --- BUG FIX 2: Do NOT clear registry.innerHTML = '' here anymore ---

        for (const [name, data] of Object.entries(dbSummary)) {
            // Only add to UI if this person isn't already there
            if (document.getElementById(`status-${name}`)) continue;

            const entry = document.createElement('div');
            entry.className = 'person-entry';
            entry.innerHTML = `
                <div class="meta"><strong>${name.toUpperCase()}</strong> <span>${data.count} images</span></div>
                <div class="thumb-strip">${data.thumbs.map(t => `<img src="${t}" class="thumb">`).join('')}</div>
                <div id="status-${name}" style="font-size:0.6rem; color:#e3b341; margin-top:5px">ENCODING BIOMETRIC POINTS...</div>
            `;
            registry.appendChild(entry);

            
            const descriptors = [];
            for (const thumbUrl of data.thumbs) {
                try {
                    const img = await faceapi.fetchImage(thumbUrl);
                    // We use SsdMobilenetv1 for training because it's much more accurate than TinyFace
                    const detection = await faceapi.detectSingleFace(img)
                        .withFaceLandmarks()
                        .withFaceDescriptor();
                    
                    if (detection) {
                        descriptors.push(detection.descriptor);
                    } else {
                        console.warn(`AI could not find a clear face in: ${thumbUrl}`);
                    }
                } catch (e) {
                    console.error(`Failed to process image ${thumbUrl}:`, e);
                }
            }

            const statusEl = document.getElementById(`status-${name}`);
            if (descriptors.length > 0) {
                allLabeledDescriptors.push(new faceapi.LabeledFaceDescriptors(name, descriptors));
                statusEl.innerText = `SYNCED ✓ (${descriptors.length} pts)`;
                statusEl.style.color = "#238636";
            } else {
                // This person failed to sync entirely
                statusEl.innerText = "FAILED: NO FACES DETECTED";
                statusEl.style.color = "#f85149";
            }

            if (descriptors.length > 0) {
                // Add to our global list
                allLabeledDescriptors.push(new faceapi.LabeledFaceDescriptors(name, descriptors));
                const statusEl = document.getElementById(`status-${name}`);
                statusEl.innerText = "POINTS SYNCED ✓";
                statusEl.style.color = "#238636";
            }
        }

        // --- BUG FIX 3: Re-initialize the matcher with the COMPLETED global list ---
        faceMatcher = new faceapi.FaceMatcher(allLabeledDescriptors, 0.6);
        
        fill.style.width = "100%";
        setTimeout(() => { loader.style.display = 'none'; fill.style.width = "0%"; }, 1000);

    } catch (err) {
        console.error("Upload/Sync Error:", err);
        alert("System Error during Sync.");
    }
};

// LIVE ANALYSIS LOOP (Exactly as you had it, just ensure it uses the global faceMatcher)
video.addEventListener('play', () => {
    const canvas = faceapi.createCanvasFromMedia(video);
    document.querySelector('.video-container').append(canvas);
    const displaySize = { width: video.width, height: video.height };
    faceapi.matchDimensions(canvas, displaySize);

    setInterval(async () => {
        const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks().withFaceExpressions().withAgeAndGender().withFaceDescriptors();
        
        const resized = faceapi.resizeResults(detections, displaySize);
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        resized.forEach(d => {
            let identity = "UNKNOWN SUBJECT";
            let confidence = 0;
            
            if (faceMatcher && allLabeledDescriptors.length > 0) {
                const match = faceMatcher.findBestMatch(d.descriptor);
                identity = match.label.toUpperCase();
                confidence = Math.round((1 - match.distance) * 100);
            }

            el.name.innerText = identity;
            el.name.style.color = (identity === "UNKNOWN SUBJECT") ? "#f85149" : "#00ffcc";
            el.age.innerText = `${Math.round(d.age)} YEARS`;
            el.gender.innerText = d.gender.toUpperCase();
            document.getElementById('val-conf').innerText = `${confidence}%`;
            
            const emo = Object.entries(d.expressions).reduce((a, b) => a[1] > b[1] ? a : b)[0];
            el.emotion.innerText = emo.toUpperCase();

            const boxColor = (identity === "UNKNOWN SUBJECT") ? "#f85149" : "#00ffcc";
            new faceapi.draw.DrawBox(d.detection.box, { label: `${identity} [${confidence}%]`, boxColor: boxColor }).draw(canvas);
            
            if (landmarkToggle.checked) {
                faceapi.draw.drawFaceLandmarks(canvas, d);
            }
        });
    }, 100);
});

init();