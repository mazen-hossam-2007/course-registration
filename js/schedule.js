/**
 * js/schedule.js
 * DFD Process 6.0 (View Schedule) & Student Dashboard overview.
 * Powers student-dashboard.html and my-schedule.html.
 */

(function (global) {
  'use strict';

  function buildEnrichedRegistrations(studentId, includeDropped) {
    var Storage = global.CampusApp.Storage;
    var Reg = global.CampusApp.Registration;
    var regs = includeDropped
      ? Reg.getAllStudentRegistrations(studentId)
      : Reg.getActiveStudentRegistrations(studentId);

    var enriched = [];
    for (var i = 0; i < regs.length; i += 1) {
      var reg = regs[i];
      var course = Storage.findCourseByCode(reg.courseCode);
      var section = Storage.findSectionById(course, reg.sectionId);
      var lecturer = course ? Storage.findLecturerById(course.lecturerId) : null;
      var dept = course ? Storage.findDepartmentById(course.deptId) : null;

      enriched.push({
        registration: reg,
        course: course,
        section: section,
        lecturer: lecturer,
        department: dept
      });
    }
    return enriched;
  }

  function promptDropCourse(student, item, onDropped) {
    var UI = global.CampusApp.UI;
    var Reg = global.CampusApp.Registration;
    var courseLabel = item.course
      ? item.course.courseCode + ' — ' + item.course.title
      : item.registration.courseCode;
    var sectionLabel = item.section ? 'Section ' + item.section.sectionNo : '';

    UI.openDialog({
      title: 'Drop Registered Course',
      confirmLabel: 'Confirm Drop',
      cancelLabel: 'Keep Course',
      confirmClass: 'btn-danger',
      bodyHtml:
        '<p style="margin-bottom: 14px;">Are you sure you want to drop <strong>' +
        UI.escapeHtml(courseLabel) +
        '</strong> (' +
        UI.escapeHtml(sectionLabel) +
        ')?</p>' +
        '<p style="font-size: 0.875rem; color: var(--color-slate);">Your registration status will change to <strong>Dropped</strong> and your reserved seat will immediately be released back to the course catalog.</p>',
      onConfirm: function () {
        var res = Reg.dropRegistration(student.studentId, item.registration.registrationId);
        if (typeof onDropped === 'function') {
          onDropped(res, courseLabel);
        }
      }
    });
  }

  function initStudentDashboard() {
    var Auth = global.CampusApp.Auth;
    var Reg = global.CampusApp.Registration;
    var UI = global.CampusApp.UI;

    var user = Auth.requireAuth(['student']);
    if (!user) return;

    UI.initAuthenticatedShell({
      user: user,
      activeNav: 'student-dashboard',
      breadcrumb: '<strong>Student Dashboard</strong>'
    });

    var alertEl = document.getElementById('dashboard-alert');
    var greetingEl = document.getElementById('student-greeting');
    var identityMetaEl = document.getElementById('student-identity-meta');
    var statsEl = document.getElementById('student-stats');
    var nextClassesEl = document.getElementById('todays-classes-panel');
    var regTableEl = document.getElementById('current-registrations-panel');
    var completedEl = document.getElementById('completed-courses-panel');

    var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var todayCode = dayNames[new Date().getDay()];
    var selectedAgendaDay = Reg.DAY_ORDER.indexOf(todayCode) !== -1 ? todayCode : 'Sat';

    function renderDashboard() {
      var freshUser = Auth.getCurrentUser() || user;
      var activeItems = buildEnrichedRegistrations(freshUser.studentId, false).filter(function (x) {
        return x.course && x.section;
      });

      if (greetingEl) {
        greetingEl.textContent = 'Welcome back, ' + freshUser.name;
      }
      if (identityMetaEl) {
        var hasGpa = freshUser.gpa !== null && freshUser.gpa !== undefined;
        identityMetaEl.innerHTML =
          '<span class="mono">' +
          UI.escapeHtml(freshUser.studentId) +
          '</span>' +
          '<span class="meta-sep" aria-hidden="true">·</span>' +
          '<span>' +
          UI.escapeHtml(freshUser.level || 'Undergraduate') +
          '</span>' +
          (hasGpa
            ? '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<span class="tabular-nums">GPA ' +
              UI.escapeHtml(Number(freshUser.gpa).toFixed(2)) +
              '</span>'
            : '');
      }

      var totalCredits = 0;
      var weeklyMeetings = 0;
      activeItems.forEach(function (item) {
        totalCredits += Number(item.course.creditHours) || 0;
        weeklyMeetings += (item.section.schedule && item.section.schedule.days ? item.section.schedule.days.length : 0);
      });

      if (statsEl) {
        statsEl.innerHTML =
          '<div class="stat-card">' +
          '<div class="stat-label">Registered Courses</div>' +
          '<div class="stat-value">' +
          activeItems.length +
          '</div>' +
          '<div class="stat-detail">Active Fall 2026 enrollments</div>' +
          '</div>' +
          '<div class="stat-card">' +
          '<div class="stat-label">Total Credit Hours</div>' +
          '<div class="stat-value">' +
          totalCredits +
          '</div>' +
          '<div class="stat-detail">Recommended load: 12–18 credits</div>' +
          '</div>' +
          '<div class="stat-card">' +
          '<div class="stat-label">Weekly Class Sessions</div>' +
          '<div class="stat-value">' +
          weeklyMeetings +
          '</div>' +
          '<div class="stat-detail">Scheduled lectures Saturday–Thursday</div>' +
          '</div>';
      }

      // Render Today's / Selected Day Classes
      if (nextClassesEl) {
        var dayButtons = Reg.DAY_ORDER.map(function (d) {
          var isSelected = d === selectedAgendaDay;
          return (
            '<button type="button" class="btn btn-sm ' +
            (isSelected ? 'btn-primary' : 'btn-secondary') +
            '" data-agenda-day="' +
            d +
            '">' +
            d +
            '</button>'
          );
        }).join('');

        var dayClasses = activeItems
          .filter(function (item) {
            return (item.section.schedule.days || []).indexOf(selectedAgendaDay) !== -1;
          })
          .sort(function (a, b) {
            return (
              Reg.timeToMinutes(a.section.schedule.start) -
              Reg.timeToMinutes(b.section.schedule.start)
            );
          });

        var agendaContent = '';
        if (!activeItems.length) {
          agendaContent =
            '<p class="page-subtitle">You have no registered courses yet. Browse the catalog to build your weekly schedule.</p>';
        } else if (!dayClasses.length) {
          agendaContent =
            '<p class="page-subtitle">No classes scheduled for ' +
            UI.escapeHtml(Reg.DAY_LABELS[selectedAgendaDay]) +
            '.</p>';
        } else {
          agendaContent =
            '<div class="agenda-list">' +
            dayClasses
              .map(function (item) {
                return (
                  '<div class="agenda-item">' +
                  '<div>' +
                  '<div class="agenda-time">' +
                  UI.escapeHtml(Reg.formatTime12(item.section.schedule.start)) +
                  ' – ' +
                  UI.escapeHtml(Reg.formatTime12(item.section.schedule.end)) +
                  '</div>' +
                  '<strong><span class="mono">' +
                  UI.escapeHtml(item.course.courseCode) +
                  '</span> · ' +
                  UI.escapeHtml(item.course.title) +
                  '</strong>' +
                  '<div class="meta-line" style="margin-top: 4px;">' +
                  '<span>Section ' +
                  UI.escapeHtml(item.section.sectionNo) +
                  '</span>' +
                  '<span class="meta-sep" aria-hidden="true">·</span>' +
                  '<span>' +
                  UI.escapeHtml(item.section.room) +
                  '</span>' +
                  '</div>' +
                  '</div>' +
                  '<a class="btn btn-secondary btn-sm" href="course-details.html?code=' +
                  encodeURIComponent(item.course.courseCode) +
                  '">Details</a>' +
                  '</div>'
                );
              })
              .join('') +
            '</div>';
        }

        nextClassesEl.innerHTML =
          '<div class="panel-header">' +
          '<div>' +
          '<h2 class="panel-title">Classes by Day</h2>' +
          '<p class="panel-subtitle">' +
          UI.escapeHtml(Reg.DAY_LABELS[selectedAgendaDay]) +
          ' timetable</p>' +
          '</div>' +
          '</div>' +
          '<div class="panel-body">' +
          '<div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px;">' +
          dayButtons +
          '</div>' +
          agendaContent +
          '</div>';

        var dayBtns = nextClassesEl.querySelectorAll('[data-agenda-day]');
        for (var i = 0; i < dayBtns.length; i += 1) {
          dayBtns[i].addEventListener('click', function () {
            selectedAgendaDay = this.getAttribute('data-agenda-day');
            renderDashboard();
          });
        }
      }

      // Render Current Registrations Table
      if (regTableEl) {
        if (!activeItems.length) {
          regTableEl.innerHTML =
            '<div class="panel-header"><div><h2 class="panel-title">Current Registrations</h2></div></div>' +
            '<div class="panel-body">' +
            '<div class="empty-state" style="border: none; padding: 24px 12px;">' +
            '<h3>No courses registered yet</h3>' +
            '<p>Explore the course catalog to check prerequisites, inspect open sections, and enroll for Fall 2026.</p>' +
            '<a class="btn btn-primary" href="courses.html">Browse Course Catalog</a>' +
            '</div>' +
            '</div>';
        } else {
          regTableEl.innerHTML =
            '<div class="panel-header">' +
            '<div>' +
            '<h2 class="panel-title">Current Registrations</h2>' +
            '<p class="panel-subtitle">Manage your enrolled sections or inspect details.</p>' +
            '</div>' +
            '<a class="btn btn-secondary btn-sm" href="my-schedule.html">Full Weekly Grid</a>' +
            '</div>' +
            '<div class="table-wrap">' +
            '<table class="data-table">' +
            '<thead>' +
            '<tr>' +
            '<th>Course</th>' +
            '<th>Section</th>' +
            '<th>Schedule</th>' +
            '<th class="num-col">Credits</th>' +
            '<th>Status</th>' +
            '<th class="num-col">Actions</th>' +
            '</tr>' +
            '</thead>' +
            '<tbody>' +
            activeItems
              .map(function (item) {
                return (
                  '<tr>' +
                  '<td>' +
                  '<a href="course-details.html?code=' +
                  encodeURIComponent(item.course.courseCode) +
                  '"><strong><span class="mono">' +
                  UI.escapeHtml(item.course.courseCode) +
                  '</span> · ' +
                  UI.escapeHtml(item.course.title) +
                  '</strong></a>' +
                  '</td>' +
                  '<td class="mono">Sec ' +
                  UI.escapeHtml(item.section.sectionNo) +
                  '</td>' +
                  '<td>' +
                  UI.escapeHtml(Reg.formatSchedule(item.section.schedule)) +
                  '</td>' +
                  '<td class="num-col tabular-nums">' +
                  UI.escapeHtml(item.course.creditHours) +
                  '</td>' +
                  '<td>' +
                  UI.renderStatusLabel('confirmed', item.registration.status) +
                  '</td>' +
                  '<td class="num-col">' +
                  '<div class="table-actions">' +
                  '<button type="button" class="btn btn-outline-danger btn-sm" data-drop-reg="' +
                  UI.escapeHtml(item.registration.registrationId) +
                  '">Drop</button>' +
                  '</div>' +
                  '</td>' +
                  '</tr>'
                );
              })
              .join('') +
            '</tbody>' +
            '</table>' +
            '</div>';

          var dropBtns = regTableEl.querySelectorAll('[data-drop-reg]');
          for (var j = 0; j < dropBtns.length; j += 1) {
            dropBtns[j].addEventListener('click', function () {
              var regId = this.getAttribute('data-drop-reg');
              var matched = activeItems.filter(function (x) {
                return x.registration.registrationId === regId;
              })[0];
              if (!matched) return;
              promptDropCourse(freshUser, matched, function (res, label) {
                if (res.ok) {
                  renderDashboard();
                  UI.showAlert(alertEl, {
                    type: 'success',
                    title: 'Course Dropped',
                    message:
                      label +
                      ' has been dropped and its seat has been returned to the section capacity.'
                  });
                } else {
                  UI.showAlert(alertEl, {
                    type: 'error',
                    title: 'Unable to Drop Course',
                    message: res.error
                  });
                }
              });
            });
          }
        }
      }

      if (completedEl) {
        var completed = Array.isArray(freshUser.completedCourses) ? freshUser.completedCourses : [];
        completedEl.innerHTML =
          '<div class="panel-header"><div><h2 class="panel-title">Completed Prerequisites</h2><p class="panel-subtitle">Courses on your academic record used for prerequisite checks.</p></div></div>' +
          '<div class="panel-body">' +
          (completed.length
            ? '<div class="meta-line">' +
              completed
                .map(function (c) {
                  return '<strong class="mono">' + UI.escapeHtml(c) + '</strong>';
                })
                .join('<span class="meta-sep" aria-hidden="true">·</span>') +
              '</div>'
            : '<p class="page-subtitle">No prior completed courses recorded.</p>') +
          '</div>';
      }
    }

    renderDashboard();
  }

  function initMySchedulePage() {
    var Auth = global.CampusApp.Auth;
    var Reg = global.CampusApp.Registration;
    var UI = global.CampusApp.UI;

    var user = Auth.requireAuth(['student']);
    if (!user) return;

    UI.initAuthenticatedShell({
      user: user,
      activeNav: 'my-schedule',
      breadcrumb: '<strong>My Weekly Schedule</strong>'
    });

    var alertEl = document.getElementById('schedule-alert');
    var timetableRoot = document.getElementById('timetable-container');
    var listRoot = document.getElementById('registered-list-container');
    var historyRoot = document.getElementById('dropped-history-container');

    var START_HOUR = 8;
    var END_HOUR = 18;
    var HOUR_HEIGHT = 56;

    function formatHourLabel(hour24) {
      var suffix = hour24 >= 12 ? 'PM' : 'AM';
      var h12 = hour24 % 12;
      if (h12 === 0) h12 = 12;
      return h12 + ':00 ' + suffix;
    }

    function renderSchedule() {
      var freshUser = Auth.getCurrentUser() || user;
      var allItems = buildEnrichedRegistrations(freshUser.studentId, true);
      var activeItems = allItems.filter(function (x) {
        return x.registration.status === 'Confirmed' && x.course && x.section;
      });
      var droppedItems = allItems.filter(function (x) {
        return x.registration.status === 'Dropped';
      });

      // Render Weekly Timetable (Desktop + Mobile Day List)
      if (timetableRoot) {
        if (!activeItems.length) {
          timetableRoot.innerHTML =
            '<div class="empty-state">' +
            '<h3>Your weekly schedule is empty</h3>' +
            '<p>You do not have any active course registrations for Fall 2026. Browse the catalog to add courses to your timetable.</p>' +
            '<a class="btn btn-primary" href="courses.html">Browse Course Catalog</a>' +
            '</div>';
        } else {
          var headerCells =
            '<div class="timetable-header-cell">Time</div>' +
            Reg.DAY_ORDER.map(function (day) {
              return (
                '<div class="timetable-header-cell">' +
                UI.escapeHtml(Reg.DAY_LABELS[day]) +
                '</div>'
              );
            }).join('');

          var timeLabelsHtml = '';
          for (var h = START_HOUR; h < END_HOUR; h += 1) {
            timeLabelsHtml +=
              '<div class="timetable-hour-label">' + formatHourLabel(h) + '</div>';
          }

          var totalGridHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

          var dayColumnsHtml = Reg.DAY_ORDER.map(function (day) {
            var dayItems = activeItems.filter(function (item) {
              return (item.section.schedule.days || []).indexOf(day) !== -1;
            });

            var blocksHtml = dayItems
              .map(function (item) {
                var startMins = Reg.timeToMinutes(item.section.schedule.start);
                var endMins = Reg.timeToMinutes(item.section.schedule.end);
                var topPx = Math.max(0, ((startMins - START_HOUR * 60) / 60) * HOUR_HEIGHT);
                var heightPx = Math.max(38, ((endMins - startMins) / 60) * HOUR_HEIGHT - 2);

                return (
                  '<a class="timetable-block" href="course-details.html?code=' +
                  encodeURIComponent(item.course.courseCode) +
                  '" style="top:' +
                  topPx.toFixed(1) +
                  'px; height:' +
                  heightPx.toFixed(1) +
                  'px; text-decoration:none;">' +
                  '<div>' +
                  '<div class="timetable-block-code">' +
                  UI.escapeHtml(item.course.courseCode) +
                  ' · Sec ' +
                  UI.escapeHtml(item.section.sectionNo) +
                  '</div>' +
                  '<div class="timetable-block-title">' +
                  UI.escapeHtml(item.course.title) +
                  '</div>' +
                  '</div>' +
                  '<div class="timetable-block-meta">' +
                  UI.escapeHtml(item.section.room) +
                  ' · ' +
                  UI.escapeHtml(Reg.formatTime12(item.section.schedule.start)) +
                  '</div>' +
                  '</a>'
                );
              })
              .join('');

            return (
              '<div class="timetable-day-col" style="height:' +
              totalGridHeight +
              'px;">' +
              blocksHtml +
              '</div>'
            );
          }).join('');

          var desktopGridHtml =
            '<div class="timetable-desktop">' +
            '<div class="timetable-grid">' +
            '<div class="timetable-header">' +
            headerCells +
            '</div>' +
            '<div class="timetable-body">' +
            '<div class="timetable-times">' +
            timeLabelsHtml +
            '</div>' +
            dayColumnsHtml +
            '</div>' +
            '</div>' +
            '</div>';

          // Mobile / Narrow Screen Day-Grouped List
          var mobileDaysHtml = Reg.DAY_ORDER.map(function (day) {
            var dayItems = activeItems
              .filter(function (item) {
                return (item.section.schedule.days || []).indexOf(day) !== -1;
              })
              .sort(function (a, b) {
                return (
                  Reg.timeToMinutes(a.section.schedule.start) -
                  Reg.timeToMinutes(b.section.schedule.start)
                );
              });

            var bodyHtml = dayItems.length
              ? dayItems
                  .map(function (item) {
                    return (
                      '<div class="agenda-item">' +
                      '<div>' +
                      '<div class="agenda-time">' +
                      UI.escapeHtml(Reg.formatTime12(item.section.schedule.start)) +
                      ' – ' +
                      UI.escapeHtml(Reg.formatTime12(item.section.schedule.end)) +
                      '</div>' +
                      '<strong><span class="mono">' +
                      UI.escapeHtml(item.course.courseCode) +
                      '</span> · ' +
                      UI.escapeHtml(item.course.title) +
                      '</strong>' +
                      '<div class="meta-line" style="margin-top:4px;">' +
                      '<span>Section ' +
                      UI.escapeHtml(item.section.sectionNo) +
                      '</span>' +
                      '<span class="meta-sep" aria-hidden="true">·</span>' +
                      '<span>' +
                      UI.escapeHtml(item.section.room) +
                      '</span>' +
                      '</div>' +
                      '</div>' +
                      '<a class="btn btn-secondary btn-sm" href="course-details.html?code=' +
                      encodeURIComponent(item.course.courseCode) +
                      '">Open</a>' +
                      '</div>'
                    );
                  })
                  .join('')
              : '<p class="page-subtitle">No scheduled classes.</p>';

            return (
              '<div class="day-group">' +
              '<div class="day-group-header">' +
              UI.escapeHtml(Reg.DAY_LABELS[day]) +
              '</div>' +
              '<div class="day-group-list">' +
              bodyHtml +
              '</div>' +
              '</div>'
            );
          }).join('');

          timetableRoot.innerHTML =
            desktopGridHtml + '<div class="timetable-mobile">' + mobileDaysHtml + '</div>';
        }
      }

      // Render Registered Courses Legend & Drop Controls
      if (listRoot) {
        if (!activeItems.length) {
          listRoot.innerHTML = '';
        } else {
          var totalCredits = activeItems.reduce(function (acc, item) {
            return acc + (Number(item.course.creditHours) || 0);
          }, 0);

          listRoot.innerHTML =
            '<section class="panel">' +
            '<div class="panel-header">' +
            '<div>' +
            '<h2 class="panel-title">Registered Courses</h2>' +
            '<p class="panel-subtitle">' +
            activeItems.length +
            ' active courses · ' +
            totalCredits +
            ' total credit hours</p>' +
            '</div>' +
            '</div>' +
            '<div class="table-wrap">' +
            '<table class="data-table">' +
            '<thead>' +
            '<tr>' +
            '<th>Course</th>' +
            '<th>Section &amp; Room</th>' +
            '<th>Weekly Time</th>' +
            '<th class="num-col">Credits</th>' +
            '<th>Status</th>' +
            '<th class="num-col">Actions</th>' +
            '</tr>' +
            '</thead>' +
            '<tbody>' +
            activeItems
              .map(function (item) {
                return (
                  '<tr>' +
                  '<td>' +
                  '<strong class="mono">' +
                  UI.escapeHtml(item.course.courseCode) +
                  '</strong> — ' +
                  UI.escapeHtml(item.course.title) +
                  '<div class="meta-line" style="margin-top:2px;">' +
                  '<span>' +
                  UI.escapeHtml(item.lecturer ? item.lecturer.name : 'Faculty TBA') +
                  '</span>' +
                  '</div>' +
                  '</td>' +
                  '<td>Sec ' +
                  UI.escapeHtml(item.section.sectionNo) +
                  ' · ' +
                  UI.escapeHtml(item.section.room) +
                  '</td>' +
                  '<td>' +
                  UI.escapeHtml(Reg.formatSchedule(item.section.schedule)) +
                  '</td>' +
                  '<td class="num-col tabular-nums">' +
                  UI.escapeHtml(item.course.creditHours) +
                  '</td>' +
                  '<td>' +
                  UI.renderStatusLabel('confirmed', item.registration.status) +
                  '</td>' +
                  '<td class="num-col">' +
                  '<div class="table-actions">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-reg-detail="' +
                  UI.escapeHtml(item.registration.registrationId) +
                  '">Details</button>' +
                  '<button type="button" class="btn btn-outline-danger btn-sm" data-drop-reg="' +
                  UI.escapeHtml(item.registration.registrationId) +
                  '">Drop Course</button>' +
                  '</div>' +
                  '</td>' +
                  '</tr>'
                );
              })
              .join('') +
            '</tbody>' +
            '</table>' +
            '</div>' +
            '</section>';

          var detailBtns = listRoot.querySelectorAll('[data-reg-detail]');
          for (var d = 0; d < detailBtns.length; d += 1) {
            detailBtns[d].addEventListener('click', function () {
              var regId = this.getAttribute('data-reg-detail');
              var matched = activeItems.filter(function (x) {
                return x.registration.registrationId === regId;
              })[0];
              if (!matched) return;

              UI.openDialog({
                title: 'Registration Details',
                cancelLabel: 'Close',
                hideConfirm: true,
                bodyHtml:
                  '<dl class="detail-list">' +
                  '<div class="detail-row"><dt>Registration ID</dt><dd class="mono">' +
                  UI.escapeHtml(matched.registration.registrationId) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Registration Date</dt><dd class="tabular-nums">' +
                  UI.escapeHtml(matched.registration.registrationDate) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Status</dt><dd>' +
                  UI.renderStatusLabel('confirmed', matched.registration.status) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Course</dt><dd><span class="mono">' +
                  UI.escapeHtml(matched.course.courseCode) +
                  '</span> — ' +
                  UI.escapeHtml(matched.course.title) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Department</dt><dd>' +
                  UI.escapeHtml(matched.department ? matched.department.name : '—') +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Section &amp; Room</dt><dd>Section ' +
                  UI.escapeHtml(matched.section.sectionNo) +
                  ' · ' +
                  UI.escapeHtml(matched.section.room) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Schedule</dt><dd>' +
                  UI.escapeHtml(Reg.formatSchedule(matched.section.schedule)) +
                  '</dd></div>' +
                  '<div class="detail-row"><dt>Instructor</dt><dd>' +
                  UI.escapeHtml(matched.lecturer ? matched.lecturer.name : 'Faculty TBA') +
                  '</dd></div>' +
                  '</dl>'
              });
            });
          }

          var dropBtns = listRoot.querySelectorAll('[data-drop-reg]');
          for (var i = 0; i < dropBtns.length; i += 1) {
            dropBtns[i].addEventListener('click', function () {
              var regId = this.getAttribute('data-drop-reg');
              var matched = activeItems.filter(function (x) {
                return x.registration.registrationId === regId;
              })[0];
              if (!matched) return;

              promptDropCourse(freshUser, matched, function (res, label) {
                if (res.ok) {
                  renderSchedule();
                  UI.showAlert(alertEl, {
                    type: 'success',
                    title: 'Course Dropped',
                    message:
                      label +
                      ' has been dropped. Your weekly timetable and section seat availability have been updated.'
                  });
                } else {
                  UI.showAlert(alertEl, {
                    type: 'error',
                    title: 'Drop Failed',
                    message: res.error
                  });
                }
              });
            });
          }
        }
      }

      if (historyRoot) {
        if (!droppedItems.length) {
          historyRoot.innerHTML = '';
        } else {
          historyRoot.innerHTML =
            '<section class="panel">' +
            '<div class="panel-header"><div><h2 class="panel-title">Dropped Registration History</h2><p class="panel-subtitle">Retained registration records marked Dropped (do not trigger schedule conflicts).</p></div></div>' +
            '<div class="table-wrap">' +
            '<table class="data-table">' +
            '<thead><tr><th>Registration ID</th><th>Course</th><th>Date Registered</th><th>Date Dropped</th><th>Status</th></tr></thead>' +
            '<tbody>' +
            droppedItems
              .map(function (item) {
                var title = item.course ? ' — ' + item.course.title : '';
                return (
                  '<tr>' +
                  '<td class="mono">' +
                  UI.escapeHtml(item.registration.registrationId) +
                  '</td>' +
                  '<td><strong class="mono">' +
                  UI.escapeHtml(item.registration.courseCode) +
                  '</strong>' +
                  UI.escapeHtml(title) +
                  '</td>' +
                  '<td class="tabular-nums">' +
                  UI.escapeHtml(item.registration.registrationDate) +
                  '</td>' +
                  '<td class="tabular-nums">' +
                  UI.escapeHtml(item.registration.droppedDate || '—') +
                  '</td>' +
                  '<td>' +
                  UI.renderStatusLabel('dropped', item.registration.status) +
                  '</td>' +
                  '</tr>'
                );
              })
              .join('') +
            '</tbody>' +
            '</table>' +
            '</div>' +
            '</section>';
        }
      }
    }

    renderSchedule();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body ? document.body.getAttribute('data-page') : '';
    if (page === 'student-dashboard') initStudentDashboard();
    if (page === 'my-schedule') initMySchedulePage();
  });

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.SchedulePage = {
    initStudentDashboard: initStudentDashboard,
    initMySchedulePage: initMySchedulePage
  };
})(window);
