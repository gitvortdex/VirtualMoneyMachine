(function () {
  "use strict";

  var STORAGE_KEY = "vmm-state";
  var balanceEl = document.getElementById("balance");
  var notesEl = document.getElementById("notes");
  var denomEl = document.getElementById("denomination");
  var printBtn = document.getElementById("print");
  var resetBtn = document.getElementById("reset");
  var billsEl = document.getElementById("bills");
  var machineEl = document.querySelector(".machine");
  var ledEl = document.getElementById("led");

  var format = new Intl.NumberFormat("pt-BR");
  var state = load();

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.balance === "number" && typeof saved.notes === "number") {
        return saved;
      }
    } catch (e) { /* ignora dados inválidos */ }
    return { balance: 0, notes: 0 };
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* sem armazenamento */ }
  }

  function render() {
    balanceEl.textContent = "V$ " + format.format(state.balance);
    notesEl.textContent = format.format(state.notes);
  }

  function spawnBill(value) {
    var bill = document.createElement("div");
    bill.className = "bill";
    bill.textContent = "V$ " + format.format(value);
    var dx = (Math.random() - 0.5) * Math.min(window.innerWidth, 900);
    var dy = 120 + Math.random() * 220;
    bill.style.setProperty("--dx", dx.toFixed(0) + "px");
    bill.style.setProperty("--dy", dy.toFixed(0) + "px");
    bill.style.setProperty("--rot", ((Math.random() - 0.5) * 120).toFixed(0) + "deg");
    bill.addEventListener("animationend", function () { bill.remove(); });
    billsEl.appendChild(bill);
  }

  function print() {
    var value = Number(denomEl.value) || 1;
    state.balance += value;
    state.notes += 1;
    save();
    render();
    spawnBill(value);

    machineEl.classList.remove("shake");
    void machineEl.offsetWidth; // reinicia a animação
    machineEl.classList.add("shake");
    ledEl.classList.add("on");
    clearTimeout(print._t);
    print._t = setTimeout(function () { ledEl.classList.remove("on"); }, 150);
  }

  function reset() {
    if (state.notes > 0 && !confirm("Zerar sua fortuna virtual?")) return;
    state = { balance: 0, notes: 0 };
    save();
    render();
  }

  printBtn.addEventListener("click", print);
  resetBtn.addEventListener("click", reset);
  document.addEventListener("keydown", function (e) {
    var tag = e.target && e.target.tagName;
    if (e.code === "Space" && tag !== "BUTTON" && tag !== "SELECT") {
      e.preventDefault();
      print();
    }
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  render();
})();
