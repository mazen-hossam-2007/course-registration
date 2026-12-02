/**
 * js/storage.js
 * Prototype data persistence layer simulating DFD Data Stores:
 *   D1 Users         -> localStorage['campus_users_v1']
 *   D2 Courses       -> localStorage['campus_courses_v1']
 *   D3 Registrations -> localStorage['campus_registrations_v1']
 *
 * NOTE: localStorage is used strictly as a front-end prototype substitute
 * and is not suitable for sensitive or production data.
 */

(function (global) {
  'use strict';

  var KEYS = {
    USERS: 'campus_users_v4',
    COURSES: 'campus_courses_v4',
    REGISTRATIONS: 'campus_registrations_v4',
    DEPARTMENTS: 'campus_departments_v4',
    LECTURERS: 'campus_lecturers_v4'
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeReadArray(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) {
        var seeded = clone(fallback);
        global.localStorage.setItem(key, JSON.stringify(seeded));
        return seeded;
      }
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        var repaired = clone(fallback);
        global.localStorage.setItem(key, JSON.stringify(repaired));
        return repaired;
      }
      return parsed;
    } catch (err) {
      return clone(fallback);
    }
  }

  function safeWriteArray(key, data) {
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      return false;
    }
  }

  function ensureSeeded() {
    var seed = global.CampusApp.SEED_DATA;
    safeReadArray(KEYS.DEPARTMENTS, seed.departments);
    safeReadArray(KEYS.LECTURERS, seed.lecturers);
    safeReadArray(KEYS.USERS, seed.users);
    safeReadArray(KEYS.COURSES, seed.courses);
    safeReadArray(KEYS.REGISTRATIONS, seed.registrations);
  }

  function getUsers() {
    ensureSeeded();
    return safeReadArray(KEYS.USERS, global.CampusApp.SEED_DATA.users);
  }

  function saveUsers(users) {
    return safeWriteArray(KEYS.USERS, users);
  }

  function getCourses() {
    ensureSeeded();
    return safeReadArray(KEYS.COURSES, global.CampusApp.SEED_DATA.courses);
  }

  function saveCourses(courses) {
    return safeWriteArray(KEYS.COURSES, courses);
  }

  function getRegistrations() {
    ensureSeeded();
    return safeReadArray(KEYS.REGISTRATIONS, global.CampusApp.SEED_DATA.registrations);
  }

  function saveRegistrations(registrations) {
    return safeWriteArray(KEYS.REGISTRATIONS, registrations);
  }

  function getDepartments() {
    ensureSeeded();
    return safeReadArray(KEYS.DEPARTMENTS, global.CampusApp.SEED_DATA.departments);
  }

  function getLecturers() {
    ensureSeeded();
    return safeReadArray(KEYS.LECTURERS, global.CampusApp.SEED_DATA.lecturers);
  }

  function findDepartmentById(deptId) {
    var depts = getDepartments();
    for (var i = 0; i < depts.length; i += 1) {
      if (depts[i].deptId === deptId) return depts[i];
    }
    return null;
  }

  function findLecturerById(lecturerId) {
    var lecturers = getLecturers();
    for (var i = 0; i < lecturers.length; i += 1) {
      if (lecturers[i].lecturerId === lecturerId) return lecturers[i];
    }
    return null;
  }

  function findCourseByCode(courseCode) {
    var courses = getCourses();
    var target = String(courseCode || '').trim().toUpperCase();
    for (var i = 0; i < courses.length; i += 1) {
      if (courses[i].courseCode.toUpperCase() === target) return courses[i];
    }
    return null;
  }

  function findSectionById(course, sectionId) {
    if (!course || !Array.isArray(course.sections)) return null;
    for (var i = 0; i < course.sections.length; i += 1) {
      if (course.sections[i].sectionId === sectionId) return course.sections[i];
    }
    return null;
  }

  function resetAllDemoData() {
    var seed = global.CampusApp.SEED_DATA;
    safeWriteArray(KEYS.DEPARTMENTS, clone(seed.departments));
    safeWriteArray(KEYS.LECTURERS, clone(seed.lecturers));
    safeWriteArray(KEYS.USERS, clone(seed.users));
    safeWriteArray(KEYS.COURSES, clone(seed.courses));
    safeWriteArray(KEYS.REGISTRATIONS, clone(seed.registrations));
  }

  global.CampusApp = global.CampusApp || {};
  global.CampusApp.Storage = {
    KEYS: KEYS,
    ensureSeeded: ensureSeeded,
    getUsers: getUsers,
    saveUsers: saveUsers,
    getCourses: getCourses,
    saveCourses: saveCourses,
    getRegistrations: getRegistrations,
    saveRegistrations: saveRegistrations,
    getDepartments: getDepartments,
    getLecturers: getLecturers,
    findDepartmentById: findDepartmentById,
    findLecturerById: findLecturerById,
    findCourseByCode: findCourseByCode,
    findSectionById: findSectionById,
    resetAllDemoData: resetAllDemoData
  };
})(window);
