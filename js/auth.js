/**
 * js/auth.js
 * DFD Processes 1.0 (Register Account) and 2.0 (Login), plus front-end role guards.
 * Uses sessionStorage as a prototype session mechanism.
 */

(function (global) {
  'use strict';

  var SESSION_KEY = 'campus_session_v4';

  function getSession() {
    try {
      var raw = global.sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.role || !parsed.universityId) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function setSession(user) {
    var payload = {
      personID: user.personID,
      role: user.role,
      universityId: user.role === 'admin' ? user.adminId : user.studentId,
      name: user.name
    };
    try {
      global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch (err) {
      // Ignore storage quota issues
    }
    return payload;
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(SESSION_KEY);
    } catch (err) {
      // Ignore
    }
  }

  function getCurrentUser() {
    var session = getSession();
    if (!session) return null;
    var users = global.CampusApp.Storage.getUsers();
    for (var i = 0; i < users.length; i += 1) {
      var u = users[i];
      var id = u.role === 'admin' ? u.adminId : u.studentId;
      if (u.role === session.role && id === session.universityId) {
        return u;
      }
    }
    return null;
  }

  function login(universityId, password, expectedRole) {
    var cleanId = String(universityId || '').trim().toUpperCase();
    var cleanPass = String(password || '');

    if (!cleanId || !cleanPass) {
      return {
        ok: false,
        error: 'Please enter both your University ID and password.'
      };
    }

    var users = global.CampusApp.Storage.getUsers();
    var matchedUser = null;

    for (var i = 0; i < users.length; i += 1) {
      var user = users[i];
      var recordId = (user.role === 'admin' ? user.adminId : user.studentId).toUpperCase();
      if (recordId === cleanId) {
        matchedUser = user;
        break;
      }
    }

    if (!matchedUser) {
      return {
        ok: false,
        error: 'Invalid credentials. No account was found matching that University ID.'
      };
    }

    if (expectedRole && matchedUser.role !== expectedRole) {
      var roleLabel = expectedRole === 'admin' ? 'Administrator' : 'Student';
      return {
        ok: false,
        error:
          'This University ID is not registered as a ' +
          roleLabel +
          ' account. Switch the role tab and try again.'
      };
    }

    if (matchedUser.password !== cleanPass) {
      return {
        ok: false,
        error: 'Incorrect password. Please verify your password and try again.'
      };
    }

    setSession(matchedUser);
    return {
      ok: true,
      user: matchedUser
    };
  }

  function registerStudentAccount(input) {
    var studentId = String(input.studentId || '').trim().toUpperCase();
    var name = String(input.name || '').trim();
    var phone = String(input.phone || '').trim();
    var level = String(input.level || '').trim() || 'Year 1';
    var gpaRaw = input.gpa === '' || input.gpa === undefined ? 3.0 : Number(input.gpa);
    var password = String(input.password || '');
    var confirmPassword = String(input.confirmPassword || '');

    if (!studentId || !/^[A-Z0-9-]{5,20}$/.test(studentId)) {
      return {
        ok: false,
        field: 'studentId',
        error: 'University ID must be 5-20 alphanumeric characters (e.g., STU2026042).'
      };
    }

    if (!name || name.length < 3) {
      return {
        ok: false,
        field: 'name',
        error: 'Please enter your full name (at least 3 characters).'
      };
    }

    if (!phone || phone.length < 7) {
      return {
        ok: false,
        field: 'phone',
        error: 'Please enter a valid contact phone number.'
      };
    }

    if (Number.isNaN(gpaRaw) || gpaRaw < 0 || gpaRaw > 4.0) {
      return {
        ok: false,
        field: 'gpa',
        error: 'GPA must be a number between 0.00 and 4.00.'
      };
    }

    if (password.length < 6) {
      return {
        ok: false,
        field: 'password',
        error: 'Password must be at least 6 characters long.'
      };
    }

    if (password !== confirmPassword) {
      return {
        ok: false,
        field: 'confirmPassword',
        error: 'Passwords do not match.'
      };
    }

    var users = global.CampusApp.Storage.getUsers();
    for (var i = 0; i < users.length; i += 1) {
      var existingId = (users[i].role === 'admin' ? users[i].adminId : users[i].studentId).toUpperCase();
      if (existingId === studentId) {
        return {
          ok: false,
          field: 'studentId',
          error: 'An account with University ID "' + studentId + '" already exists.'
        };
      }
    }

    var newStudent = {
      personID: 'PER-' + studentId,
      role: 'student',
      studentId: studentId,
      password: password,
      name: name,
      phone: phone,
      level: level,
      gpa: Number(gpaRaw.toFixed(2)),
      completedCourses: ['CS101', 'MATH101', 'ENG101']
    };

    users.push(newStudent);
    global.CampusApp.Storage.saveUsers(users);

    return {
      ok: true,
      user: newStudent
    };
  }

  function getDashboardUrlForRole(role) {
    return role === 'admin' ? 'admin-dashboard.html' : 'student-dashboard.html';
  }

  function requireAuth(allowedRoles) {
    var user = getCurrentUser();
    if (!user) {
      clearSession();
      global.location.replace('login.html');
      return null;
    }

    if (Array.isArray(allowedRoles) && allowedRoles.indexOf(user.role) === -1) {
      global.location.replace(getDashboardUrlForRole(user.role));
      return null;
    }

    return user;
  }

  function redirectIfAuthenticated() {
    var user = getCurrentUser();
    if (user) {
      global.location.replace(getDashboardUrlForRole(user.role));
      return true;
    }
    return false;
  }

  function logout() {
    clearSession();
    global.location.replace('login.html');
  }

  function initLoginPage() {
    global.CampusApp.Storage.ensureSeeded();
    if (redirectIfAuthenticated()) return;

    var UI = global.CampusApp.UI;
    var selectedRole = 'student';

    var roleTabs = document.querySelectorAll('[data-role-tab]');
    var form = document.getElementById('login-form');
    var idInput = document.getElementById('login-university-id');
    var passwordInput = document.getElementById('login-password');
    var togglePwdBtn = document.getElementById('toggle-login-password');
    var idErrorEl = document.getElementById('login-id-error');
    var pwdErrorEl = document.getElementById('login-password-error');
    var alertEl = document.getElementById('login-alert');
    var fillStudentBtn = document.getElementById('fill-student-demo');
    var fillAdminBtn = document.getElementById('fill-admin-demo');

    function setActiveRole(role) {
      selectedRole = role === 'admin' ? 'admin' : 'student';
      for (var i = 0; i < roleTabs.length; i += 1) {
        var tabRole = roleTabs[i].getAttribute('data-role-tab');
        var active = tabRole === selectedRole;
        roleTabs[i].classList.toggle('is-active', active);
        roleTabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      if (idInput) {
        idInput.placeholder = selectedRole === 'admin' ? 'e.g., ADM1001' : 'e.g., STU2026001';
      }
    }

    for (var i = 0; i < roleTabs.length; i += 1) {
      roleTabs[i].addEventListener('click', function () {
        setActiveRole(this.getAttribute('data-role-tab'));
        UI.clearAlert(alertEl);
      });
    }

    if (togglePwdBtn && passwordInput) {
      togglePwdBtn.addEventListener('click', function () {
        var isHidden = passwordInput.type === 'password';
        passwordInput.type = isHidden ? 'text' : 'password';
        togglePwdBtn.textContent = isHidden ? 'Hide' : 'Show';
        togglePwdBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      });
    }

    if (fillStudentBtn) {
      fillStudentBtn.addEventListener('click', function () {
        setActiveRole('student');
        if (idInput) idInput.value = 'STU2026001';
        if (passwordInput) passwordInput.value = 'student123';
        if (idErrorEl) idErrorEl.textContent = '';
        if (pwdErrorEl) pwdErrorEl.textContent = '';
        UI.clearAlert(alertEl);
      });
    }

    if (fillAdminBtn) {
      fillAdminBtn.addEventListener('click', function () {
        setActiveRole('admin');
        if (idInput) idInput.value = 'ADM1001';
        if (passwordInput) passwordInput.value = 'admin123';
        if (idErrorEl) idErrorEl.textContent = '';
        if (pwdErrorEl) pwdErrorEl.textContent = '';
        UI.clearAlert(alertEl);
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        UI.clearAlert(alertEl);
        if (idErrorEl) idErrorEl.textContent = '';
        if (pwdErrorEl) pwdErrorEl.textContent = '';
        if (idInput) idInput.classList.remove('is-invalid');
        if (passwordInput) passwordInput.classList.remove('is-invalid');

        var uid = idInput ? idInput.value.trim() : '';
        var pwd = passwordInput ? passwordInput.value : '';
        var valid = true;

        if (!uid) {
          valid = false;
          if (idErrorEl) idErrorEl.textContent = 'University ID is required.';
          if (idInput) idInput.classList.add('is-invalid');
        }
        if (!pwd) {
          valid = false;
          if (pwdErrorEl) pwdErrorEl.textContent = 'Password is required.';
          if (passwordInput) passwordInput.classList.add('is-invalid');
        }

        if (!valid) return;

        var result = login(uid, pwd, selectedRole);
        if (!result.ok) {
          UI.showAlert(alertEl, {
            type: 'error',
            title: 'Sign-In Rejected',
            message: result.error
          });
          return;
        }

        global.location.href = getDashboardUrlForRole(result.user.role);
      });
    }
  }

  function initRegisterPage() {
    global.CampusApp.Storage.ensureSeeded();
    if (redirectIfAuthenticated()) return;

    var UI = global.CampusApp.UI;
    var form = document.getElementById('register-form');
    var alertEl = document.getElementById('register-alert');

    var fields = {
      studentId: document.getElementById('reg-student-id'),
      name: document.getElementById('reg-full-name'),
      phone: document.getElementById('reg-phone'),
      level: document.getElementById('reg-level'),
      gpa: document.getElementById('reg-gpa'),
      password: document.getElementById('reg-password'),
      confirmPassword: document.getElementById('reg-confirm-password')
    };

    var togglePairs = [
      { btn: document.getElementById('toggle-reg-password'), input: fields.password },
      { btn: document.getElementById('toggle-reg-confirm'), input: fields.confirmPassword }
    ];

    togglePairs.forEach(function (pair) {
      if (pair.btn && pair.input) {
        pair.btn.addEventListener('click', function () {
          var isHidden = pair.input.type === 'password';
          pair.input.type = isHidden ? 'text' : 'password';
          pair.btn.textContent = isHidden ? 'Hide' : 'Show';
        });
      }
    });

    function clearFieldErrors() {
      Object.keys(fields).forEach(function (key) {
        if (fields[key]) fields[key].classList.remove('is-invalid');
        var errNode = document.getElementById('reg-' + key + '-error');
        if (errNode) errNode.textContent = '';
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        UI.clearAlert(alertEl);
        clearFieldErrors();

        var result = registerStudentAccount({
          studentId: fields.studentId ? fields.studentId.value : '',
          name: fields.name ? fields.name.value : '',
          phone: fields.phone ? fields.phone.value : '',
          level: fields.level ? fields.level.value : '',
          gpa: fields.gpa ? fields.gpa.value : '',
          password: fields.password ? fields.password.value : '',
          confirmPassword: fields.confirmPassword ? fields.confirmPassword.value : ''
        });

        if (!result.ok) {
          if (result.field && fields[result.field]) {
            fields[result.field].classList.add('is-invalid');
            var errEl = document.getElementById('reg-' + result.field + '-error');
            if (errEl) errEl.textContent = result.error;
            fields[result.field].focus();
          }
          UI.showAlert(alertEl, {
            type: 'error',
            title: 'Registration Error',
            message: result.error
          });
          return;
        }

        form.reset();
        UI.showAlert(alertEl, {
          type: 'success',
          title: 'Student Account Created',
          message:
            'Account ' +
            result.user.studentId +
            ' for ' +
            result.user.name +
            ' is ready. You can now sign in with your University ID and password.',
          extraHtml:
            ' <a href="login.html" style="font-weight:700; margin-left:6px;">Go to Login</a>'
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body ? document.body.getAttribute('data-page') : '';
    if (page === 'login') initLoginPage();
    if (page === 'register') initRegisterPage();
  });

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.Auth = {
    getSession: getSession,
    getCurrentUser: getCurrentUser,
    login: login,
    registerStudentAccount: registerStudentAccount,
    requireAuth: requireAuth,
    redirectIfAuthenticated: redirectIfAuthenticated,
    getDashboardUrlForRole: getDashboardUrlForRole,
    logout: logout
  };
})(window);
