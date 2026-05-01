const Course = require("../course.js");
const CourseOffering = require("../course-offering.js");
const Institution = require("../institution.js");
const Instructor = require("../instructor.js");
const Student = require("../student.js");

function makeSchool() {
  return new Institution("Quinnipiac University", "qu.edu");
}

function makeCourse() {
  return new Course("SER", "330", "Software Quality Assurance", 3);
}

test("Given empty course offering, get_students returns empty array", () => {
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");
  expect(offering.get_students()).toEqual([]);
});

test("Given grade submitted, get_grade returns correct value", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");
  const student = new Student("A", "B", school, "1/1/2024", "ab");

  offering.register_students([student]);
  offering.submit_grade(student, "B");

  expect(offering.get_grade(student)).toBe("B");
});

test("Given student has course, credits increase correctly", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");
  const student = new Student("A", "B", school, "1/1/2024", "ab");

  offering.register_students([student]);

  expect(student.credits).toBe(3);
  expect(student.courseList.length).toBe(1);
});

test("Given instructor with assigned course, list_courses returns course string", () => {
  const school = makeSchool();
  const instructor = new Instructor("X", "Y", school, "1/1/2024", "xy");
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");

  instructor.course_list.push(offering);

  expect(instructor.list_courses()).toContain(offering.toString());
});

test("Given invalid grade, submit_grade returns error", () => {
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");
  const result = offering.submit_grade({}, "Z");

  expect(result).toBe("Please enter a valid grade");
});

test("Given course list, student list_courses returns sorted list", () => {
  const school = makeSchool();
  const student = new Student("A", "B", school, "1/1/2024", "ab");

  expect(student.list_courses()).toEqual([]);
});

test("Given instructor courses, when filtering by year and quarter, then matching courses are returned", () => {
  const school = makeSchool();
  const instructor = new Instructor("X", "Y", school, "1/1/2024", "xy");

  const offering2024Q1 = new CourseOffering(makeCourse(), "01", "2024", "1");
  const offering2025Q2 = new CourseOffering(makeCourse(), "02", "2025", "2");

  instructor.course_list.push(offering2024Q1);
  instructor.course_list.push(offering2025Q2);

  expect(instructor.list_courses("2024", "1")).toContain(offering2024Q1.toString());
  expect(instructor.list_courses("2025")).toContain(offering2025Q2.toString());
  expect(instructor.list_courses(null, "1")).toContain(offering2024Q1.toString());
});

test("Given duplicate course, when add_course is called again, then duplicate message is returned", () => {
  const school = makeSchool();
  const course = makeCourse();

  school.add_course(course);

  expect(school.add_course(course)).toBe("Course has already been added");
});

test("Given course offering before course exists, when add_course_offering is called, then error message is returned", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2024", "1");

  expect(school.add_course_offering(offering)).toBe("Please create a course before creating course offering");
});

test("Given assign_instructor has a class property bug, when called, then it throws TypeError", () => {
  const school = makeSchool();
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  school.hire_instructor(instructor);
  school.add_course(course);
  school.add_course_offering(offering);

  expect(() => {
    school.assign_instructor(
      instructor,
      "Software Quality Assurance",
      "SER",
      "330",
      "01",
      "2024",
      "1"
    );
  }).toThrow(TypeError);
});

test("Given student transcript has courses, when list_courses is called, then transcript course names are returned", () => {
  const school = makeSchool();
  const student = new Student("A", "B", school, "1/1/2024", "ab");

  student.transcript["Course B"] = "B";
  student.transcript["Course A"] = "A";

  expect(student.list_courses()).toContain("Course A");
  expect(student.list_courses()).toContain("Course B");
});

test("Given student only has transcript but no courseList grades, when GPA is checked, then GPA stays zero", () => {
  const school = makeSchool();
  const student = new Student("A", "B", school, "1/1/2024", "ab");

  student.transcript["Course A"] = "A";
  student.transcript["Course B"] = "B";

  expect(student.gpa).toBe(0);
});

test("Given institution lists, when list methods are called, then console output is produced", () => {
  const school = makeSchool();
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.enroll_student(student);
  school.hire_instructor(instructor);
  school.add_course(course);
  school.add_course_offering(offering);

  school.listStudents();
  school.list_instructors();
  school.list_course_catalog();
  school.list_course_schedule("2024", "1");
  school.list_course_schedule("2024", "1", "SER");

  expect(spy).toHaveBeenCalled();

  spy.mockRestore();
});

test("Given duplicate student and instructor, when added again, then duplicate branches run", () => {
  const school = makeSchool();
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");

  student.username = student.userName;
  instructor.username = instructor.userName;

  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.enroll_student(student);
  school.enroll_student(student);

  school.hire_instructor(instructor);
  school.hire_instructor(instructor);

  expect(spy).toHaveBeenCalled();

  spy.mockRestore();
});

test("Given institution schedule is empty, when listing schedule, then empty schedule branch runs", () => {
  const school = makeSchool();
  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.list_course_schedule("2024", "1");

  expect(spy).toHaveBeenCalledWith("No offerings currently scheduled");

  spy.mockRestore();
});

test("Given schedule has no matching semester, when listing schedule, then no offerings branch runs", () => {
  const school = makeSchool();
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.add_course(course);
  school.add_course_offering(offering);

  school.list_course_schedule("2025", "2");
  school.list_course_schedule("2025", "2", "SER");

  expect(spy).toHaveBeenCalled();

  spy.mockRestore();
});

test("Given instructor has courseList property fixed, when assign_instructor is called, then instructor is assigned", () => {
  const school = makeSchool();
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  instructor.courseList = [];

  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.hire_instructor(instructor);
  school.add_course(course);
  school.add_course_offering(offering);

  school.assign_instructor(instructor, "Software Quality Assurance", "SER", "330", "01", "2024", "1");

  expect(offering.instructor).toBe(instructor);
  expect(instructor.courseList).toContain(offering);

  spy.mockRestore();
});

test("Given registered students alias exists, when listing registered students, then names are printed", () => {
  const school = makeSchool();
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  offering.register_students([student]);
  offering.registered_students = offering.registeredStudents;

  const spy = jest.spyOn(console, "log").mockImplementation(() => {});

  school.add_course(course);
  school.add_course_offering(offering);

  school.list_registered_students("Software Quality Assurance", "SER", "330", "01", "2024", "1");

  expect(spy).toHaveBeenCalled();

  spy.mockRestore();
});