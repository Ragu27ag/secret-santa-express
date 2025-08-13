
export class Employee {
  constructor(name, email) {
    if (!name || !email) {
      throw Object.assign(new Error('Employee must have name and email'), { status: 400, code: 'BAD_EMPLOYEE' });
    }
    this.name = name.trim();
    this.email = email.trim().toLowerCase();
  }
}
