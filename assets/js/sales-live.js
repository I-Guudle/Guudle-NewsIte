(function () {
  const money = (n) => {
    if (n >= 1000) return "$" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return "$" + n.toFixed(0);
  };

  const octoberDays = [34.8, 36.1, 18.4, 18.4, 39.4, 41.3, 40.2, 40.4, 17.6];
  const septemberDays = [29.1, 31.4, 18.8, 17.9, 32.6, 33.1, 30.8, 32.4, 31.2];
  const yearActual = [812, 848, 801, 876, 902, 918, 889, 934, 941, 286.6, null, null];
  const yearBefore = [640, 688, 701, 722, 740, 755, 768, 790, 712, 698, 721, 744];

  const mix = {
    line: [
      { name: "Pro plans", value: 88.3, share: "31%", color: "#ff4334" },
      { name: "Max plans", value: 107.8, share: "38%", color: "#314770" },
      { name: "Basic plans", value: 48.3, share: "17%", color: "#e98a82" },
      { name: "Add-ons", value: 42.2, share: "15%", color: "#8fa3c4" },
    ],
    region: [
      { name: "North America", value: 126.1, share: "44%", color: "#ff4334" },
      { name: "Europe", value: 80.2, share: "28%", color: "#314770" },
      { name: "Middle East", value: 48.7, share: "17%", color: "#e98a82" },
      { name: "Asia Pacific", value: 31.6, share: "11%", color: "#8fa3c4" },
    ],
  };

  const charts = {};

  function chartReady() {
    return typeof window.Chart === "function";
  }

  function makeChart(key, canvas, config) {
    if (!canvas || !chartReady()) return;
    if (charts[key]) charts[key].destroy();
    charts[key] = new Chart(canvas, config);
  }

  function drawGoal() {
    makeChart("goal", document.querySelector('[data-sl-chart="goal"]'), {
      type: "doughnut",
      data: {
        datasets: [{
          data: [29, 71],
          backgroundColor: ["#ff4334", "#e8eef6"],
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "74%",
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
      },
    });
  }

  function drawSpark(key, values, color) {
    makeChart(key, document.querySelector('[data-sl-chart="' + key + '"]'), {
      type: "line",
      data: {
        labels: values.map((_, i) => i + 1),
        datasets: [{
          data: values,
          borderColor: color,
          backgroundColor: color + "22",
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
      },
    });
  }

  function drawPace(period) {
    const month = period !== "year";
    const labels = month
      ? octoberDays.map((_, i) => String(i + 1))
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const actual = month ? octoberDays : yearActual;
    const target = month ? octoberDays.map(() => 31.6) : yearActual.map(() => 980);
    const before = month ? septemberDays : yearBefore;

    document.querySelector("[data-sl-pace-title]").textContent = month ? "October, day by day" : "2026, month by month";
    document.querySelector("[data-sl-pace-desc]").textContent = month
      ? "Sales each day, against the daily target and September."
      : "Sales each month, against the monthly target and 2025.";
    document.querySelector('[data-sl-key="actual"]').textContent = month ? "October" : "2026";
    document.querySelector('[data-sl-key="before"]').textContent = month ? "September" : "2025";

    makeChart("pace", document.querySelector('[data-sl-chart="pace"]'), {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: month ? "October" : "2026", data: actual, borderColor: "#ff4334", backgroundColor: "transparent", tension: 0.35, borderWidth: 2.5, pointRadius: 3 },
          { label: "Target", data: target, borderColor: "#314770", borderDash: [5, 4], tension: 0, borderWidth: 2, pointRadius: 0 },
          { label: month ? "September" : "2025", data: before, borderColor: "#8fa3c4", tension: 0.35, borderWidth: 2, pointRadius: 0 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#5b6b86", maxRotation: 0 } },
          y: {
            grid: { color: "#eef3fa" },
            ticks: {
              color: "#5b6b86",
              callback: (value) => (month ? "$" + value + "k" : "$" + value + "k"),
            },
          },
        },
      },
    });
  }

  function drawMix(split) {
    const rows = mix[split] || mix.line;
    const list = document.querySelector("[data-sl-mix-list]");
    list.innerHTML = rows.map((row) => (
      '<li class="sl-mix-item" style="--sl-swatch:' + row.color + '">' +
        '<span class="sl-mix-swatch" aria-hidden="true"></span>' +
        '<span>' + row.name + "</span>" +
        "<strong>" + money(row.value * 1000) + "</strong>" +
        '<span class="sl-mix-share">' + row.share + "</span>" +
      "</li>"
    )).join("");

    const canvas = document.querySelector('[data-sl-chart="mix"]');
    canvas.setAttribute("aria-label", split === "region" ? "October sales by region" : "October sales by plan");

    makeChart("mix", canvas, {
      type: "doughnut",
      data: {
        labels: rows.map((row) => row.name),
        datasets: [{
          data: rows.map((row) => row.value),
          backgroundColor: rows.map((row) => row.color),
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: { legend: { display: false } },
      },
    });
  }

  function bindSeg(attr, onChange) {
    document.querySelectorAll("[" + attr + "]").forEach((button) => {
      button.addEventListener("click", () => {
        const group = button.parentElement;
        group.querySelectorAll("button").forEach((item) => item.classList.toggle("is-active", item === button));
        onChange(button.getAttribute(attr));
      });
    });
  }

  function exportCsv() {
    const rows = [
      ["Metric", "Value"],
      ["October sold", "$286.6k"],
      ["October target", "$980k"],
      ["Today", "$17.6k"],
      ["This week", "$178.9k"],
      ["Max plans", "$107.8k"],
      ["Pro plans", "$88.3k"],
    ];
    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "guudle-sales-october.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  document.addEventListener("DOMContentLoaded", () => {
    drawGoal();
    drawSpark("today", [0, 1.2, 3.4, 6.1, 9.8, 13.2, 17.6], "#0096d6");
    drawSpark("week", [39.4, 41.3, 40.2, 40.4, 17.6], "#002080");
    drawPace("month");
    drawMix("line");

    bindSeg("data-sl-period", drawPace);
    bindSeg("data-sl-split", drawMix);

    document.querySelector("[data-sl-export]")?.addEventListener("click", exportCsv);
    document.querySelectorAll("[data-sl-drop]").forEach((button) => {
      button.addEventListener("click", () => button.closest(".sl-idea")?.remove());
    });
  });
})();
