const MODULE_ORDER = [
  "stock-basics",
  "risk-return",
  "pe",
  "roe",
  "revenue-growth",
  "free-cash-flow",
  "dcf"
];

const MODULE_META = {
  "stock-basics": { title: "Stock Basics", href: "course-stock-basics.html" },
  "risk-return": { title: "Risk vs Reward", href: "course-risk-return.html" },
  pe: { title: "P/E Ratio", href: "course-pe.html" },
  roe: { title: "ROE", href: "course-roe.html" },
  "revenue-growth": { title: "Revenue Growth", href: "course-revenue-growth.html" },
  "free-cash-flow": { title: "Free Cash Flow", href: "course-free-cash-flow.html" },
  dcf: { title: "DCF", href: "course-dcf.html" }
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCompleted() {
  const values = readJSON("completedModules", []);
  return new Set(values.filter(function (id) { return MODULE_ORDER.includes(id); }));
}

function saveCompleted(set) {
  writeJSON("completedModules", Array.from(set));
}

function getPath() {
  const values = readJSON("learningPath", []);
  return values.filter(function (id) { return MODULE_ORDER.includes(id); });
}

function getNextPathStep() {
  const completed = getCompleted();
  const path = getPath();
  for (let i = 0; i < path.length; i += 1) {
    if (!completed.has(path[i])) {
      return path[i];
    }
  }
  return null;
}

function getNextAfter(moduleId) {
  const path = getPath();
  const list = path.length ? path : MODULE_ORDER;
  const idx = list.indexOf(moduleId);
  if (idx === -1 || idx === list.length - 1) {
    return null;
  }
  return list[idx + 1];
}

function getSimulatorUrl() {
  const raw = localStorage.getItem("simulatorUrl") || "";
  return raw.trim();
}

function setSimulatorLinks() {
  const url = getSimulatorUrl();
  document.querySelectorAll("[data-simulator-link]").forEach(function (link) {
    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }
    if (url) {
      link.href = url;
      link.classList.remove("hidden");
      link.removeAttribute("aria-disabled");
      link.style.pointerEvents = "auto";
      link.style.opacity = "1";
    } else {
      link.href = "courses.html#simulator-settings";
      link.setAttribute("aria-disabled", "true");
      link.style.pointerEvents = "none";
      link.style.opacity = "0.45";
    }
  });
}

function setupSimulatorSettings() {
  const input = document.getElementById("simulator-url-input");
  const save = document.getElementById("simulator-url-save");
  const status = document.getElementById("simulator-url-status");
  if (!input || !save || !status) {
    return;
  }

  const current = getSimulatorUrl();
  if (current) {
    input.value = current;
    status.textContent = "Saved simulator link is active.";
  }

  save.addEventListener("click", function () {
    const value = input.value.trim();
    localStorage.setItem("simulatorUrl", value);
    status.textContent = value
      ? "Simulator link saved. Completion buttons now open simulator practice."
      : "Simulator link cleared. Add a URL/path to enable practice handoff.";
    setSimulatorLinks();
  });
}

function updateProgress() {
  const fill = document.getElementById("progress-fill");
  const percent = document.getElementById("progress-percent");
  const caption = document.getElementById("progress-caption");
  if (!fill || !percent || !caption) {
    return;
  }

  const done = getCompleted().size;
  const total = MODULE_ORDER.length;
  const pct = Math.round((done / total) * 100);

  fill.style.width = pct + "%";
  percent.textContent = pct + "%";
  caption.textContent = done + " of " + total + " modules complete.";
}

function updateCourseCompleteCards() {
  const isComplete = getCompleted().size === MODULE_ORDER.length;
  document.querySelectorAll("#course-complete-card").forEach(function (card) {
    card.classList.toggle("hidden", !isComplete);
  });
}

