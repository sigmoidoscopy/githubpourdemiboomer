(() => {
  'use strict';

  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  const progressBar = document.getElementById('reading-progress-bar');
  function updateReadingProgress() {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }
  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  window.addEventListener('resize', updateReadingProgress);
  updateReadingProgress();

  const menuButton = document.querySelector('.menu-toggle');
  const mainNav = document.getElementById('main-nav');
  const mobileQuery = window.matchMedia('(max-width: 900px)');

  function setMenu(open, returnFocus = false) {
    if (!menuButton || !mainNav) return;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    mainNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open && mobileQuery.matches);
    if (returnFocus) menuButton.focus();
  }

  if (menuButton && mainNav) {
    menuButton.addEventListener('click', () => {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
      }
    });
    document.addEventListener('click', (event) => {
      if (
        menuButton.getAttribute('aria-expanded') === 'true' &&
        !event.target.closest('.site-header')
      ) {
        setMenu(false);
      }
    });
    const handleViewportChange = (event) => {
      if (!event.matches) setMenu(false);
      updateReadingProgress();
    };
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', handleViewportChange);
    } else {
      mobileQuery.addListener(handleViewportChange);
    }
  }

  const versionTabs = Array.from(document.querySelectorAll('[data-version]'));
  const versionPanels = Array.from(document.querySelectorAll('[data-panel]'));

  function activateVersion(selectedTab, moveFocus = false) {
    versionTabs.forEach((tab) => {
      const selected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    versionPanels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== selectedTab.dataset.version;
    });
    if (moveFocus) selectedTab.focus();
  }

  versionTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateVersion(tab));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % versionTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + versionTabs.length) % versionTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = versionTabs.length - 1;
      if (nextIndex !== null) {
        event.preventDefault();
        activateVersion(versionTabs[nextIndex], true);
      }
    });
  });

  const checklist = document.getElementById('starter-checklist');
  const checklistCount = document.getElementById('checklist-count');
  const checklistProgress = document.getElementById('checklist-progress-bar');
  const resetChecklist = document.getElementById('reset-checklist');
  const storageKey = 'github-pour-mon-boomer-checklist-v1';
  const checkboxes = checklist ? Array.from(checklist.querySelectorAll('input[type="checkbox"]')) : [];

  function readSavedChecklist() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function updateChecklist(persist = true) {
    const checkedValues = checkboxes.filter((box) => box.checked).map((box) => box.value);
    const count = checkedValues.length;
    if (checklistCount) checklistCount.textContent = `${count} / ${checkboxes.length}`;
    if (checklistProgress) checklistProgress.style.width = `${checkboxes.length ? (count / checkboxes.length) * 100 : 0}%`;
    if (persist) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(checkedValues));
      } catch {
        return;
      }
    }
  }

  if (checkboxes.length) {
    const saved = readSavedChecklist();
    checkboxes.forEach((box) => {
      box.checked = saved.includes(box.value);
      box.addEventListener('change', () => {
        updateChecklist();
        if (checkboxes.every((item) => item.checked)) {
          showToast('Check-list terminée : votre premier dépôt est prêt à être créé.');
        }
      });
    });
    updateChecklist(false);
    checklist.addEventListener('submit', (event) => event.preventDefault());
  }

  if (resetChecklist) {
    resetChecklist.addEventListener('click', () => {
      checkboxes.forEach((box) => { box.checked = false; });
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
      }
      updateChecklist(false);
      showToast('La check-list a été réinitialisée.');
    });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand('copy');
    textArea.remove();
    if (!copied) throw new Error('Copy command failed');
  }

  document.querySelectorAll('[data-copy-target]').forEach((button) => {
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copyTarget);
      if (!source) return;
      try {
        await copyText(source.textContent.trim());
        const label = button.querySelector('span');
        if (label) {
          const original = label.textContent;
          label.textContent = 'Copié !';
          window.setTimeout(() => { label.textContent = original; }, 1800);
        }
        showToast('Le contenu du README a été copié.');
      } catch {
        showToast('La copie automatique est bloquée. Sélectionnez le texte pour le copier.');
      }
    });
  });

  document.querySelectorAll('[data-share]').forEach((button) => {
    button.addEventListener('click', async () => {
      const url = window.location.href.split('#')[0];
      const shareData = {
        title: document.title,
        text: 'GitHub expliqué simplement aux médecins généralistes, avec des exemples concrets et sans jargon.',
        url
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      try {
        await copyText(url);
        showToast('Lien copié : vous pouvez maintenant partager ce guide.');
      } catch {
        showToast('Partagez simplement l’adresse affichée dans votre navigateur.');
      }
    });
  });

  document.querySelectorAll('[data-print]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });
})();
