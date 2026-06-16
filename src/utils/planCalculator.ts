import type {
  Course,
  InterdisciplinaryProject,
  StudentMajorInfo,
  ConflictReport,
  TimeConflict,
  CreditOverload,
  PlanCalculationResponse,
} from "../../shared/types";
import { MAJOR_REQUIRED_COURSES } from "../data/mockData";

export class PlanCalculator {
  static calculate(
    projectIds: string[],
    projects: InterdisciplinaryProject[],
    majorInfo: StudentMajorInfo,
  ): PlanCalculationResponse {
    const selectedProjects = projects.filter((p) => projectIds.includes(p.id));

    const allCourses = this.getAllCourses(selectedProjects, majorInfo);
    const totalCredits = this.calculateTotalCredits(allCourses, majorInfo);
    const estimatedSemesterCredits = this.calculateSemesterCredits(
      allCourses,
      majorInfo,
    );
    const conflicts = this.detectConflicts(
      allCourses,
      majorInfo,
      estimatedSemesterCredits,
    );

    return {
      totalCredits,
      conflicts,
      estimatedSemesterCredits,
    };
  }

  private static getAllCourses(
    projects: InterdisciplinaryProject[],
    majorInfo: StudentMajorInfo,
  ): Course[] {
    const completedCourseIds = new Set(
      majorInfo.completedCourses.map((c) => c.id),
    );
    const courses: Course[] = MAJOR_REQUIRED_COURSES.filter(
      (course) => !completedCourseIds.has(course.id),
    );

    projects.forEach((project) => {
      project.requiredCourses.forEach((course) => {
        if (
          !completedCourseIds.has(course.id) &&
          !courses.find((c) => c.id === course.id)
        ) {
          courses.push(course);
        }
      });
    });

    return courses;
  }

  private static calculateTotalCredits(
    courses: Course[],
    majorInfo: StudentMajorInfo,
  ): number {
    const additionalCredits = courses.reduce(
      (sum, course) => sum + course.credits,
      0,
    );
    return majorInfo.completedCredits + additionalCredits;
  }

  private static calculateSemesterCredits(
    courses: Course[],
    majorInfo: StudentMajorInfo,
  ): Record<number, number> {
    const semesterCredits: Record<number, number> = {};

    courses.forEach((course) => {
      if (course.semester >= majorInfo.currentSemester) {
        if (!semesterCredits[course.semester]) {
          semesterCredits[course.semester] = 0;
        }
        semesterCredits[course.semester] += course.credits;
      }
    });

    return semesterCredits;
  }

  private static detectConflicts(
    courses: Course[],
    majorInfo: StudentMajorInfo,
    semesterCredits: Record<number, number>,
  ): ConflictReport {
    const timeConflicts = this.detectTimeConflicts(courses, majorInfo);
    const duplicateCourses = this.detectDuplicateCourses(courses);
    const creditOverload = this.detectCreditOverload(
      semesterCredits,
      majorInfo.maxCreditsPerSemester,
    );

    const totalWarnings =
      timeConflicts.length + duplicateCourses.length + creditOverload.length;

    return {
      timeConflicts,
      duplicateCourses,
      creditOverload,
      totalWarnings,
    };
  }

  private static detectTimeConflicts(
    courses: Course[],
    majorInfo?: StudentMajorInfo,
  ): TimeConflict[] {
    const conflicts: TimeConflict[] = [];
    let relevantCourses = courses;

    if (majorInfo) {
      relevantCourses = courses.filter(
        (c) => c.semester >= majorInfo.currentSemester,
      );
    }

    for (let i = 0; i < relevantCourses.length; i++) {
      for (let j = i + 1; j < relevantCourses.length; j++) {
        const c1 = relevantCourses[i];
        const c2 = relevantCourses[j];

        if (
          c1.semester === c2.semester &&
          c1.dayOfWeek === c2.dayOfWeek &&
          c1.timeSlot === c2.timeSlot
        ) {
          conflicts.push({
            course1: c1,
            course2: c2,
            semester: c1.semester,
            dayOfWeek: c1.dayOfWeek,
            timeSlot: c1.timeSlot,
          });
        }
      }
    }

    return conflicts;
  }

  private static detectDuplicateCourses(courses: Course[]): string[] {
    const courseMap = new Map<string, Course[]>();

    courses.forEach((course) => {
      const key = course.code;
      if (!courseMap.has(key)) {
        courseMap.set(key, []);
      }
      courseMap.get(key)!.push(course);
    });

    const duplicates: string[] = [];
    courseMap.forEach((courseList) => {
      if (courseList.length > 1) {
        duplicates.push(`${courseList[0].name} (${courseList[0].code})`);
      }
    });

    return duplicates;
  }

  private static detectCreditOverload(
    semesterCredits: Record<number, number>,
    maxCredits: number,
  ): CreditOverload[] {
    const overloads: CreditOverload[] = [];

    Object.entries(semesterCredits).forEach(([semester, credits]) => {
      if (credits > maxCredits) {
        overloads.push({
          semester: parseInt(semester),
          plannedCredits: credits,
          maxCredits,
          exceededBy: credits - maxCredits,
        });
      }
    });

    return overloads;
  }

  static getCoursesBySemester(
    projectIds: string[],
    projects: InterdisciplinaryProject[],
    majorInfo: StudentMajorInfo,
    semester: number,
  ): Course[] {
    const selectedProjects = projects.filter((p) => projectIds.includes(p.id));
    const allCourses = this.getAllCourses(selectedProjects, majorInfo);
    return allCourses.filter((c) => c.semester === semester);
  }
}
