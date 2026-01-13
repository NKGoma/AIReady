// Topics data
const topics = [
    { id: 1, name: "Vibe Coding", subtitle: "Einführung + Test" },
    { id: 2, name: "Agents – Grundlagen", subtitle: "Chatbot vs. Agent" },
    { id: 3, name: "Agent bauen", subtitle: "Hands-on Workshop" },
    { id: 4, name: "Multi-Agent-Systeme", subtitle: "Koordination & Rollen" },
    { id: 5, name: "RAG-Überblick", subtitle: "Retrieval-Augmented Generation" },
    { id: 6, name: "LLM-Leaderboards", subtitle: "Modellauswahl" },
    { id: 7, name: "NotebookLM", subtitle: "Dokumentbasierte Assistenz" },
    { id: 8, name: "STT/TTS", subtitle: "Speech-to-Text / Text-to-Speech" },
    { id: 9, name: "Bild-/Video-Generierung", subtitle: "+ Leitplanken" },
    { id: 10, name: "Assistenten-Vergleich", subtitle: "Copilot / ChatGPT / Claude / Le Chat" }
];

// Wheel variables
let canvas, ctx;
let spinning = false;
let startAngle = 0;
let arc = (Math.PI * 2) / topics.length;
let spinTimeout = null;
let spinAngleStart = 0;
let spinTime = 0;
let spinTimeTotal = 0;

// Colors for wheel segments
const colors = [
    '#667eea', '#764ba2', '#f093fb', '#f5576c',
    '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
    '#fa709a', '#fee140'
];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initWheel();
    initTopicCards();
    initModal();
});

// Topic cards interaction
function initTopicCards() {
    const cards = document.querySelectorAll('.topic-card');

    cards.forEach(card => {
        // Click to toggle description
        card.addEventListener('click', function() {
            // Remove active class from all cards
            cards.forEach(c => c.classList.remove('active'));
            // Add active class to clicked card
            this.classList.add('active');
        });
    });
}

// Modal functionality
function initModal() {
    const modal = document.getElementById('wheelModal');
    const btn = document.getElementById('spinBtn');
    const span = document.getElementsByClassName('close')[0];
    const spinWheelBtn = document.getElementById('spinWheelBtn');

    btn.onclick = function() {
        modal.style.display = 'block';
        drawWheel();
    }

    span.onclick = function() {
        modal.style.display = 'none';
    }

    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }

    spinWheelBtn.onclick = function() {
        if (!spinning) {
            spin();
        }
    }
}

// Initialize wheel
function initWheel() {
    canvas = document.getElementById('wheelCanvas');
    if (canvas.getContext) {
        ctx = canvas.getContext('2d');
        drawWheel();
    }
}

// Draw the wheel
function drawWheel() {
    const outsideRadius = 230;
    const insideRadius = 50;
    const textRadius = 160;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 3;
    ctx.font = 'bold 16px Segoe UI';

    for (let i = 0; i < topics.length; i++) {
        const angle = startAngle + i * arc;
        ctx.fillStyle = colors[i % colors.length];

        ctx.beginPath();
        ctx.arc(250, 250, outsideRadius, angle, angle + arc, false);
        ctx.arc(250, 250, insideRadius, angle + arc, angle, true);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.fillStyle = 'white';
        ctx.translate(
            250 + Math.cos(angle + arc / 2) * textRadius,
            250 + Math.sin(angle + arc / 2) * textRadius
        );
        ctx.rotate(angle + arc / 2 + Math.PI / 2);

        const text = topics[i].name;
        const textWidth = ctx.measureText(text).width;
        ctx.fillText(text, -textWidth / 2, 0);
        ctx.restore();
    }

    // Draw center circle
    ctx.beginPath();
    ctx.arc(250, 250, insideRadius - 5, 0, Math.PI * 2, false);
    ctx.fillStyle = 'white';
    ctx.fill();

    // Draw arrow/pointer
    drawArrow();
}

// Draw arrow pointer
function drawArrow() {
    ctx.fillStyle = '#f5576c';
    ctx.beginPath();
    ctx.moveTo(250 - 15, 250 - 240);
    ctx.lineTo(250 + 15, 250 - 240);
    ctx.lineTo(250, 250 - 210);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// Spin the wheel
function spin() {
    spinning = true;
    document.getElementById('spinWheelBtn').disabled = true;
    document.getElementById('selectedTopic').innerHTML = '';

    // Random spin duration between 3-5 seconds
    spinTimeTotal = Math.random() * 2000 + 3000;
    spinTime = 0;

    // Random final angle
    const spinAngle = Math.random() * 10 + 10;
    spinAngleStart = Math.random() * 10 + 10;

    rotateWheel();
}

// Rotate wheel animation
function rotateWheel() {
    spinTime += 30;
    if (spinTime >= spinTimeTotal) {
        stopRotateWheel();
        return;
    }

    const spinAngle = spinAngleStart - easeOut(spinTime, 0, spinAngleStart, spinTimeTotal);
    startAngle += (spinAngle * Math.PI / 180);
    drawWheel();
    spinTimeout = setTimeout(rotateWheel, 30);
}

// Stop wheel rotation
function stopRotateWheel() {
    clearTimeout(spinTimeout);

    // Calculate which topic was selected
    const degrees = startAngle * 180 / Math.PI + 90;
    const arcd = arc * 180 / Math.PI;
    const index = Math.floor((360 - degrees % 360) / arcd);
    const selectedTopic = topics[index];

    // Display selected topic
    const selectedDiv = document.getElementById('selectedTopic');
    selectedDiv.innerHTML = `
        <div>
            <strong>Ausgewähltes Thema:</strong><br>
            ${selectedTopic.name}<br>
            <small>${selectedTopic.subtitle}</small>
        </div>
    `;

    // Highlight the corresponding card
    highlightTopicCard(selectedTopic.id);

    spinning = false;
    document.getElementById('spinWheelBtn').disabled = false;
}

// Easing function
function easeOut(t, b, c, d) {
    const ts = (t /= d) * t;
    const tc = ts * t;
    return b + c * (tc + -3 * ts + 3 * t);
}

// Highlight selected topic card
function highlightTopicCard(topicId) {
    // Remove previous highlights
    const cards = document.querySelectorAll('.topic-card');
    cards.forEach(card => {
        card.classList.remove('highlighted');
        card.classList.remove('active');
    });

    // Find and highlight the selected card
    const selectedCard = document.querySelector(`.topic-card[data-topic="${topicId}"]`);
    if (selectedCard) {
        setTimeout(() => {
            selectedCard.classList.add('highlighted');
            selectedCard.classList.add('active');

            // Scroll to the card
            selectedCard.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Remove highlight animation after it completes
            setTimeout(() => {
                selectedCard.classList.remove('highlighted');
            }, 4500);
        }, 500);
    }
}

// Redraw wheel when modal opens
document.getElementById('spinBtn').addEventListener('click', function() {
    setTimeout(() => {
        drawWheel();
    }, 100);
});
