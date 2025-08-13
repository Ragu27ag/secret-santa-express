import { AssignmentService } from "../src/services/assignmentService.js";

const employees = [
  { Employee_Name: "Alice", Employee_EmailID: "alice@acme.com" },
  { Employee_Name: "Bob", Employee_EmailID: "bob@acme.com" },
  { Employee_Name: "Carol", Employee_EmailID: "carol@acme.com" },
  { Employee_Name: "Dave", Employee_EmailID: "dave@acme.com" },
];

describe("AssignmentService", () => {
  test("respects self and previous constraints", () => {
    const previous = [
      {
        Employee_Name: "Alice",
        Employee_EmailID: "alice@acme.com",
        Secret_Child_Name: "Bob",
        Secret_Child_EmailID: "bob@acme.com",
      },
      {
        Employee_Name: "Bob",
        Employee_EmailID: "bob@acme.com",
        Secret_Child_Name: "Carol",
        Secret_Child_EmailID: "carol@acme.com",
      },
      {
        Employee_Name: "Carol",
        Employee_EmailID: "carol@acme.com",
        Secret_Child_Name: "Dave",
        Secret_Child_EmailID: "dave@acme.com",
      },
      {
        Employee_Name: "Dave",
        Employee_EmailID: "dave@acme.com",
        Secret_Child_Name: "Alice",
        Secret_Child_EmailID: "alice@acme.com",
      },
    ];
    const rows = AssignmentService.buildAssignments(employees, previous);
    const byGiver = new Map(rows.map((r) => [r.Employee_EmailID, r]));
    for (const r of rows) {
      expect(r.Employee_EmailID).not.toBe(r.Secret_Child_EmailID);
    }
    for (const p of previous) {
      const r = byGiver.get(p.Employee_EmailID);
      expect(r.Secret_Child_EmailID).not.toBe(p.Secret_Child_EmailID);
    }
    // Permutation check
    const recipients = new Set(rows.map((r) => r.Secret_Child_EmailID));
    expect(recipients.size).toBe(employees.length);
  });

  test("throws when impossible", () => {
    const emps = [
      { Employee_Name: "X", Employee_EmailID: "x@a.com" },
      { Employee_Name: "Y", Employee_EmailID: "y@a.com" },
    ];
    const prev = [
      {
        Employee_Name: "X",
        Employee_EmailID: "x@a.com",
        Secret_Child_Name: "Y",
        Secret_Child_EmailID: "y@a.com",
      },
      {
        Employee_Name: "Y",
        Employee_EmailID: "y@a.com",
        Secret_Child_Name: "X",
        Secret_Child_EmailID: "x@a.com",
      },
    ];
    expect(() => AssignmentService.buildAssignments(emps, prev)).toThrow();
  });
});
