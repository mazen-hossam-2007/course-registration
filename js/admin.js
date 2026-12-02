/**
 * js/admin.js
 * DFD Process 7.0 (Manage Courses) for Administrator role (FR-16).
 * Powers admin-dashboard.html: summary stats, search/filter, add/edit/delete courses & sections.
 */

(function (global) {
  'use strict';

  function initAdminDashboard() {
    var Auth = global.CampusApp.Auth;
    var Storage = global.CampusApp.Storage;
    var Reg = global.CampusApp.Registration;
    var UI = global.CampusApp.UI;

    var user = Auth.requireAuth(['admin']);
    if (!user) return;

    UI.initAuthenticatedShell({
      user: user,
      activeNav: 'admin-dashboard',
      breadcrumb: '<strong>Admin Console</strong>'
    });

    var alertEl = document.getElementById('admin-alert');
    var statsEl = document.getElementById('admin-stats');
    var searchInput = document.getElementById('admin-search-input');
    var deptSelect = document.getElementById('admin-filter-department');
    var addCourseBtn = document.getElementById('add-course-btn');
    var tableWrapEl = document.getElementById('admin-courses-table');

    var departments = Storage.getDepartments();
    if (deptSelect) {
      departments.forEach(function (dept) {
        var opt = document.createElement('option');
        opt.value = dept.deptId;
        opt.textContent = dept.name;
        deptSelect.appendChild(opt);
      });
    }

    function renderAdminDashboard() {
      var courses = Storage.getCourses();
      var registrations = Storage.getRegistrations();
      var users = Storage.getUsers();

      var totalSections = 0;
      courses.forEach(function (c) {
        totalSections += (c.sections || []).length;
      });
      var activeRegsCount = registrations.filter(function (r) {
        return r.status === 'Confirmed';
      }).length;
      var studentCount = users.filter(function (u) {
        return u.role === 'student';
      }).length;

      if (statsEl) {
        statsEl.innerHTML =
          '<div class="stat-card">' +
          '<div class="stat-label">Total Courses</div>' +
          '<div class="stat-value">' +
          courses.length +
          '</div>' +
          '<div class="stat-detail">Published in Fall 2026 catalog</div>' +
          '</div>' +
          '<div class="stat-card">' +
          '<div class="stat-label">Total Sections</div>' +
          '<div class="stat-value">' +
          totalSections +
          '</div>' +
          '<div class="stat-detail">Across ' +
          departments.length +
          ' departments</div>' +
          '</div>' +
          '<div class="stat-card">' +
          '<div class="stat-label">Confirmed Registrations</div>' +
          '<div class="stat-value">' +
          activeRegsCount +
          '</div>' +
          '<div class="stat-detail">Active student section seats</div>' +
          '</div>' +
          '<div class="stat-card">' +
          '<div class="stat-label">Student Accounts</div>' +
          '<div class="stat-value">' +
          studentCount +
          '</div>' +
          '<div class="stat-detail">Registered in system directory</div>' +
          '</div>';
      }

      var query = String(searchInput ? searchInput.value : '').trim().toLowerCase();
      var deptFilter = deptSelect ? deptSelect.value : '';

      var filtered = courses.filter(function (c) {
        if (deptFilter && c.deptId !== deptFilter) return false;
        if (query) {
          var dept = Storage.findDepartmentById(c.deptId);
          var hay = [c.courseCode, c.title, c.description, dept ? dept.name : ''].join(' ').toLowerCase();
          if (hay.indexOf(query) === -1) return false;
        }
        return true;
      });

      if (!tableWrapEl) return;

      if (!filtered.length) {
        tableWrapEl.innerHTML =
          '<div class="empty-state" style="border:none;">' +
          '<h3>No courses match your filter</h3>' +
          '<p>Adjust your search terms or create a new course offering.</p>' +
          '<button type="button" class="btn btn-secondary" id="admin-reset-filter">Clear Filter</button>' +
          '</div>';
        var resetBtn = document.getElementById('admin-reset-filter');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            if (searchInput) searchInput.value = '';
            if (deptSelect) deptSelect.value = '';
            renderAdminDashboard();
          });
        }
        return;
      }

      tableWrapEl.innerHTML =
        '<div class="table-wrap">' +
        '<table class="data-table">' +
        '<thead>' +
        '<tr>' +
        '<th>Code</th>' +
        '<th>Course Title</th>' +
        '<th>Department</th>' +
        '<th class="num-col">Credits</th>' +
        '<th class="num-col">Sections</th>' +
        '<th class="num-col">Occupancy</th>' +
        '<th class="num-col">Actions</th>' +
        '</tr>' +
        '</thead>' +
        '<tbody>' +
        filtered
          .map(function (course) {
            var dept = Storage.findDepartmentById(course.deptId);
            var secs = course.sections || [];
            var totalEnrolled = 0;
            var totalCap = 0;
            secs.forEach(function (s) {
              totalEnrolled += Number(s.enrolled) || 0;
              totalCap += Number(s.capacity) || 0;
            });

            return (
              '<tr>' +
              '<td><strong class="mono">' +
              UI.escapeHtml(course.courseCode) +
              '</strong></td>' +
              '<td>' +
              '<strong>' +
              UI.escapeHtml(course.title) +
              '</strong>' +
              (course.prerequisites && course.prerequisites.length
                ? '<div class="meta-line"><span>Prereq: ' +
                  UI.escapeHtml(course.prerequisites.join(', ')) +
                  '</span></div>'
                : '') +
              '</td>' +
              '<td>' +
              UI.escapeHtml(dept ? dept.name : '—') +
              '</td>' +
              '<td class="num-col tabular-nums">' +
              UI.escapeHtml(course.creditHours) +
              '</td>' +
              '<td class="num-col tabular-nums">' +
              secs.length +
              '</td>' +
              '<td class="num-col tabular-nums">' +
              totalEnrolled +
              ' / ' +
              totalCap +
              '</td>' +
              '<td class="num-col">' +
              '<div class="table-actions">' +
              '<a class="btn btn-secondary btn-sm" href="course-details.html?code=' +
              encodeURIComponent(course.courseCode) +
              '">View</a>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-edit-course="' +
              UI.escapeHtml(course.courseCode) +
              '">Edit</button>' +
              '<button type="button" class="btn btn-outline-danger btn-sm" data-delete-course="' +
              UI.escapeHtml(course.courseCode) +
              '">Delete</button>' +
              '</div>' +
              '</td>' +
              '</tr>'
            );
          })
          .join('') +
        '</tbody>' +
        '</table>' +
        '</div>';

      var editBtns = tableWrapEl.querySelectorAll('[data-edit-course]');
      for (var i = 0; i < editBtns.length; i += 1) {
        editBtns[i].addEventListener('click', function () {
          var code = this.getAttribute('data-edit-course');
          var target = Storage.findCourseByCode(code);
          if (target) openCourseEditorModal(target);
        });
      }

      var deleteBtns = tableWrapEl.querySelectorAll('[data-delete-course]');
      for (var j = 0; j < deleteBtns.length; j += 1) {
        deleteBtns[j].addEventListener('click', function () {
          var code = this.getAttribute('data-delete-course');
          var target = Storage.findCourseByCode(code);
          if (target) promptDeleteCourse(target);
        });
      }
    }

    function createSectionEditorRowHtml(section, idx) {
      var days = (section.schedule && section.schedule.days) || ['Mon', 'Wed'];
      var dayChecks = Reg.DAY_ORDER.map(function (d) {
        var checked = days.indexOf(d) !== -1 ? ' checked' : '';
        return (
          '<label class="checkbox-pill-item">' +
          '<input type="checkbox" class="sec-day-cb" value="' +
          d +
          '"' +
          checked +
          ' />' +
          '<span>' +
          d +
          '</span>' +
          '</label>'
        );
      }).join('');

      return (
        '<div class="section-editor-row" data-section-id="' +
        UI.escapeHtml(section.sectionId || '') +
        '">' +
        '<div class="section-editor-head">' +
        '<strong>Section #' +
        (idx + 1) +
        '</strong>' +
        '<button type="button" class="btn btn-outline-danger btn-sm remove-section-btn">Remove Section</button>' +
        '</div>' +
        '<div class="section-editor-grid">' +
        '<div class="form-group">' +
        '<label class="form-label">Section No.</label>' +
        '<input type="text" class="form-control sec-no-input" value="' +
        UI.escapeHtml(section.sectionNo || '01') +
        '" required />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label">Room</label>' +
        '<input type="text" class="form-control sec-room-input" value="' +
        UI.escapeHtml(section.room || '') +
        '" placeholder="e.g., Turing B-204" required />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label">Capacity</label>' +
        '<input type="number" min="1" max="300" class="form-control sec-capacity-input" value="' +
        UI.escapeHtml(section.capacity || 30) +
        '" required />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label">Start Time</label>' +
        '<input type="time" class="form-control sec-start-input" value="' +
        UI.escapeHtml((section.schedule && section.schedule.start) || '09:00') +
        '" required />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label">End Time</label>' +
        '<input type="time" class="form-control sec-end-input" value="' +
        UI.escapeHtml((section.schedule && section.schedule.end) || '10:30') +
        '" required />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label">Enrolled Count</label>' +
        '<input type="number" min="0" class="form-control sec-enrolled-input" value="' +
        UI.escapeHtml(section.enrolled !== undefined ? section.enrolled : 0) +
        '" ' +
        (section.sectionId ? 'readonly title="Managed via student registrations"' : '') +
        ' />' +
        '</div>' +
        '</div>' +
        '<div class="form-group" style="margin-bottom:0;">' +
        '<span class="form-label" style="margin-bottom:4px;">Meeting Days</span>' +
        '<div class="days-checkbox-group">' +
        dayChecks +
        '</div>' +
        '</div>' +
        '</div>'
      );
    }

    function openCourseEditorModal(existingCourse) {
      var isEdit = Boolean(existingCourse);
      var allCourses = Storage.getCourses();
      var lecturers = Storage.getLecturers();

      var draftCourse = existingCourse
        ? JSON.parse(JSON.stringify(existingCourse))
        : {
            courseCode: '',
            title: '',
            creditHours: 3,
            description: '',
            deptId: departments[0] ? departments[0].deptId : 'DEPT-CS',
            lecturerId: lecturers[0] ? lecturers[0].lecturerId : 'LEC-101',
            prerequisites: [],
            sections: [
              {
                sectionId: '',
                sectionNo: '01',
                room: 'Turing B-101',
                schedule: { days: ['Mon', 'Wed'], start: '09:00', end: '10:30' },
                capacity: 30,
                enrolled: 0
              }
            ]
          };

      var deptOptionsHtml = departments
        .map(function (d) {
          var sel = d.deptId === draftCourse.deptId ? ' selected' : '';
          return (
            '<option value="' +
            UI.escapeHtml(d.deptId) +
            '"' +
            sel +
            '>' +
            UI.escapeHtml(d.name) +
            '</option>'
          );
        })
        .join('');

      var lecturerOptionsHtml = lecturers
        .map(function (l) {
          var sel = l.lecturerId === draftCourse.lecturerId ? ' selected' : '';
          return (
            '<option value="' +
            UI.escapeHtml(l.lecturerId) +
            '"' +
            sel +
            '>' +
            UI.escapeHtml(l.name) +
            '</option>'
          );
        })
        .join('');

      var prereqOptionsHtml = allCourses
        .filter(function (c) {
          return !isEdit || c.courseCode !== draftCourse.courseCode;
        })
        .map(function (c) {
          var checked =
            (draftCourse.prerequisites || []).indexOf(c.courseCode) !== -1 ? ' checked' : '';
          return (
            '<label class="checkbox-pill-item">' +
            '<input type="checkbox" name="course-prereq" value="' +
            UI.escapeHtml(c.courseCode) +
            '"' +
            checked +
            ' />' +
            '<span class="mono">' +
            UI.escapeHtml(c.courseCode) +
            '</span>' +
            '</label>'
          );
        })
        .join('');

      var initialSectionsHtml = draftCourse.sections
        .map(function (sec, idx) {
          return createSectionEditorRowHtml(sec, idx);
        })
        .join('');

      var bodyHtml =
        '<div id="course-modal-error"></div>' +
        '<form id="admin-course-form" novalidate>' +
        '<div class="form-row-2col">' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-code">Course Code</label>' +
        '<input type="text" id="cf-code" class="form-control mono" value="' +
        UI.escapeHtml(draftCourse.courseCode) +
        '" placeholder="e.g., CS401" ' +
        (isEdit ? 'readonly' : 'required') +
        ' />' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-credits">Credit Hours</label>' +
        '<input type="number" id="cf-credits" class="form-control" min="1" max="6" value="' +
        UI.escapeHtml(draftCourse.creditHours) +
        '" required />' +
        '</div>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-title">Course Title</label>' +
        '<input type="text" id="cf-title" class="form-control" value="' +
        UI.escapeHtml(draftCourse.title) +
        '" placeholder="e.g., Distributed Systems" required />' +
        '</div>' +
        '<div class="form-row-2col">' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-dept">Department</label>' +
        '<select id="cf-dept" class="form-control">' +
        deptOptionsHtml +
        '</select>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-lecturer">Lecturer</label>' +
        '<select id="cf-lecturer" class="form-control">' +
        lecturerOptionsHtml +
        '</select>' +
        '</div>' +
        '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="cf-desc">Description</label>' +
        '<textarea id="cf-desc" class="form-control" required>' +
        UI.escapeHtml(draftCourse.description) +
        '</textarea>' +
        '</div>' +
        '<div class="form-group">' +
        '<span class="form-label">Prerequisites</span>' +
        '<div class="prereq-checkbox-grid">' +
        (prereqOptionsHtml || '<span class="form-hint">No other courses available.</span>') +
        '</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; justify-content:space-between; margin-top: 18px;">' +
        '<span class="form-label" style="margin:0;">Course Sections</span>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="add-section-row-btn">+ Add Section</button>' +
        '</div>' +
        '<div class="section-editor-list" id="section-editor-list">' +
        initialSectionsHtml +
        '</div>' +
        '</form>';

      UI.openDialog({
        title: isEdit ? 'Edit Course: ' + draftCourse.courseCode : 'Add New Course',
        confirmLabel: isEdit ? 'Save Changes' : 'Create Course',
        cancelLabel: 'Cancel',
        wide: true,
        bodyHtml: bodyHtml,
        onOpen: function (overlay) {
          var listEl = overlay.querySelector('#section-editor-list');
          var addSecBtn = overlay.querySelector('#add-section-row-btn');

          function bindSectionRowEvents() {
            var removeBtns = listEl.querySelectorAll('.remove-section-btn');
            for (var k = 0; k < removeBtns.length; k += 1) {
              removeBtns[k].onclick = function () {
                var rows = listEl.querySelectorAll('.section-editor-row');
                if (rows.length <= 1) {
                  UI.showAlert(overlay.querySelector('#course-modal-error'), {
                    type: 'warning',
                    title: 'Section Required',
                    message: 'A course must contain at least one scheduled section.'
                  });
                  return;
                }
                this.closest('.section-editor-row').remove();
              };
            }
          }

          bindSectionRowEvents();

          if (addSecBtn) {
            addSecBtn.addEventListener('click', function () {
              var count = listEl.querySelectorAll('.section-editor-row').length;
              var nextNo = count + 1 < 10 ? '0' + (count + 1) : String(count + 1);
              var wrapper = document.createElement('div');
              wrapper.innerHTML = createSectionEditorRowHtml(
                {
                  sectionId: '',
                  sectionNo: nextNo,
                  room: '',
                  schedule: { days: ['Tue', 'Thu'], start: '10:00', end: '11:30' },
                  capacity: 30,
                  enrolled: 0
                },
                count
              );
              listEl.appendChild(wrapper.firstElementChild);
              bindSectionRowEvents();
            });
          }
        },
        onConfirm: function (overlay) {
          var modalErrEl = overlay.querySelector('#course-modal-error');
          UI.clearAlert(modalErrEl);

          var code = String(overlay.querySelector('#cf-code').value || '')
            .trim()
            .toUpperCase();
          var title = String(overlay.querySelector('#cf-title').value || '').trim();
          var credits = Number(overlay.querySelector('#cf-credits').value);
          var deptId = overlay.querySelector('#cf-dept').value;
          var lecturerId = overlay.querySelector('#cf-lecturer').value;
          var desc = String(overlay.querySelector('#cf-desc').value || '').trim();

          if (!code || !/^[A-Z]{2,6}[0-9]{2,4}$/.test(code)) {
            UI.showAlert(modalErrEl, {
              type: 'error',
              title: 'Invalid Course Code',
              message: 'Course code must follow department format (e.g., CS401, MATH210).'
            });
            return false;
          }

          if (!isEdit && Storage.findCourseByCode(code)) {
            UI.showAlert(modalErrEl, {
              type: 'error',
              title: 'Duplicate Course Code',
              message: 'A course with code "' + code + '" already exists in the catalog.'
            });
            return false;
          }

          if (!title || title.length < 3) {
            UI.showAlert(modalErrEl, {
              type: 'error',
              title: 'Invalid Title',
              message: 'Please enter a descriptive course title.'
            });
            return false;
          }

          if (Number.isNaN(credits) || credits < 1 || credits > 6) {
            UI.showAlert(modalErrEl, {
              type: 'error',
              title: 'Invalid Credit Hours',
              message: 'Credit hours must be between 1 and 6.'
            });
            return false;
          }

          if (!desc || desc.length < 10) {
            UI.showAlert(modalErrEl, {
              type: 'error',
              title: 'Description Too Short',
              message: 'Please provide a concise course description (at least 10 characters).'
            });
            return false;
          }

          var selectedPrereqs = [];
          var prereqCbs = overlay.querySelectorAll('input[name="course-prereq"]:checked');
          for (var p = 0; p < prereqCbs.length; p += 1) {
            selectedPrereqs.push(prereqCbs[p].value);
          }

          var sectionRows = overlay.querySelectorAll('.section-editor-row');
          var parsedSections = [];
          var seenSectionNos = {};

          for (var s = 0; s < sectionRows.length; s += 1) {
            var row = sectionRows[s];
            var secId = row.getAttribute('data-section-id');
            var secNo = String(row.querySelector('.sec-no-input').value || '').trim();
            var room = String(row.querySelector('.sec-room-input').value || '').trim();
            var capacity = Number(row.querySelector('.sec-capacity-input').value);
            var enrolled = Number(row.querySelector('.sec-enrolled-input').value || 0);
            var start = row.querySelector('.sec-start-input').value;
            var end = row.querySelector('.sec-end-input').value;

            var days = [];
            var dayCbs = row.querySelectorAll('.sec-day-cb:checked');
            for (var d = 0; d < dayCbs.length; d += 1) {
              days.push(dayCbs[d].value);
            }

            if (!secNo || !room) {
              UI.showAlert(modalErrEl, {
                type: 'error',
                title: 'Incomplete Section Details',
                message: 'Every section must include a section number and room assignment.'
              });
              return false;
            }

            if (seenSectionNos[secNo]) {
              UI.showAlert(modalErrEl, {
                type: 'error',
                title: 'Duplicate Section Number',
                message: 'Section "' + secNo + '" appears more than once in this course.'
              });
              return false;
            }
            seenSectionNos[secNo] = true;

            if (!days.length) {
              UI.showAlert(modalErrEl, {
                type: 'error',
                title: 'Missing Meeting Days',
                message: 'Select at least one weekday for Section ' + secNo + '.'
              });
              return false;
            }

            if (!start || !end || Reg.timeToMinutes(end) <= Reg.timeToMinutes(start)) {
              UI.showAlert(modalErrEl, {
                type: 'error',
                title: 'Invalid Section Time',
                message: 'Section ' + secNo + ' end time must be later than start time.'
              });
              return false;
            }

            if (Number.isNaN(capacity) || capacity < 1 || Number.isNaN(enrolled) || enrolled < 0 || enrolled > capacity) {
              UI.showAlert(modalErrEl, {
                type: 'error',
                title: 'Invalid Capacity or Enrollment',
                message:
                  'Section ' +
                  secNo +
                  ' capacity must be at least equal to current enrolled count (' +
                  enrolled +
                  ').'
              });
              return false;
            }

            parsedSections.push({
              sectionId: secId || 'SEC-' + code + '-' + secNo + '-' + Date.now().toString().slice(-4),
              sectionNo: secNo,
              room: room,
              schedule: { days: days, start: start, end: end },
              capacity: capacity,
              enrolled: enrolled
            });
          }

          var updatedCourses = Storage.getCourses();
          var courseRecord = {
            courseCode: code,
            title: title,
            creditHours: credits,
            description: desc,
            deptId: deptId,
            lecturerId: lecturerId,
            prerequisites: selectedPrereqs,
            sections: parsedSections
          };

          if (isEdit) {
            for (var idx = 0; idx < updatedCourses.length; idx += 1) {
              if (updatedCourses[idx].courseCode === code) {
                updatedCourses[idx] = courseRecord;
                break;
              }
            }
          } else {
            updatedCourses.push(courseRecord);
          }

          Storage.saveCourses(updatedCourses);
          renderAdminDashboard();
          UI.showAlert(alertEl, {
            type: 'success',
            title: isEdit ? 'Course Updated' : 'Course Added',
            message:
              courseRecord.courseCode +
              ' — ' +
              courseRecord.title +
              ' has been saved to the academic catalog.'
          });
          return true;
        }
      });
    }

    function promptDeleteCourse(course) {
      var regs = Storage.getRegistrations();
      var impactedCount = regs.filter(function (r) {
        return r.courseCode === course.courseCode && r.status === 'Confirmed';
      }).length;

      var impactNote = impactedCount
        ? ' There ' +
          (impactedCount === 1 ? 'is currently 1 active student registration' : 'are currently ' + impactedCount + ' active student registrations') +
          ' in this course, which will be marked Dropped.'
        : '';

      UI.openDialog({
        title: 'Delete Course',
        confirmLabel: 'Delete Course',
        cancelLabel: 'Cancel',
        confirmClass: 'btn-danger',
        bodyHtml:
          '<p style="margin-bottom: 12px;">Are you sure you want to permanently remove <strong><span class="mono">' +
          UI.escapeHtml(course.courseCode) +
          '</span> — ' +
          UI.escapeHtml(course.title) +
          '</strong> from the course catalog?</p>' +
          '<p style="font-size: 0.875rem; color: var(--color-slate);">All ' +
          (course.sections || []).length +
          ' section(s) will be removed.' +
          UI.escapeHtml(impactNote) +
          '</p>',
        onConfirm: function () {
          var courses = Storage.getCourses().filter(function (c) {
            return c.courseCode !== course.courseCode;
          });
          Storage.saveCourses(courses);

          if (impactedCount > 0) {
            var nextRegs = regs.map(function (r) {
              if (r.courseCode === course.courseCode && r.status === 'Confirmed') {
                r.status = 'Dropped';
                r.droppedDate = new Date().toISOString().slice(0, 10);
              }
              return r;
            });
            Storage.saveRegistrations(nextRegs);
          }

          renderAdminDashboard();
          UI.showAlert(alertEl, {
            type: 'success',
            title: 'Course Deleted',
            message: course.courseCode + ' — ' + course.title + ' has been removed from the catalog.'
          });
        }
      });
    }

    if (searchInput) searchInput.addEventListener('input', renderAdminDashboard);
    if (deptSelect) deptSelect.addEventListener('change', renderAdminDashboard);
    if (addCourseBtn) {
      addCourseBtn.addEventListener('click', function () {
        openCourseEditorModal(null);
      });
    }

    renderAdminDashboard();

    // Support direct ?edit=COURSECODE link from courses.html / course-details.html
    var params = new URLSearchParams(global.location.search);
    var editCode = params.get('edit');
    if (editCode) {
      var targetEdit = Storage.findCourseByCode(editCode);
      if (targetEdit) {
        openCourseEditorModal(targetEdit);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var page = document.body ? document.body.getAttribute('data-page') : '';
    if (page === 'admin-dashboard') initAdminDashboard();
  });

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.AdminPage = {
    initAdminDashboard: initAdminDashboard
  };
})(window);
