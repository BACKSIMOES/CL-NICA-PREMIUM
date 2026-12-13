"use strict";

/* =========================================
   CLINIC PREMIUM
   Site institucional demonstrativo
   Sem banco de dados ou armazenamento local
========================================= */

const CONFIG = {
  clinicName: "CLINIC PREMIUM",
  // Substitua pelo WhatsApp real: código do país + DDD + número.
  // Exemplo de formato: 55 + DDD + número, somente dígitos.
  whatsapp: "5500000000000"
};

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

let lastFocusedElement = null;
let toastTimer = null;

/* Ano do rodapé e data mínima */
function initializeDate() {
  const year = $("#currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const dateInput = $("#appointmentDate");
  if (dateInput) {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString().slice(0, 10);
    dateInput.min = localDate;
  }
}

/* Notificações */
function showToast(message) {
  const toast = $("#toast");
  if (!toast) {
    window.alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3500);
}

/* Menu para celular */
function initializeMenu() {
  const button = $("#menuToggle");
  const navigation = $("#nav");
  if (!button || !navigation) return;

  button.addEventListener("click", () => {
    const opened = navigation.classList.toggle("active");
    button.setAttribute("aria-expanded", String(opened));
    button.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
  });

  $$("a", navigation).forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  navigation.querySelectorAll("button").forEach(item => {
    item.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", event => {
    if (!navigation.classList.contains("active")) return;
    if (navigation.contains(event.target) || button.contains(event.target)) return;
    closeMenu();
  });
}

function closeMenu() {
  const button = $("#menuToggle");
  const navigation = $("#nav");
  if (!button || !navigation) return;
  navigation.classList.remove("active");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", "Abrir menu");
}

/* Modal acessível */
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  lastFocusedElement = document.activeElement;
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  const firstField = $("input, select, textarea, button", modal);
  if (firstField) window.setTimeout(() => firstField.focus(), 50);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;

  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");

  if (!$(".modal.active")) {
    document.body.style.overflow = "";
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }
}

function initializeModals() {
  $$(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) closeModal(modal.id);
    });

    modal.addEventListener("keydown", event => {
      if (event.key !== "Tab") return;
      const focusable = $$(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        modal
      ).filter(element => element.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const activeModal = $(".modal.active");
      if (activeModal) closeModal(activeModal.id);
    }
  });
}

/* Ações chamadas pelo HTML */
function openAppointment() {
  closeMenu();
  openModal("appointmentModal");
}

function selectSpecialty(specialty) {
  const select = $("#specialty");
  if (select) select.value = specialty;
  openAppointment();
}

/* WhatsApp */
function isWhatsAppConfigured() {
  return /^\d{10,15}$/.test(CONFIG.whatsapp) &&
    CONFIG.whatsapp !== "5500000000000";
}

function openWhatsApp(message) {
  if (!isWhatsAppConfigured()) {
    showToast("O WhatsApp da clínica ainda precisa ser configurado.");
    return false;
  }

  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  const newWindow = window.open(url, "_blank");

  if (!newWindow) {
    showToast("Permita a abertura de janelas para continuar ao WhatsApp.");
    return false;
  }

  // Impede que a nova página controle a janela que abriu.
  newWindow.opener = null;
  return true;
}

function contactWhatsApp() {
  const message = `Olá! Gostaria de obter informações sobre a ${CONFIG.clinicName}.`;
  openWhatsApp(message);
}

/* Solicitação: nenhum dado é salvo neste site */
function initializeBooking() {
  const form = $("#appointmentForm");
  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const specialty = String(formData.get("specialty") || "").trim();
    const date = String(formData.get("date") || "");
    const message = String(formData.get("message") || "").trim();

    if (!name || !phone || !specialty) {
      showToast("Preencha seu nome, telefone e especialidade.");
      return;
    }

    if (date) {
      const chosen = new Date(`${date}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(chosen.getTime()) || chosen < today) {
        showToast("Escolha uma data válida, a partir de hoje.");
        return;
      }
    }

    const formattedDate = date
      ? new Date(`${date}T00:00:00`).toLocaleDateString("pt-BR")
      : "Não definida";

    const whatsappMessage = [
      `Olá! Gostaria de solicitar informações sobre atendimento na ${CONFIG.clinicName}.`,
      "",
      `Nome: ${name}`,
      `Telefone: ${phone}`,
      `Especialidade: ${specialty}`,
      `Data desejada: ${formattedDate}`,
      message ? `Observação: ${message}` : ""
    ].filter(Boolean).join("\n");

    if (openWhatsApp(whatsappMessage)) {
      form.reset();
      closeModal("appointmentModal");
    }
  });
}

/* Animações suaves de entrada */
function initializeReveal() {
  const elements = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(element => observer.observe(element));
}

/* Inicialização */
document.addEventListener("DOMContentLoaded", () => {
  initializeDate();
  initializeMenu();
  initializeModals();
  initializeBooking();
  initializeReveal();

  console.log("CLINIC PREMIUM iniciado em modo demonstrativo.");
});

/* Disponibiliza as funções usadas nos atributos onclick do HTML */
window.openAppointment = openAppointment;
window.selectSpecialty = selectSpecialty;
window.closeModal = closeModal;
window.contactWhatsApp = contactWhatsApp;
