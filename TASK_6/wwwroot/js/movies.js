const elements = {
    locale: document.getElementById("locale"),
    seed: document.getElementById("seed"),
    randomSeed: document.getElementById("randomSeed"),
    likes: document.getElementById("likes"),
    likesValue: document.getElementById("likesValue"),
    reviews: document.getElementById("reviews"),
    tableMode: document.getElementById("tableMode"),
    galleryMode: document.getElementById("galleryMode"),
    tableContainer: document.getElementById("tableContainer"),
    galleryContainer: document.getElementById("galleryContainer"),
    movieTable: document.getElementById("movieTable"),
    previousPage: document.getElementById("previousPage"),
    nextPage: document.getElementById("nextPage"),
    pageNumber: document.getElementById("pageNumber"),
    loading: document.getElementById("loading"),
    errorMessage: document.getElementById("errorMessage"),
    scrollSentinel: document.getElementById("scrollSentinel")
};

const state = {
    page: 1,
    mode: "table",
    loading: false,
    controller: null,
    version: 0
};

let debounceTimer;

function getParameters() {
    return new URLSearchParams({
        locale: elements.locale.value,
        seed: elements.seed.value,
        likes: elements.likes.value,
        reviews: elements.reviews.value,
        page: state.page
    });
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.remove("d-none");
}

function hideError() {
    elements.errorMessage.classList.add("d-none");
}

function setLoading(value) {
    state.loading = value;

    elements.loading.classList.toggle("d-none", !value);

    elements.previousPage.disabled =
        value || state.page === 1;

    elements.nextPage.disabled = value;
}

function validateParameters() {
    const seed = Number(elements.seed.value);
    const reviews = Number(elements.reviews.value);

    return elements.seed.value !== "" &&
        elements.reviews.value !== "" &&
        Number.isSafeInteger(seed) &&
        seed >= 0 &&
        seed <= 281474976710655 &&
        Number.isFinite(reviews) &&
        reviews >= 0 &&
        reviews <= 10;
}

async function loadMovies(append = false) {
    if (!validateParameters()) {
        showError("Please enter valid generation parameters.");
        return;
    }

    state.controller?.abort();

    const controller = new AbortController();
    state.controller = controller;

    const version = ++state.version;

    hideError();
    setLoading(true);

    try {
        const response = await fetch(
            `/api/movies?${getParameters()}`,
            { signal: controller.signal }
        );

        if (!response.ok) {
            throw new Error("Failed to load movies.");
        }

        const data = await response.json();

        if (version !== state.version) return;

        if (state.mode === "table") {
            renderTable(data.movies);
        } else {
            renderGallery(data.movies, append);
        }

        elements.pageNumber.textContent =
            `Page ${state.page}`;

    } catch (error) {
        if (error.name !== "AbortError" &&
            version === state.version) {

            if (append) state.page--;

            console.error("Movie loading error:", error);

            showError(
                "Unable to load movies. Please check your connection and try again."
            );
        }
    } finally {
        if (version === state.version) {
            setLoading(false);
        }
    }
}

function createPoster(movie) {
    const scene = movie.trailer.scenes.find(
        scene => scene.type === "video" && scene.videoUrl
    );

    return `
        <div class="movie-poster">

            ${scene ? `
                <video class="poster-video"
                       src="${escapeHtml(scene.videoUrl)}"
                       preload="none"
                       muted
                       playsinline
                       aria-hidden="true"
                       style="filter: ${escapeHtml(scene.filter)}">
                </video>
            ` : ""}

            <div class="poster-overlay"></div>

            <div class="poster-content">
                <h3>${escapeHtml(movie.title)}</h3>
                <span>${movie.year}</span>

                <button type="button"
                        class="btn btn-light play-trailer mt-3">
                    ▶ Play trailer
                </button>
            </div>

        </div>
    `;
}

