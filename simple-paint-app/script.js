const canvas = document.getElementById('paintCanvas');
const ctx = canvas.getContext('2d');
const resetBtn = document.getElementById('resetBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const circleCount = document.getElementById('circleCount');

let isDrawing = false;
let startX = 0;
let startY = 0;

let circles = [];
let redoStack = [];
let lastMessage = "";
let messageTimer = null;

function getRandomColor() {
  const colors = ['red', 'green', 'blue', 'purple', 'orange', 'teal', 'pink', 'brown','yellow','light green'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function drawCircle(x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function redrawCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const circle of circles) {
    drawCircle(circle.x, circle.y, circle.radius, circle.color);
  }
  drawHitMiss();
  updateCounter();
}

function updateCounter() {
  circleCount.textContent = `Circles: ${circles.length}`;
}

function drawHitMiss() {
  if (lastMessage) {
    ctx.fillStyle = "#ffffffcc"; 
    ctx.fillRect(canvas.width / 2 - 60, 20, 120, 40);
    ctx.font = "24px Arial";
    ctx.fillStyle = lastMessage === "Hit" ? "green" : "red";
    ctx.textAlign = "center";
    ctx.fillText(lastMessage, canvas.width / 2, 50);
  }
}

canvas.addEventListener('mousedown', (e) => {
  isDrawing = true;
  const rect = canvas.getBoundingClientRect();
  startX = e.clientX - rect.left;
  startY = e.clientY - rect.top;
});

canvas.addEventListener('mouseup', (e) => {
  if (!isDrawing) return;
  isDrawing = false;
  const rect = canvas.getBoundingClientRect();
  const endX = e.clientX - rect.left;
  const endY = e.clientY - rect.top;

  const dx = endX - startX;
  const dy = endY - startY;
  const radius = Math.sqrt(dx * dx + dy * dy);
  const color = getRandomColor();

  drawCircle(startX, startY, radius, color);
  circles.push({ x: startX, y: startY, radius, color });
  redoStack = [];
  updateCounter();
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  let hit = false;

  for (const circle of circles) {
    const dx = mouseX - circle.x;
    const dy = mouseY - circle.y;
    if (Math.sqrt(dx * dx + dy * dy) <= circle.radius) {
      hit = true;
      break;
    }
  }
  

  lastMessage = hit ? "Hit" : "Miss";
  redrawCanvas();

  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    lastMessage = "";
    redrawCanvas();
  }, 1000);
});

canvas.addEventListener('dblclick', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

 
  for (let i = circles.length - 1; i >= 0; i--) {
    const circle = circles[i];
    const dx = mouseX - circle.x;
    const dy = mouseY - circle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= circle.radius) {
      circles.splice(i, 1); 
      redrawCanvas();       
      return;               
    }
  }
});



undoBtn.addEventListener('click', () => {
  if (circles.length > 0) {
    const last = circles.pop();
    redoStack.push(last);
    redrawCanvas();
  }
});

redoBtn.addEventListener('click', () => {
  if (redoStack.length > 0) {
    const restored = redoStack.pop();
    circles.push(restored);
    redrawCanvas();
  }
});

resetBtn.addEventListener('click', () => {
  circles = [];
  redoStack = [];
  lastMessage = "";
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateCounter();
});
