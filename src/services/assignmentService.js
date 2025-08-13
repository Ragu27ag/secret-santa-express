import { Employee } from "../models/Employee.js";
import { perfectMatching } from "../utils/matching.js";

export class AssignmentService {
  /**
   * @param {Array<{Employee_Name:string, Employee_EmailID:string}>} employeesRows
   * @param {Array<{Employee_Name:string, Employee_EmailID:string, Secret_Child_Name?:string, Secret_Child_EmailID?:string}>} previousRows
   */
  static buildAssignments(employeesRows, previousRows = []) {
    const employees = employeesRows.map(
      (r) => new Employee(r.Employee_Name, r.Employee_EmailID)
    );
    const seen = new Set();
    for (const e of employees) {
      if (seen.has(e.email)) {
        const err = new Error(`Duplicate employee email: ${e.email}`);
        err.status = 400;
        err.code = "DUPLICATE_EMPLOYEE";
        throw err;
      }
      seen.add(e.email);
    }

    const n = employees.length;
    if (n < 2) {
      const err = new Error("At least 2 employees are required.");
      err.status = 400;
      err.code = "NOT_ENOUGH_EMPLOYEES";
      throw err;
    }

    const prevMap = new Map();
    for (const r of previousRows || []) {
      const giverEmail = String(r.Employee_EmailID || "")
        .trim()
        .toLowerCase();
      const childEmail = String(r.Secret_Child_EmailID || "")
        .trim()
        .toLowerCase();
      if (giverEmail && childEmail) {
        prevMap[giverEmail] = childEmail;
      }
    }

    const emailToIndex = new Map(employees.map((e, idx) => [e.email, idx]));
    const forbidden = new Set();
    const edges = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) {
      const giver = employees[i];
      for (let j = 0; j < n; j++) {
        if (i === j) continue; // cannot self-assign
        const receiver = employees[j];
        const prevForbidden = prevMap[giver.email];
        if (prevForbidden && receiver.email === prevForbidden) continue;
        edges[i].push(j);
      }
      if (edges[i].length === 0) {
        const err = new Error(
          `Employee ${giver.name} <${giver.email}> has no valid recipients under constraints.`
        );
        err.status = 409;
        err.code = "NO_FEASIBLE_RECIPIENTS";
        throw err;
      }
    }

    const matchR = perfectMatching(edges); // matchR[receiverIndex] = giverIndex
    const giverToReceiver = Array(n).fill(null);
    for (let rIdx = 0; rIdx < n; rIdx++) {
      const gIdx = matchR[rIdx];
      giverToReceiver[gIdx] = rIdx;
    }

    return giverToReceiver.map((rIdx, gIdx) => {
      const giver = employees[gIdx];
      const child = employees[rIdx];
      return {
        Employee_Name: giver.name,
        Employee_EmailID: giver.email,
        Secret_Child_Name: child.name,
        Secret_Child_EmailID: child.email,
      };
    });
  }
}