function createReviews(movie) {
    if (movie.reviews.length === 0) {
        return `<p class="text-muted">No reviews yet.</p>`;
    }

    return movie.reviews.map(review => `
        <div class="review-item">
            <div class="review-author">
                ${escapeHtml(review.author)}
            </div>

            <div>${escapeHtml(review.text)}</div>
        </div>
    `).join("");
}

function createDetails(movie) {
    return `
        <div class="movie-details">
            <div class="details-layout">

                <div>
                    ${createPoster(movie)}
                </div>

                <div>
                    <h4>${escapeHtml(movie.title)}</h4>

                    <p>
                        ${escapeHtml(movie.genre)}
                        · ${movie.year}
                    </p>

                    <p>
                        <strong>Actors:</strong>
                        ${escapeHtml(movie.actors.join(", "))}
                    </p>

                    <div class="likes-count">
                        ♥ ${movie.likes} likes
                    </div>

                    <h5>Reviews (${movie.reviews.length})</h5>

                    ${createReviews(movie)}
                </div>

            </div>
        </div>
    `;
}

function renderTable(movies) {
    elements.movieTable.innerHTML = "";

    movies.forEach(movie => {
        const row = document.createElement("tr");

        row.className = "movie-row";
        row.tabIndex = 0;
        row.setAttribute("aria-expanded", "false");

        row.innerHTML = `
            <td>${movie.index}</td>
            <td><strong>${escapeHtml(movie.title)}</strong></td>
            <td>${escapeHtml(movie.actors.join(", "))}</td>
            <td>${movie.year}</td>
            <td>${escapeHtml(movie.genre)}</td>
        `;

        const detailsRow = document.createElement("tr");

        detailsRow.className = "d-none";

        detailsRow.innerHTML = `
            <td colspan="5" class="p-0">
                ${createDetails(movie)}
            </td>
        `;

        function toggleDetails() {
            detailsRow.classList.toggle("d-none");

            row.setAttribute(
                "aria-expanded",
                String(!detailsRow.classList.contains("d-none"))
            );
        }

        row.addEventListener("click", toggleDetails);

        row.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleDetails();
            }
        });

        bindTrailer(detailsRow, movie);

        elements.movieTable.append(row, detailsRow);
    });

    initializePosters(elements.movieTable);

}

function renderGallery(movies, append) {
    if (!append) {
        elements.galleryContainer.innerHTML = "";
    }

    movies.forEach(movie => {
        const card = document.createElement("article");

        card.className = "movie-card";

        card.innerHTML = `
            ${createPoster(movie)}

            <div class="movie-card-body">

                <small class="text-muted">
                    #${movie.index}
                </small>

                <h5>${escapeHtml(movie.title)}</h5>

                <p>
                    ${movie.year} · ${escapeHtml(movie.genre)}
                </p>

                <p>
                    ${escapeHtml(movie.actors.join(", "))}
                </p>

                <button type="button"
                        class="btn btn-outline-primary details-button">
                    Show details
                </button>

                <div class="gallery-details d-none">

                    <div class="likes-count">
                        ♥ ${movie.likes} likes
                    </div>

                    <h6>Reviews (${movie.reviews.length})</h6>

                    ${createReviews(movie)}

                </div>
            </div>
        `;

        const button = card.querySelector(".details-button");
        const details = card.querySelector(".gallery-details");

        button.addEventListener("click", () => {
            details.classList.toggle("d-none");

            button.textContent =
                details.classList.contains("d-none")
                    ? "Show details"
                    : "Hide details";
        });

        bindTrailer(card, movie);

        elements.galleryContainer.appendChild(card);

        initializePosters(card);
    });
}

function bindTrailer(container, movie) {
    const button = container.querySelector(".play-trailer");

    button.addEventListener("click", () => {
        playTrailer(movie);
    });
}

const trailerPlayer = {
    dialog: document.getElementById("trailerDialog"),
    title: document.getElementById("trailerTitle"),
    video: document.getElementById("trailerVideo"),
    text: document.getElementById("trailerText"),
    audio: document.getElementById("trailerAudio"),
    progress: document.getElementById("trailerProgressBar"),
    close: document.getElementById("closeTrailer"),
    version: 0,
    timer: null
};

