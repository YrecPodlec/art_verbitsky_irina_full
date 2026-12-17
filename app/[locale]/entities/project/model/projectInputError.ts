export class ProjectInputError extends Error {
  field: string;
  constructor(field: string) {
    super('INVALID_PROJECT_INPUT');
    this.field = field;
  }
}
