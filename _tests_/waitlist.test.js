const Course = require("../course.js");
const CourseOffering = require("../course-offering.js");
const Institution = require("../institution.js");
const Student = require("../student.js");

function makeCourse() {
  return new Course("SER", "330", "Software Quality Assurance", 3);
}

function makeSchool() {
  return new Institution("Quinnipiac University", "qu.edu");
}

test("Given a course offering has capacity, when students register, then they are enrolled", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2026", "Spring", 2);

  const student1 = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const student2 = new Student("Smith", "John", school, "1/1/2024", "jsmith");

  offering.register_students([student1, student2]);

  expect(offering.registeredStudents).toContain(student1);
  expect(offering.registeredStudents).toContain(student2);
  expect(offering.waitlist).toEqual([]);
});

test("Given a course offering is full, when another student registers, then the student is added to the waitlist", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2026", "Spring", 1);

  const student1 = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const student2 = new Student("Smith", "John", school, "1/1/2024", "jsmith");

  offering.register_students([student1]);
  offering.register_students([student2]);

  expect(offering.registeredStudents).toContain(student1);
  expect(offering.registeredStudents).not.toContain(student2);
  expect(offering.waitlist).toContain(student2);
});

test("Given a waitlisted student exists, when a seat opens, then the student is moved from waitlist to registered students", () => {
  const school = makeSchool();
  const offering = new CourseOffering(makeCourse(), "01", "2026", "Spring", 1);

  const student1 = new Student("Dahl", "Ryan", school, "1/1/2024", "rdahl");
  const student2 = new Student("Smith", "John", school, "1/1/2024", "jsmith");

  offering.register_students([student1]);
  offering.register_students([student2]);

  offering.registeredStudents.pop();
  offering.enroll_next_waitlisted_student();

  expect(offering.registeredStudents).toContain(student2);
  expect(offering.waitlist).not.toContain(student2);
});