function stopTrailer() {
    trailerPlayer.version++;

    clearInterval(trailerPlayer.timer);

    trailerPlayer.video.pause();
    trailerPlayer.video.removeAttribute("src");
    trailerPlayer.video.load();

    trailerPlayer.audio.pause();
    trailerPlayer.audio.removeAttribute("src");
    trailerPlayer.audio.load();

    trailerPlayer.progress.style.width = "0%";
}

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function playTrailer(movie) {
    stopTrailer();

    const version = trailerPlayer.version;
    const trailer = movie.trailer;

    trailerPlayer.title.textContent = movie.title;

    if (!trailerPlayer.dialog.open) {
        trailerPlayer.dialog.showModal();
    }

    trailerPlayer.video.style.display = "none";
    trailerPlayer.text.style.display = "flex";
    trailerPlayer.text.textContent = movie.title;

    if (trailer.audioUrl) {
        trailerPlayer.audio.src = trailer.audioUrl;
        trailerPlayer.audio.volume = 0.35;
        trailerPlayer.audio.loop = true;

        trailerPlayer.audio.play().catch(() => { });
    }

    const totalDuration = trailer.scenes.reduce(
        (sum, scene) => sum + scene.duration, 0
    );

    const startTime = performance.now();

    trailerPlayer.timer = setInterval(() => {
        const elapsed =
            (performance.now() - startTime) / 1000;

        const progress = Math.min(
            elapsed / totalDuration * 100, 100
        );

        trailerPlayer.progress.style.width =
            `${progress}%`;

    }, 50);

    for (const scene of trailer.scenes) {
        if (version !== trailerPlayer.version) return;

        if (scene.type === "text") {
            showTextScene(scene);
        } else if (scene.type === "video") {
            showVideoScene(scene);
        }

        await wait(scene.duration * 1000);
    }

    if (version !== trailerPlayer.version) return;

    clearInterval(trailerPlayer.timer);

    trailerPlayer.video.pause();
    trailerPlayer.audio.pause();

    trailerPlayer.progress.style.width = "100%";

    trailerPlayer.video.style.display = "none";
    trailerPlayer.text.style.display = "flex";
    trailerPlayer.text.className = "trailer-text";
    trailerPlayer.text.textContent = movie.title;
}

function showTextScene(scene) {
    trailerPlayer.video.pause();
    trailerPlayer.video.style.display = "none";

    const text = trailerPlayer.text;

    text.style.display = "flex";
    text.textContent = scene.text;
    text.className = "trailer-text";

    void text.offsetWidth;

    if (scene.animation) {
        text.classList.add(
            `animation-${scene.animation}`
        );
    }
}

function showVideoScene(scene) {
    const video = trailerPlayer.video;

    video.pause();

    trailerPlayer.text.style.display = "none";

    if (!scene.videoUrl) {
        trailerPlayer.text.textContent =
            "Video unavailable";

        trailerPlayer.text.style.display = "flex";
        video.style.display = "none";
        return;
    }

    video.src = scene.videoUrl;
    video.style.display = "block";
    video.style.filter = scene.filter || "none";
    video.style.transform = `scale(${scene.scale})`;

    video.playbackRate = scene.playbackRate;
    video.loop = true;
    video.className = "";

    void video.offsetWidth;

    if (scene.transition) {
        video.classList.add(
            `transition-${scene.transition}`
        );
    }

    const version = trailerPlayer.version;
    const source = video.src;

    video.play().catch(error => {
        if (error.name === "AbortError" ||
            version !== trailerPlayer.version ||
            video.src !== source) {
            return;
        }

        console.error("Video playback error:", error);

        video.style.display = "none";

        trailerPlayer.text.textContent =
            "Unable to play this scene.";

        trailerPlayer.text.style.display = "flex";
    });
}

