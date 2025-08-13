import express from "express";
import multer from "multer";
import { AssignmentService } from "../services/assignmentService.js";
import { parseFile } from "../utils/fileParser.js";
import { toExcel } from "../utils/excel.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

router.post(
  "/emp_assignments",
  upload.fields([
    { name: "employees", maxCount: 1 },
    { name: "previous", maxCount: 1 },
  ]),
  async (req, res, next) => {
    try {
      const employeesFile = req.files?.employees?.[0];
      if (!employeesFile) {
        const err = new Error(
          "Missing employees CSV file (field name: employees)"
        );
        err.status = 400;
        err.code = "MISSING_EMPLOYEES_CSV";
        throw err;
      }
      const previousFile = req.files?.previous?.[0];

      const employeesRows = await parseFile(employeesFile, [
        "Employee_Name",
        "Employee_EmailID",
      ]);
      const previousRows = await parseFile(previousFile, [
        "Employee_Name",
        "Employee_EmailID",
        "Secret_Child_Name",
        "Secret_Child_EmailID",
      ]);

      const assignments = AssignmentService.buildAssignments(
        employeesRows,
        previousRows
      );
      // const csv = toCsv(assignments, [
      //   "Employee_Name",
      //   "Employee_EmailID",
      //   "Secret_Child_Name",
      //   "Secret_Child_EmailID",
      // ]);
      // res.setHeader(
      //   "Content-Disposition",
      //   'attachment; filename="assignments.csv"'
      // );
      // res.setHeader("Content-Type", "text/csv");
      // res.status(200).send(csv);

      const xlsxBuffer = toExcel(assignments, "Assignments");

      console.log("xlsx buff", xlsxBuffer);

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="assignments.xlsx"'
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.status(200).end(xlsxBuffer);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