function updateNextStepLinks() {
  const next = getNextPathStep();
  document.querySelectorAll("[data-next-step-link]").forEach(function (link) {
    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }
    if (next) {
      link.href = MODULE_META[next].href;
      link.textContent = "Continue Next Module: " + MODULE_META[next].title;
    } else {
      link.href = getSimulatorUrl() || "courses.html#simulator-settings";
      link.textContent = getSimulatorUrl()
        ? "Course Complete: Practice In Simulator"
        : "Course Complete: Set Simulator Link";
    }
  });
}

function setupPlacementQuiz() {
  const form = document.getElementById("placement-quiz");
  if (!form) {
    return;
  }

  const output = document.getElementById("placement-result");
  const nextButton = document.getElementById("start-path");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const moduleScores = {};
    MODULE_ORDER.forEach(function (moduleId) {
      moduleScores[moduleId] = { correct: 0, total: 0 };
    });

    const questions = form.querySelectorAll("fieldset").length;
    const answered = form.querySelectorAll("input[type='radio']:checked").length;
    if (answered < questions) {
      output.textContent = "Answer every question to build your branch path.";
      output.className = "result badge fail";
      return;
    }

    form.querySelectorAll("input[type='radio']:checked").forEach(function (input) {
      const moduleId = input.dataset.module;
      if (!moduleScores[moduleId]) {
        return;
      }
      moduleScores[moduleId].total += 1;
      if (input.dataset.correct === "true") {
        moduleScores[moduleId].correct += 1;
      }
    });

    const need = [];
    MODULE_ORDER.forEach(function (moduleId) {
      const score = moduleScores[moduleId];
      const pct = score.total ? Math.round((score.correct / score.total) * 100) : 0;
      if (pct < 75) {
        need.push(moduleId);
      }
    });

    const path = need.length ? need : MODULE_ORDER.slice();
    writeJSON("learningPath", path);

    output.textContent = "Path generated. First step: " + MODULE_META[path[0]].title;
    output.className = "result badge pass";

    if (nextButton) {
      nextButton.classList.remove("hidden");
      nextButton.href = "levels.html";
    }

    updateNextStepLinks();
    renderPath();
  });
}

function renderPath() {
  const container = document.getElementById("path-container");
  if (!container) {
    return;
  }

  const path = getPath();
  const completed = getCompleted();
  const list = path.length ? path : MODULE_ORDER;
  container.innerHTML = "";

  list.forEach(function (moduleId, idx) {
    const done = completed.has(moduleId);
    const card = document.createElement("article");
    card.className = "card path-step" + (done ? " done" : "");
    card.innerHTML =
      "<p class='eyebrow'>Step " + (idx + 1) + "</p>" +
      "<h3>" + MODULE_META[moduleId].title + "</h3>" +
      "<a class='button button-light' href='" + MODULE_META[moduleId].href + "'>Open Module</a>";
    container.appendChild(card);
  });
}

function renderCourseHub() {
  const container = document.getElementById("course-hub");
  if (!container) {
    return;
  }

  const path = getPath();
  const completed = getCompleted();
  const next = getNextPathStep();

  container.querySelectorAll("[data-hub-module]").forEach(function (card) {
    const id = card.dataset.hubModule;
    const badge = card.querySelector(".status");
    const open = card.querySelector("a");
    if (!id || !badge || !open) {
      return;
    }

    const done = completed.has(id);
    const locked = path.length > 0 && !done && next && id !== next;

    if (done) {
      badge.textContent = "Completed";
      badge.className = "status badge pass";
      open.style.pointerEvents = "auto";
      open.style.opacity = "1";
      return;
    }

    if (locked) {
      badge.textContent = "Locked by path";
      badge.className = "status badge fail";
      open.style.pointerEvents = "none";
      open.style.opacity = "0.45";
      return;
    }

    badge.textContent = "Next available";
    badge.className = "status badge";
    open.style.pointerEvents = "auto";
    open.style.opacity = "1";
  });
}