trailerPlayer.close.addEventListener("click", () => {
    trailerPlayer.dialog.close();
});

trailerPlayer.dialog.addEventListener("close", () => {
    stopTrailer();
});

function resetMovies() {
    state.controller?.abort();
    state.version++;
    state.page = 1;

    elements.movieTable.innerHTML = "";
    elements.galleryContainer.innerHTML = "";
    elements.pageNumber.textContent = "Page 1";

    setLoading(false);

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    loadMovies();
}

function scheduleReload() {
    clearTimeout(debounceTimer);

    state.controller?.abort();
    state.version++;
    setLoading(false);

    debounceTimer = setTimeout(resetMovies, 250);
}

function changeMode(mode) {
    if (state.mode === mode) return;

    clearTimeout(debounceTimer);

    state.mode = mode;

    const isTable = mode === "table";

    elements.tableContainer.classList.toggle(
        "d-none", !isTable
    );

    elements.galleryContainer.classList.toggle(
        "d-none", isTable
    );

    elements.tableMode.className = isTable
        ? "btn btn-primary"
        : "btn btn-outline-primary";

    elements.galleryMode.className = isTable
        ? "btn btn-outline-primary"
        : "btn btn-primary";

    resetMovies();
}

async function loadLocales() {
    const response = await fetch("/api/movies/locales");

    if (!response.ok) {
        throw new Error("Failed to load languages.");
    }

    const locales = await response.json();

    const displayNames = new Intl.DisplayNames(
        ["en"], { type: "language" }
    );

    locales.forEach(locale => {
        const option = document.createElement("option");

        option.value = locale;
        option.textContent =
            displayNames.of(locale.replaceAll("_", "-"));

        elements.locale.appendChild(option);
    });

    if (locales.includes("en_US")) {
        elements.locale.value = "en_US";
    }
}

async function generateRandomSeed() {
    try {
        const response = await fetch("/api/movies/seed");

        if (!response.ok) {
            throw new Error("Failed to generate seed.");
        }

        const data = await response.json();

        elements.seed.value = data.seed;

        scheduleReload();

    } catch (error) {
        console.error("Seed generation error:", error);

        showError(
            "Unable to generate a new seed. Please try again or enter a seed manually."
        );
    }
}

elements.locale.addEventListener("change", scheduleReload);
elements.seed.addEventListener("input", scheduleReload);
elements.reviews.addEventListener("input", scheduleReload);

elements.likes.addEventListener("input", () => {
    elements.likesValue.textContent = elements.likes.value;

    scheduleReload();
});

elements.randomSeed.addEventListener(
    "click", generateRandomSeed
);

elements.tableMode.addEventListener("click", () => {
    changeMode("table");
});

elements.galleryMode.addEventListener("click", () => {
    changeMode("gallery");
});

elements.previousPage.addEventListener("click", () => {
    if (state.page > 1 && !state.loading) {
        state.page--;
        loadMovies();
    }
});

elements.nextPage.addEventListener("click", () => {
    if (!state.loading) {
        state.page++;
        loadMovies();
    }
});

const observer = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting &&
        state.mode === "gallery" &&
        !state.loading &&
        validateParameters()) {

        state.page++;
        loadMovies(true);
    }
}, {
    rootMargin: "200px"
});

async function initialize() {
    try {
        await loadLocales();
        await loadMovies();

        observer.observe(elements.scrollSentinel);

    } catch (error) {
        console.error("Initialization error:", error);

        showError(
            "Unable to initialize the application. Please refresh the page to try again."
        );
    }
}

const posterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const video = entry.target;

        posterObserver.unobserve(video);

        video.addEventListener("loadedmetadata", () => {
            video.currentTime = Math.min(
                1, video.duration / 2
            );
        }, { once: true });

        video.preload = "auto";
        video.load();
    });
}, {
    rootMargin: "100px"
});

function initializePosters(container) {
    container.querySelectorAll(".poster-video")
        .forEach(video => {
            posterObserver.observe(video);
        });
}

initialize();