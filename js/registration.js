/**
 * js/registration.js
 * DFD Processes 4.0 (Register for Course) and 5.0 (Drop Course).
 * Implements prerequisite, seat capacity, duplicate, and schedule conflict checks.
 */

(function (global) {
  'use strict';

  var DAY_ORDER = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
  var DAY_LABELS = {
    Sat: 'Saturday',
    Sun: 'Sunday',
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday'
  };

  function timeToMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return 0;
    var parts = hhmm.split(':');
    if (parts.length !== 2) return 0;
    var hours = parseInt(parts[0], 10);
    var mins = parseInt(parts[1], 10);
    if (Number.isNaN(hours) || Number.isNaN(mins)) return 0;
    return hours * 60 + mins;
  }

  function formatTime12(hhmm) {
    var total = timeToMinutes(hhmm);
    var hours24 = Math.floor(total / 60);
    var mins = total % 60;
    var suffix = hours24 >= 12 ? 'PM' : 'AM';
    var hours12 = hours24 % 12;
    if (hours12 === 0) hours12 = 12;
    var minStr = mins < 10 ? '0' + mins : String(mins);
    return hours12 + ':' + minStr + ' ' + suffix;
  }

  function formatSchedule(schedule) {
    if (!schedule || !Array.isArray(schedule.days) || !schedule.days.length) {
      return 'Schedule TBA';
    }
    return (
      schedule.days.join('/') +
      ' · ' +
      formatTime12(schedule.start) +
      ' – ' +
      formatTime12(schedule.end)
    );
  }

  function schedulesOverlap(schedA, schedB) {
    if (!schedA || !schedB) return false;
    var daysA = schedA.days || [];
    var daysB = schedB.days || [];

    var sharesDay = false;
    for (var i = 0; i < daysA.length; i += 1) {
      if (daysB.indexOf(daysA[i]) !== -1) {
        sharesDay = true;
        break;
      }
    }
    if (!sharesDay) return false;

    var startA = timeToMinutes(schedA.start);
    var endA = timeToMinutes(schedA.end);
    var startB = timeToMinutes(schedB.start);
    var endB = timeToMinutes(schedB.end);

    return startA < endB && startB < endA;
  }

  function getActiveStudentRegistrations(studentId) {
    var regs = global.CampusApp.Storage.getRegistrations();
    var result = [];
    for (var i = 0; i < regs.length; i += 1) {
      if (regs[i].studentId === studentId && regs[i].status === 'Confirmed') {
        result.push(regs[i]);
      }
    }
    return result;
  }

  function getAllStudentRegistrations(studentId) {
    var regs = global.CampusApp.Storage.getRegistrations();
    var result = [];
    for (var i = 0; i < regs.length; i += 1) {
      if (regs[i].studentId === studentId) {
        result.push(regs[i]);
      }
    }
    return result;
  }

  function getSectionAvailability(section) {
    var capacity = Number(section.capacity) || 0;
    var enrolled = Number(section.enrolled) || 0;
    var remaining = Math.max(0, capacity - enrolled);

    if (remaining <= 0) {
      return {
        remaining: 0,
        code: 'full',
        label: 'Full'
      };
    }

    if (remaining <= 4 || remaining / Math.max(capacity, 1) <= 0.15) {
      return {
        remaining: remaining,
        code: 'almost-full',
        label: 'Almost Full'
      };
    }

    return {
      remaining: remaining,
      code: 'available',
      label: 'Available'
    };
  }

  function evaluateRegistrationEligibility(student, courseCode, sectionId) {
    var Storage = global.CampusApp.Storage;
    var checks = [];

    if (!student || student.role !== 'student') {
      return {
        eligible: false,
        failedStep: 'auth',
        reason: 'Only signed-in students can register for course sections.',
        checks: checks
      };
    }

    var course = Storage.findCourseByCode(courseCode);
    var section = Storage.findSectionById(course, sectionId);

    if (!course || !section) {
      return {
        eligible: false,
        failedStep: 'lookup',
        reason: 'The requested course or section could not be found.',
        checks: checks
      };
    }

    // Check 1: Duplicate registration for this course or section
    var activeRegs = getActiveStudentRegistrations(student.studentId);
    for (var r = 0; r < activeRegs.length; r += 1) {
      if (activeRegs[r].sectionId === section.sectionId) {
        checks.push({ label: 'Duplicate Enrollment Check', passed: false });
        return {
          eligible: false,
          failedStep: 'duplicate',
          reason:
            'You are already registered in ' +
            course.courseCode +
            ' (Section ' +
            section.sectionNo +
            ').',
          course: course,
          section: section,
          checks: checks
        };
      }
      if (activeRegs[r].courseCode === course.courseCode) {
        checks.push({ label: 'Duplicate Enrollment Check', passed: false });
        return {
          eligible: false,
          failedStep: 'duplicate',
          reason:
            'You are already registered in another section of ' +
            course.courseCode +
            '. Drop your existing section first to switch sections.',
          course: course,
          section: section,
          checks: checks
        };
      }
    }
    checks.push({ label: 'No Duplicate Enrollment', passed: true });

    // Check 2: Prerequisites (Activity Diagram step 6-7)
    var prereqs = Array.isArray(course.prerequisites) ? course.prerequisites : [];
    var completed = Array.isArray(student.completedCourses) ? student.completedCourses : [];
    var missingPrereqs = [];

    for (var p = 0; p < prereqs.length; p += 1) {
      if (completed.indexOf(prereqs[p]) === -1) {
        missingPrereqs.push(prereqs[p]);
      }
    }

    if (missingPrereqs.length > 0) {
      checks.push({
        label: 'Prerequisites (' + missingPrereqs.join(', ') + ' missing)',
        passed: false
      });
      return {
        eligible: false,
        failedStep: 'prerequisite',
        missingPrereqs: missingPrereqs,
        reason:
          'Registration rejected: unmet prerequisite(s) for ' +
          course.courseCode +
          '. Missing required completed course(s): ' +
          missingPrereqs.join(', ') +
          '.',
        course: course,
        section: section,
        checks: checks
      };
    }
    checks.push({
      label: prereqs.length ? 'Prerequisites Met (' + prereqs.join(', ') + ')' : 'No Prerequisites Required',
      passed: true
    });

    // Check 3: Seat capacity (Activity Diagram step 8-9)
    if (Number(section.enrolled) >= Number(section.capacity)) {
      checks.push({ label: 'Seat Availability (0 seats remaining)', passed: false });
      return {
        eligible: false,
        failedStep: 'capacity',
        reason:
          'Registration rejected: ' +
          course.courseCode +
          ' Section ' +
          section.sectionNo +
          ' is currently full (' +
          section.enrolled +
          '/' +
          section.capacity +
          ' seats filled). Choose another open section if available.',
        course: course,
        section: section,
        checks: checks
      };
    }
    var remainingSeats = Number(section.capacity) - Number(section.enrolled);
    checks.push({
      label: 'Seat Available (' + remainingSeats + ' of ' + section.capacity + ' remaining)',
      passed: true
    });

    // Check 4: Schedule conflict (Activity Diagram step 10-11)
    for (var i = 0; i < activeRegs.length; i += 1) {
      var existingCourse = Storage.findCourseByCode(activeRegs[i].courseCode);
      var existingSection = Storage.findSectionById(existingCourse, activeRegs[i].sectionId);
      if (!existingCourse || !existingSection) continue;

      if (schedulesOverlap(section.schedule, existingSection.schedule)) {
        checks.push({
          label: 'Schedule Conflict with ' + existingCourse.courseCode,
          passed: false
        });
        return {
          eligible: false,
          failedStep: 'conflict',
          conflictingCourse: existingCourse,
          conflictingSection: existingSection,
          reason:
            'Registration rejected due to a schedule conflict: ' +
            course.courseCode +
            ' Section ' +
            section.sectionNo +
            ' (' +
            formatSchedule(section.schedule) +
            ') overlaps with your registered course ' +
            existingCourse.courseCode +
            ' — ' +
            existingCourse.title +
            ' (' +
            formatSchedule(existingSection.schedule) +
            ').',
          course: course,
          section: section,
          checks: checks
        };
      }
    }
    checks.push({ label: 'No Weekly Schedule Conflict', passed: true });

    return {
      eligible: true,
      course: course,
      section: section,
      checks: checks
    };
  }

  function confirmRegistration(student, courseCode, sectionId) {
    var evaluation = evaluateRegistrationEligibility(student, courseCode, sectionId);
    if (!evaluation.eligible) {
      return {
        ok: false,
        error: evaluation.reason,
        failedStep: evaluation.failedStep
      };
    }

    var Storage = global.CampusApp.Storage;
    var courses = Storage.getCourses();
    var targetCourse = null;
    var targetSection = null;

    for (var i = 0; i < courses.length; i += 1) {
      if (courses[i].courseCode === evaluation.course.courseCode) {
        targetCourse = courses[i];
        for (var j = 0; j < courses[i].sections.length; j += 1) {
          if (courses[i].sections[j].sectionId === sectionId) {
            targetSection = courses[i].sections[j];
            break;
          }
        }
        break;
      }
    }

    if (!targetCourse || !targetSection) {
      return {
        ok: false,
        error: 'Course section could not be locked for registration.'
      };
    }

    targetSection.enrolled = Number(targetSection.enrolled) + 1;
    Storage.saveCourses(courses);

    var registrations = Storage.getRegistrations();
    var today = new Date().toISOString().slice(0, 10);
    var regRecord = {
      registrationId: 'REG-' + Date.now().toString().slice(-6) + '-' + Math.floor(10 + Math.random() * 89),
      studentId: student.studentId,
      courseCode: targetCourse.courseCode,
      sectionId: targetSection.sectionId,
      registrationDate: today,
      status: 'Confirmed'
    };

    registrations.push(regRecord);
    Storage.saveRegistrations(registrations);

    return {
      ok: true,
      registration: regRecord,
      course: targetCourse,
      section: targetSection
    };
  }

  function dropRegistration(studentId, registrationId) {
    var Storage = global.CampusApp.Storage;
    var registrations = Storage.getRegistrations();
    var targetReg = null;

    for (var i = 0; i < registrations.length; i += 1) {
      if (
        registrations[i].registrationId === registrationId &&
        registrations[i].studentId === studentId &&
        registrations[i].status === 'Confirmed'
      ) {
        targetReg = registrations[i];
        break;
      }
    }

    if (!targetReg) {
      return {
        ok: false,
        error: 'Active registration record was not found.'
      };
    }

    targetReg.status = 'Dropped';
    targetReg.droppedDate = new Date().toISOString().slice(0, 10);
    Storage.saveRegistrations(registrations);

    var courses = Storage.getCourses();
    var updatedCourse = null;
    for (var c = 0; c < courses.length; c += 1) {
      if (courses[c].courseCode === targetReg.courseCode) {
        updatedCourse = courses[c];
        for (var s = 0; s < courses[c].sections.length; s += 1) {
          if (courses[c].sections[s].sectionId === targetReg.sectionId) {
            courses[c].sections[s].enrolled = Math.max(0, Number(courses[c].sections[s].enrolled) - 1);
            break;
          }
        }
        break;
      }
    }
    Storage.saveCourses(courses);

    return {
      ok: true,
      registration: targetReg,
      course: updatedCourse
    };
  }

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.Registration = {
    DAY_ORDER: DAY_ORDER,
    DAY_LABELS: DAY_LABELS,
    timeToMinutes: timeToMinutes,
    formatTime12: formatTime12,
    formatSchedule: formatSchedule,
    schedulesOverlap: schedulesOverlap,
    getActiveStudentRegistrations: getActiveStudentRegistrations,
    getAllStudentRegistrations: getAllStudentRegistrations,
    getSectionAvailability: getSectionAvailability,
    evaluateRegistrationEligibility: evaluateRegistrationEligibility,
    confirmRegistration: confirmRegistration,
    dropRegistration: dropRegistration
  };
})(window);