function scoreFormPercent(formEl) {
  const groups = formEl.querySelectorAll("fieldset");
  let correct = 0;
  groups.forEach(function (fieldset) {
    const selected = fieldset.querySelector("input[type='radio']:checked");
    if (selected && selected.dataset.correct === "true") {
      correct += 1;
    }
  });
  const total = groups.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { correct: correct, total: total, percent: percent };
}

function setStep(page, stepNumber) {
  page.querySelectorAll(".module-step").forEach(function (section) {
    const step = Number(section.dataset.step || 0);
    section.classList.toggle("hidden", step !== stepNumber);
  });

  const label = page.querySelector("#step-label");
  if (label) {
    label.textContent = "Step " + stepNumber + " of 5";
  }
}

function setupModulePage() {
  const page = document.querySelector("[data-module-page]");
  if (!page) {
    return;
  }

  const moduleId = page.dataset.modulePage;
  if (!MODULE_ORDER.includes(moduleId)) {
    return;
  }

  const path = getPath();
  const nextRequired = getNextPathStep();
  const completed = getCompleted();
  const locked = path.length > 0 && !completed.has(moduleId) && nextRequired && moduleId !== nextRequired;

  if (locked) {
    const main = document.querySelector("main.container");
    if (main) {
      main.innerHTML =
        "<section class='card'><h3>Module Locked By Path</h3><p>Finish <strong>" +
        MODULE_META[nextRequired].title +
        "</strong> first.</p><a class='button' href='" +
        MODULE_META[nextRequired].href +
        "'>Go To Next Required Module</a></section>";
    }
    return;
  }

  const readingNext = page.querySelector("#reading-next");
  const readingForm = page.querySelector(".reading-check-quiz");
  const readingFeedback = page.querySelector(".reading-feedback");
  const scenarioForm = page.querySelector(".scenario-form");
  const scenarioFeedback = page.querySelector(".scenario-feedback");
  const finalForm = page.querySelector(".module-quiz");
  const finalFeedback = page.querySelector(".quiz-feedback");
  const completeBtn = page.querySelector(".complete-module");
  const nextLink = page.querySelector("#next-module-link");

  if (readingNext) {
    readingNext.addEventListener("click", function () {
      setStep(page, 2);
    });
  }

  if (readingForm && readingFeedback) {
    readingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = scoreFormPercent(readingForm);
      const pass = result.percent >= 67;
      readingFeedback.textContent =
        "Story Check: " + result.correct + "/" + result.total + " (" + result.percent + "%)" + (pass ? " - Pass" : " - Retry");
      readingFeedback.className = "reading-feedback " + (pass ? "badge pass" : "badge fail");
      if (pass) {
        setStep(page, 3);
      }
    });
  }

  if (scenarioForm && scenarioFeedback) {
    scenarioForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const selected = scenarioForm.querySelector("input[type='radio']:checked");
      const pass = !!selected && selected.dataset.correct === "true";
      scenarioFeedback.textContent = pass ? "Scenario passed." : "Scenario incorrect. Retry.";
      scenarioFeedback.className = "scenario-feedback " + (pass ? "badge pass" : "badge fail");
      if (pass) {
        setStep(page, 4);
      }
    });
  }

  if (finalForm && finalFeedback) {
    finalForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = scoreFormPercent(finalForm);
      const pass = result.percent >= 90;
      finalFeedback.textContent =
        "Final Quiz: " + result.correct + "/" + result.total + " (" + result.percent + "%)" + (pass ? " - Pass" : " - Need 90%+");
      finalFeedback.className = "quiz-feedback " + (pass ? "badge pass" : "badge fail");
      if (pass) {
        setStep(page, 5);
      }
    });
  }

  if (completeBtn) {
    if (completed.has(moduleId)) {
      completeBtn.disabled = true;
      completeBtn.textContent = "Module Completed";
      setStep(page, 5);
    }

    completeBtn.addEventListener("click", function () {
      if (completeBtn.disabled) {
        return;
      }
      const updated = getCompleted();
      updated.add(moduleId);
      saveCompleted(updated);
      updateProgress();
      updateNextStepLinks();
      updateCourseCompleteCards();
      setSimulatorLinks();

      completeBtn.disabled = true;
      completeBtn.textContent = "Module Completed";

      if (nextLink) {
        const next = getNextAfter(moduleId);
        if (next) {
          nextLink.href = MODULE_META[next].href;
          nextLink.textContent = "Continue To Next Module: " + MODULE_META[next].title;
          nextLink.classList.remove("hidden");
        } else {
          const simUrl = getSimulatorUrl();
          nextLink.href = simUrl || "courses.html#simulator-settings";
          nextLink.textContent = simUrl ? "Course Complete: Practice In Simulator" : "Course Complete: Set Simulator Link";
          nextLink.classList.remove("hidden");
        }
      }
    });
  }

  if (nextLink) {
    const next = getNextAfter(moduleId);
    if (completed.has(moduleId) && next) {
      nextLink.href = MODULE_META[next].href;
      nextLink.textContent = "Continue To Next Module: " + MODULE_META[next].title;
      nextLink.classList.remove("hidden");
    }
  }

  setStep(page, completed.has(moduleId) ? 5 : 1);
}

