"use strict";
const $ = (s) => document.querySelector(s);
const catalog = $("#catalog"),
  dialog = $("#detail"),
  form = $("#rfq-form");
function render() {
  const q = $("#search").value.trim().toLowerCase(),
    c = $("#category").value;
  const found = products.filter(
    (p) =>
      (c === "All" || p.category === c) &&
      [p.title, p.category, ...p.items].join(" ").toLowerCase().includes(q),
  );
  $("#count").textContent = `${found.length} product categories`;
  catalog.replaceChildren();
  for (const p of found) {
    const card = document.createElement("article");
    card.className = "product";
    card.innerHTML = `<img src="assets/product-${p.id}.webp" alt="${p.title}" loading="lazy"><h3>${p.title}</h3><div class="body"><p>${p.items.slice(0, 2).join(" · ")}</p><button class="btn" type="button">View products</button></div>`;
    card.querySelector("button").addEventListener("click", () => show(p));
    catalog.append(card);
  }
  if (!found.length)
    catalog.textContent =
      "No matching products. Try another search or category.";
}
function show(p) {
  $("#detail-body").innerHTML =
    `<h2>${p.title}</h2><img src="assets/page-${p.id}.webp" alt="Original AFAQ profile product graphic"><ul>${p.items.map((x) => `<li>${x}</li>`).join("")}</ul><button class="btn" type="button">Request quotation</button>`;
  $("#detail-body button").onclick = () => {
    dialog.close();
    $("#rfq-product").value = p.title;
    location.hash = "rfq";
    form.elements.details.focus();
  };
  dialog.showModal();
}
$("#search").addEventListener("input", render);
$("#category").addEventListener("change", render);
dialog.querySelector(".close").onclick = () => dialog.close();
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
for (const p of products) {
  const o = document.createElement("option");
  o.textContent = p.title;
  $("#rfq-product").append(o);
}
render();
const menu = $("#menu"),
  nav = $("#nav");
menu.onclick = () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
};
nav.querySelectorAll("a").forEach(
  (a) =>
    (a.onclick = () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
    }),
);
function rfq() {
  const d = Object.fromEntries(new FormData(form));
  return {
    subject: `RFQ - ${d.product} - ${d.company}`,
    body: `Dear AFAQ Sales Team,\n\nPlease provide a quotation for the following requirement.\n\nName: ${d.name}\nCompany: ${d.company}\nEmail: ${d.email}\nPhone: ${d.phone || "Not specified"}\nProduct: ${d.product}\nRequired delivery: ${d.date || "Not specified"}\n\nRequirements:\n${d.details}\n\nBest regards,\n${d.name}`,
  };
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const r = rfq();
  location.href = `mailto:Sales1@afaqme.com?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.body)}`;
  $("#status").textContent =
    "Email draft requested. Please check your email application, attach documents and send. No enquiry has been sent by this website.";
});
$("#save-rfq").onclick = () => {
  if (!form.reportValidity()) return;
  const r = rfq(),
    url = URL.createObjectURL(
      new Blob([r.subject + "\n\n" + r.body], { type: "text/plain" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "AFAQ-RFQ.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("#status").textContent = "RFQ text prepared for download.";
};
$("#year").textContent = new Date().getFullYear();
