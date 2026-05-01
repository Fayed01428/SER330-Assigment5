const Course = require("../course.js");
const CourseOffering = require("../course-offering.js");
const Institution = require("../institution.js");
const Instructor = require("../instructor.js");
const Person = require("../person.js");
const Student = require("../student.js");

function makeSchool() {
  return new Institution("Quinnipiac University", "qu.edu");
}

function makeCourse() {
  return new Course("SER", "330", "Software Quality Assurance", 3);
}

test("Given course data, when Course is created, then properties and toString are correct", () => {
  const course = makeCourse();

  expect(course.department).toBe("SER");
  expect(course.number).toBe("330");
  expect(course.name).toBe("Software Quality Assurance");
  expect(course.credits).toBe(3);
  expect(course.toString()).toBe("Software Quality Assurance, SER 330 (3 credits)");
});

test("Given person data, when Person is created, then email and toString are correct", () => {
  const school = makeSchool();
  const person = new Person("Dahl", "Ryan", school, "1/1/2024", "rdahl", "student");

  expect(person.email).toBe("rdahl@qu.edu");
  expect(person.toString()).toContain("Student Name: Ryan Dahl");
  expect(person.toString()).toContain("Username: rdahl");
  expect(person.toString()).toContain("affiliation: student");
});

test("Given student with no courses, when checking credits and GPA, then both start at zero", () => {
  const school = makeSchool();
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");

  expect(student.credits).toBe(0);
  expect(student.gpa).toBe(0);
  expect(student.toString()).toContain("Email: rdahl@qu.edu");
});

test("Given instructor data, when Instructor is created, then toString and list_courses work", () => {
  const school = makeSchool();
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");

  expect(instructor.toString()).toContain("Instructor Name: Dylan Nicolini");
  expect(instructor.toString()).toContain("Username: dnicolini");
  expect(instructor.list_courses()).toEqual([]);
});

test("Given course offering with no instructor, when toString is called, then it shows course info only", () => {
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  expect(offering.toString()).toBe("Software Quality Assurance, SER 330-01 (1 2024)");
});

test("Given course offering with instructor, when toString is called, then it includes instructor name", () => {
  const school = makeSchool();
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");

  offering.instructor = instructor;

  expect(offering.toString()).toBe("Software Quality Assurance, SER 330-01, Dylan Nicolini (1 2024)");
});

test("Given students, when register_students runs, then students are added to course offering", () => {
  const school = makeSchool();
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");

  offering.register_students([student]);

  expect(offering.get_students()).toContain(student);
  expect(student.courseList).toContain(offering);
  expect(student.credits).toBe(3);
});

test("Given valid student and grade, when submit_grade runs, then grade is saved", () => {
  const school = makeSchool();
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");

  offering.register_students([student]);
  offering.submit_grade(student, "A");

  expect(offering.get_grade(student)).toBe("A");
  expect(student.transcript[offering.toString()]).toBe("A");
});

test("Given invalid grade, when submit_grade runs, then error message is returned", () => {
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  const result = offering.submit_grade("not a student", "Z");

  expect(result).toBe("Please enter a valid grade");
});

test("Given institution, when adding student instructor course and offering, then records are stored", () => {
  const school = makeSchool();
  const student = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const instructor = new Instructor("Nicolini", "Dylan", school, "1/1/2024", "dnicolini");
  const course = makeCourse();
  const offering = new CourseOffering(course, "01", "2024", "1");

  school.enroll_student(student);
  school.hire_instructor(instructor);
  school.add_course(course);
  school.add_course_offering(offering);

  expect(school.studentList.rdahl).toBe(student);
  expect(school.facultyList.dnicolini).toBe(instructor);
  expect(school.courseCatalog["Software Quality Assurance"]).toBe(course);
  expect(school.courseSchedule["Software Quality Assurance"]).toContain(offering);
});

test("Given invalid objects, when institution methods are called, then TypeErrors are thrown", () => {
  const school = makeSchool();

  expect(() => school.enroll_student("bad")).toThrow("Only accepts student object");
  expect(() => school.hire_instructor("bad")).toThrow("Only accepts instructor object");
  expect(() => school.add_course("bad")).toThrow("Only accepts course object as argument");
  expect(() => school.add_course_offering("bad")).toThrow("Only accepts course offering as argument");
});