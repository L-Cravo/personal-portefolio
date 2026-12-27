/* Portefólio de Mérito — Lourenço Cravo */
(function () {
  "use strict";

  /* ---------- Tema claro/escuro ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById("themeToggle");
  function setTheme(t) {
    root.setAttribute("data-theme", t);
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("theme"); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- Nav: sombra ao fazer scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu móvel ---------- */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  });
  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      links.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Reveal ao entrar no ecrã ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Lightbox para fotos ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");
  var cardFocus = null;
  var cardFocusClose = null;
  var cardFocusContent = null;
  var cardFocusReturn = null;
  var previousBodyOverflow = "";
  var inertBackground = [];

  function layoutBoard(board) {
    var cards = Array.prototype.slice.call(board.querySelectorAll(".board-card"));
    var styles = window.getComputedStyle(board);
    var columns = styles.gridTemplateColumns.trim().split(/\s+/).length;
    var rowHeight = parseFloat(styles.gridAutoRows);
    var rowGap = parseFloat(styles.rowGap);
    var nextRows = Array(columns).fill(1);

    cards.forEach(function (card) {
      var preferredColumn = parseInt(card.getAttribute("data-board-column"), 10) - 1;
      var hasPreferredColumn = preferredColumn >= 0 && preferredColumn < columns;
      var column = hasPreferredColumn ? preferredColumn : 0;
      if (!hasPreferredColumn) {
        for (var i = 1; i < columns; i++) {
          if (nextRows[i] < nextRows[column]) column = i;
        }
      }

      var span = Math.ceil((card.getBoundingClientRect().height + rowGap) / (rowHeight + rowGap));
      card.style.gridColumn = String(column + 1);
      card.style.gridRow = nextRows[column] + " / span " + span;
      nextRows[column] += span;
    });
  }

  document.addEventListener("click", function (e) {
    var image = e.target instanceof Element ? e.target.closest(".photo-thumb img") : null;
    if (!image) return;

    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    if (cardFocus && cardFocus.classList.contains("open")) lightbox.inert = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    if (cardFocus && cardFocus.classList.contains("open")) {
      lightbox.inert = true;
      document.body.style.overflow = "hidden";
      cardFocusClose.focus();
    } else {
      document.body.style.overflow = "";
    }
  }
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  function closeCardFocus() {
    if (!cardFocus || !cardFocus.classList.contains("open")) return;
    cardFocus.classList.remove("open");
    cardFocus.setAttribute("aria-hidden", "true");
    cardFocus.setAttribute("inert", "");
    inertBackground.forEach(function (item) {
      item.element.inert = item.wasInert;
    });
    inertBackground = [];
    document.body.style.overflow = previousBodyOverflow;
    if (cardFocusReturn) cardFocusReturn.focus();
    cardFocusReturn = null;
  }

  var boards = document.querySelectorAll(".board");
  if (boards.length) {
    cardFocus = document.createElement("div");
    cardFocus.className = "card-focus";
    cardFocus.setAttribute("role", "dialog");
    cardFocus.setAttribute("aria-modal", "true");
    cardFocus.setAttribute("aria-hidden", "true");
    cardFocus.setAttribute("inert", "");

    var panel = document.createElement("div");
    panel.className = "card-focus-panel";
    cardFocusClose = document.createElement("button");
    cardFocusClose.className = "card-focus-close";
    cardFocusClose.type = "button";
    cardFocusClose.setAttribute("aria-label", "Fechar cartão");
    cardFocusClose.textContent = "×";
    cardFocusContent = document.createElement("div");
    cardFocusContent.className = "card-focus-content";
    panel.appendChild(cardFocusClose);
    panel.appendChild(cardFocusContent);
    cardFocus.appendChild(panel);
    document.body.appendChild(cardFocus);

    var boardResizeObserver = "ResizeObserver" in window ? new ResizeObserver(function (entries) {
      var changedBoards = new Set();
      entries.forEach(function (entry) {
        var board = entry.target.closest(".board");
        if (board) changedBoards.add(board);
      });
      changedBoards.forEach(layoutBoard);
    }) : null;

    function openCardFocus(card) {
      var title = card.querySelector("h3");
      var expanded = card.cloneNode(true);
      expanded.classList.remove("reveal", "visible");
      expanded.style.removeProperty("grid-column");
      expanded.style.removeProperty("grid-row");
      expanded.querySelectorAll(".card-expand").forEach(function (button) {
        button.remove();
      });
      cardFocusContent.replaceChildren(expanded);
      cardFocus.setAttribute("aria-label", title ? "Vista ampliada: " + title.textContent : "Vista ampliada do cartão");
      cardFocus.removeAttribute("aria-hidden");
      cardFocus.removeAttribute("inert");
      cardFocusReturn = card.querySelector(".card-expand") || card;
      previousBodyOverflow = document.body.style.overflow;
      inertBackground = Array.prototype.filter.call(document.body.children, function (element) {
        return element !== cardFocus && element !== lightbox;
      }).map(function (element) {
        var wasInert = element.inert;
        element.inert = true;
        return { element: element, wasInert: wasInert };
      });
      document.body.style.overflow = "hidden";
      cardFocus.classList.add("open");
      cardFocusClose.focus();
    }

    cardFocusClose.addEventListener("click", closeCardFocus);
    cardFocus.addEventListener("click", function (e) {
      if (e.target === cardFocus) closeCardFocus();
    });

    boards.forEach(function (board) {
      board.querySelectorAll(".board-card").forEach(function (card) {
        var title = card.querySelector("h3");
        var meta = card.querySelector(".entry-meta");
        if (!meta) return;

        var expandButton = document.createElement("button");
        expandButton.className = "card-expand";
        expandButton.type = "button";
        expandButton.textContent = "Expandir ↗";
        expandButton.setAttribute("aria-label", title ? "Abrir em vista ampliada: " + title.textContent : "Abrir cartão em vista ampliada");
        expandButton.addEventListener("click", function () {
          openCardFocus(card);
        });
        meta.appendChild(expandButton);

        if (boardResizeObserver) boardResizeObserver.observe(card);
      });
      layoutBoard(board);

      board.addEventListener("click", function (e) {
        if (!(e.target instanceof Element)) return;
        var card = e.target.closest(".board-card");
        if (!card || !board.contains(card) || e.target.closest("a, button, input, select, textarea, iframe, audio, video, .photo-thumb")) return;
        openCardFocus(card);
      });

    });

    window.addEventListener("resize", function () {
      boards.forEach(layoutBoard);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lightbox.classList.contains("open")) closeLightbox();
      else if (cardFocus) closeCardFocus();
    }

    if (e.key !== "Tab") return;
    if (lightbox.classList.contains("open")) {
      e.preventDefault();
      lightboxClose.focus();
      return;
    }
    if (!cardFocus || !cardFocus.classList.contains("open")) return;

    var focusable = cardFocus.querySelectorAll("button:not([disabled]), a[href], iframe, audio[controls], video[controls], [tabindex]:not([tabindex='-1'])");
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------- Ano no rodapé ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