function setupDCF() {
  const canvas = document.getElementById("dcfChart");
  if (!canvas || typeof Chart === "undefined") {
    return;
  }

  const fcfInput = document.getElementById("fcf");
  const growthInput = document.getElementById("growth");
  const discountInput = document.getElementById("discount");
  const yearsInput = document.getElementById("years");
  const totalOutput = document.getElementById("dcf-total");
  if (!fcfInput || !growthInput || !discountInput || !yearsInput || !totalOutput) {
    return;
  }

  const ctx = canvas.getContext("2d");
  let chart;

  function calc(startFcf, growthRate, discountRate, years) {
    const labels = [];
    const future = [];
    const present = [];
    let totalPV = 0;

    for (let y = 1; y <= years; y += 1) {
      const cf = startFcf * Math.pow(1 + growthRate, y);
      const pv = cf / Math.pow(1 + discountRate, y);
      labels.push("Year " + y);
      future.push(Number(cf.toFixed(2)));
      present.push(Number(pv.toFixed(2)));
      totalPV += pv;
    }

    return { labels: labels, future: future, present: present, totalPV: totalPV };
  }

  function render() {
    const startFcf = Math.max(1, Number(fcfInput.value) || 1);
    const growthRate = (Number(growthInput.value) || 0) / 100;
    const discountRate = (Number(discountInput.value) || 0) / 100;
    const years = Math.max(1, Math.floor(Number(yearsInput.value) || 1));
    const data = calc(startFcf, growthRate, discountRate, years);

    totalOutput.textContent = "Estimated Present Value: $" + data.totalPV.toLocaleString(undefined, { maximumFractionDigits: 2 });

    if (chart) {
      chart.destroy();
    }

    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: data.labels,
        datasets: [
          {
            label: "Projected Future FCF",
            data: data.future,
            borderColor: "#4e9fff",
            backgroundColor: "rgba(78, 159, 255, 0.14)",
            fill: true,
            tension: 0.28
          },
          {
            label: "Discounted Present Value",
            data: data.present,
            borderColor: "#1f9a5f",
            backgroundColor: "rgba(31, 154, 95, 0.12)",
            fill: true,
            tension: 0.28
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  [fcfInput, growthInput, discountInput, yearsInput].forEach(function (input) {
    input.addEventListener("input", render);
  });

  render();
}

setupPlacementQuiz();
setupSimulatorSettings();
renderPath();
renderCourseHub();
setupModulePage();
setupDCF();
updateProgress();
updateNextStepLinks();
updateCourseCompleteCards();
setSimulatorLinks();
