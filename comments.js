// --- API-based comments (Node.js backend) ---

async function getComments() {
  try {
    const res = await fetch("/api/comments");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function makeStars(rating) {
  const r = Math.max(1, Math.min(5, Number(rating) || 5));
  const div = document.createElement("div");
  div.className = "stars";
  div.setAttribute("aria-label", `Оценка: ${r} из 5`);
  for (let i = 1; i <= 5; i++) {
    const s = document.createElement("span");
    s.className = i <= r ? "star filled" : "star";
    s.textContent = "★";
    div.appendChild(s);
  }
  return div;
}

function createCommentNode(comment) {
  const div = document.createElement("div");
  div.className = "comment";

  const header = document.createElement("div");
  header.className = "comment-header";

  const strong = document.createElement("strong");
  strong.textContent = comment.name;

  header.appendChild(strong);
  header.appendChild(makeStars(comment.rating));

  const p = document.createElement("p");
  p.textContent = comment.text;

  div.appendChild(header);
  div.appendChild(p);
  return div;
}

async function renderComments() {
  const block = document.getElementById("comments");
  if (!block) return;

  block.innerHTML = "";
  const items = await getComments();
  if (items.length === 0) {
    const empty = document.createElement("p");
    empty.style.opacity = "0.85";
    empty.textContent = "Пока нет отзывов — будьте первым!";
    block.appendChild(empty);
    return;
  }

  items.forEach(c => block.appendChild(createCommentNode(c)));
}

const btn = document.getElementById("sendBtn");
if (btn) {
  btn.addEventListener("click", async () => {
    const nameEl  = document.getElementById("name");
    const emailEl = document.getElementById("email");
    const textEl  = document.getElementById("message");
    const errors  = document.getElementById("errors");
    if (!nameEl || !emailEl || !textEl || !errors) return;

    const name   = nameEl.value.trim();
    const email  = emailEl.value.trim();
    const text   = textEl.value.trim();
    const ratingEl = document.querySelector('input[name="rating"]:checked');
    const rating = Number(ratingEl ? ratingEl.value : 5);

    errors.textContent = "";
    errors.style.color = "#ffb3ff";

    // Send to server
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, text, rating })
      });

      const data = await res.json();

      if (!res.ok) {
        errors.textContent = data.error || "Ошибка сервера";
        return;
      }
    } catch {
      errors.textContent = "Не удалось подключиться к серверу";
      return;
    }

    nameEl.value  = "";
    emailEl.value = "";
    textEl.value  = "";

    errors.style.color = "#b6ffb3";
    errors.textContent = "Отзыв добавлен!";

    await renderComments();
    window.dispatchEvent(new Event("comments:updated"));
  });

  renderComments();
}

// Keep CommentsAPI for slider.js compatibility
window.CommentsAPI = {
  getComments,
  renderComments
};
