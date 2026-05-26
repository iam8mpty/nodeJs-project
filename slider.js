const wrapper = document.getElementById("sliderWrapper");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

if (wrapper && prevBtn && nextBtn) {
    let index = 0;
    let slidesPerView = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;

    function safeText(text) {
        return String(text ?? "");
    }

    function createStars(rating) {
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

    async function readComments() {
        return window.CommentsAPI?.getComments ? await window.CommentsAPI.getComments() : [];
    }

    function buildSlides(comments) {
        wrapper.innerHTML = "";

        if (comments.length === 0) {
            const slide = document.createElement("div");
            slide.className = "slide";
            slide.innerHTML = `
                <div class="review">
                    <div class="review-text">Пока нет отзывов</div>
                    <div class="review-author">Добавьте первый на странице «Отзывы»</div>
                </div>
            `;
            wrapper.appendChild(slide);
            return;
        }

        comments.forEach(c => {
            const slide = document.createElement("div");
            slide.className = "slide";

            const review = document.createElement("div");
            review.className = "review";

            const text = document.createElement("div");
            text.className = "review-text";
            text.textContent = safeText(c.text);

            const author = document.createElement("div");
            author.className = "review-author";
            author.textContent = safeText(c.name);

            review.appendChild(createStars(c.rating));
            review.appendChild(text);
            review.appendChild(author);
            slide.appendChild(review);
            wrapper.appendChild(slide);
        });
    }

    function clampIndex(comments) {
        const maxIndex = Math.max(0, comments.length - slidesPerView);
        if (index > maxIndex) index = maxIndex;
        if (index < 0) index = 0;
        return maxIndex;
    }

    function updateButtons(maxIndex) {
        prevBtn.disabled = index <= 0;
        nextBtn.disabled = index >= maxIndex;
    }

    function applyTransform() {
        const step = 100 / slidesPerView; // 50% на десктопе, 100% на мобиле
        wrapper.style.transform = `translateX(-${index * step}%)`;
    }

    async function render() {
        const comments = await readComments();
        buildSlides(comments);
        const maxIndex = clampIndex(comments);
        updateButtons(maxIndex);
        applyTransform();
    }

    prevBtn.addEventListener("click", () => {
        index -= 1;
        render();
    });

    nextBtn.addEventListener("click", () => {
        index += 1;
        render();
    });

    window.addEventListener("resize", () => {
        const newSpv = window.matchMedia("(max-width: 700px)").matches ? 1 : 2;
        if (newSpv !== slidesPerView) {
            slidesPerView = newSpv;
            render();
        }
    });

    window.addEventListener("comments:updated", async () => {
        render();
    });

    render();
}
