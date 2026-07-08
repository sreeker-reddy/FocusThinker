const YAW_THRESHOLD = 30;
const PITCH_THRESHOLD = 20;

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let faceMesh;

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        video.onloadedmetadata = () => video.play();
    } catch (err) {
        console.error("Camera permission denied:", err);
    }
}

function initFaceMesh() {
    faceMesh = new FaceMesh({
        locateFile: (file) => chrome.runtime.getURL(`mediapipe/${file}`)
    });

    faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    faceMesh.onResults(onResults);
}

function startLoop() {
    async function frame() {
        if (video.readyState >= 2) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            await faceMesh.send({ image: canvas });
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

function onResults(results) {
    if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
        postState(false, "no face detected", 0, 0);
        return;
    }

    const lm = results.multiFaceLandmarks[0];

    const rightEye = lm[33];
    const leftEye = lm[263];
    const nose = lm[1];
    const chin = lm[152];

    const dxEyes = leftEye.x - rightEye.x;
    const dyEyes = leftEye.y - rightEye.y;
    const yaw = Math.atan2(dyEyes, dxEyes) * 180 / Math.PI;

    const dxNC = chin.x - nose.x;
    const dyNC = chin.y - nose.y;
    const pitch = (Math.atan2(dyNC, dxNC) * 180 / Math.PI) - 90;

    let looking = true;
    let reason = "looking at screen";

    if (Math.abs(yaw) > YAW_THRESHOLD) {
        looking = false;
        reason = "head turned sideways";
    } else if (Math.abs(pitch) > PITCH_THRESHOLD) {
        looking = false;
        reason = "head tilted up/down";
    }

    postState(looking, reason, yaw, pitch);
}

function postState(looking, reason, yaw, pitch) {
    parent.postMessage(
        {
            type: "ATTENTION_STATE",
            looking,
            reason,
            yaw,
            pitch
        },
        "*"
    );
}

(async function main() {
    initFaceMesh();
    await startCamera();
    startLoop();
})();
