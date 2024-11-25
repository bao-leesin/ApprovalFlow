export enum TypeExecutionRule {
  database,
  function,
  external,
}

export interface IExecutionDefaultDataRule {
  type: TypeExecutionRule;
  root: string;
  key: string;
}
