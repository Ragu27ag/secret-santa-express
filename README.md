Secret Santa — Express Backend (XLSX in/out)
A modular Node.js (Express) backend to compute Secret Santa assignments from employee Excel (.xlsx) files, with constraints:

No one gifts themselves.

No one repeats last year's recipient (if previous assignments are provided).

Everyone has exactly one unique recipient.

Features
XLSX → XLSX: POST two .xlsx files, receive the assignments as an .xlsx download.

Constraint solver: Uses bipartite maximum matching (augmenting paths) to guarantee a valid permutation when it exists.

Modular OOP-ish design (models, services, controllers, utils, middleware).

Robust validation & error handling.

Jest tests.

API
POST /api/v1/assignments
Form-data (multipart):

employees (required): XLSX file with headers:
Employee_Name, Employee_EmailID

previous (optional): XLSX file with headers:
Employee_Name, Employee_EmailID, Secret_Child_Name, Secret_Child_EmailID

Response: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet file (.xlsx) with headers:

Copy
Edit
Employee_Name,Employee_EmailID,Secret_Child_Name,Secret_Child_EmailID
On conflicts (no valid assignment), returns 409 with JSON error.

GET /health
Simple health check.

Run locally
bash
Copy
Edit

# Node 18+ recommended

npm install
npm run start

# or during development

npm run dev
Then hit the API with curl:

bash
Copy
Edit
curl -X POST http://localhost:3000/api/v1/assignments \
 -F employees=@examples/employees.xlsx \
 -F previous=@examples/previous.xlsx \
 --output assignments.xlsx
XLSX formats
employees.xlsx

Employee_Name Employee_EmailID
Alice alice@acme.com
Bob bob@acme.com
Carol carol@acme.com

previous.xlsx

Employee_Name Employee_EmailID Secret_Child_Name Secret_Child_EmailID
Alice alice@acme.com Bob bob@acme.com
Bob bob@acme.com Carol carol@acme.com
Carol carol@acme.com Alice alice@acme.com

Design
Employee model encapsulates identity.

AssignmentService builds a compatibility graph (giver → feasible receivers) excluding self and last year's recipient, then runs a Kuhn-style augmenting-path maximum matching to find a perfect matching.

Excel utilities: Strict header validation, parsing and stringifying via xlsx.

assignmentController: request validation, file parsing, service invocation, and XLSX response.

errorMiddleware: consistent error shapes.

If a perfect matching doesn't exist (e.g., degenerate constraints), the service throws a conflict error with a useful message.

Tests
bash
Copy
Edit
npm test
Covers:

Graph construction (constraints respected)

Successful matching

Infeasible cases => 409

Project structure
css
Copy
Edit
src/
controllers/
assignmentController.js
middleware/
errorMiddleware.js
models/
Employee.js
services/
assignmentService.js
utils/
excel.js
matching.js
app.js
server.js
tests/
matching.test.js
service.test.js
examples/
employees.xlsx
previous.xlsx
License
MIT
