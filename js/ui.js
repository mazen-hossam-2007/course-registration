/**
 * js/ui.js
 * Shared UI helpers: HTML escaping, authenticated sidebar/topbar navigation,
 * accessible alerts, and accessible modal/confirmation dialogs.
 */

(function (global) {
  'use strict';

  var activeDialogCleanup = null;

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getIcons() {
    return {
      crest:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3L3 7.5 12 12l9-4.5L12 3z"/><path d="M6 10.5V16c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5v-5.5"/><path d="M21 8v6"/></svg>',
      dashboard:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
      courses:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
      schedule:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      admin:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
      menu:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
    };
  }

  function initAuthenticatedShell(options) {
    var user = options.user;
    var activeNav = options.activeNav || '';
    var breadcrumb = options.breadcrumb || 'Overview';
    var icons = getIcons();

    var sidebarEl = document.getElementById('app-sidebar');
    var topbarEl = document.getElementById('app-topbar');
    var backdropEl = document.getElementById('sidebar-backdrop');

    var isAdmin = user && user.role === 'admin';
    var homeUrl = isAdmin ? 'admin-dashboard.html' : 'student-dashboard.html';
    var navItems = isAdmin
      ? [
          { key: 'admin-dashboard', label: 'Admin Dashboard', href: 'admin-dashboard.html', icon: icons.admin },
          { key: 'courses', label: 'Course Catalog', href: 'courses.html', icon: icons.courses }
        ]
      : [
          { key: 'student-dashboard', label: 'Dashboard', href: 'student-dashboard.html', icon: icons.dashboard },
          { key: 'courses', label: 'Courses', href: 'courses.html', icon: icons.courses },
          { key: 'my-schedule', label: 'My Schedule', href: 'my-schedule.html', icon: icons.schedule }
        ];

    if (sidebarEl) {
      var navHtml = navItems
        .map(function (item) {
          var activeClass = item.key === activeNav ? ' is-active' : '';
          var ariaCurrent = item.key === activeNav ? ' aria-current="page"' : '';
          return (
            '<a class="nav-link' +
            activeClass +
            '" href="' +
            escapeHtml(item.href) +
            '"' +
            ariaCurrent +
            '>' +
            item.icon +
            '<span>' +
            escapeHtml(item.label) +
            '</span></a>'
          );
        })
        .join('');

      sidebarEl.innerHTML =
        '<a class="sidebar-brand" href="' +
        homeUrl +
        '">' +
        '<span class="brand-mark">' +
        icons.crest +
        '</span>' +
        '<span class="brand-text">' +
        '<span class="brand-name">University</span>' +
        '<span class="brand-sub">Course Registration</span>' +
        '</span>' +
        '</a>' +
        '<nav class="sidebar-nav" aria-label="Primary navigation">' +
        '<div class="sidebar-section-label">' +
        (isAdmin ? 'Registrar Console' : 'Student Portal') +
        '</div>' +
        navHtml +
        '</nav>' +
        '<div class="sidebar-footer">' +
        '<div class="sidebar-term">Active Term<strong>Fall Semester 2026</strong></div>' +
        '<button type="button" class="sidebar-logout-btn" data-logout-btn>Sign Out</button>' +
        '</div>';
    }

    if (topbarEl) {
      var userId = isAdmin ? user.adminId : user.studentId;
      var roleText = isAdmin ? user.adminRole || 'Administrator' : user.level || 'Student';

      topbarEl.innerHTML =
        '<div class="topbar-left">' +
        '<button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Open navigation menu" aria-expanded="false">' +
        icons.menu +
        '</button>' +
        '<div class="topbar-breadcrumb">' +
        breadcrumb +
        '</div>' +
        '</div>' +
        '<div class="topbar-right">' +
        '<div class="topbar-user">' +
        '<strong>' +
        escapeHtml(user.name) +
        '</strong>' +
        '<span class="topbar-user-sep" aria-hidden="true">·</span>' +
        '<span class="topbar-user-role">' +
        escapeHtml(userId) +
        ' · ' +
        escapeHtml(roleText) +
        '</span>' +
        '</div>' +
        '<button type="button" class="topbar-logout-link" data-logout-btn>Sign Out</button>' +
        '</div>';
    }

    var logoutBtns = document.querySelectorAll('[data-logout-btn]');
    for (var i = 0; i < logoutBtns.length; i += 1) {
      logoutBtns[i].addEventListener('click', function () {
        global.CampusApp.Auth.logout();
      });
    }

    var menuBtn = document.getElementById('mobile-menu-toggle');
    function closeDrawer() {
      if (sidebarEl) sidebarEl.classList.remove('is-open');
      if (backdropEl) backdropEl.classList.remove('is-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    if (menuBtn && sidebarEl) {
      menuBtn.addEventListener('click', function () {
        var open = sidebarEl.classList.toggle('is-open');
        if (backdropEl) backdropEl.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    if (backdropEl) {
      backdropEl.addEventListener('click', closeDrawer);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeDrawer();
      }
    });
  }

  function showAlert(containerEl, options) {
    if (!containerEl) return;
    var type = options.type || 'info';
    var title = options.title ? '<strong>' + escapeHtml(options.title) + '</strong>' : '';
    var message = escapeHtml(options.message || '');
    var extraHtml = options.extraHtml || '';

    containerEl.innerHTML =
      '<div class="alert alert-' +
      escapeHtml(type) +
      '" role="' +
      (type === 'error' ? 'alert' : 'status') +
      '">' +
      '<div class="alert-content">' +
      title +
      '<span>' +
      message +
      '</span>' +
      extraHtml +
      '</div>' +
      '<button type="button" class="alert-dismiss" aria-label="Dismiss message">Dismiss</button>' +
      '</div>';

    var dismissBtn = containerEl.querySelector('.alert-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', function () {
        clearAlert(containerEl);
      });
    }
  }

  function clearAlert(containerEl) {
    if (containerEl) {
      containerEl.innerHTML = '';
    }
  }

  function renderStatusLabel(type, text) {
    return (
      '<span class="status-label status-' +
      escapeHtml(type) +
      '">' +
      escapeHtml(text) +
      '</span>'
    );
  }

  function closeDialog() {
    var existing = document.getElementById('campus-dialog-overlay');
    if (existing) {
      existing.parentNode.removeChild(existing);
    }
    if (typeof activeDialogCleanup === 'function') {
      activeDialogCleanup();
      activeDialogCleanup = null;
    }
  }

  function openDialog(options) {
    closeDialog();

    var previousFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.id = 'campus-dialog-overlay';
    overlay.className = 'dialog-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'campus-dialog-title');

    var boxClass = options.wide ? 'dialog-box dialog-box-wide' : 'dialog-box';
    var confirmBtnHtml = options.hideConfirm
      ? ''
      : '<button type="button" class="btn ' +
        escapeHtml(options.confirmClass || 'btn-primary') +
        '" id="campus-dialog-confirm">' +
        escapeHtml(options.confirmLabel || 'Confirm') +
        '</button>';

    overlay.innerHTML =
      '<div class="' +
      boxClass +
      '">' +
      '<div class="dialog-header">' +
      '<h2 class="dialog-title" id="campus-dialog-title">' +
      escapeHtml(options.title || 'Confirm Action') +
      '</h2>' +
      '<button type="button" class="dialog-close-btn" id="campus-dialog-close" aria-label="Close dialog">&times;</button>' +
      '</div>' +
      '<div class="dialog-body" id="campus-dialog-body">' +
      (options.bodyHtml || '') +
      '</div>' +
      '<div class="dialog-footer">' +
      '<button type="button" class="btn btn-secondary" id="campus-dialog-cancel">' +
      escapeHtml(options.cancelLabel || 'Cancel') +
      '</button>' +
      confirmBtnHtml +
      '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    var closeBtn = document.getElementById('campus-dialog-close');
    var cancelBtn = document.getElementById('campus-dialog-cancel');
    var confirmBtn = document.getElementById('campus-dialog-confirm');

    function handleKeydown(event) {
      if (event.key === 'Escape') {
        closeDialog();
      }
    }

    document.addEventListener('keydown', handleKeydown);

    activeDialogCleanup = function () {
      document.removeEventListener('keydown', handleKeydown);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeDialog);
    if (cancelBtn) cancelBtn.addEventListener('click', closeDialog);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) {
        closeDialog();
      }
    });

    if (confirmBtn && typeof options.onConfirm === 'function') {
      confirmBtn.addEventListener('click', function () {
        var result = options.onConfirm(overlay);
        if (result !== false) {
          closeDialog();
        }
      });
    }

    if (typeof options.onOpen === 'function') {
      options.onOpen(overlay);
    }

    var focusTarget = confirmBtn || cancelBtn || closeBtn;
    if (focusTarget) focusTarget.focus();

    return overlay;
  }

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.UI = {
    escapeHtml: escapeHtml,
    initAuthenticatedShell: initAuthenticatedShell,
    showAlert: showAlert,
    clearAlert: clearAlert,
    renderStatusLabel: renderStatusLabel,
    openDialog: openDialog,
    closeDialog: closeDialog
  };
})(window);
