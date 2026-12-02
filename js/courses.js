/**
 * js/courses.js
 * DFD Process 3.0 (Browse Courses) & Course Details / Registration Review workflow.
 * Powers courses.html and course-details.html.
 */

(function (global) {
  'use strict';

  function summarizeCourseAvailability(course) {
    var Reg = global.CampusApp.Registration;
    var sections = Array.isArray(course.sections) ? course.sections : [];
    if (!sections.length) {
      return { totalSeatsLeft: 0, totalCapacity: 0, statusCode: 'neutral', statusLabel: 'No Sections' };
    }

    var totalLeft = 0;
    var totalCap = 0;
    for (var i = 0; i < sections.length; i += 1) {
      var cap = Number(sections[i].capacity) || 0;
      var enr = Number(sections[i].enrolled) || 0;
      totalCap += cap;
      totalLeft += Math.max(0, cap - enr);
    }

    if (totalLeft === 0) {
      return { totalSeatsLeft: 0, totalCapacity: totalCap, statusCode: 'full', statusLabel: 'All Full' };
    }
    if (totalLeft <= 4) {
      return { totalSeatsLeft: totalLeft, totalCapacity: totalCap, statusCode: 'almost-full', statusLabel: 'Almost Full' };
    }

    // Also reflect if every section is available
    var avail = Reg.getSectionAvailability(sections[0]);
    return {
      totalSeatsLeft: totalLeft,
      totalCapacity: totalCap,
      statusCode: totalLeft <= 5 ? 'almost-full' : avail.code === 'full' ? 'available' : avail.code,
      statusLabel: totalLeft + ' Seats Open'
    };
  }

  function initCatalogPage() {
    var Auth = global.CampusApp.Auth;
    var Storage = global.CampusApp.Storage;
    var Reg = global.CampusApp.Registration;
    var UI = global.CampusApp.UI;

    var user = Auth.requireAuth(['student', 'admin']);
    if (!user) return;

    var isAdmin = user.role === 'admin';
    UI.initAuthenticatedShell({
      user: user,
      activeNav: 'courses',
      breadcrumb: '<strong>Course Catalog</strong>'
    });

    var headerActionsEl = document.getElementById('catalog-header-actions');
    if (headerActionsEl) {
      if (isAdmin) {
        headerActionsEl.innerHTML =
          '<a class="btn btn-primary" href="admin-dashboard.html">Manage Courses in Admin</a>';
      } else {
        headerActionsEl.innerHTML =
          '<a class="btn btn-secondary" href="my-schedule.html">View My Schedule</a>';
      }
    }

    var searchInput = document.getElementById('course-search-input');
    var deptSelect = document.getElementById('filter-department');
    var creditsSelect = document.getElementById('filter-credits');
    var clearBtn = document.getElementById('clear-filters-btn');
    var resultsCountEl = document.getElementById('results-count');
    var gridEl = document.getElementById('courses-grid');

    // Populate department filter
    var departments = Storage.getDepartments();
    if (deptSelect) {
      departments.forEach(function (dept) {
        var opt = document.createElement('option');
        opt.value = dept.deptId;
        opt.textContent = dept.name;
        deptSelect.appendChild(opt);
      });
    }

    function renderCatalog() {
      var courses = Storage.getCourses();
      var query = String(searchInput ? searchInput.value : '').trim().toLowerCase();
      var deptFilter = deptSelect ? deptSelect.value : '';
      var creditsFilter = creditsSelect ? creditsSelect.value : '';

      var activeRegs = !isAdmin ? Reg.getActiveStudentRegistrations(user.studentId) : [];
      var registeredCodes = {};
      for (var r = 0; r < activeRegs.length; r += 1) {
        registeredCodes[activeRegs[r].courseCode] = true;
      }

      var filtered = courses.filter(function (course) {
        if (deptFilter && course.deptId !== deptFilter) return false;
        if (creditsFilter && String(course.creditHours) !== creditsFilter) return false;

        if (query) {
          var dept = Storage.findDepartmentById(course.deptId);
          var lecturer = Storage.findLecturerById(course.lecturerId);
          var haystack = [
            course.courseCode,
            course.title,
            course.description,
            dept ? dept.name : '',
            lecturer ? lecturer.name : ''
          ]
            .join(' ')
            .toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      });

      if (resultsCountEl) {
        resultsCountEl.textContent =
          'Showing ' + filtered.length + ' of ' + courses.length + ' available courses';
      }

      if (!gridEl) return;

      if (!filtered.length) {
        gridEl.className = '';
        gridEl.innerHTML =
          '<div class="empty-state">' +
          '<h3>No matching courses found</h3>' +
          '<p>No courses match your current search or filter criteria. Try clearing your filters to view the full catalog.</p>' +
          '<button type="button" class="btn btn-secondary" id="empty-clear-filters">Clear All Filters</button>' +
          '</div>';
        var emptyReset = document.getElementById('empty-clear-filters');
        if (emptyReset) {
          emptyReset.addEventListener('click', resetFilters);
        }
        return;
      }

      gridEl.className = 'course-grid';
      gridEl.innerHTML = filtered
        .map(function (course) {
          var dept = Storage.findDepartmentById(course.deptId);
          var lecturer = Storage.findLecturerById(course.lecturerId);
          var summary = summarizeCourseAvailability(course);
          var sectionCount = (course.sections || []).length;
          var prereqText =
            course.prerequisites && course.prerequisites.length
              ? 'Prerequisites: ' + course.prerequisites.join(', ')
              : 'No prerequisites';

          var statusBadge = UI.renderStatusLabel(summary.statusCode, summary.statusLabel);
          var registeredBadge =
            !isAdmin && registeredCodes[course.courseCode]
              ? ' ' + UI.renderStatusLabel('confirmed', 'Registered')
              : '';

          var actionHtml = isAdmin
            ? '<a class="btn btn-secondary btn-sm" href="course-details.html?code=' +
              encodeURIComponent(course.courseCode) +
              '">Inspect Course</a>' +
              '<a class="btn btn-primary btn-sm" href="admin-dashboard.html?edit=' +
              encodeURIComponent(course.courseCode) +
              '">Edit Course</a>'
            : '<a class="btn btn-primary btn-sm" href="course-details.html?code=' +
              encodeURIComponent(course.courseCode) +
              '">View Details &amp; Sections</a>';

          return (
            '<article class="course-card">' +
            '<div>' +
            '<div class="meta-line">' +
            '<span class="course-card-code">' +
            UI.escapeHtml(course.courseCode) +
            '</span>' +
            '<span class="meta-sep" aria-hidden="true">·</span>' +
            '<span>' +
            UI.escapeHtml(dept ? dept.name : 'General') +
            '</span>' +
            '<span class="meta-sep" aria-hidden="true">·</span>' +
            '<span class="tabular-nums">' +
            UI.escapeHtml(course.creditHours) +
            ' Credit Hours</span>' +
            '</div>' +
            '<h2 class="course-card-title">' +
            UI.escapeHtml(course.title) +
            '</h2>' +
            '<p class="course-card-desc">' +
            UI.escapeHtml(course.description) +
            '</p>' +
            '</div>' +
            '<div>' +
            '<div class="meta-line" style="margin-bottom: 12px;">' +
            '<span>' +
            UI.escapeHtml(lecturer ? lecturer.name : 'Faculty TBA') +
            '</span>' +
            '<span class="meta-sep" aria-hidden="true">·</span>' +
            '<span class="tabular-nums">' +
            sectionCount +
            (sectionCount === 1 ? ' Section' : ' Sections') +
            '</span>' +
            '<span class="meta-sep" aria-hidden="true">·</span>' +
            '<span>' +
            UI.escapeHtml(prereqText) +
            '</span>' +
            '</div>' +
            '<div class="course-card-footer">' +
            '<div>' +
            statusBadge +
            registeredBadge +
            '</div>' +
            '<div class="course-card-actions">' +
            actionHtml +
            '</div>' +
            '</div>' +
            '</div>' +
            '</article>'
          );
        })
        .join('');
    }

    function resetFilters() {
      if (searchInput) searchInput.value = '';
      if (deptSelect) deptSelect.value = '';
      if (creditsSelect) creditsSelect.value = '';
      renderCatalog();
    }

    if (searchInput) searchInput.addEventListener('input', renderCatalog);
    if (deptSelect) deptSelect.addEventListener('change', renderCatalog);
    if (creditsSelect) creditsSelect.addEventListener('change', renderCatalog);
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);

    renderCatalog();
  }

  function initCourseDetailsPage() {
    var Auth = global.CampusApp.Auth;
    var Storage = global.CampusApp.Storage;
    var Reg = global.CampusApp.Registration;
    var UI = global.CampusApp.UI;

    var user = Auth.requireAuth(['student', 'admin']);
    if (!user) return;

    var isAdmin = user.role === 'admin';
    var params = new URLSearchParams(global.location.search);
    var requestedCode = params.get('code') || '';

    UI.initAuthenticatedShell({
      user: user,
      activeNav: 'courses',
      breadcrumb:
        '<a href="courses.html">Course Catalog</a> <span aria-hidden="true">/</span> <strong>' +
        UI.escapeHtml(requestedCode.toUpperCase() || 'Course Details') +
        '</strong>'
    });

    var rootEl = document.getElementById('course-details-root');
    var alertEl = document.getElementById('details-alert');

    function renderDetails() {
      var freshUser = Auth.getCurrentUser() || user;
      var course = Storage.findCourseByCode(requestedCode);

      if (!course) {
        if (rootEl) {
          rootEl.innerHTML =
            '<div class="empty-state">' +
            '<h3>Course not found</h3>' +
            '<p>The requested course code could not be located in the current academic catalog.</p>' +
            '<a class="btn btn-primary" href="courses.html">Back to Course Catalog</a>' +
            '</div>';
        }
        return;
      }

      var dept = Storage.findDepartmentById(course.deptId);
      var lecturer = Storage.findLecturerById(course.lecturerId);
      var prereqs = Array.isArray(course.prerequisites) ? course.prerequisites : [];
      var completed = Array.isArray(freshUser.completedCourses) ? freshUser.completedCourses : [];
      var activeRegs = !isAdmin ? Reg.getActiveStudentRegistrations(freshUser.studentId) : [];

      var headerActionsHtml = isAdmin
        ? '<a class="btn btn-secondary" href="courses.html">Back to Catalog</a>' +
          '<a class="btn btn-primary" href="admin-dashboard.html?edit=' +
          encodeURIComponent(course.courseCode) +
          '">Edit Course in Admin</a>'
        : '<a class="btn btn-secondary" href="courses.html">Back to Catalog</a>' +
          '<a class="btn btn-secondary" href="my-schedule.html">My Schedule</a>';

      var prereqHtml = '';
      if (!prereqs.length) {
        prereqHtml =
          '<p class="page-subtitle">No prerequisite courses are required for enrollment.</p>';
      } else {
        prereqHtml =
          '<div class="prereq-list">' +
          prereqs
            .map(function (code) {
              var prereqCourse = Storage.findCourseByCode(code);
              var title = prereqCourse ? ' — ' + prereqCourse.title : '';
              var statusBadge = '';
              if (!isAdmin) {
                var isMet = completed.indexOf(code) !== -1;
                statusBadge = isMet
                  ? UI.renderStatusLabel('met', 'Completed')
                  : UI.renderStatusLabel('missing', 'Missing');
              } else {
                statusBadge = UI.renderStatusLabel('neutral', 'Required');
              }
              return (
                '<div class="prereq-item">' +
                '<span><strong class="mono">' +
                UI.escapeHtml(code) +
                '</strong>' +
                UI.escapeHtml(title) +
                '</span>' +
                statusBadge +
                '</div>'
              );
            })
            .join('') +
          '</div>';
      }

      var sections = Array.isArray(course.sections) ? course.sections : [];
      var sectionsRowsHtml = '';

      if (!sections.length) {
        sectionsRowsHtml =
          '<div class="panel-body"><p class="page-subtitle">No sections are currently scheduled for this course.</p></div>';
      } else {
        sectionsRowsHtml =
          '<div class="table-wrap">' +
          '<table class="data-table">' +
          '<thead>' +
          '<tr>' +
          '<th>Section</th>' +
          '<th>Schedule</th>' +
          '<th>Room</th>' +
          '<th class="num-col">Capacity</th>' +
          '<th class="num-col">Enrolled</th>' +
          '<th class="num-col">Remaining</th>' +
          '<th>Availability</th>' +
          (isAdmin ? '' : '<th class="num-col">Action</th>') +
          '</tr>' +
          '</thead>' +
          '<tbody>' +
          sections
            .map(function (sec) {
              var avail = Reg.getSectionAvailability(sec);
              var isThisRegistered = activeRegs.some(function (r) {
                return r.sectionId === sec.sectionId;
              });

              var actionCell = '';
              if (!isAdmin) {
                if (isThisRegistered) {
                  actionCell =
                    '<td class="num-col">' +
                    UI.renderStatusLabel('confirmed', 'Registered') +
                    '</td>';
                } else if (avail.remaining === 0) {
                  actionCell =
                    '<td class="num-col">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-register-section="' +
                    UI.escapeHtml(sec.sectionId) +
                    '">Section Full</button>' +
                    '</td>';
                } else {
                  actionCell =
                    '<td class="num-col">' +
                    '<button type="button" class="btn btn-primary btn-sm" data-register-section="' +
                    UI.escapeHtml(sec.sectionId) +
                    '">Register</button>' +
                    '</td>';
                }
              }

              return (
                '<tr>' +
                '<td><strong class="mono">Sec ' +
                UI.escapeHtml(sec.sectionNo) +
                '</strong></td>' +
                '<td>' +
                UI.escapeHtml(Reg.formatSchedule(sec.schedule)) +
                '</td>' +
                '<td>' +
                UI.escapeHtml(sec.room) +
                '</td>' +
                '<td class="num-col tabular-nums">' +
                UI.escapeHtml(sec.capacity) +
                '</td>' +
                '<td class="num-col tabular-nums">' +
                UI.escapeHtml(sec.enrolled) +
                '</td>' +
                '<td class="num-col tabular-nums"><strong>' +
                UI.escapeHtml(avail.remaining) +
                '</strong></td>' +
                '<td>' +
                UI.renderStatusLabel(avail.code, avail.label) +
                '</td>' +
                actionCell +
                '</tr>'
              );
            })
            .join('') +
          '</tbody>' +
          '</table>' +
          '</div>';
      }

      rootEl.innerHTML =
        '<div class="page-header">' +
        '<div>' +
        '<div class="page-kicker">' +
        UI.escapeHtml(course.courseCode) +
        ' · ' +
        UI.escapeHtml(dept ? dept.name : 'Department') +
        '</div>' +
        '<h1 class="page-title">' +
        UI.escapeHtml(course.title) +
        '</h1>' +
        '</div>' +
        '<div class="page-actions">' +
        headerActionsHtml +
        '</div>' +
        '</div>' +
        '<div class="details-grid">' +
        '<section class="panel">' +
        '<div class="panel-header"><div><h2 class="panel-title">Course Overview</h2></div></div>' +
        '<div class="panel-body">' +
        '<p style="margin-bottom: 20px;">' +
        UI.escapeHtml(course.description) +
        '</p>' +
        '<h3 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 6px;">Prerequisites</h3>' +
        prereqHtml +
        '</div>' +
        '</section>' +
        '<aside class="panel">' +
        '<div class="panel-header"><div><h2 class="panel-title">Academic Summary</h2></div></div>' +
        '<div class="panel-body">' +
        '<dl class="detail-list">' +
        '<div class="detail-row"><dt>Course Code</dt><dd class="mono">' +
        UI.escapeHtml(course.courseCode) +
        '</dd></div>' +
        '<div class="detail-row"><dt>Credit Hours</dt><dd class="tabular-nums">' +
        UI.escapeHtml(course.creditHours) +
        ' Credits</dd></div>' +
        '<div class="detail-row"><dt>Department</dt><dd>' +
        UI.escapeHtml(dept ? dept.name : '—') +
        '</dd></div>' +
        '<div class="detail-row"><dt>Location</dt><dd>' +
        UI.escapeHtml(dept ? dept.location : '—') +
        '</dd></div>' +
        '<div class="detail-row"><dt>Instructor</dt><dd>' +
        UI.escapeHtml(lecturer ? lecturer.name : 'Faculty TBA') +
        '</dd></div>' +
        '</dl>' +
        '</div>' +
        '</aside>' +
        '</div>' +
        '<section class="panel">' +
        '<div class="panel-header">' +
        '<div>' +
        '<h2 class="panel-title">Available Sections</h2>' +
        '<p class="panel-subtitle">' +
        (isAdmin
          ? 'Current enrollment capacities and weekly room assignments.'
          : 'Select a section to verify prerequisites, seat capacity, and weekly schedule compatibility.') +
        '</p>' +
        '</div>' +
        '</div>' +
        sectionsRowsHtml +
        '</section>';

      if (!isAdmin) {
        var registerButtons = rootEl.querySelectorAll('[data-register-section]');
        for (var i = 0; i < registerButtons.length; i += 1) {
          registerButtons[i].addEventListener('click', function () {
            var secId = this.getAttribute('data-register-section');
            handleSectionSelection(freshUser, course.courseCode, secId);
          });
        }
      }
    }

    function handleSectionSelection(student, courseCode, sectionId) {
      UI.clearAlert(alertEl);
      var evaluation = Reg.evaluateRegistrationEligibility(student, courseCode, sectionId);

      if (!evaluation.eligible) {
        UI.showAlert(alertEl, {
          type: 'error',
          title: 'Registration Not Permitted',
          message: evaluation.reason
        });
        alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }

      var course = evaluation.course;
      var section = evaluation.section;
      var lecturer = Storage.findLecturerById(course.lecturerId);
      var checksHtml = evaluation.checks
        .map(function (c) {
          return (
            '<div class="prereq-item">' +
            '<span>' +
            UI.escapeHtml(c.label) +
            '</span>' +
            UI.renderStatusLabel('met', 'Passed') +
            '</div>'
          );
        })
        .join('');

      UI.openDialog({
        title: 'Confirm Course Registration',
        confirmLabel: 'Confirm Registration',
        cancelLabel: 'Cancel',
        bodyHtml:
          '<p style="margin-bottom: 16px; color: var(--color-slate);">Review your selected course section and eligibility checks before finalizing enrollment.</p>' +
          '<dl class="detail-list" style="margin-bottom: 18px;">' +
          '<div class="detail-row"><dt>Course</dt><dd><span class="mono">' +
          UI.escapeHtml(course.courseCode) +
          '</span> — ' +
          UI.escapeHtml(course.title) +
          '</dd></div>' +
          '<div class="detail-row"><dt>Section &amp; Room</dt><dd>Section ' +
          UI.escapeHtml(section.sectionNo) +
          ' · ' +
          UI.escapeHtml(section.room) +
          '</dd></div>' +
          '<div class="detail-row"><dt>Schedule</dt><dd>' +
          UI.escapeHtml(Reg.formatSchedule(section.schedule)) +
          '</dd></div>' +
          '<div class="detail-row"><dt>Credit Hours</dt><dd class="tabular-nums">' +
          UI.escapeHtml(course.creditHours) +
          ' Credits</dd></div>' +
          '<div class="detail-row"><dt>Instructor</dt><dd>' +
          UI.escapeHtml(lecturer ? lecturer.name : 'Faculty TBA') +
          '</dd></div>' +
          '</dl>' +
          '<div class="prereq-list" style="margin-bottom: 14px;">' +
          checksHtml +
          '</div>' +
          '<p style="font-size: 0.78rem; color: var(--color-slate);">Enrollment confirmation records your seat immediately. Tuition and fee assessment is finalized separately by the Bursar Office after the add/drop period.</p>',
        onConfirm: function () {
          var result = Reg.confirmRegistration(student, courseCode, sectionId);
          if (!result.ok) {
            UI.showAlert(alertEl, {
              type: 'error',
              title: 'Registration Failed',
              message: result.error
            });
            return;
          }

          renderDetails();
          UI.showAlert(alertEl, {
            type: 'success',
            title: 'Registration Confirmed (' + result.registration.registrationId + ')',
            message:
              'You are now registered in ' +
              result.course.courseCode +
              ' (Section ' +
              result.section.sectionNo +
              '). Seat availability has been updated.',
            extraHtml:
              ' <a href="my-schedule.html" style="font-weight: 700; margin-left: 6px;">View My Schedule</a>'
          });
          alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    renderDetails();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body ? document.body.getAttribute('data-page') : '';
    if (page === 'courses') initCatalogPage();
    if (page === 'course-details') initCourseDetailsPage();
  });

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.CoursesPage = {
    initCatalogPage: initCatalogPage,
    initCourseDetailsPage: initCourseDetailsPage
  };
})(window);
